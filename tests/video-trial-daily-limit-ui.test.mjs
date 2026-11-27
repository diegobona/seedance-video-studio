import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { localizedErrorMessage, t } from '../app/i18n.mjs';
import { initializeHomeVideo } from '../app/home-video.mjs';
import { initializeStudio } from '../app/studio.js';
import { createStudioEnvironment, parseTestHtml } from './helpers/studio-dom.mjs';

const CODE = 'VIDEO_TRIAL_DAILY_LIMIT_EXCEEDED';
const EN = "Today's 50 free video trial slots are currently full. Please try again later or use purchased credits. Your bonus credits were not charged.";
const ZH = '今日全站 50 个免费视频试用名额当前已满。请稍后重试，或使用购买积分。此次未扣除赠送积分。';
async function flush() { for (let i = 0; i < 6; i++) await new Promise(resolve => setImmediate(resolve)); }
function addPaidChoice(document) {
  if (document.getElementById('paid-only-checkbox')) return;
  const label = document.createElement('label'), checkbox = document.createElement('input'), notice = document.createElement('p');
  label.id = 'paid-only-option'; label.hidden = true; checkbox.id = 'paid-only-checkbox'; checkbox.type = 'checkbox';
  label.append(checkbox); notice.id = 'free-budget-notice'; notice.hidden = true;
  document.getElementById('credit-summary').after(label, notice);
}

test('the video daily trial limit has stable bilingual copy distinct from rate and balance errors', () => {
  for (const [locale, expected] of [['en', EN], ['zh', ZH]]) {
    for (const detail of [EN, 'Too many requests. Please try again later.', 'Insufficient credits. Please check your balance.', undefined]) {
      assert.equal(localizedErrorMessage(detail, CODE, 'Video generation failed.', locale), expected);
    }
    assert.notEqual(localizedErrorMessage('Too many requests. Please try again later.', 'VIDEO_RATE_LIMITED', '', locale), expected);
    assert.notEqual(localizedErrorMessage('Insufficient credits. Please check your balance.', 'INSUFFICIENT_CREDITS', '', locale), expected);
  }
  assert.equal(t(EN, {}, 'zh'), ZH);
  const reactTranslations = JSON.parse(readFileSync('src/data/ui-zh.json', 'utf8'));
  assert.equal(reactTranslations[EN], ZH, 'React and browser dictionaries must use identical wording');
});

