// Paid videos only. Guest generation continues to use its existing provider.
import { validPaidVideoInput } from '../app/paid-video-input.mjs';
export { validPaidVideoInput };
export const VGENV_WORKFLOW_ID = 'vgenv_v3_base_standard_768p';
export const VGENV_UPSCALE_WORKFLOW_ID = 'vgenv_v3_base_standard_768p_2x';
export function isVgenvWorkflow(workflowId) {
  return workflowId === VGENV_WORKFLOW_ID || workflowId === VGENV_UPSCALE_WORKFLOW_ID;
}
const ORIGIN = 'https://api.vgenv.com';

function failure({ ambiguous = false, retriable = false, providerStatus, code = 'VGENV_PROVIDER_ERROR' } = {}) {
  return Object.assign(new Error('Video provider request could not be completed.'), { code, ambiguous, retriable, providerStatus, status: 502 });
}

export function buildVgenvVideoRequest(payload) {
  const urls = payload.referenceImageUrls ?? [];
  const mode = payload.inputMode ?? (urls.length ? 'reference' : 'text');
  if (!Number.isInteger(payload.duration) || payload.duration < 4 || payload.duration > 15
    || !['768p', '1080p'].includes(payload.resolution) || Object.hasOwn(payload, 'upscale')
    || !['16:9', '9:16', '1:1'].includes(payload.aspectRatio)
    || typeof payload.prompt !== 'string' || [...payload.prompt.trim()].length < 5 || payload.prompt.length > 10000
    || !Array.isArray(urls) || !validPaidVideoInput(mode, urls.length)
    || (payload.resolution === '1080p' && mode === 'frames' && urls.length > 1)
    || urls.some(url => typeof url !== 'string' || !/^(https:\/\/|data:image\/(png|jpeg|webp);base64,)/.test(url))) {
    throw failure({ code: 'VGENV_INPUT_ERROR' });
  }
  const images = urls.map(url => ({ type: 'image_url', image_url: { url } }));
  return {
    model: 'base', tier: 'standard', resolution: '768p', upscale: payload.resolution === '1080p' ? '2x' : 'none', combat_enhancement: false, turbo: false,
    prompt: payload.prompt.trim(), duration: payload.duration, aspect_ratio: payload.aspectRatio,
    prompt_optimization: { mode: payload.optimizePrompt === false ? 'raw' : 'enhance' },
    ...(mode === 'reference' ? { reference_images: images } : {}),
    ...(mode === 'frames' ? { frame_images: images.map((image, index) => ({ ...image, frame_type: index ? 'last_frame' : 'first_frame' })) } : {}),
  };
}

async function call(path, { apiKey, fetchImpl = fetch, body, localTaskId } = {}) {
  if (!apiKey?.trim() || /[\r\n]/.test(apiKey)) throw failure({ code: 'VGENV_CONFIGURATION_ERROR' });
  let response;
  try {
    response = await fetchImpl(`${ORIGIN}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${apiKey.trim()}`, accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json', 'Idempotency-Key': localTaskId } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(30000),
    });
  } catch { throw failure({ ambiguous: Boolean(body), retriable: !body }); }
  if (!response.ok) throw failure({ providerStatus: response.status, ambiguous: Boolean(body) && response.status >= 500,
    retriable: !body && (response.status === 429 || response.status >= 500 || [401, 403].includes(response.status)) });
  try { return await response.json(); } catch { throw failure({ ambiguous: Boolean(body), retriable: !body }); }
}

export async function submitVgenvVideoTask(payload, options) {
  if (!options.localTaskId) throw failure({ code: 'VGENV_INPUT_ERROR' });
  const body = buildVgenvVideoRequest(payload);
  // Retrying with the identical key and body recovers the same provider job.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await call('/v3/videos', { ...options, body });
      if (typeof result.id !== 'string' || !/^[\w-]{1,200}$/.test(result.id)) throw failure({ ambiguous: true });
      return { providerTaskId: result.id };
    } catch (error) { if (!error.ambiguous || attempt === 1) throw error; }
  }
}

export async function queryVgenvVideoTask(id, options) {
  if (!/^[\w-]{1,200}$/.test(id)) throw failure();
  const result = await call(`/v3/videos/${encodeURIComponent(id)}`, options);
  if (result.status === 'succeeded') {
    if (typeof result.output?.url !== 'string' || !result.output.url.startsWith('https://')) throw failure({ retriable: true });
    return { status: 'succeeded', terminal: true, videoUrl: result.output.url };
  }
  if (['failed', 'cancelled'].includes(result.status)) return { status: 'failed', terminal: true, freeCostRefundable: true };
  const status = result.status === 'running' ? 'running' : ['preparing', 'queued'].includes(result.status) ? 'queued' : 'unknown';
  return { status, terminal: false,
    ...(typeof result.progress === 'number' && Number.isFinite(result.progress) ? { progress: Math.max(0, Math.min(100, result.progress)) } : {}),
    retryAfterSeconds: 5 };
}
