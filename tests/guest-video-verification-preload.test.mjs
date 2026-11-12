import assert from 'node:assert/strict';
import test from 'node:test';

test('preload downloads once without issuing a challenge, and retries after a failed download', async () => {
  const verification = await import('../app/guest-video-verification.mjs');
  assert.equal(typeof verification.preloadGuestVideoVerification, 'function');
  const previousDocument = globalThis.document;
  const previousApi = globalThis.turnstile;
  const scripts = [];
  globalThis.document = {
    createElement(tag) { assert.equal(tag, 'script'); return { remove() {} }; },
    head: { append(script) { scripts.push(script); } },
  };
  delete globalThis.turnstile;
  try {
    const first = verification.preloadGuestVideoVerification();
    const parallel = verification.preloadGuestVideoVerification();
    assert.equal(scripts.length, 1);
    assert.match(scripts[0].src, /render=explicit$/);
    scripts[0].onerror();
    assert.equal(await first, false);
    assert.equal(await parallel, false);
    const retry = verification.preloadGuestVideoVerification();
    assert.equal(scripts.length, 2);
    globalThis.turnstile = { render() { assert.fail('preloading must not create a challenge or token'); } };
    scripts[1].onload();
    assert.equal(await retry, true);
    assert.equal(await verification.preloadGuestVideoVerification(), true);
    assert.equal(scripts.length, 2);
  } finally {
    globalThis.document = previousDocument;
    globalThis.turnstile = previousApi;
  }
});
