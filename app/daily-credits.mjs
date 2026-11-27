const DAY_MS = 24 * 60 * 60 * 1000;
const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000;

export function creditDebitPreview(credits, cost, paidOnly = false) {
  const hasBonus = Number.isSafeInteger(credits?.bonusRemaining) && credits.bonusRemaining >= 0;
  const dailyRemaining = credits?.dailyRemaining ?? (hasBonus ? 0 : undefined);
  if (!credits || !Number.isSafeInteger(dailyRemaining) || dailyRemaining < 0
    || !Number.isSafeInteger(credits.paidRemaining) || credits.paidRemaining < 0
    || !Number.isSafeInteger(cost) || cost < 0) return null;
  const daily = paidOnly ? 0 : Math.min(dailyRemaining, cost);
  const bonus = paidOnly || !hasBonus || cost !== 5 || daily !== 0 || credits.bonusRemaining < cost ? 0 : cost;
  const paid = cost - daily - bonus;
  return { daily, paid, dailyAfter: dailyRemaining - daily,
    ...(hasBonus ? { bonus, bonusAfter: credits.bonusRemaining - bonus } : {}),
    paidAfter: Math.max(0, credits.paidRemaining - paid), insufficient: paid > credits.paidRemaining };
}

export function millisecondsUntilBonusExpiry(credits, now = Date.now()) {
  const expiresAt = credits?.bonusExpiresAt;
  return Number.isSafeInteger(expiresAt) && expiresAt > now && credits?.bonusRemaining > 0
    ? Math.min(2147483647, expiresAt - now + 1000) : null;
}

export function verifiedCheckoutStatus(checkout, sessionId, orders = []) {
  if (checkout === 'cancelled') return 'cancelled';
  if (checkout !== 'success') return null;
  const order = sessionId && orders.find(order => order.sessionId === sessionId);
  return order?.status === 'paid' ? 'paid' : order?.status === 'reversed' ? 'reversed' : 'pending';
}

export function millisecondsUntilCreditReset(now = Date.now()) {
  return DAY_MS - ((now + BEIJING_OFFSET_MS) % DAY_MS) + 1000;
}

export function formatCreditResetTime({ now = Date.now(), locale = 'en', timeZone } = {}) {
  const nextReset = new Date(now + millisecondsUntilCreditReset(now) - 1000);
  return new Intl.DateTimeFormat(locale, {
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short', timeZone,
  }).format(nextReset);
}
