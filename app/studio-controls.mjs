import { REGISTERED_FREE_CREDITS_ENABLED } from './credit-policy.mjs'
import { t, currentLocale } from './i18n.mjs';
import { guestDeviceHeaders } from '../assets/guest-device.mjs';
import { DEFAULT_IMAGE_MODEL, getImageModel, imageSizeForAspectRatio } from './image-models.mjs';
import { millisecondsUntilCreditReset, millisecondsUntilBonusExpiry, creditDebitPreview } from './daily-credits.mjs';
import { videoCreditCost } from './video-credit-pricing.mjs';
import { toDisplayCredits } from './credit-units.mjs';
export const IMAGE_EXAMPLE_PROMPTS = [
  "A cinematic portrait of a fashion designer in a sunlit studio, natural pose, editorial composition, warm rim light, premium magazine photography.",
  "A premium product photograph of a translucent citrus perfume bottle on pale stone, soft morning shadows, clean luxury campaign styling, 3:2 landscape composition.",
  "A whimsical editorial illustration of a tiny astronaut tending a rooftop garden at dusk, expressive pose, layered city depth, soft gouache texture and vivid accent colors."
];

export function applyPromptStructure(value = "") {
  const subject = String(value || "").trim();
  return [
    `Subject: ${subject}`,
    "Action: ",
    "Environment: ",
    "Composition: ",
    "Lighting: ",
    "Style: ",
    "Details to preserve: "
  ].join("\n").slice(0, 2500);
}

export function examplePromptAt(index = 0) {
  const parsed = Number(index);
  const safeIndex = Number.isSafeInteger(parsed) ? parsed : 0;
  const normalizedIndex = ((safeIndex % IMAGE_EXAMPLE_PROMPTS.length) + IMAGE_EXAMPLE_PROMPTS.length)
    % IMAGE_EXAMPLE_PROMPTS.length;
  return IMAGE_EXAMPLE_PROMPTS[normalizedIndex];
}

export function createExampleCarouselController({
  slides,
  dots,
  previousButton,
  nextButton,
  titleElement,
  descriptionElement,
  intervalMs = 5000,
  setIntervalImpl = globalThis.setInterval,
  clearIntervalImpl = globalThis.clearInterval
}) {
  const items = Array.from(slides || []);
  const indicators = Array.from(dots || []);
  const cleanups = [];
  let activeIndex = 0;
  let intervalId = null;
  let destroyed = false;

  function render(index) {
    if (!items.length || destroyed) return;
    activeIndex = ((index % items.length) + items.length) % items.length;
    items.forEach((slide, slideIndex) => {
      const active = slideIndex === activeIndex;
      slide.hidden = !active;
      slide.classList?.toggle("is-active", active);
    });
    indicators.forEach((dot, dotIndex) => {
      const active = dotIndex === activeIndex;
      dot.classList?.toggle("is-active", active);
      dot.setAttribute?.("aria-current", String(active));
    });
    const activeSlide = items[activeIndex];
    if (titleElement) titleElement.textContent = t(activeSlide.dataset?.title || "");
    if (descriptionElement) descriptionElement.textContent = t(activeSlide.dataset?.description || "");
  }

  function restartTimer() {
    if (intervalId !== null) clearIntervalImpl(intervalId);
    intervalId = items.length > 1
      ? setIntervalImpl(() => render(activeIndex + 1), intervalMs)
      : null;
  }

  function listen(target, listener) {
    if (!target?.addEventListener) return;
    target.addEventListener("click", listener);
    cleanups.push(() => target.removeEventListener("click", listener));
  }

  listen(previousButton, () => {
    render(activeIndex - 1);
    restartTimer();
  });
  listen(nextButton, () => {
    render(activeIndex + 1);
    restartTimer();
  });
  indicators.forEach((dot, index) => listen(dot, () => {
    render(index);
    restartTimer();
  }));

  render(0);
  restartTimer();

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (intervalId !== null) clearIntervalImpl(intervalId);
      while (cleanups.length) cleanups.pop()();
    }
  };
}

