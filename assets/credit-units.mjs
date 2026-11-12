// Public credit denomination. Database, API and provider accounting retain their
// existing internal units; only user-visible credit amounts pass through here.
export const CREDIT_DISPLAY_MULTIPLIER = 10;
export function toDisplayCredits(value) {
  const credits = Number(value);
  if (!Number.isSafeInteger(credits) || credits < 0 || !Number.isSafeInteger(credits * CREDIT_DISPLAY_MULTIPLIER)) {
    throw new RangeError('Invalid credit amount.');
  }
  return credits * CREDIT_DISPLAY_MULTIPLIER;
}
export function formatDisplayCredits(value, locale = 'en-US') {
  return toDisplayCredits(value).toLocaleString(locale);
}
