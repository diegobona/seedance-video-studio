import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeHomeVideo } from '../app/home-video.mjs';
import { initializeStudio } from '../app/studio.js';
import { saveVideoHandoff, readVideoHandoff } from '../app/studio-handoff.mjs';
import { requestVideoGeneration } from '../app/video-generation.mjs';
import { creditCostForDuration } from '../app/studio-controls.mjs';
import { createStudioEnvironment, parseTestHtml } from './helpers/studio-dom.mjs';

async function flush() { for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve)); }
function change(control, value) { control.value = value; control.dispatchEvent(new Event('change')); }

async function setup(context, page, { total = 5, bonus = 0, authenticated = true, guest = false, handoff } = {}) {
  const requests = [], purchases = [];
  const fetchImpl = async (url, options) => {
    if (String(url).startsWith('/api/credits/balance')) return Response.json({ credits: {
      remaining: total, paidRemaining: total-bonus, bonusRemaining: bonus, dailyRemaining: 0, authenticated, guest, videoResolutionLabel: '768P', videoModelName: guest ? 'MiniMax H3 Max Turbo' : undefined,
    } });
    requests.push({ url, options }); return new Promise(() => {});
  };
  const env = createStudioEnvironment({ modelId: 'minimax-h3', fetchImpl });
  if (handoff) {
    await saveVideoHandoff(handoff);
    if (page === 'studio') history.pushState({}, '', '/app/?model=minimax-h3&from=home');
  }
  const oldMedia = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
  let cleanup, find, submit;
  context.after(async () => { cleanup?.(); await flush(); env.restore(); if (oldMedia) Object.defineProperty(globalThis, 'matchMedia', oldMedia); else delete globalThis.matchMedia; });
  if (page === 'home') {
    const document = parseTestHtml(readFileSync('index.html', 'utf8'));
    document.defaultView = env.window; document.documentElement.lang = 'en';
    globalThis.document = document; globalThis.matchMedia = () => ({ matches: false });
    const root = document.querySelector('[data-home-video]');
    find = name => root.querySelector(`[data-home-${name}]`);
    find('player').pause = () => {}; find('player').play = () => Promise.resolve();
    submit = () => find('form').dispatchEvent(new Event('submit', { cancelable: true }));
    env.window.addEventListener('seedance:home-buy', event => purchases.push(event.detail));
    cleanup = initializeHomeVideo(root, { fetchImpl });
  } else {
    env.document.querySelector('.studio-shell').dataset.authenticated = String(authenticated);
    const ids = { resolution: 'video-resolution', duration: 'video-duration', cost: 'generation-credit-cost', balance: 'current-credit-balance', prompt: 'studio-prompt', generate: 'generate-button' };
    find = name => env.element(ids[name]);
    submit = () => find('generate').click();
    cleanup = initializeStudio({ openPurchase: async options => purchases.push(options) });
  }
  await flush();
  find('prompt').value = 'A fox running through a forest'; find('prompt').dispatchEvent(new Event('input'));
  return { env, find, requests, purchases, submit };
}

test('duration helper quotes both resolutions with 768P as its default', () => {
  assert.equal(creditCostForDuration(5), 5);
  for (let seconds = 4; seconds <= 15; seconds++) assert.equal(creditCostForDuration(seconds, '1080p'), Math.ceil(seconds * 8 / 5));
});

