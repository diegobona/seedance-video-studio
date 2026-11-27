import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeHomeVideo } from '../app/home-video.mjs';
import { createStudioEnvironment, parseTestHtml } from './helpers/studio-dom.mjs';

const flush = async () => { for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve)); };
const taskId = '123e4567-e89b-42d3-a456-426614174000';
const mediaUrl = `https://seedance.test/api/creations/media?id=${taskId}`;
const downloadUrl = `${mediaUrl}&download=1`;

for (const locale of ['en', 'zh']) test(`home ${locale}: bonus result replaces the example and remains playable with downloads locked`, async context => {
  const environment = createStudioEnvironment({ modelId: 'minimax-h3' });
  const oldMedia = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
  let cleanup, paid = false, generated = false;
  context.after(async () => {
    cleanup?.(); await flush(); environment.restore();
    if (oldMedia) Object.defineProperty(globalThis, 'matchMedia', oldMedia); else delete globalThis.matchMedia;
  });
  const document = parseTestHtml(readFileSync(locale === 'zh' ? 'zh/index.html' : 'index.html', 'utf8'));
  document.defaultView = environment.window; document.documentElement.lang = locale;
  globalThis.document = document; globalThis.matchMedia = () => ({ matches: false });
  const root = document.querySelector('[data-home-video]'), find = name => root.querySelector(`[data-home-${name}]`);
  const player = find('player'), loads = [], plays = [], purchases = [];
  player.pause = () => {};
  player.load = () => loads.push({ src: player.src, poster: player.getAttribute('poster'), muted: player.muted });
  player.play = () => {
    plays.push({ src: player.src, muted: player.muted });
    return player.src === mediaUrl ? Promise.reject(new DOMException('Autoplay blocked', 'NotAllowedError')) : Promise.resolve();
  };
  cleanup = initializeHomeVideo(root, {
    fetchImpl: async url => {
      if (String(url).startsWith('/api/credits/balance')) return Response.json({ credits: {
        remaining: generated ? 0 : 5, bonusRemaining: generated ? 0 : 5, paidRemaining: 0, authenticated: true, guest: false,
      } });
      assert.equal(url, `/api/creations?id=${taskId}`);
      return Response.json({ item: { mediaUrl, downloadUrl: paid ? downloadUrl : null, downloadLocked: !paid, bonusVideo: true } });
    },
    requestImpl: async () => { generated = true; return { taskId, videoUrl: mediaUrl, downloadUrl, downloadLocked: true, bonusVideo: true }; },
    openPurchase: async options => purchases.push(options),
  });
  await flush();
  assert.ok(player.getAttribute('poster'), 'the player starts with the showcase poster');
  player.dispatchEvent(new Event('error'));
  assert.equal(find('status').classList.contains('is-error'), false, 'example errors do not become generated-video errors');
  find('prompt').value = 'A fox running through a forest'; find('prompt').dispatchEvent(new Event('input'));
  find('form').dispatchEvent(new Event('submit', { cancelable: true })); await flush();

  assert.deepEqual(loads, [{ src: mediaUrl, poster: null, muted: true }], 'load starts with the generated stream and no stale example poster');
  assert.deepEqual(plays.at(-1), { src: mediaUrl, muted: true });
  assert.equal(player.controls, true); assert.equal(player.playsInline, true); assert.equal(player.hidden, false);
  assert.equal(player.getAttribute('controlslist'), 'nodownload');
  assert.equal(new URL(player.src).searchParams.has('download'), false, 'locked download never changes the stream URL');
  assert.equal(find('result').hidden, false); assert.equal(find('pending').hidden, true);
  assert.equal(find('status').classList.contains('is-error'), false, 'autoplay refusal leaves manual playback available');
  assert.equal(find('download').textContent, locale === 'zh' ? '解锁下载' : 'Unlock download');
  assert.deepEqual(purchases, [], 'starting playback never opens a purchase dialog');

  player.dispatchEvent(new Event('error'));
  const errorMessage = find('status').textContent;
  assert.match(errorMessage, locale === 'zh' ? /正在重试播放/ : /Retrying playback/);
  paid = true; environment.window.dispatchEvent(new Event('seedance:payment-verified')); await flush();
  assert.equal(find('status').textContent, errorMessage, 'purchase refresh cannot conceal a playback loading error');
  assert.equal(player.src, mediaUrl); assert.equal(loads.length, 1);
  player.dispatchEvent(new Event('playing'));
  assert.equal(find('status').classList.contains('is-error'), false, 'successful manual playback clears the load error');
  assert.equal(find('download').href, downloadUrl);
  environment.advance(10000); await flush();
  assert.equal(loads.length, 1, 'manual playback cancels the scheduled retry');
});

