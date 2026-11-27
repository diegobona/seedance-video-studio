import { CREDIT_PACKS, creditPackValue } from './credit-packs.mjs';
import { formatDisplayCredits } from './credit-units.mjs';
import { creditPackPurchaseCopy } from './credit-pack-cards.mjs';

export function renderHomeCreditPacks(locale = 'en') {
  const zh = locale === 'zh', prefix = zh ? '/zh' : '';
  const cards = CREDIT_PACKS.map(pack => {
    const value = creditPackValue(pack), copy = creditPackPurchaseCopy(pack, locale);
    const discounted = pack.originalAmount > pack.amount;
    return `<article class="home-pack${pack.popular ? ' home-pack-popular' : ''}" data-credit-pack-card data-pack-id="${pack.id}">
      <div class="home-pack-heading">${discounted ? '<span class="home-pack-sale">50% OFF</span>' : ''}<h3>${pack.name}</h3>${pack.popular ? `<span class="home-pack-popular-label">${zh ? '最受欢迎' : 'MOST POPULAR'}</span>` : ''}</div>
      <p class="home-pack-price">${discounted ? `<del title="${zh ? '参考价' : 'Reference price'}">$${value.originalPrice}</del>` : ''}<strong>$${value.price}</strong></p>
      <p class="home-pack-credits">${formatDisplayCredits(pack.credits)} ${zh ? '积分' : 'credits'} <span>· ≈ ${pack.videoCount} × ${zh ? '5 秒' : '5s'} · 720P</span></p>
      <a class="home-pack-buy" href="${prefix}/checkout?pack=${pack.id}&amp;purchase=1" data-credit-pack-buy data-pack-id="${pack.id}" aria-label="${copy.ariaLabel}" target="_blank" rel="noopener noreferrer">${copy.label}</a>
    </article>`;
  }).join('\n');
  return `<section class="section home-pricing" id="credit-packs" aria-labelledby="home-pricing-title">
    <div class="container">
      <header class="home-pricing-heading"><h2 id="home-pricing-title">${zh ? '积分包' : 'Credit packs'}</h2><p>${zh ? '一次性付款 · 购买积分永久有效 · 无需订阅。' : 'One-time payment · Purchased credits never expire · No subscription.'}</p></header>
      <div class="home-pricing-grid">${cards}</div>
      <a class="home-pricing-comparison" href="${prefix}/pricing">${zh ? '查看完整对比' : 'See full comparison'} <span aria-hidden="true">→</span></a>
    </div>
  </section>`;
}