export function normalizeImageQuantity(value) {
  const quantity = Number(value);
  return Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 3 ? quantity : 1;
}

export function creditCostForQuantity(value, modelId = DEFAULT_IMAGE_MODEL) {
  return normalizeImageQuantity(value) * (getImageModel(modelId)?.creditCost ?? 1);
}

export function creditCostForDuration(value, resolution = '768p') {
  const duration = Number(value);
  return videoCreditCost({ duration, resolution }) ?? 5;
}

function normalizeCreditBalance(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : null;
}

export function projectedCreditBalance(balance, quantity) {
  const normalizedBalance = normalizeCreditBalance(balance);
  if (normalizedBalance === null) return null;
  return Math.max(0, normalizedBalance - creditCostForQuantity(quantity));
}

export function creditSummaryFor(balance, quantity) {
  const currentBalance = normalizeCreditBalance(balance);
  const cost = creditCostForQuantity(quantity);
  return creditSummaryForCost(currentBalance, cost);
}

function creditSummaryForCost(balance, cost) {
  const currentBalance = normalizeCreditBalance(balance);
  return {
    cost,
    currentBalance,
    projectedBalance: currentBalance === null ? null : Math.max(0, currentBalance - cost),
    insufficient: currentBalance !== null && currentBalance < cost
  };
}