async function retryFixture(context, result = {}) {
  const environment = createStudioEnvironment({ modelId: 'minimax-h3' });
  const oldMedia = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
  let cleanup, submissions = 0, loads = 0, purchases = 0;
  context.after(async () => {
    cleanup?.(); await flush(); environment.restore();
    if (oldMedia) Object.defineProperty(globalThis, 'matchMedia', oldMedia); else delete globalThis.matchMedia;
  });
  const document = parseTestHtml(readFileSync('index.html', 'utf8'));
  document.defaultView = environment.window; document.documentElement.lang = 'en';
  globalThis.document = document; globalThis.matchMedia = () => ({ matches: false });
  const root = document.querySelector('[data-home-video]'), find = name => root.querySelector(`[data-home-${name}]`);
  const player = find('player');
  player.pause = () => {}; player.load = () => { loads++; }; player.play = () => Promise.resolve();
  cleanup = initializeHomeVideo(root, {
    fetchImpl: async () => Response.json({ credits: { remaining: 100, bonusRemaining: 5, paidRemaining: 95, authenticated: true, guest: false } }),
    requestImpl: async () => { submissions++; return { taskId, videoUrl: mediaUrl, downloadUrl, bonusVideo: true, downloadLocked: true, ...result }; },
    openPurchase: async () => { purchases++; },
  });
  await flush();
  find('prompt').value = 'A fox running through a forest'; find('prompt').dispatchEvent(new Event('input'));
  const submit = async () => { find('form').dispatchEvent(new Event('submit', { cancelable: true })); await flush(); };
  await submit();
  return { environment, player, find, submit, cleanup, get loads() { return loads; }, get submissions() { return submissions; }, get purchases() { return purchases; } };
}

test('home retries a transient bonus stream error three times without generating or unlocking downloads', async context => {
  const ui = await retryFixture(context);
  for (const delay of [1000, 3000, 6000]) {
    const before = ui.loads;
    ui.player.dispatchEvent(new Event('error')); ui.player.dispatchEvent(new Event('error'));
    ui.environment.advance(delay - 1); await flush(); assert.equal(ui.loads, before, 'duplicate errors do not schedule parallel retries');
    ui.environment.advance(1); await flush(); assert.equal(ui.loads, before + 1);
    assert.equal(ui.player.src, mediaUrl); assert.equal(ui.player.muted, true);
    assert.equal(ui.player.getAttribute('controlslist'), 'nodownload');
  }
  ui.player.dispatchEvent(new Event('error'));
  assert.match(ui.find('status').textContent, /Playback could not load/);
  assert.equal(ui.find('status').classList.contains('is-error'), true);
  ui.environment.advance(60000); await flush();
  assert.equal(ui.loads, 4, 'one initial load and exactly three retries');
  assert.equal(ui.submissions, 1); assert.equal(ui.purchases, 0);
});

test('home stops retrying when video data loads even if the browser requires manual play', async context => {
  const ui = await retryFixture(context); ui.player.dispatchEvent(new Event('error'));
  ui.player.dispatchEvent(new Event('loadeddata'));
  ui.environment.advance(10000); await flush();
  assert.equal(ui.loads, 1);
  assert.match(ui.find('status').textContent, /Your video is ready/);
  assert.equal(ui.player.controls, true);
});

for (const stop of ['new generation', 'dispose']) test(`home cancels a pending playback retry on ${stop}`, async context => {
  const ui = await retryFixture(context); ui.player.dispatchEvent(new Event('error'));
  if (stop === 'new generation') await ui.submit(); else ui.cleanup();
  const before = ui.loads;
  ui.environment.advance(10000); await flush();
  assert.equal(ui.loads, before);
});

for (const result of [
  { bonusVideo: false, downloadLocked: false },
  { videoUrl: 'https://provider.example/video.mp4' },
  { videoUrl: downloadUrl },
]) test(`home does not auto-retry an ineligible stream ${JSON.stringify(result)}`, async context => {
  const ui = await retryFixture(context, result); ui.player.dispatchEvent(new Event('error'));
  ui.environment.advance(60000); await flush();
  assert.equal(ui.loads, 1); assert.equal(ui.submissions, 1); assert.equal(ui.purchases, 0);
  assert.match(ui.find('status').textContent, /Playback could not load/);
});