for (const page of ['home', 'studio']) {
  test(`${page}: welcome bonus is excluded from paid-only resolutions and durations`, async context => {
    const { env, find, requests, purchases, submit } = await setup(context, page, { total: 8, bonus: 5 });
    const modelName = () => page === 'home' ? [...find('model').options].find(option => option.value === 'minimax-h3').textContent : env.element('model-name').textContent;
    assert.match(find('balance').textContent, /80/);
    assert.equal(modelName(), 'Seedance 2.0', 'signup bonus keeps the selected model name');
    change(find('resolution'), '1080p'); await flush();
    assert.equal(find('resolution').disabled, false, 'paid output stays selectable');
    assert.match(find('balance').textContent, /30/);
    assert.equal(modelName(), 'Seedance 2.0');
    if(page==='studio')assert.equal(env.element('selected-symbol').textContent,'S2.0');
    submit(); await flush();
    assert.equal(requests.length, 0); assert.equal(purchases.at(-1).availableCredits, 3);
    change(find('resolution'), '768p');
    for (const duration of ['4','10','15']) {
      change(find('duration'), duration); await flush();
      assert.match(find('balance').textContent, /30/);
      submit(); await flush();
      assert.equal(requests.length, 0); assert.equal(purchases.at(-1).availableCredits, 3);
    }
    change(find('duration'), '5'); await flush();
    assert.match(find('balance').textContent, /80/);
    assert.equal(modelName(), 'Seedance 2.0', 'returning to bonus settings keeps the selected model name');
    submit(); await flush();
    assert.equal(requests.length, 1);
    assert.equal(new Headers(requests[0].options.headers).get('x-seedance-credit-source'), 'bonus');
  });
  test(`${page}: enhanced selection updates quote and purchase shortfall without resetting on refresh`, async context => {
    const { env, find, requests, purchases, submit } = await setup(context, page);
    const resolution = find('resolution');
    assert.ok(resolution, 'resolution selector exists');
    assert.equal(resolution.value, '768p'); assert.equal(resolution.disabled, false);
    assert.deepEqual([...resolution.options].map(option => option.value), ['768p', '1080p']);
    assert.match(find('cost').textContent, /50 credits/);
    change(resolution, '1080p'); await flush();
    assert.match(find('cost').textContent, /80 credits/);
    env.window.dispatchEvent(new Event('focus')); await flush();
    assert.equal(resolution.value, '1080p'); assert.match(find('cost').textContent, /80 credits/);
    submit(); await flush();
    assert.equal(requests.length, 0); assert.equal(purchases.at(-1).requiredCredits, 8); assert.equal(purchases.at(-1).availableCredits, 5);
    change(find('duration'), '10'); await flush(); assert.match(find('cost').textContent, /160 credits/);
    submit(); await flush(); assert.equal(purchases.at(-1).requiredCredits, 16);
    change(resolution, '768p'); await flush(); assert.match(find('cost').textContent, /100 credits/);
  });
  test(`${page}: selected enhanced tier reaches generation payload`, async context => {
    const { find, requests, submit } = await setup(context, page, { total: 20 });
    assert.ok(find('resolution'), 'resolution selector exists');
    change(find('resolution'), '1080p'); submit(); await flush();
    assert.equal(requests.length, 1); assert.equal(requests[0].url, '/api/videos/generate');
    const payload = JSON.parse(requests[0].options.body);
    assert.equal(new Headers(requests[0].options.headers).get('x-seedance-credit-source'), 'paid');
    assert.equal(payload.resolution, '1080p'); assert.equal(payload.duration, 5); assert.equal(payload.upscale, undefined);
  });
  test(`${page}: anonymous CTA quotes enhanced tier before sign-in`, async context => {
    const { find, requests } = await setup(context, page, { total: 0, authenticated: false });
    assert.ok(find('resolution'), 'resolution selector exists');
    change(find('resolution'), '1080p'); await flush();
    assert.equal(find('generate').textContent, 'Generate | 80 Credits'); assert.equal(requests.length, 0);
  });
  test(`${page}: a restored 1080P draft keeps its quote`, async context => {
    const { find } = await setup(context, page, { total: 20, handoff: { prompt: 'Saved prompt', duration: 10, resolution: '1080p', aspectRatio: '9:16' } });
    assert.ok(find('resolution'), 'resolution selector exists');
    assert.equal(find('resolution').value, '1080p'); assert.match(find('cost').textContent, /160 credits/);
  });
  test(`${page}: legacy trial remains limited to 768P`, async context => {
    const { env, find } = await setup(context, page, { total: 5, guest: true });
    assert.ok(find('resolution'), 'resolution selector exists');
    assert.equal(find('resolution').value, '768p'); assert.equal(find('resolution').disabled, true);
    const name = page === 'home' ? [...find('model').options].find(option => option.value === 'minimax-h3').textContent : env.element('model-name').textContent;
    assert.equal(name, 'Seedance 2.0', 'legacy trial keeps the selected model name');
  });
  for (const total of [5, 30]) test(`${page}: enhanced first-and-last-frame input with balance ${total} is rejected before purchase or submission`, async context => {
    const { find, requests, purchases, submit } = await setup(context, page, { total });
    [...document.querySelectorAll('button')].find(button => (page === 'home' ? button.dataset.homeMode : button.dataset.videoMode) === 'frames').click();
    for (const slot of ['first', 'last']) {
      const input = [...document.querySelectorAll('input')].find(input => input.dataset.frameFile === slot);
      input.files = [new File([slot], `${slot}.png`, { type: 'image/png' })]; input.onchange();
    }
    change(find('resolution'), '1080p'); submit(); await flush();
    assert.equal(requests.length, 0);
    assert.equal(purchases.length, 0, 'unsupported input must not open a purchase flow');
    const status = document.querySelector(page === 'home' ? '[data-home-status]' : '#generation-status');
    assert.match(status.textContent, /1080P.*last frame.*720P/);
    assert.equal(find('resolution').value, '1080p', 'leave the selected tier for the user to revise');
  });
}

test('handoff preserves enhanced resolution and defaults older drafts to 768P', async () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  await saveVideoHandoff({ prompt: 'Motion', duration: 5, resolution: '1080p' }, { storage });
  assert.equal((await readVideoHandoff({ storage, consume: false })).resolution, '1080p');
  const key = [...values.keys()][0], old = JSON.parse(values.get(key)); delete old.resolution; values.set(key, JSON.stringify(old));
  assert.equal((await readVideoHandoff({ storage })).resolution, '768p');
});

test('generation client preserves selected quality and defaults to 768P', async () => {
  const id = '123e4567-e89b-42d3-a456-426614174000';
  for (const resolution of [undefined, '768p', '1080p']) {
    await requestVideoGeneration({ prompt: 'Motion', guest: false, resolution, fetchImpl: async (url, init) => {
      if (url === '/api/videos/generate') {
        assert.equal(JSON.parse(init.body).resolution, resolution ?? '768p');
        return Response.json({ success: true, task: { id, status: 'queued' } });
      }
      return Response.json({ success: true, task: { id, status: 'succeeded', resultUrl: 'https://example.com/video.mp4' } });
    } });
  }
});
