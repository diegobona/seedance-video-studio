import test from 'node:test';
import assert from 'node:assert/strict';
import * as offer from '../assets/credit-pack-offer.mjs';
import {CREDIT_PACKS} from '../assets/credit-packs.mjs';
import {renderCreditPackCard} from '../assets/credit-pack-cards.mjs';

const {createCreditOfferClock,subscribeCreditOfferCountdown}=offer;
const RESET_AT=Date.UTC(2026,10,27),WEEK_MS=7*86400000;
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const payload=serverNow=>({serverNow,endsAt:serverNow<RESET_AT?RESET_AT:RESET_AT+WEEK_MS,active:true});
function harness(fetchImpl=async()=>({ok:true,json:async()=>payload(RESET_AT-90061000)})) {
 let elapsed=100, serial=0;
 const intervals=new Map(),timeouts=new Map(),events=new EventTarget(),doc=new EventTarget();
 doc.visibilityState='visible';
 const promo={hidden:true},countdown={textContent:''},sale={hidden:false,dataset:{locale:'en'},querySelectorAll:selector=>({'[data-promo-countdown]':[countdown],'[data-promo-clock]':[promo]}[selector]||[])};
 const root={querySelectorAll:selector=>({'[data-promo-only]':[promo],'[data-promo-countdown]':[countdown],'[data-credit-sale]':[sale]}[selector]||[])};
 const options={fetchImpl,monotonicNow:()=>elapsed,eventTarget:events,documentTarget:doc,setIntervalImpl:fn=>{intervals.set(++serial,fn);return serial;},clearIntervalImpl:id=>intervals.delete(id),setTimeoutImpl:fn=>{timeouts.set(++serial,fn);return serial;},clearTimeoutImpl:id=>timeouts.delete(id)};
 return {root,options,intervals,timeouts,events,doc,promo,countdown,sale,advance:ms=>{elapsed+=ms;for(const fn of [...intervals.values()])fn();}};
}

test('weekly UTC boundary is shared across visits and advances by seven days',()=>{
 assert.equal(offer.nextCreditOfferReset(RESET_AT-1),RESET_AT);
 const now=RESET_AT-90061000;
 assert.deepEqual(createCreditOfferClock({now:()=>now})(),{active:true,days:'01',hours:'01',minutes:'01',seconds:'01'});
 assert.deepEqual(createCreditOfferClock({now:()=>now})(),createCreditOfferClock({now:()=>now})());
 for(const time of [RESET_AT,RESET_AT+WEEK_MS])assert.deepEqual(createCreditOfferClock({now:()=>time})(),{active:true,days:'07',hours:'00',minutes:'00',seconds:'00'});
 assert.equal(createCreditOfferClock()().active,false,'legacy default cannot trust the device clock');
});

test('legacy injected clock keeps synchronous callback and cleanup compatibility',()=>{
 let now=RESET_AT-1000,tick,cleared;const seen=[],events=new EventTarget();
 const stop=subscribeCreditOfferCountdown(t=>seen.push(t),{now:()=>now,eventTarget:events,setIntervalImpl:fn=>{tick=fn;return 1},clearIntervalImpl:id=>{cleared=id}});
 assert.equal(seen[0].seconds,'01');now=RESET_AT;tick();assert.equal(seen.at(-1).days,'07');stop();assert.equal(cleared,1);
 const count=seen.length;events.dispatchEvent(new Event('focus'));tick();assert.equal(seen.length,count);
});

test('the banner contains only the discount label and a countdown',()=>{
 assert.equal(typeof offer.renderCreditSale,'function');
 for(const locale of ['en','zh']) {
  const html=offer.renderCreditSale(locale);
  assert.equal((html.match(/data-credit-sale(?:\s|>)/g)||[]).length,1);
  assert.equal((html.match(/data-promo-countdown/g)||[]).length,1);
  assert.match(html,/data-promo-clock hidden/);
  assert.equal(html.replace(/<[^>]*>/g,'').trim(),locale==='zh'?'五折':'50% OFF');
  assert.match(html,locale==='zh'?/每周五北京时间 08:00/:/Fridays at 00:00 UTC/);
  assert.doesNotMatch(html,/Ends Nov|截止时间|限时优惠/);
  assert.doesNotMatch(html,/\d{2}:\d{2}:\d{2}/);
 }
});

