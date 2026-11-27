export const NEW_VIDEO_BONUS_CREDITS = 5;
export const MIN_VIDEO_CREDIT_COST = 4;
// Explicitly supported rates; adding models/resolutions requires a reviewed rate.
// Retail rates are 10/16 displayed credits per second. Keep integer ratios
// and round task totals up to a ledger credit (10 displayed credits).
// Supplier cost reference: CNY .03/.05 per second; retail need not track that ratio.
const STANDARD_RATE = Object.freeze({ numerator: 1, denominator: 1 });
const UPSCALED_RATE = Object.freeze({ numerator: 8, denominator: 5 });
const DISPLAY_MODEL_RATES = Object.freeze({ '768p': STANDARD_RATE, '1080p': UPSCALED_RATE });
const VIDEO_RATES = Object.freeze({
  'seedance-2-5': DISPLAY_MODEL_RATES,
  'minimax-h3': DISPLAY_MODEL_RATES,
  'vgenv_v3_base_standard_768p': Object.freeze({ '768p': STANDARD_RATE }),
  'vgenv_v3_base_standard_768p_2x': Object.freeze({ '1080p': UPSCALED_RATE }),
});
export function videoCreditCost({ duration, resolution = '768p', model = 'seedance-2-5' }) {
  const rates = Object.hasOwn(VIDEO_RATES, model) ? VIDEO_RATES[model] : undefined;
  const rate = rates && Object.hasOwn(rates, resolution) ? rates[resolution] : undefined;
  return rate && Number.isInteger(duration) && duration >= 4 && duration <= 15
    ? Math.ceil(duration * rate.numerator / rate.denominator) : null;
}

// Backend quotations use the trusted provider workflow, never a client model
// label. Unknown workflows require an explicit price before any credits move.
const WORKFLOW_PRICES = new Map([
  ['vgenv_v3_base_standard_768p', { model: 'vgenv_v3_base_standard_768p', resolution: '768p' }],
  ['vgenv_v3_base_standard_768p_2x', { model: 'vgenv_v3_base_standard_768p_2x', resolution: '1080p' }],
  ...['yir:minimax-h3:metaso:text-to-video', 'yir:minimax-h3:metaso:image-to-video',
    'seeapi:minimax-h3-max-turbo:text-to-video', 'seeapi:minimax-h3-max-turbo:image-to-video']
    .map(id => [id, { model: 'minimax-h3', resolution: '768p', durations: [5] }]),
  // Retained legacy workflows use their existing approved 768p tariff.
  ...['minimax_h3_lightx2v_no_pic', 'minimax_h3_image_audio_to_video_v2_15s', 'minimax_h3_zm_u24']
    .map(id => [id, { model: 'minimax-h3', resolution: '768p', durations: [5, 10, 15] }]),
]);
export function videoWorkflowCreditCost({ duration, resolution }, workflowId) {
  const price = WORKFLOW_PRICES.get(workflowId);
  if (!price || (resolution ?? '768p') !== price.resolution || price.durations && !price.durations.includes(duration)) return null;
  return videoCreditCost({ duration, resolution, model: price.model });
}
