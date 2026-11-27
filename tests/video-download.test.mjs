import assert from 'node:assert/strict';
import test from 'node:test';
import { bindVideoDownload } from '../assets/video-download.mjs';
import { parseTestHtml } from './helpers/studio-dom.mjs';

const id = '123e4567-e89b-42d3-a456-426614174000';
const mediaUrl = `https://seedance.test/api/creations/media?id=${id}`;
const downloadUrl = `${mediaUrl}&download=1`;
const flush = async () => { for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve)); };

function fixture(options = {}) {
  const document = parseTestHtml('<html><body><a href="https://provider.test/video.mp4">Download</a><video></video></body></html>');
  const link = document.querySelector('a'), player = document.querySelector('video');
  const eventTarget = new EventTarget(), navigations = [], purchases = [], requests = [], states = [];
  eventTarget.location = { origin: 'https://seedance.test', assign: url => navigations.push(url) };
  let item = { mediaUrl, downloadUrl: null, downloadLocked: true, bonusVideo: true };
  const cleanup = bindVideoDownload(link, { taskId: id, bonusVideo: true, downloadLocked: true, downloadUrl,
    eventTarget, player, onState: state => states.push(state), openPurchase: async options => purchases.push(options),
    fetchImpl: async (url, options) => { requests.push({ url, options }); return Response.json({ item }); }, ...options });
  return { link, player, eventTarget, navigations, purchases, requests, states, cleanup,
    unlock() { item = { mediaUrl, downloadUrl, downloadLocked: false, bonusVideo: true }; },
    async click() { const event = new Event('click', { cancelable: true }); link.dispatchEvent(event); await flush(); return event; },
  };
}

test('locked bonus stays playable while download checks permission then opens the shared picker', async context => {
  const env = fixture(); context.after(env.cleanup);
  assert.equal(env.link.href, '/checkout');
  assert.equal(env.link.textContent, 'Unlock download');
  assert.equal(env.player.getAttribute('controlslist'), 'nodownload');
  const menu = new Event('contextmenu', { cancelable: true }); env.player.dispatchEvent(menu);
  assert.equal(menu.defaultPrevented, true);
  assert.equal((await env.click()).defaultPrevented, true);
  assert.equal(env.requests.length, 1);
  assert.equal(env.requests[0].url, `/api/creations?id=${id}`);
  assert.equal(env.requests[0].options.method, 'GET');
  assert.equal(env.requests[0].options.cache, 'no-store');
  assert.equal(env.purchases.length, 1);
  assert.equal(env.purchases[0].locale, 'en');
  assert.deepEqual(env.navigations, []);
  assert.equal(env.states.at(-1).downloadUrl, null);
});

test('a confirmed purchase unlocks the old bonus result on the same download click', async context => {
  const env = fixture(); context.after(env.cleanup); env.unlock();
  await env.click();
  assert.deepEqual(env.navigations, [downloadUrl]);
  assert.equal(env.purchases.length, 0);
  assert.equal(env.link.href, downloadUrl);
  assert.equal(env.link.textContent, 'Download');
  assert.equal(env.player.getAttribute('controlslist'), null);
  assert.equal(env.states.at(-1).downloadLocked, false);
  assert.equal(env.states.at(-1).mediaUrl, mediaUrl);
  assert.equal(env.requests.length, 1, 'unlock performs only the entitlement read, no generation or debit');
});

test('publishing a verified unlock may rebind the UI without canceling the requested download', async context => {
  let env;
  env = fixture({ onState: state => { if (!state.downloadLocked) env.cleanup(); } });
  context.after(env.cleanup); env.unlock(); await env.click();
  assert.deepEqual(env.navigations, [downloadUrl]);
  assert.equal(env.purchases.length, 0);
});

test('focus and payment verification refresh an old bonus result without requiring a second purchase', async context => {
  const env = fixture(); context.after(env.cleanup);
  env.eventTarget.dispatchEvent(new Event('focus')); await flush();
  assert.equal(env.states.at(-1).downloadLocked, true);
  env.unlock(); env.eventTarget.dispatchEvent(new Event('seedance:payment-verified')); await flush();
  assert.equal(env.states.at(-1).downloadLocked, false);
  assert.deepEqual(env.navigations, []); assert.deepEqual(env.purchases, []);
  env.cleanup(); const count = env.requests.length;
  env.eventTarget.dispatchEvent(new Event('focus')); await flush();
  assert.equal(env.requests.length, count);
});

for (const invalid of [null, 'https://provider.test/raw.mp4', `https://other.test/api/creations/media?id=${id}&download=1`, `${mediaUrl}&download=0`, `${downloadUrl.replace(id, '00000000-0000-4000-8000-000000000000')}`]) {
  test(`a bonus cannot unlock from an unverified download URL: ${invalid}`, async context => {
    const env = fixture({ fetchImpl: async () => Response.json({ item: { downloadLocked: false, downloadUrl: invalid } }) });
    context.after(env.cleanup); await env.click();
    assert.equal(env.states.at(-1).downloadLocked, true);
    assert.equal(env.purchases.length, 1); assert.deepEqual(env.navigations, []);
  });
}

test('failed entitlement lookup cannot expose the provider URL or unlock downloads', async context => {
  const env = fixture({ fetchImpl: async () => { throw new Error('offline'); } });
  context.after(env.cleanup); await env.click();
  assert.equal(env.states.at(-1).downloadLocked, true);
  assert.deepEqual(env.navigations, []); assert.equal(env.purchases.length, 1);
});

test('legacy paid results keep their direct download and do not perform entitlement requests', async context => {
  const env = fixture({ bonusVideo: false, downloadLocked: false, downloadUrl: 'https://provider.test/paid.mp4' });
  context.after(env.cleanup);
  assert.equal(env.link.href, 'https://provider.test/paid.mp4');
  assert.equal((await env.click()).defaultPrevented, false);
  env.eventTarget.dispatchEvent(new Event('focus')); await flush();
  assert.deepEqual(env.requests, []); assert.deepEqual(env.purchases, []);
});

test('React icon actions can retain their children while their permission changes', async context => {
  const env = fixture({ updateLabel: false, locale: 'zh' }); context.after(env.cleanup);
  assert.equal(env.link.textContent, 'Download');
  assert.equal(env.link.href, '/zh/checkout');
  env.unlock(); env.eventTarget.dispatchEvent(new Event('focus')); await flush();
  assert.equal(env.link.textContent, 'Download'); assert.equal(env.link.href, downloadUrl);
});