test('server calibration ignores device Date changes and counts down monotonically',async t=>{
 assert.equal(typeof offer.mountCreditSale,'function');
 const calls=[]; const h=harness(async(url,options)=>{calls.push({url,options});return {ok:true,json:async()=>payload(RESET_AT-90061000)};});
 t.mock.method(Date,'now',()=>0);
 const stop=offer.mountCreditSale(h.root,h.options);t.after(stop);
 assert.equal(h.promo.hidden,true);await flush();
 assert.equal(calls[0].url,'/api/credit-promotion');assert.equal(calls[0].options.cache,'no-store');
 assert.equal(h.promo.hidden,false);assert.equal(h.countdown.textContent,'01d 01h 01m 01s');
 Date.now=()=>99999999999999;h.advance(1000);assert.equal(h.countdown.textContent,'01d 01h 01m 00s');
 assert.equal(h.intervals.size,1);assert.equal(h.timeouts.size,0);
});

test('weekly reset keeps the same mounted timer running and the banner visible',async t=>{
 assert.equal(typeof offer.mountCreditSale,'function');
 const h=harness(async()=>({ok:true,json:async()=>payload(RESET_AT-1)}));
 const stop=offer.mountCreditSale(h.root,h.options);t.after(stop);await flush();
 assert.equal(h.promo.hidden,false);assert.match(h.countdown.textContent,/00d 00h 00m 01s$/);
 h.advance(1);assert.equal(h.promo.hidden,false);assert.equal(h.sale.hidden,false);assert.equal(h.intervals.size,1);
 assert.equal(h.countdown.textContent,'07d 00h 00m 00s');
 h.advance(WEEK_MS + 1000);assert.equal(h.countdown.textContent,'06d 23h 59m 59s');
});

test('failed, invalid and mismatched responses keep the discount visible and the countdown hidden',async()=>{
 assert.equal(typeof offer.mountCreditSale,'function');
 for(const fetchImpl of [async()=>{throw new Error('offline')},async()=>({ok:false}),async()=>({ok:true,json:async()=>{throw new Error('json')}}),async()=>({ok:true,json:async()=>({...payload(RESET_AT-1000),serverNow:'123'})}),async()=>({ok:true,json:async()=>({...payload(RESET_AT-1000),endsAt:RESET_AT+1})}),async()=>({ok:true,json:async()=>({...payload(RESET_AT-1000),active:false})})]) {
  const h=harness(fetchImpl),stop=offer.mountCreditSale(h.root,h.options);await flush();
  assert.equal(h.promo.hidden,true);assert.equal(h.countdown.textContent,'');assert.equal(h.intervals.size,0);assert.equal(h.timeouts.size,0);stop();
 }
});

test('timeout aborts request and cleanup cancels timers, listeners and late responses',async()=>{
 assert.equal(typeof offer.mountCreditSale,'function');
 let resolve,signal,calls=0;
 const h=harness((_url,options)=>{calls++;signal=options.signal;return new Promise(done=>{resolve=done;});});
 const stop=offer.mountCreditSale(h.root,h.options);await flush();
 for(const fn of [...h.timeouts.values()])fn();await flush();
 assert.equal(signal.aborted,true);assert.equal(h.timeouts.size,0);
 stop();h.events.dispatchEvent(new Event('focus'));h.doc.dispatchEvent(new Event('visibilitychange'));
 resolve({ok:true,json:async()=>payload(RESET_AT-5000)});await flush();
 assert.equal(calls,1);assert.equal(h.promo.hidden,true);assert.equal(h.intervals.size,0);
});

test('same root has one clock and replacing a mount invalidates old pending fetches',async()=>{
 assert.equal(typeof offer.mountCreditSale,'function');
 let resolve;
 const h=harness(()=>new Promise(done=>{resolve=done;}));
 const first=offer.mountCreditSale(h.root,h.options);await flush();
 const second=offer.mountCreditSale(h.root,{...h.options,fetchImpl:async()=>({ok:true,json:async()=>payload(RESET_AT-10000)})});await flush();
 assert.equal(h.intervals.size,1);first();assert.equal(h.intervals.size,1);
 resolve({ok:true,json:async()=>payload(RESET_AT-90000000)});await flush();assert.equal(h.countdown.textContent,'00d 00h 00m 10s');
 second();assert.equal(h.intervals.size,0);assert.equal(h.timeouts.size,0);
});

