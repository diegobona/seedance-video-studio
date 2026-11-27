import assert from 'node:assert/strict';
import test from 'node:test';
import { parseTestHtml } from './helpers/studio-dom.mjs';
import { createBonusCreditNotice } from '../app/bonus-credit-notice.mjs';

const DAY = 24 * 60 * 60 * 1000;
const START = Date.UTC(2026, 10, 13, 12);

function setup(locale = 'en') {
  const document = parseTestHtml('<html><body><main><section id="credit-summary">Available credits</section></main></body></html>');
  const anchor = document.querySelector('#credit-summary');
  const timers = new Map();
  const cleared = [];
  let now = START;
  let nextTimer = 0;
  const controller = createBonusCreditNotice({
    anchor, id: 'bonus-note', className: 'bonus-notice', locale,
    nowImpl: () => now,
    setTimeoutImpl(callback, delay) {
      assert.ok(Number.isFinite(delay) && delay > 0, 'refresh timers must have a positive finite delay');
      const id = ++nextTimer;
      timers.set(id, { callback, due: now + delay });
      return id;
    },
    clearTimeoutImpl(id) { cleared.push(id); timers.delete(id); },
  });
  return {
    controller, document, anchor, timers, cleared,
    node: () => document.querySelector('#bonus-note'),
    credits: (overrides = {}) => ({ authenticated: true, bonusRemaining: 5, bonusExpiresAt: START + 7 * DAY, ...overrides }),
    advanceTo(target) {
      let iterations = 0;
      while (true) {
        const next = [...timers].sort((a, b) => a[1].due - b[1].due).find(([, timer]) => timer.due <= target);
        if (!next) break;
        assert.ok(++iterations < 30, 'timer refresh must not loop at the same boundary');
        now = next[1].due;
        timers.delete(next[0]);
        next[1].callback();
      }
      now = target;
    },
  };
}

test('bonus notice never creates a DOM node without authenticated, positive and unexpired actual bonus data', () => {
  const h = setup();
  try {
    assert.equal(h.node(), null, 'initial state must not create an empty or hidden disclaimer');
    const invalid = [
      null, undefined, {},
      h.credits({ authenticated: false }), h.credits({ authenticated: undefined }), h.credits({ authenticated: 'true' }),
      ...[0, -1, 0.5, '5', NaN, Infinity, undefined].map(bonusRemaining => h.credits({ bonusRemaining })),
      ...[null, undefined, String(START + DAY), START - 1, START, START + 0.5, NaN, Infinity].map(bonusExpiresAt => h.credits({ bonusExpiresAt })),
      { remaining: 700, paidRemaining: 700, authenticated: true },
    ];
    for (const credits of invalid) {
      h.controller.update(credits);
      assert.equal(h.node(), null);
      assert.equal(h.document.querySelector('.bonus-notice'), null);
      assert.equal(h.timers.size, 0);
    }
  } finally { h.controller.destroy(); }
});

for (const locale of ['en', 'zh']) {
  test(`${locale}: bonus notice shows the real remaining amount in display credits and only the short expiry line`, () => {
    const h = setup(locale);
    try {
      const credits = Object.freeze(h.credits({ bonusRemaining: 3 }));
      h.controller.update(credits);
      assert.equal(h.node()?.textContent, locale === 'zh'
        ? '还有 30 赠送积分 · 7 天后过期'
        : '30 bonus credits left · Expires in 7 days');
      assert.equal(h.node()?.className, 'bonus-notice');
      assert.equal(h.node()?.hidden, false);
      assert.equal(h.document.querySelectorAll('#bonus-note').length, 1);
      assert.equal(h.timers.size, 1);
      assert.equal(credits.bonusRemaining, 3, 'display conversion must not modify the balance');
      h.controller.update(h.credits({ bonusRemaining: 1 }));
      assert.match(h.node().textContent, locale === 'zh' ? /^还有 10 赠送积分/ : /^10 bonus credits left/);
      assert.equal(h.document.querySelectorAll('#bonus-note').length, 1, 'balance refresh must not duplicate the note');
      assert.equal(h.timers.size, 1, 'balance refresh replaces the previous timer');
      assert.doesNotMatch(h.node().textContent, /signup|720P|Seedance|Purchased|注册|购买|永久/);
    } finally { h.controller.destroy(); }
  });
}

test('the remaining-day count changes at the next day boundary without a balance fetch or a new expiry window', () => {
  const h = setup();
  try {
    h.controller.update(h.credits());
    assert.equal(h.node().textContent, '50 bonus credits left · Expires in 7 days');
    h.advanceTo(START + DAY - 1);
    assert.equal(h.node().textContent, '50 bonus credits left · Expires in 7 days');
    h.advanceTo(START + DAY);
    assert.equal(h.node().textContent, '50 bonus credits left · Expires in 6 days');
    h.advanceTo(START + 6 * DAY);
    assert.equal(h.node().textContent, '50 bonus credits left · Expires in 1 day');
    h.advanceTo(START + 7 * DAY);
    assert.equal(h.node(), null, 'the exact signup deadline removes the notice locally');
    assert.equal(h.timers.size, 0);
  } finally { h.controller.destroy(); }
});

test('a fraction of a day rounds up to one day and disappears at its exact expiry even without network refresh', () => {
  const h = setup('zh');
  try {
    const deadline = START + 90_000;
    h.controller.update(h.credits({ bonusExpiresAt: deadline }));
    assert.equal(h.node().textContent, '还有 50 赠送积分 · 1 天后过期');
    h.advanceTo(deadline - 1);
    assert.ok(h.node());
    h.advanceTo(deadline);
    assert.equal(h.node(), null);
    assert.equal(h.timers.size, 0);
    h.controller.update(h.credits({ bonusExpiresAt: deadline }));
    assert.equal(h.node(), null, 'a delayed expired response cannot recreate the notice');
  } finally { h.controller.destroy(); }
});

test('spending the last bonus or receiving incomplete balance data removes the note and its timer', () => {
  const h = setup();
  try {
    h.controller.update(h.credits());
    h.controller.update(h.credits({ bonusRemaining: 0 }));
    assert.equal(h.node(), null);
    assert.equal(h.timers.size, 0);
    h.controller.update(h.credits({ bonusRemaining: 3 }));
    h.controller.update({ remaining: 0, cost: 5, context: 'account' });
    assert.equal(h.node(), null, 'partial generation headers do not prove any remaining bonus');
    assert.equal(h.timers.size, 0);
    h.controller.update(null);
    assert.equal(h.node(), null, 'failed balance loads must not resurrect stale gift information');
    h.controller.update(h.credits({ bonusRemaining: 3 }));
    assert.match(h.node().textContent, /^30 bonus credits left/, 'a verified refund may restore its actual unexpired balance');
  } finally { h.controller.destroy(); }
});

test('logout and destroy remove their node and timer, and delayed callbacks cannot restore the notice', () => {
  const h = setup();
  h.controller.update(h.credits());
  h.controller.update(h.credits({ authenticated: false }));
  assert.equal(h.node(), null);
  assert.equal(h.timers.size, 0);
  h.controller.update({ remaining: 5 });
  assert.equal(h.node(), null);
  h.controller.update(h.credits());
  const queuedCallback = [...h.timers.values()][0].callback;
  h.controller.destroy();
  assert.equal(h.node(), null);
  assert.equal(h.timers.size, 0);
  queuedCallback();
  h.controller.update(h.credits());
  assert.equal(h.node(), null, 'a disposed page must ignore late callbacks and balance responses');
  assert.equal(h.timers.size, 0);
  assert.ok(h.cleared.length >= 2);
});
