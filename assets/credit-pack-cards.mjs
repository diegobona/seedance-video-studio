import { CREDIT_PACKS, creditPackValue, creditPackBonusEstimate } from './credit-packs.mjs';
import { formatDisplayCredits } from './credit-units.mjs';

export function creditPackPurchaseCopy(pack, locale = 'en') {
  const credits = formatDisplayCredits(pack.credits), price = creditPackValue(pack).price;
  return locale === 'zh'
    ? { label: `购买 ${pack.name}`, ariaLabel: `购买 ${pack.name}：${credits} 积分 · US$${price}` }
    : { label: `Get ${pack.name}`, ariaLabel: `Get ${pack.name}: ${credits} credits · US$${price}` };
}

export function renderCreditPackFeatures(pack, locale = 'en') {
  const zh = locale === 'zh';
  const seconds = creditPackValue(pack).videoSeconds.toLocaleString('en-US');
  const items = zh ? [`${seconds} 秒视频（720P）`, '4–15 秒视频', '720P 与 1080P', '可商用', '积分永久有效']
    : [`${seconds} seconds at 720P`, '4s–15s videos', '720P & 1080P', 'Commercial use', 'Never expire'];
  return `<ul class="credit-tier-features">${items.map(item => `<li><span aria-hidden="true">✓</span>${item}</li>`).join('')}</ul>`;
}

export function renderCreditPackCard(pack, locale = 'en', { purchaseButton = false, detailsOnly = false, showFeatures = true } = {}) {
  const text = (en, zh) => locale === 'zh' ? zh : en;
  const value = creditPackValue(pack), tier = CREDIT_PACKS.indexOf(pack);
  const discounted = pack.originalAmount > pack.amount;
  const bonus = creditPackBonusEstimate(pack);
  const bonusLabel = bonus ? `<small class="credit-tier-bonus" title="${text('Approximate extra credits compared with Starter at the same spend. Included in the total.', '按相同金额与 Starter 比较，额外积分取约数，已包含在总积分中。')}"><svg class="credit-tier-bonus-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h18v4H3zM5 12v9h14v-9M12 8v13"/><path d="M12 8H8a3 3 0 1 1 3-3l1 3Zm0 0h4a3 3 0 1 0-3-3l-1 3Z"/></svg><span>${text(`Includes ≈ ${bonus.toLocaleString('en-US')} bonus`, `内含约 ${bonus.toLocaleString('en-US')} 赠送积分`)}</span></small>` : '';
  const content = `<div class="credit-tier-badges">${discounted ? '<span class="credit-tier-sale">50% OFF</span>' : ''}${pack.id === 'creator' ? `<span class="credit-tier-tag">★ ${text('MOST POPULAR', '最受欢迎')}</span>` : ''}</div>
 <div class="credit-tier-heading"><h2>${pack.name}</h2></div>
 <div class="credit-tier-pricing">${discounted ? `<del title="${text('Reference price', '参考价')}">$${value.originalPrice}</del>` : ''}<strong><span class="credit-tier-currency">$</span>${value.price}</strong></div>
 <p class="credit-tier-credits"><span class="credit-tier-total"><strong>${formatDisplayCredits(pack.credits)}</strong><span>${text('credits', '积分')}</span></span>${bonusLabel}</p>
 <p class="credit-tier-output">${text(`≈ ${pack.videoCount} × 5s videos · 720P`, `≈ ${pack.videoCount} 条 × 5 秒视频 · 720P`)}</p>`;
  if (detailsOnly) return content;
  const copy = creditPackPurchaseCopy(pack, locale);
  const action = purchaseButton
    ? `<button type="button" class="credit-tier-buy" data-credit-pack-buy data-pack-id="${pack.id}" aria-label="${copy.ariaLabel}">${copy.label}</button>`
    : `<a class="credit-tier-buy" href="${locale === 'zh' ? '/zh' : ''}/checkout?pack=${pack.id}&amp;purchase=1" data-credit-pack-buy data-pack-id="${pack.id}" aria-label="${copy.ariaLabel}" target="_blank" rel="noopener noreferrer">${copy.label}</a>`;
  return `<article class="credit-tier credit-tier-${tier}" data-credit-pack-card data-pack-id="${pack.id}">${content}${action}${showFeatures ? renderCreditPackFeatures(pack,locale) : ''}</article>`;
}

export function renderPricingPack(pack, locale = 'en', options = {}) {
  return renderCreditPackCard(pack, locale, options);
}

export function creditPackFootnote(locale = 'en') {
  return locale === 'zh'
    ? '视频数量按 5 秒、720P 估算。积分消耗随时长和分辨率变化，生成前会显示具体费用。'
    : 'Video estimates use 5-second videos at 720P. Credit usage varies by duration and resolution and is shown before generation.';
}

export function creditPackTerms(locale = 'en') {
  return locale === 'zh' ? '一次性付款。购买积分永久有效。无需订阅。' : 'One-time payment. Purchased credits never expire. No subscription.';
}
