import assert from 'node:assert/strict';
import test from 'node:test';
import { initializeStudio } from '../app/studio.js';
import { createStudioEnvironment } from './helpers/studio-dom.mjs';

async function flush() { for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve)); }

for (const locale of ['en', 'zh']) test(`studio ${locale}: the bonus row follows confirmed account balance, expiry and video context`, async context => {
  let credits, failed = false;
  const env = createStudioEnvironment({ modelId: 'minimax-h3', fetchImpl: async () => failed
    ? new Response('', { status: 500 }) : Response.json({ credits }) });
  if (locale === 'zh') globalThis.history.pushState({}, '', '/zh/app/?model=minimax-h3');
  credits = { authenticated: true, guest: false, context: 'account', remaining: 691, paidRemaining: 686, bonusRemaining: 5, bonusExpiresAt: Date.now() + 2 * 86400000 - 1000 };
  const cleanup = initializeStudio();
  context.after(() => { cleanup(); env.restore(); });
  const notice = () => env.document.getElementById('credit-bonus-notice');
  assert.equal(notice(), null, 'nothing is rendered while the balance is unknown');
  await flush();
  assert.equal(notice().textContent, locale === 'zh' ? '还有 50 赠送积分 · 2 天后过期' : '50 bonus credits left · Expires in 2 days');
  assert.ok(env.element('credit-summary').nextElementSibling === notice(), 'the bonus row follows the balance summary');
  const refresh = async () => { env.window.dispatchEvent(new Event('focus')); await flush(); };
  for (const update of [
    { bonusRemaining: 0 },
    { bonusRemaining: 5, bonusExpiresAt: Date.now() },
    { bonusExpiresAt: null },
    { bonusExpiresAt: Date.now() + 86400000, authenticated: false },
  ]) {
    credits = { ...credits, ...update };
    await refresh();
    assert.equal(notice(), null, 'zero, expired, unknown expiry or anonymous bonus has no DOM row');
  }
  credits = { ...credits, authenticated: true, bonusRemaining: 3 };
  await refresh();
  assert.equal(notice().textContent, locale === 'zh' ? '还有 30 赠送积分 · 1 天后过期' : '30 bonus credits left · Expires in 1 day');
  env.selectModel('gpt-image-2');
  assert.equal(notice(), null, 'switching to an image model removes the video bonus row immediately');
  await flush();
  assert.equal(notice(), null);
  env.selectModel('minimax-h3');
  await flush();
  assert.ok(notice());
  env.window.dispatchEvent(new CustomEvent('seedance:credits-updated', { detail: { context: 'account', remaining: 686 } }));
  assert.equal(notice(), null, 'a partial generation update cannot claim a bonus is still available');
  await refresh();
  assert.ok(notice());
  failed = true;
  await refresh();
  assert.equal(notice(), null, 'failed balance loading clears stale bonus text');
  failed = false;
  await refresh();
  assert.ok(notice());
  credits = { ...credits, authenticated: false, bonusRemaining: 0 };
  env.window.dispatchEvent(new Event('seedance:auth-changed'));
  assert.equal(notice(), null, 'logout clears the row before its request finishes');
  await flush();
  assert.equal(notice(), null);
});
