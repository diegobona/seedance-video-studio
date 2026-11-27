import { videoCreditCost } from './video-credit-pricing.mjs';
import { toDisplayCredits } from './credit-units.mjs';

export function creditTaxNote(locale = 'en') {
  return locale === 'zh' ? '价格以美元计。' : 'Prices in USD.';
}

export function creditPricingFaq(locale = 'en') {
  return locale === 'zh' ? [
    ['积分如何使用？', 'Seedance 2.0 在 720P 下每秒消耗 10 积分，1080P 下每秒消耗 16 积分。1080P 总费用向上取整到 10 积分的倍数，具体扣费见上表。'],
    ['积分会过期吗？', '购买积分永久有效。注册赠送的 50 积分在注册后 7 天过期。'],
    ['这是订阅吗？', '不是。一次性付款，不会自动续费。'],
    ['可以商用吗？', '可以，所有付费积分包均支持商业使用。'],
    ['支持哪些分辨率？', '支持 720P 与 1080P 输出。'],
    ['如果生成失败怎么办？', '扣除的积分退回原余额，赠送积分的到期时间不变。'],
  ] : [
    ['How do credits work?', 'Seedance 2.0 costs 10 credits per second at 720P and 16 credits per second at 1080P. 1080P totals round up to the next 10 credits; see the table above for exact charges.'],
    ['Do credits expire?', 'Purchased credits never expire. The 50 signup bonus credits expire 7 days after signup.'],
    ['Is this a subscription?', 'No. One-time payment, no auto-renew.'],
    ['Commercial use?', 'Yes, all paid packs include commercial rights.'],
    ['What resolutions?', '720P and 1080P export.'],
    ['What if a generation fails?', 'Credits return to their original balance. The bonus expiry date stays the same.'],
  ];
}

export function creditPricingSchema(locale = 'en') {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: creditPricingFaq(locale).map(([name,text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) };
}

export function renderCreditConversion(locale = 'en') {
  const zh = locale === 'zh';
  const rows = ['768p','1080p'].map(resolution => {
    const costs = [5,10,15].map(duration => toDisplayCredits(videoCreditCost({duration,resolution,model:'seedance-2-5'})));
    const rate = resolution === '768p' ? '10' : '16';
    return `<tr><th scope="row">Seedance 2.0 · ${resolution === '768p' ? '720P' : '1080P'}</th><td>${rate}</td>${costs.map(cost => `<td>${cost}</td>`).join('')}</tr>`;
  }).join('');
  return `<section class="credit-conversion"><h2>${zh?'一条视频消耗多少积分？':'How many credits does a video cost?'}</h2>
  <div class="credit-conversion-scroll"><table><caption>${zh?'单位：积分':'All values in credits'}</caption><thead><tr><th scope="col">${zh?'模型':'Model'}</th><th scope="col">${zh?'积分/秒':'Credits/sec'}</th><th scope="col">5s</th><th scope="col">10s</th><th scope="col">15s</th></tr></thead><tbody>${rows}</tbody></table></div>
  </section>`;
}

export function renderCreditPricingFaq(locale = 'en') {
  return `<section class="credit-pricing-faq"><h2>${locale==='zh'?'常见问题':'FAQ'}</h2>${creditPricingFaq(locale).map(([q,a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`;
}

export function renderCreditPricingFootnote(locale = 'en') {
  return `<p class="credit-pricing-footnote">${locale==='zh'?'价格以美元计。一次性付款，购买积分永久有效，不会自动续费。':'Prices in USD. One-time payment, purchased credits never expire, no auto-renew.'}</p>`;
}

export function renderCreditPricingDetails(locale = 'en') {
  return renderCreditConversion(locale) + renderCreditPricingFaq(locale) + renderCreditPricingFootnote(locale);
}
