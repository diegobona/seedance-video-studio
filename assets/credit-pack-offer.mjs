const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
// Friday at 00:00 UTC, anchored to the original campaign boundary.
const RESET_ANCHOR = Date.UTC(2026, 10, 20);

export function nextCreditOfferReset(now) {
  return RESET_ANCHOR + (Math.floor((now - RESET_ANCHOR) / WEEK_MS) + 1) * WEEK_MS;
}

export function promoSnapshot(now, endsAt = nextCreditOfferReset(now)) {
  const valid = Number.isFinite(now) && Number.isFinite(endsAt);
  const total = valid ? Math.max(0, Math.ceil((endsAt - now) / 1000)) : 0;
  const pad = value => String(value).padStart(2, '0');
  return {
    active: valid && now < endsAt,
    days: pad(Math.floor(total / 86400)), hours: pad(Math.floor(total % 86400 / 3600)),
    minutes: pad(Math.floor(total % 3600 / 60)), seconds: pad(total % 60),
  };
}

// Legacy callers can inject a trusted clock. The default never trusts device time.
export function createCreditOfferClock({ now = () => NaN } = {}) {
  return () => promoSnapshot(now());
}

/** Server time is the only wall-clock source; performance measures elapsed time. */
export function subscribeCreditSale(onChange, {
  fetchImpl = globalThis.fetch,
  monotonicNow = () => globalThis.performance.now(),
  eventTarget = globalThis.window,
  documentTarget = globalThis.document,
  setIntervalImpl = globalThis.setInterval,
  clearIntervalImpl = globalThis.clearInterval,
  setTimeoutImpl = globalThis.setTimeout,
  clearTimeoutImpl = globalThis.clearTimeout,
  timeoutMs = 5000,
} = {}) {
  let stopped = false, pending = false, refreshAgain = false, interval;
  let anchor = null, latestNow = -Infinity, cancelRequest;
  const unknown = () => ({ ...promoSnapshot(NaN), synced: false, endsAt: null });
  const stopTicks = () => {
    if (interval !== undefined) clearIntervalImpl(interval);
    interval = undefined;
  };
  const update = () => {
    if (stopped || !anchor) return;
    latestNow = Math.max(latestNow, anchor.serverNow + Math.max(0, monotonicNow() - anchor.elapsed));
    const endsAt = nextCreditOfferReset(latestNow);
    onChange({ ...promoSnapshot(latestNow, endsAt), synced: true, endsAt });
  };
  const refresh = async () => {
    if (stopped || pending) return;
    pending = true;
    // Recheck after focus/sleep: performance.now can pause during OS sleep.
    update();
    stopTicks();
    anchor = null;
    onChange(unknown());
    const controller = new AbortController();
    let timeout;
    try {
      const requestedAt = monotonicNow();
      if (!Number.isFinite(requestedAt)) throw new Error('Monotonic clock unavailable');
      const cancelled = new Promise((_, reject) => {
        cancelRequest = () => { controller.abort(); reject(new Error('Promotion request cancelled')); };
        timeout = setTimeoutImpl(cancelRequest, timeoutMs);
      });
      const request = (async () => {
        const response = await fetchImpl('/api/credit-promotion', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('Promotion time unavailable');
        return response.json();
      })();
      const data = await Promise.race([request, cancelled]);
      if (stopped || refreshAgain) return;
      if (!data || !Number.isFinite(data.serverNow) || data.serverNow < 0 ||
          data.endsAt !== nextCreditOfferReset(data.serverNow) || data.active !== true) {
        throw new Error('Invalid promotion time');
      }
      const elapsed = monotonicNow();
      if (!Number.isFinite(elapsed)) throw new Error('Monotonic clock unavailable');
      // Include request transit time when the response straddles a reset.
      anchor = { serverNow: Math.max(latestNow, data.serverNow + Math.max(0, elapsed - requestedAt)), elapsed };
      update();
      if (!stopped) interval = setIntervalImpl(update, 1000);
    } catch {
      // Leave the discount visible until the server clock is available.
      if (!stopped) onChange(unknown());
    } finally {
      if (timeout !== undefined) clearTimeoutImpl(timeout);
      cancelRequest = undefined;
      pending = false;
      if (refreshAgain && !stopped) {
        refreshAgain = false;
        resume();
      }
    }
  };
  const resume = () => {
    if (stopped) return;
    if (pending) {
      refreshAgain = true;
      cancelRequest?.();
      return;
    }
    void refresh().catch(() => {});
  };
  const visibility = () => { if (documentTarget?.visibilityState === 'visible') resume(); };
  eventTarget?.addEventListener('pageshow', resume);
  eventTarget?.addEventListener('focus', resume);
  documentTarget?.addEventListener('visibilitychange', visibility);
  resume();
  return () => {
    if (stopped) return;
    stopped = true;
    stopTicks();
    cancelRequest?.();
    eventTarget?.removeEventListener('pageshow', resume);
    eventTarget?.removeEventListener('focus', resume);
    documentTarget?.removeEventListener('visibilitychange', visibility);
  };
}

export function subscribeCreditOfferCountdown(onChange, options = {}) {
  if (!options.now) return subscribeCreditSale(onChange, options);
  const { now, eventTarget = globalThis.window, setIntervalImpl = globalThis.setInterval, clearIntervalImpl = globalThis.clearInterval } = options;
  let stopped = false;
  const update = () => { if (!stopped) onChange(promoSnapshot(now())); };
  update();
  const timer = setIntervalImpl(update, 1000);
  eventTarget?.addEventListener('pageshow', update);
  eventTarget?.addEventListener('focus', update);
  return () => {
    stopped = true;
    clearIntervalImpl(timer);
    eventTarget?.removeEventListener('pageshow', update);
    eventTarget?.removeEventListener('focus', update);
  };
}

const mountedSales = new WeakMap();
function elements(root, selector) {
  const descendants = [...root.querySelectorAll(selector)];
  if (root.matches?.(selector)) descendants.unshift(root);
  return descendants;
}

/** Replacing a mount on the same root cancels its previous timer and request. */
export function mountCreditSale(root, options = {}) {
  mountedSales.get(root)?.();
  const banners = elements(root, '[data-credit-sale]');
  if (!banners.length) return () => {};
  const unsubscribe = subscribeCreditSale(state => {
    const showClock = state.synced && state.active;
    banners.forEach(sale => {
      sale.querySelectorAll('[data-promo-clock]').forEach(node => { node.hidden = !showClock; });
      const countdown = sale.dataset.locale === 'zh'
        ? `${state.days}天 ${state.hours}时 ${state.minutes}分 ${state.seconds}秒`
        : `${state.days}d ${state.hours}h ${state.minutes}m ${state.seconds}s`;
      sale.querySelectorAll('[data-promo-countdown]').forEach(node => {
        node.textContent = showClock ? countdown : '';
      });
    });
  }, options);
  const stop = () => {
    unsubscribe();
    if (mountedSales.get(root) === stop) mountedSales.delete(root);
  };
  mountedSales.set(root, stop);
  return stop;
}

export function renderCreditSale(locale = 'en') {
  const zh = locale === 'zh';
  const discount = zh ? '五折' : '50% OFF';
  const reset = zh ? '距每周五北京时间 08:00 重置计时' : 'Timer resets Fridays at 00:00 UTC';
  return `<div class="credit-sale" data-credit-sale data-locale="${zh ? 'zh' : 'en'}">
    <strong>${discount}</strong>
    <span class="credit-sale-clock" data-promo-clock hidden><span role="timer" aria-label="${reset}" title="${reset}" data-promo-countdown></span></span>
  </div>`;
}

// Retain old entry points without restoring a local-device clock or per-card timer.
export function startPromotionClock(root, _endsAt, _snapshot) { return mountCreditSale(root); }
export function renderPromotion() { return renderCreditSale(); }
export function promotionBootstrap() {
  return "import('/assets/credit-pack-offer.mjs').then(({mountCreditSale})=>{window.__creditPromoStop?.();window.__creditPromoStop=mountCreditSale(document);}).catch(()=>{});";
}