for (const page of ['home', 'studio']) for (const locale of ['en', 'zh']) {
  test(`${page} ${locale}: full trial slots allow manual bonus retries without automatic retry or payment`, async context => {
    const requests = [], purchases = [];
    const fetchImpl = async (url, options) => {
      requests.push(String(url));
      if (String(url).startsWith('/api/credits/balance')) return Response.json({ credits: {
        remaining: 5, paidRemaining: 0, bonusRemaining: 5, bonusExpiresAt: Date.now() + 86400000,
        guest: false, authenticated: true,
      } });
      if (url === '/api/videos/generate') {
        assert.equal(options.headers['x-seedance-credit-source'], 'bonus');
        return Response.json({ success: false, code: CODE, message: EN }, { status: 429,
          headers: { 'x-seedance-credit-cost': '0', 'x-seedance-credit-remaining': '5', 'retry-after': '60' } });
      }
      throw new Error(`Unexpected request ${url}`);
    };
    const env = createStudioEnvironment({ modelId: 'minimax-h3', fetchImpl });
    const previousMedia = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
    let cleanup, status, balance, submit, reopen, trigger, reopenedEnv;
    context.after(async () => {
      cleanup?.(); await flush(); reopenedEnv?.restore(); env.restore();
      if (previousMedia) Object.defineProperty(globalThis, 'matchMedia', previousMedia); else delete globalThis.matchMedia;
    });
    history.pushState(null, '', locale === 'zh' ? '/zh/app/video/seedance-2-0' : '/app/video/seedance-2-0');
    env.document.documentElement.lang = locale === 'zh' ? 'zh-Hans' : 'en';
    const openPurchase = async options => { purchases.push(options); };
    if (page === 'home') {
      const document = parseTestHtml(readFileSync(locale === 'zh' ? 'zh/index.html' : 'index.html', 'utf8'));
      document.documentElement.lang = locale === 'zh' ? 'zh-Hans' : 'en';
      document.defaultView = env.window; globalThis.document = document; globalThis.matchMedia = () => ({ matches: false });
      const root = document.querySelector('[data-home-video]'), find = name => root.querySelector(`[data-home-${name}]`);
      find('player').pause = () => {}; find('player').play = () => Promise.resolve();
      reopen = () => initializeHomeVideo(root, { fetchImpl, openPurchase });
      cleanup = reopen(); await flush();
      find('prompt').value = 'A fox running through the forest'; find('prompt').dispatchEvent(new Event('input'));
      status = find('status'); balance = find('balance'); submit = find('generate');
      trigger = () => find('form').dispatchEvent(new Event('submit', { cancelable: true })); trigger();
    } else {
      addPaidChoice(env.document);
      reopen = () => initializeStudio({ openPurchase }); cleanup = reopen(); await flush();
      env.input('studio-prompt', 'A fox running through the forest');
      status = env.element('generation-status'); balance = env.element('current-credit-balance'); submit = env.element('generate-button');
      trigger = () => submit.click(); trigger();
    }
    await flush();
    assert.equal(status.textContent, locale === 'zh' ? ZH : EN);
    assert.match(page === 'home' ? document.querySelector('.home-credit-bonus-note').textContent : balance.textContent, /50/, 'the bonus ownership remains unchanged while quota blocks its use today');
    assert.equal(submit.getAttribute('aria-busy'), 'false', 'a rejected request does not leave generation pending');
    if (page === 'studio') {
      assert.equal(env.element('paid-only-option').hidden, false);
      assert.equal(Boolean(env.element('paid-only-checkbox').checked), false, 'paid credits require explicit selection');
    }
    assert.equal(requests.filter(url => url === '/api/videos/generate').length, 1);
    assert.equal(requests.filter(url => url.startsWith('/api/videos/status')).length, 0);
    assert.equal(purchases.length, 0, 'trial exhaustion must not launch a purchase automatically');
    assert.deepEqual(env.navigations, []);
    assert.equal(submit.disabled, false, 'another failure can free a slot today, so bonus retry stays enabled');
    trigger(); await flush();
    assert.equal(requests.filter(url => url === '/api/videos/generate').length, 2, 'manual retry rechecks the server quota without switching to paid');
    assert.equal(purchases.length, 0);
    cleanup();
    if (page === 'studio') {
      reopenedEnv = createStudioEnvironment({ modelId: 'minimax-h3', fetchImpl });
      history.pushState(null, '', locale === 'zh' ? '/zh/app/video/seedance-2-0' : '/app/video/seedance-2-0');
      reopenedEnv.document.documentElement.lang = locale === 'zh' ? 'zh-Hans' : 'en';
      addPaidChoice(reopenedEnv.document);
    }
    cleanup = reopen(); await flush();
    if (reopenedEnv) {
      reopenedEnv.input('studio-prompt', 'A fox running through the forest');
      submit = reopenedEnv.element('generate-button'); status = reopenedEnv.element('generation-status');
    }
    assert.equal(submit.disabled, false, 'reopening checks the current bonus instead of retaining the previous page block');
    assert.equal(requests.filter(url => url === '/api/videos/generate').length, 2, 'reopening does not submit automatically');
    trigger(); await flush();
    assert.equal(requests.filter(url => url === '/api/videos/generate').length, 3, 'the server remains authoritative after reopening');
    assert.equal(status.textContent, locale === 'zh' ? ZH : EN);
  });
}

