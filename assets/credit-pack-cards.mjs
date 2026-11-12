import { CREDIT_PACKS, creditPackValue } from './credit-packs.mjs';
import { formatDisplayCredits } from './credit-units.mjs';

export function creditPackPurchaseCopy(pack, locale = 'en') {
  const credits = formatDisplayCredits(pack.credits), price = creditPackValue(pack).price;
  return locale === 'zh'
    ? { label: '购买积分', ariaLabel: `购买积分 — ${pack.name}：${credits} 积分 · US$${price}` }
    : { label: 'Buy credits', ariaLabel: `Buy credits — ${pack.name}: ${credits} credits · US$${price}` };
}

export function renderCreditPackCard(pack, locale = 'en', { purchaseButton = false, detailsOnly = false } = {}) {
  const text = (en, zh) => locale === 'zh' ? zh : en;
  const value = creditPackValue(pack), tier = CREDIT_PACKS.indexOf(pack);
  const content = `<div class="credit-tier-heading"><h2>${pack.name}</h2>${pack.id === 'creator' ? `<span class="credit-tier-tag">${text('Recommended', '推荐')}</span>` : ''}</div>
 <div class="credit-tier-pricing"><strong><span class="credit-tier-currency">US$</span>${value.price}</strong><span>${text('One-time purchase', '一次性购买')}</span></div>
 <p class="credit-tier-credits"><strong>${formatDisplayCredits(pack.credits)}</strong><span>${text('credits', '积分')}</span></p>
 <p class="credit-tier-output">${text(`About ${pack.videoCount} videos at 5s · 768P`, `约 ${pack.videoCount} 条 5 秒视频 · 768P`)}</p>`;
  if (detailsOnly) return content;
  const copy = creditPackPurchaseCopy(pack, locale);
  const action = purchaseButton
    ? `<button type="button" class="credit-tier-buy" data-credit-pack-buy data-pack-id="${pack.id}" aria-label="${copy.ariaLabel}">${copy.label}</button>`
    : `<a class="credit-tier-buy" href="${locale === 'zh' ? '/zh' : ''}/checkout?pack=${pack.id}&amp;purchase=1" data-credit-pack-buy data-pack-id="${pack.id}" aria-label="${copy.ariaLabel}" target="_blank" rel="noopener noreferrer">${copy.label}</a>`;
  return `<article class="credit-tier credit-tier-${tier}" data-credit-pack-card data-pack-id="${pack.id}">${content}${action}</article>`;
}

export function renderPricingPack(pack, locale = 'en', options = {}) {
  return renderCreditPackCard(pack, locale, options);
}

export function creditPackFootnote(locale = 'en') {
  return locale === 'zh'
    ? '视频数量按 5 秒、768P 估算。积分消耗随时长和分辨率变化，生成前会显示具体费用。'
    : 'Video estimates use 5-second videos at 768P. Credit usage varies by duration and resolution and is shown before generation.';
}

export function creditPackTerms(locale = 'en') {
  return locale === 'zh' ? '永久有效。无需订阅。一次性购买。' : 'Never expires. No subscription. One-time purchase.';
}
