import assert from 'node:assert/strict';
import test from 'node:test';
import { toDisplayCredits, formatDisplayCredits } from '../app/credit-units.mjs';
import { CREDIT_PACKS, pricingDescription } from '../assets/credit-packs.mjs';
import { renderCreditPackCard, creditPackFootnote } from '../assets/credit-pack-cards.mjs';

test('display denomination preserves the same package purchasing power', () => {
  assert.equal(toDisplayCredits(3),30);
  assert.equal(toDisplayCredits(4),40);
  assert.equal(toDisplayCredits(5),50);
  assert.equal(toDisplayCredits(700),7000);
  assert.equal(toDisplayCredits(700)/toDisplayCredits(5),140);
  assert.equal(formatDisplayCredits(700),'7,000');
});

test('public package quotes use the new denomination without changing Stripe fulfillment or output counts', () => {
  const starter=CREDIT_PACKS[0];
  assert.equal(starter.amount,999);
  assert.equal(starter.credits,700);
  assert.equal(starter.videoCount,140);
  for(const locale of ['en','zh']) {
    const card=renderCreditPackCard(starter,locale);
    assert.match(card,/7,000/);
    assert.match(card,/140/);
    assert.match(pricingDescription(locale),/7,000/);
    assert.match(creditPackFootnote(locale),/5/);
    assert.match(creditPackFootnote(locale),/720P/);
  }
});