for (const page of ['home', 'studio']) test(`${page}: full slots keep bonus retries available, require explicit paid use and clear the offer at Shanghai midnight`, async context => {
  const sources = [], purchases = [];
  const fetchImpl = async (url, options) => {
    if (String(url).startsWith('/api/credits/balance')) return Response.json({ credits: {
      remaining: 15, paidRemaining: 10, bonusRemaining: 5, bonusExpiresAt: Date.now() + 86400000,
      guest: false, authenticated: true, freeBudgetExceeded: false,
    } });
    if (url === '/api/videos/generate') {
      sources.push(options.headers['x-seedance-credit-source']);
      return Response.json({ success: false, code: sources.length === 1 ? CODE : 'VIDEO_SERVICE_UNAVAILABLE',
        message: sources.length === 1 ? EN : 'The generation service is temporarily unavailable. Please try again later.' }, { status: sources.length === 1 ? 429 : 503 });
    }
    throw Error(`Unexpected request ${url}`);
  };
  const env = createStudioEnvironment({ modelId: 'minimax-h3', fetchImpl });
  env.advance(86400000 - ((Date.now() + 8 * 60 * 60 * 1000) % 86400000) - 2000);
  const previousMedia = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
  let cleanup, submit, trigger;
  context.after(async () => { cleanup?.(); await flush(); env.restore(); if (previousMedia) Object.defineProperty(globalThis, 'matchMedia', previousMedia); else delete globalThis.matchMedia; });
  if (page === 'home') {
    const document = parseTestHtml(readFileSync('index.html', 'utf8'));
    document.documentElement.lang = 'en'; document.defaultView = env.window; globalThis.document = document; globalThis.matchMedia = () => ({ matches: false });
    const root = document.querySelector('[data-home-video]'), find = name => root.querySelector(`[data-home-${name}]`);
    find('player').pause = () => {}; find('player').play = () => Promise.resolve();
    cleanup = initializeHomeVideo(root, { fetchImpl, openPurchase: async value => purchases.push(value) }); await flush();
    find('prompt').value = 'A fox running through the forest'; find('prompt').dispatchEvent(new Event('input'));
    submit = find('generate'); trigger = () => find('form').dispatchEvent(new Event('submit', { cancelable: true }));
  } else {
    addPaidChoice(env.document); cleanup = initializeStudio({ openPurchase: async value => purchases.push(value) }); await flush();
    env.input('studio-prompt', 'A fox running through the forest'); submit = env.element('generate-button'); trigger = () => submit.click();
  }
  trigger(); await flush();
  assert.deepEqual(sources, ['bonus']);
  env.window.dispatchEvent(new Event('focus')); await flush();
  assert.deepEqual(sources, ['bonus'], 'balance refresh does not retry or spend paid credits');
  assert.equal(submit.disabled, false);
  trigger(); await flush();
  assert.deepEqual(sources, ['bonus', 'bonus'], 'the normal Generate action retries a bonus, even with enough paid credits');
  if (page === 'home') {
    assert.equal(submit.textContent, 'Generate');
    const paidButton = document.querySelector('[data-home-use-purchased-credits]');
    assert.equal(paidButton.hidden, false);
    assert.equal(paidButton.textContent, 'Use purchased credits · 50 credits');
    paidButton.click();
  } else {
    assert.equal(submit.disabled, false);
    assert.equal(env.element('paid-only-option').hidden, false, 'freeBudgetExceeded:false is not the video quota');
    const checkbox = env.element('paid-only-checkbox'); assert.equal(Boolean(checkbox.checked), false);
    checkbox.checked = true; checkbox.dispatchEvent(new Event('change')); await flush();
    assert.equal(submit.disabled, false); assert.deepEqual(sources, ['bonus', 'bonus'], 'checking a box never submits');
    trigger();
  }
  await flush();
  assert.deepEqual(sources, ['bonus', 'bonus', 'paid']); assert.equal(purchases.length, 0);
  env.advance(1999); await flush();
  if (page === 'home') assert.equal(document.querySelector('[data-home-use-purchased-credits]').hidden, false);
  else assert.equal(env.element('paid-only-checkbox').checked, true);
  env.advance(1); await flush();
  if (page === 'home') { assert.equal(submit.textContent, 'Generate'); assert.equal(document.querySelector('[data-home-use-purchased-credits]').hidden, true); }
  else { assert.equal(env.element('paid-only-option').hidden, true); assert.equal(env.element('paid-only-checkbox').checked, false); assert.equal(submit.disabled, false); }
  assert.deepEqual(sources, ['bonus', 'bonus', 'paid'], 'midnight only clears the offer; it does not submit');
  trigger(); await flush(); assert.deepEqual(sources, ['bonus', 'bonus', 'paid', 'bonus']);
});

