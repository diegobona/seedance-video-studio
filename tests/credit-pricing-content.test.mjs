import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {renderCreditConversion, creditPricingFaq, creditPricingSchema} from '../assets/credit-pricing-content.mjs';
import {CREDIT_PACKS,creditPackBonusEstimate} from '../assets/credit-packs.mjs';
import {renderPricingPack} from '../assets/credit-pack-cards.mjs';

test('pack bonus labels compare actual Starter pricing and do not increase purchased totals',()=>{
  assert.deepEqual(CREDIT_PACKS.map(creditPackBonusEstimate),[0,0,2000,10000]);
  assert.equal(creditPackBonusEstimate({...CREDIT_PACKS.find(pack=>pack.id==='starter'),amount:1998,credits:1400}),0);
  assert.equal(creditPackBonusEstimate({...CREDIT_PACKS.find(pack=>pack.id==='starter'),amount:2997,credits:2100}),0);
  for(const locale of ['en','zh']) for(const pack of CREDIT_PACKS){
    const html=renderPricingPack(pack,locale),bonus=creditPackBonusEstimate(pack);
    assert.ok(html.includes(`<strong>${(pack.credits*10).toLocaleString('en-US')}</strong>`));
    if(!bonus)assert.doesNotMatch(html,/credit-tier-bonus/);
    else {
      assert.ok(html.includes(locale==='zh'?`内含约 ${bonus.toLocaleString('en-US')} 赠送积分`:`Includes ≈ ${bonus.toLocaleString('en-US')} bonus`));
      assert.ok(html.includes(locale==='zh'?'已包含在总积分中':'Included in the total'));
    }
  }
});

test('public conversion quotes exact job charges with 720P display and the unchanged 768p tariff',()=>{
  for(const locale of ['en','zh']){
    const html=renderCreditConversion(locale);
    assert.match(html,/Seedance 2\.0 · 720P<\/th><td>10<\/td><td>50<\/td><td>100<\/td><td>150<\/td>/);
    assert.match(html,/Seedance 2\.0 · 1080P<\/th><td>16<\/td><td>80<\/td><td>160<\/td><td>240<\/td>/);
    assert.doesNotMatch(html,/768P|same rate|同价/);
    assert.doesNotMatch(html,/credit-conversion-subtitle|credit-conversion-note/);
  }
});

test('pricing FAQ states both resolution rates in English and Chinese',()=>{
  assert.match(creditPricingFaq('en')[0][1],/10 credits per second at 720P and 16 credits per second at 1080P/);
  assert.match(creditPricingFaq('zh')[0][1],/720P 下每秒消耗 10 积分，1080P 下每秒消耗 16 积分/);
  for (const locale of ['en','zh']) {
    assert.match(creditPricingFaq(locale)[0][1],/^Seedance 2\.0 /);
    assert.doesNotMatch(JSON.stringify(creditPricingSchema(locale)),/Seedance 2\.5|S2\.5/);
  }
});

test('pricing FAQ schema exactly matches all six visible answers',()=>{
  for(const locale of ['en','zh']){
    const faq=creditPricingFaq(locale),schema=creditPricingSchema(locale);
    assert.equal(faq.length,6);
    assert.equal(schema['@type'],'FAQPage');
    assert.deepEqual(schema.mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),faq);
    const page=readFileSync(locale==='zh'?'zh/pricing.html':'pricing.html','utf8');
    const embedded=JSON.parse(page.match(/<script type="application\/ld\+json" data-credit-faq>(.*?)<\/script>/s)[1]);
    assert.deepEqual(embedded,schema);
    assert.equal((page.match(/data-credit-sale/g)||[]).length,1);
    assert.equal((page.match(/data-promo-countdown/g)||[]).length,1);
  }
});

test('pack actions stay ahead of benefits and eligible discounts render before clock calibration',()=>{
  for(const locale of ['en','zh'])for(const pack of CREDIT_PACKS){
    const html=renderPricingPack(pack,locale);
    assert.ok(html.indexOf('credit-tier-buy')<html.indexOf('credit-tier-features'));
    assert.match(html,/50% OFF/);
    assert.match(html,/<del title=/);
    assert.doesNotMatch(html,/data-promo-countdown|\/second|\$\/video|480P|768P/);
    assert.match(html,/720P &amp; 1080P|720P & 1080P|720P 与 1080P/);
  }
});
