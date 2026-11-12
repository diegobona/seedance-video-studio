import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVgenvVideoRequest, submitVgenvVideoTask, queryVgenvVideoTask } from '../scripts/vgenv-video.mjs';

const payload = { prompt: 'A person walks across the lawn.', duration: 4, resolution: '768p', aspectRatio: '16:9', inputMode: 'text' };
test('1080p output uses standard 768p plus 2x for every duration and aspect ratio', () => {
  for (let duration = 4; duration <= 15; duration++) for (const aspectRatio of ['16:9', '9:16', '1:1']) {
    const body = buildVgenvVideoRequest({ ...payload, resolution: '1080p', duration, aspectRatio });
    assert.equal(body.model, 'base'); assert.equal(body.tier, 'standard');
    assert.equal(body.resolution, '768p'); assert.equal(body.upscale, '2x');
    assert.equal(body.duration, duration); assert.equal(body.aspect_ratio, aspectRatio);
  }
});
test('enhanced output accepts references and first frame; unsupported last frame and forged upscale fail closed', () => {
  const enhanced = { ...payload, resolution: '1080p' };
  const images = Array.from({ length: 9 }, (_, i) => `https://example.com/${i}.png`);
  assert.equal(buildVgenvVideoRequest({ ...enhanced, inputMode: 'reference', referenceImageUrls: images }).reference_images.length, 9);
  assert.equal(buildVgenvVideoRequest({ ...enhanced, inputMode: 'frames', referenceImageUrls: images.slice(0, 1) }).frame_images[0].frame_type, 'first_frame');
  assert.throws(() => buildVgenvVideoRequest({ ...enhanced, inputMode: 'frames', referenceImageUrls: images.slice(0, 2) }));
  for (const change of [{ resolution: '4k' }, { upscale: '2x' }, { upscale: 'none' }, { upscale: null }]) {
    assert.throws(() => buildVgenvVideoRequest({ ...payload, ...change }));
  }
});
test('paid settings are fixed, every integer 4–15 is accepted, optimization defaults on even for long prompts', () => {
  for (let duration = 4; duration <= 15; duration++) {
    const body = buildVgenvVideoRequest({ ...payload, duration, prompt: 'A detailed scene. '.repeat(100), tier: 'quality', turbo: true });
    assert.equal(body.duration, duration);
    assert.equal(body.model, 'base'); assert.equal(body.tier, 'standard');
    assert.equal(body.resolution, '768p'); assert.equal(body.upscale, 'none');
    assert.equal(body.combat_enhancement, false); assert.equal(body.turbo, false);
    assert.deepEqual(body.prompt_optimization, { mode: 'enhance' });
  }
  assert.equal(buildVgenvVideoRequest({ ...payload, optimizePrompt: false }).prompt_optimization.mode, 'raw');
  for (const duration of [3, 16, 4.5]) assert.throws(() => buildVgenvVideoRequest({ ...payload, duration }));
});
test('image references and frame roles stay separate; last frame is optional', () => {
  const images = Array.from({ length: 9 }, (_, i) => `https://example.com/${i}.png`);
  const body = buildVgenvVideoRequest({ ...payload, inputMode: 'reference', referenceImageUrls: images });
  assert.equal(body.reference_images.length, 9); assert.equal(body.frame_images, undefined);
  for (const count of [1, 2]) {
    const frames = buildVgenvVideoRequest({ ...payload, inputMode: 'frames', referenceImageUrls: images.slice(0, count) });
    assert.equal(frames.frame_images[0].frame_type, 'first_frame');
    if (count === 2) assert.equal(frames.frame_images[1].frame_type, 'last_frame');
    assert.equal(frames.reference_images, undefined);
  }
  for (const [inputMode, count] of [['text', 1], ['reference', 0], ['reference', 10], ['frames', 0], ['frames', 3]]) {
    assert.throws(() => buildVgenvVideoRequest({ ...payload, inputMode, referenceImageUrls: Array(count).fill(images[0]) }));
  }
});
test('submission sends one stable idempotency key and uses top-level provider id', async () => {
  const result = await submitVgenvVideoTask(payload, { apiKey: 'test-secret', localTaskId: 'local-123', fetchImpl: async (url, options) => {
    assert.equal(url, 'https://api.vgenv.com/v3/videos');
    assert.equal(options.headers['Idempotency-Key'], 'local-123');
    assert.equal(options.headers.Authorization, 'Bearer test-secret');
    return Response.json({ id: 'job_123', status: 'preparing' }, { status: 202 });
  } });
  assert.deepEqual(result, { providerTaskId: 'job_123' });
});
test('progress is real provider percentage, terminal state is authoritative', async () => {
  const query = body => queryVgenvVideoTask('job_123', { apiKey: 'test-secret', fetchImpl: async () => Response.json(body) });
  assert.deepEqual(await query({ status: 'running', progress: 42 }), { status: 'running', terminal: false, progress: 42, retryAfterSeconds: 5 });
  assert.equal((await query({ status: 'preparing', progress: 100 })).terminal, false);
  assert.equal((await query({ status: 'running', progress: '50' })).progress, undefined);
  assert.equal((await query({ status: 'cancelled' })).status, 'failed');
  assert.equal((await query({ status: 'succeeded', output: { url: 'https://example.com/out.mp4' } })).videoUrl, 'https://example.com/out.mp4');
});