for (const page of ['home', 'studio']) test(`${page}: a released slot can be retried successfully on the same page using the original bonus`, async context => {
  const taskId = '123e4567-e89b-42d3-a456-426614174000';
  const mediaUrl = `https://seedance.test/api/creations/media?id=${taskId}`;
  const sources = [], purchases = [];
  let generated = false;
  const fetchImpl = async (url, options) => {
    if (String(url).startsWith('/api/credits/balance')) return Response.json({ credits: {
      remaining: generated ? 10 : 15, paidRemaining: 10, bonusRemaining: generated ? 0 : 5,
      bonusExpiresAt: Date.now() + 86400000, guest: false, authenticated: true, freeBudgetExceeded: false,
    } });
    if (url === '/api/videos/generate') {
      sources.push(options.headers['x-seedance-credit-source']);
      if (sources.length === 1) return Response.json({ success: false, code: CODE, message: EN }, { status: 429 });
      generated = true;
      return Response.json({ success: true, task: { id: taskId, status: 'queued' } }, { status: 202 });
    }
    if (String(url).startsWith('/api/videos/status?')) return Response.json({ success: true,
      task: { id: taskId, status: 'succeeded', resultUrl: mediaUrl, bonusVideo: true, downloadLocked: true } });
    throw Error(`Unexpected request ${url}`);
  };
  const env = createStudioEnvironment({ modelId: 'minimax-h3', fetchImpl });
  const previousMedia = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
  let cleanup, trigger, submit, video;
  context.after(async () => { cleanup?.(); await flush(); env.restore(); if (previousMedia) Object.defineProperty(globalThis, 'matchMedia', previousMedia); else delete globalThis.matchMedia; });
  if (page === 'home') {
    const document = parseTestHtml(readFileSync('index.html', 'utf8'));
    document.documentElement.lang = 'en'; document.defaultView = env.window; globalThis.document = document; globalThis.matchMedia = () => ({ matches: false });
    const root = document.querySelector('[data-home-video]'), find = name => root.querySelector(`[data-home-${name}]`);
    video = find('player'); video.pause = () => {}; video.load = () => {}; video.play = () => Promise.resolve();
    cleanup = initializeHomeVideo(root, { fetchImpl, openPurchase: async value => purchases.push(value) }); await flush();
    find('prompt').value = 'A fox running through the forest'; find('prompt').dispatchEvent(new Event('input'));
    submit = find('generate'); trigger = () => find('form').dispatchEvent(new Event('submit', { cancelable: true }));
  } else {
    addPaidChoice(env.document); cleanup = initializeStudio({ openPurchase: async value => purchases.push(value) }); await flush();
    env.input('studio-prompt', 'A fox running through the forest'); submit = env.element('generate-button'); trigger = () => submit.click();
  }
  trigger(); await flush();
  assert.deepEqual(sources, ['bonus']);
  assert.equal(submit.disabled, false);
  trigger(); await flush();
  assert.deepEqual(sources, ['bonus', 'bonus'], 'released capacity is rechecked without reloading or waiting for midnight');
  assert.equal(purchases.length, 0);
  if (page === 'studio') video = env.document.querySelector('.video-result-item video');
  assert.ok(video);
  assert.equal(video.src, mediaUrl, 'the successful retried trial is displayed for playback');
  assert.equal(video.getAttribute('controlslist'), 'nodownload', 'trial download entitlement is unchanged');
});