test('foreground resume recalibrates after sleep and never increases remaining time',async t=>{
 assert.equal(typeof offer.mountCreditSale,'function');
 let serverNow=RESET_AT-10000,calls=0;
 const h=harness(async()=>{calls++;return {ok:true,json:async()=>payload(serverNow)};});
 const stop=offer.mountCreditSale(h.root,h.options);t.after(stop);await flush();h.advance(1000);
 serverNow=RESET_AT-20000;h.events.dispatchEvent(new Event('pageshow'));await flush();assert.equal(h.countdown.textContent,'00d 00h 00m 09s');
 serverNow=RESET_AT;h.doc.dispatchEvent(new Event('visibilitychange'));await flush();assert.equal(h.sale.hidden,false);assert.equal(h.countdown.textContent,'07d 00h 00m 00s');assert.equal(calls,3);
});

test('credit cards preserve prices and actionable links with discounts on eligible packs',()=>{
 for(const pack of CREDIT_PACKS){const before=renderCreditPackCard(pack,'en',{now:RESET_AT-1}),after=renderCreditPackCard(pack,'en',{now:RESET_AT});
 assert.equal(before,after);
 assert.ok(after.includes(`/checkout?pack=${pack.id}`));
 assert.match(after,/50% OFF/);
 assert.match(after,/<del title="Reference price">/);
 assert.equal(pack.originalAmount,2*pack.amount);
 assert.match(after,new RegExp(`aria-label="[^"]*US\\$${(pack.amount/100).toFixed(2).replace('.','\\.')}`));
 assert.doesNotMatch(after,/disabled|Prices return|will increase|data-promo-countdown/);
 }
});


test('a clock response crossing the boundary starts in the new week',async t=>{
 let resolve;
 const h=harness(()=>new Promise(done=>{resolve=done;}));
 const stop=offer.mountCreditSale(h.root,h.options);t.after(stop);await flush();
 h.advance(5000);resolve({ok:true,json:async()=>payload(RESET_AT-1000)});await flush();
 assert.equal(h.sale.hidden,false);assert.equal(h.promo.hidden,false);assert.equal(h.intervals.size,1);
 assert.equal(h.countdown.textContent,'06d 23h 59m 56s');
});

test('resume while a request is pending cancels the old response and requests fresh server time',async t=>{
 const requests=[];
 const h=harness((_url,options)=>new Promise(resolve=>requests.push({resolve,signal:options.signal})));
 const stop=offer.mountCreditSale(h.root,h.options);t.after(stop);await flush();
 h.events.dispatchEvent(new Event('focus'));await flush();
 assert.equal(requests[0].signal.aborted,true);assert.equal(requests.length,2);
 requests[0].resolve({ok:true,json:async()=>payload(RESET_AT-100000)});
 requests[1].resolve({ok:true,json:async()=>payload(RESET_AT)});await flush();
 assert.equal(h.sale.hidden,false);assert.equal(h.promo.hidden,false);assert.equal(h.intervals.size,1);
 assert.equal(h.countdown.textContent,'07d 00h 00m 00s');
});

test('failed resume calibration hides stale seconds until a later successful retry',async t=>{
 let offline=false;
 const h=harness(async()=>{if(offline)throw new Error('offline');return {ok:true,json:async()=>payload(RESET_AT-10000)};});
 const stop=offer.mountCreditSale(h.root,h.options);t.after(stop);await flush();assert.equal(h.promo.hidden,false);
 offline=true;h.events.dispatchEvent(new Event('focus'));await flush();
 assert.equal(h.promo.hidden,true);assert.equal(h.countdown.textContent,'');assert.equal(h.intervals.size,0);
 offline=false;h.doc.dispatchEvent(new Event('visibilitychange'));await flush();assert.equal(h.promo.hidden,false);
});