export function createCreditSummaryController({
  container,
  costElement,
  currentBalanceElement,
  balanceLabelElement,
  debitElement,
  splitBalanceElement,
  purchaseNoticeElement,
  bonusNoticeController,
  getPaidOnly = () => false,
  getVideoCredits = () => false,
  getVideoLayout = getVideoCredits,
  quantityControl,
  additionalCostControls = [],
  getCost,
  getBalanceUrl = () => '/api/credits/balance',
  getContext = () => 'account',
  isGenerationPending = () => false,
  eventTarget = globalThis,
  fetchImpl = globalThis.fetch,
  setTimeoutImpl = globalThis.setTimeout,
  clearTimeoutImpl = globalThis.clearTimeout,
  nowImpl = Date.now,
  prepareControls = () => {},
  onBalanceLoaded = () => {},
  onChange = () => {}
}) {
  let balance = null;
  let creditBreakdown = null;
  let destroyed = false;
  let loadVersion = 0;
  let loadAbortController = null;
  let dailyResetTimer = null;
  let preview = true;
  const originalPurchaseChildren = purchaseNoticeElement ? [...purchaseNoticeElement.childNodes] : [];
  const purchaseLink = purchaseNoticeElement?.querySelector('a');

  function scheduleDailyReset() {
    if (dailyResetTimer !== null) clearTimeoutImpl(dailyResetTimer);
    const bonusDelay = millisecondsUntilBonusExpiry(creditBreakdown, nowImpl());
    const delays = [REGISTERED_FREE_CREDITS_ENABLED ? millisecondsUntilCreditReset(nowImpl()) : null, bonusDelay].filter(value => value !== null);
    if (!delays.length) return;
    dailyResetTimer = setTimeoutImpl(() => { void loadBalance(); }, Math.min(...delays));
    dailyResetTimer?.unref?.();
  }

  function invalidateLoad() {
    loadVersion += 1;
    loadAbortController?.abort();
    loadAbortController = null;
  }

  function render() {
    // Guest controls may fall back to an affordable quantity/duration. Compute
    // the cost only after that adjustment, using the real balance for limits.
    const videoCredits = getVideoCredits();
    const videoLayout = getVideoLayout();
    bonusNoticeController?.update(videoLayout ? creditBreakdown : null);
    const spendableBalance = videoCredits && getPaidOnly() ? normalizeCreditBalance(creditBreakdown?.paidRemaining) : balance;
    prepareControls(spendableBalance);
    const base = typeof getCost === "function"
      ? creditSummaryForCost(spendableBalance, getCost())
      : creditSummaryFor(spendableBalance, quantityControl?.value);
    const spendingBreakdown = creditBreakdown && !videoCredits ? { ...creditBreakdown, bonusRemaining: undefined } : creditBreakdown;
    const debit = creditDebitPreview(spendingBreakdown, base.cost, getPaidOnly());
    const summary = { ...base, insufficient: debit?.insufficient ?? base.insufficient,
      displayBalance: preview && !videoLayout ? base.projectedBalance : base.currentBalance, isPreview: preview && !videoLayout };
    const context = getContext();
    if (debitElement) {
      debitElement.hidden = videoLayout || !videoCredits || !debit || !Number.isSafeInteger(creditBreakdown?.bonusRemaining) || summary.insufficient;
      debitElement.textContent = debit
        ? videoCredits && Number.isSafeInteger(creditBreakdown?.bonusRemaining) ? t('Next generation: {bonus} video bonus + {paid} purchased credits.', { bonus:toDisplayCredits(debit.bonus), paid:toDisplayCredits(debit.paid) })
          : REGISTERED_FREE_CREDITS_ENABLED ? t('Next generation: {daily} daily + {paid} purchased credits.', {daily:toDisplayCredits(debit.daily),paid:toDisplayCredits(debit.paid)}) : t('Next generation: {paid} purchased credits.', {paid:toDisplayCredits(debit.paid)})
        : t('Loading credit breakdown…');
    }
    if (splitBalanceElement) {
      splitBalanceElement.hidden = videoLayout || !videoCredits || !Number.isSafeInteger(creditBreakdown?.bonusRemaining);
      splitBalanceElement.textContent = debit
        ? videoCredits && Number.isSafeInteger(creditBreakdown?.bonusRemaining) ? t('Balance: {bonus} video bonus · {paid} purchased credits', { bonus:toDisplayCredits(creditBreakdown.bonusRemaining),paid:toDisplayCredits(creditBreakdown.paidRemaining) })
          : REGISTERED_FREE_CREDITS_ENABLED ? t('Balance: {daily} daily · {paid} purchased', { daily:toDisplayCredits(creditBreakdown.dailyRemaining), paid:toDisplayCredits(creditBreakdown.paidRemaining) }) : t('Balance: {paid} purchased credits', { paid:toDisplayCredits(creditBreakdown.paidRemaining) })
        : t('Loading credit breakdown…');
    }
    const zh = currentLocale() === 'zh';
    const costLabel = container.querySelector?.('.credit-summary-cost > span');
    if (costLabel) costLabel.textContent = videoLayout ? zh ? '本次消耗' : 'Cost' : t('THIS GENERATION');
    if (balanceLabelElement) balanceLabelElement.textContent = videoLayout ? zh ? '可用' : 'Available' : t(summary.isPreview ? 'AFTER GENERATION' : 'REMAINING');
    if (context === 'guest-image') {
      const count = summary.cost;
      costElement.textContent = count === 1 ? t('1 free image') : t('{count} free images', { count });
      const remaining = summary.displayBalance;
      currentBalanceElement.textContent = remaining === null ? t('— images remaining')
        : remaining === 1 ? t('1 image remaining') : t('{count} images remaining', { count: remaining });
    } else if (context === 'guest-video') {
      costElement.textContent = t('{seconds} free seconds', { seconds: summary.cost });
      currentBalanceElement.textContent = summary.displayBalance === null ? t('— seconds remaining')
        : t('{seconds} seconds remaining', { seconds: summary.displayBalance });
    } else {
      costElement.textContent = t('{cost} credits', { cost: toDisplayCredits(summary.cost) });
      currentBalanceElement.textContent = summary.displayBalance === null ? t('— credits')
        : t('{cost} credits', { cost: toDisplayCredits(summary.displayBalance) });
    }
    // A running generation has already reserved its cost. That reservation is
    // not a failure; show warnings only once its result is available.
    const pending = isGenerationPending();
    if (purchaseNoticeElement) {
      purchaseNoticeElement.hidden = videoLayout || !summary.insufficient || pending;
      if (videoCredits && summary.insufficient) {
        const detail = purchaseNoticeElement.ownerDocument.createElement('span');
        detail.textContent = t('This video needs {cost} credits. Balance: {remaining}. Add {missing} credits to continue.', {
          cost:toDisplayCredits(summary.cost),remaining:toDisplayCredits(summary.currentBalance),missing:toDisplayCredits(summary.cost-summary.currentBalance),
        })+' ';
        purchaseNoticeElement.replaceChildren(detail,...(purchaseLink?[purchaseLink]:[]));
      } else purchaseNoticeElement.replaceChildren(...originalPurchaseChildren);
    }
    container.classList.toggle("is-insufficient", summary.insufficient && !pending);
    container.classList.toggle("is-exhausted", summary.currentBalance === 0 && !pending);
    onChange(summary);
  }

  function handleCreditsUpdated(event) {
    if ((event?.detail?.context ?? 'account') !== getContext()) return;
    invalidateLoad();
    balance = normalizeCreditBalance(event?.detail?.remaining);
    creditBreakdown = event?.detail;
    // Provider headers already include reservations, settlement or refunds.
    preview = false;
    render();
    if (debitElement || splitBalanceElement) void loadBalance();
  }

  function handleCostChanged(event) {
    if (event.currentTarget.disabled) return;
    preview = true;
    render();
  }

  function handleAuthChanged() {
    preview = true;
    onBalanceLoaded(null, null);
    balance = null;
    creditBreakdown = null;
    render();
    void loadBalance();
  }

  async function loadBalance() {
    invalidateLoad();
    const requestVersion = loadVersion;
    const abortController = new AbortController();
    loadAbortController = abortController;
    let loadedBalance = null;
    let loadedCredits = null;
    try {
      const response = await fetchImpl(getBalanceUrl(), {
        headers: await guestDeviceHeaders(),
        credentials: "same-origin",
        signal: abortController.signal
      });
      if (response.ok) {
        const payload = await response.json();
        loadedCredits = payload?.credits ?? null;
        loadedBalance = normalizeCreditBalance(payload?.credits?.remaining);
      }
    } catch {
      loadedBalance = null;
    }
    if (destroyed || requestVersion !== loadVersion) return;
    loadAbortController = null;
    balance = loadedBalance;
    creditBreakdown = loadedCredits;
    onBalanceLoaded(loadedBalance, loadedCredits);
    render();
    if (loadedBalance !== null) {
      if (dailyResetTimer !== null) clearTimeoutImpl(dailyResetTimer);
      dailyResetTimer = null;
      if (loadedCredits?.guest !== true || loadedCredits?.expiresDaily !== false) scheduleDailyReset();
    }
  }

  function handleFocus() { void loadBalance(); }

  quantityControl.addEventListener("change", handleCostChanged);
  additionalCostControls.forEach((control) => control.addEventListener("change", handleCostChanged));
  eventTarget.addEventListener("seedance:credits-updated", handleCreditsUpdated);
  eventTarget.addEventListener("seedance:auth-changed", handleAuthChanged);
  eventTarget.addEventListener("focus", handleFocus);
  eventTarget.addEventListener("seedance:payment-verified", handleFocus);
  render();

  return {
    refresh: render,
    beginGeneration({ reserved = false } = {}) {
      preview = !reserved;
      render();
    },
    reset() {
      invalidateLoad();
      preview = true;
      balance = null;
      creditBreakdown = null;
      render();
      return loadBalance();
    },
    loadBalance,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      invalidateLoad();
      if (dailyResetTimer !== null) clearTimeoutImpl(dailyResetTimer);
      bonusNoticeController?.destroy();
      quantityControl.removeEventListener("change", handleCostChanged);
      additionalCostControls.forEach((control) => control.removeEventListener("change", handleCostChanged));
      eventTarget.removeEventListener("seedance:credits-updated", handleCreditsUpdated);
      eventTarget.removeEventListener("seedance:auth-changed", handleAuthChanged);
      eventTarget.removeEventListener("focus", handleFocus);
      eventTarget.removeEventListener("seedance:payment-verified", handleFocus);
    }
  };
}

export function sizeForAspectRatio(value, modelId = DEFAULT_IMAGE_MODEL) {
  return imageSizeForAspectRatio(value, modelId);
}
