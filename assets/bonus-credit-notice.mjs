import { CREDIT_DISPLAY_MULTIPLIER, toDisplayCredits } from './credit-units.mjs';

const DAY_MS = 86400000;

export function bonusCreditNotice(credits, locale = 'en', now = Date.now()) {
  const remainingMs = credits?.bonusExpiresAt - now;
  if (!(credits?.authenticated === true && Number.isSafeInteger(credits.bonusRemaining)
    && credits.bonusRemaining > 0 && Number.isSafeInteger(credits.bonusRemaining * CREDIT_DISPLAY_MULTIPLIER)
    && Number.isSafeInteger(credits.bonusExpiresAt) && remainingMs > 0)) return null;
  const days = Math.ceil(remainingMs / DAY_MS), count = toDisplayCredits(credits.bonusRemaining);
  return {
    text: locale.startsWith('zh') ? `还有 ${count} 赠送积分 · ${days} 天后过期`
      : `${count} bonus credits left · Expires in ${days} ${days === 1 ? 'day' : 'days'}`,
    nextUpdateIn: Math.max(1, remainingMs - (days - 1) * DAY_MS),
  };
}

// Account data must confirm both the balance and its expiry before showing a gift.
export function createBonusCreditNotice({
  anchor, id, className = 'credit-bonus-notice', locale = 'en',
  nowImpl = Date.now, setTimeoutImpl = globalThis.setTimeout,
  clearTimeoutImpl = globalThis.clearTimeout,
} = {}) {
  let credits = null, element = null, timer = null, destroyed = false;

  function render() {
    if (timer !== null) clearTimeoutImpl(timer);
    timer = null;
    const notice = destroyed ? null : bonusCreditNotice(credits, locale, nowImpl());
    if (!notice || !anchor?.parentNode) {
      element?.remove();
      element = null;
      return;
    }
    if (!element) {
      element = anchor.ownerDocument.createElement('p');
      element.className = className;
      if (id) element.id = id;
      anchor.after(element);
    }
    element.textContent = notice.text;
    // Refresh on the next displayed-day boundary, including the exact expiry.
    timer = setTimeoutImpl(render, notice.nextUpdateIn);
    timer?.unref?.();
  }

  return {
    update(value) {
      if (destroyed) return;
      credits = value ? { authenticated: value.authenticated, bonusRemaining: value.bonusRemaining, bonusExpiresAt: value.bonusExpiresAt } : null;
      render();
    },
    destroy() {
      destroyed = true;
      credits = null;
      render();
    },
  };
}
