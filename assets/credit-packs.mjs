import { formatDisplayCredits, toDisplayCredits } from './credit-units.mjs';
// Shared catalog: amounts are USD cents; credits retain internal ledger units.
export const CREDIT_PACKS = Object.freeze([
  Object.freeze({id:'smart',name:'Smart Pack',amount:499,originalAmount:998,credits:300,bonusCredits:0,videoCount:60,popular:false,bestValue:false}),
  Object.freeze({id:'starter',name:'Starter',amount:999,originalAmount:1998,credits:700,bonusCredits:0,videoCount:140,popular:false,bestValue:false}),
  Object.freeze({id:'creator',name:'Creator',amount:1999,originalAmount:3998,credits:1600,bonusCredits:150,videoCount:320,popular:true,bestValue:false}),
  Object.freeze({id:'studio',name:'Studio',amount:4999,originalAmount:9998,credits:4500,bonusCredits:850,videoCount:900,popular:false,bestValue:true}),
]);
/** @type {string} */
export const DEFAULT_CREDIT_PACK_ID = 'creator';
// Historical settlement only, never offered for new purchases.
export const LEGACY_CREDIT_PACKS = Object.freeze([{amount:499,credits:500},{amount:999,credits:1100},{amount:1190,credits:1100},{amount:2490,credits:3000},{amount:4990,credits:6500},{amount:1999,credits:1450},{amount:4999,credits:3650}].map(pack => Object.freeze(pack)));
export function creditPack(id = DEFAULT_CREDIT_PACK_ID) {
  const pack = CREDIT_PACKS.find(pack => pack.id === id)
    ?? CREDIT_PACKS.find(pack => pack.id === DEFAULT_CREDIT_PACK_ID);
  if (!pack) throw new Error('Default credit pack is missing.');
  return pack;
}
// Display-only comparison with Starter's actual unit price, rounded to 1,000
// public credits. The estimate is already included in pack.credits; never add it
// to settlement or use the historical bonusCredits uplift as the comparison.
export function creditPackBonusEstimate(pack) {
 const starter=creditPack('starter');
 const extra=toDisplayCredits(pack.credits)-pack.amount/starter.amount*toDisplayCredits(starter.credits);
 return Math.max(0,Math.round(extra/1000)*1000);
}
export function creditPackValue(pack) {return {price:(pack.amount/100).toFixed(2),originalPrice:(pack.originalAmount/100).toFixed(2),unitPrice:(pack.amount/100/pack.credits).toFixed(3),videoPrice:(pack.amount/100/pack.videoCount).toFixed(4),videoSeconds:pack.credits,minutes:(pack.credits/60).toFixed(1),clips:pack.videoCount,tenSecondClips:pack.credits/10};}
export function creditPackVideoExamples(pack,locale='en') {const tenSecondVideos=creditPackValue(pack).tenSecondClips;return locale==='zh'?`${pack.videoCount} 条 5 秒视频，或 ${tenSecondVideos} 条 10 秒视频`:`${pack.videoCount} videos at 5s or ${tenSecondVideos} videos at 10s`;}
export function pricingDescription(locale='en') {const pack=CREDIT_PACKS[0],price=creditPackValue(pack).price;return locale==='zh'?`US$${price} 起，${formatDisplayCredits(pack.credits)} 积分可生成约 ${creditPackVideoExamples(pack,locale)}，按720P估算。支持720P与1080P输出，费用随时长和分辨率变化，生成前可查看扣费。选择Smart Pack、Starter、Creator或Studio积分包，一次性付款，积分永久有效，无需订阅或自动续费。`:`Credit packs from US$${price} (${formatDisplayCredits(pack.credits)} credits): ${creditPackVideoExamples(pack,locale)} at 720P. One-time payment. Credits never expire, no subscription.`;}
