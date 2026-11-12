import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeHomeVideo } from '../app/home-video.mjs';
import { initializeStudio } from '../app/studio.js';
import { createStudioEnvironment, parseTestHtml } from './helpers/studio-dom.mjs';
import { creditDebitPreview } from '../app/daily-credits.mjs';

async function flush() { for(let i=0;i<5;i++) await new Promise(resolve=>setImmediate(resolve)); }
for(const page of ['home','studio']) for(const total of [3,5]) {
 test(`${page}: video bonus ${total===3?'shows balance and shortfall, then opens purchase':'combines with purchased credits for one submission'}`,async context=>{
  const requests=[],purchases=[];
  const fetchImpl=async(url,options)=>{
   if(String(url).startsWith('/api/credits/balance'))return Response.json({credits:{remaining:total,paidRemaining:total-3,bonusRemaining:3,dailyRemaining:0,guest:false,authenticated:true,signupGrant:3,minVideoCost:4,videoResolutionLabel:'768P'}});
   requests.push({url,options});return new Promise(()=>{});
  };
  const env=createStudioEnvironment({modelId:'minimax-h3',fetchImpl});
  const oldMedia=Object.getOwnPropertyDescriptor(globalThis,'matchMedia');let cleanup;
  context.after(async()=>{cleanup?.();await flush();env.restore();if(oldMedia)Object.defineProperty(globalThis,'matchMedia',oldMedia);else delete globalThis.matchMedia;});
  let button,submit,prompt,display,notice,resolution,duration,cost;
  if(page==='home'){
   const document=parseTestHtml(readFileSync('index.html','utf8'));document.defaultView=env.window;document.documentElement.lang='en';globalThis.document=document;globalThis.matchMedia=()=>({matches:false});
   const root=document.querySelector('[data-home-video]'),find=name=>root.querySelector(`[data-home-${name}]`);
   find('player').pause=()=>{};find('player').play=()=>Promise.resolve();
   button=find('generate');submit=()=>find('form').dispatchEvent(new Event('submit',{cancelable:true}));prompt=find('prompt');display=find('balance');notice=find('account-notice');duration=find('duration');cost=find('cost');resolution=find('resolution');
   env.window.addEventListener('seedance:home-buy',event=>purchases.push(event.detail));cleanup=initializeHomeVideo(root,{fetchImpl});
  }else{
   env.document.querySelector('.studio-shell').dataset.authenticated='true';
   button=env.element('generate-button');submit=()=>button.click();prompt=env.element('studio-prompt');display=env.element('current-credit-balance');notice=env.element('credit-purchase-notice');duration=env.element('video-duration');cost=env.element('generation-credit-cost');resolution=env.element('video-resolution');
   if(!notice){notice=env.document.createElement('p');notice.id='credit-purchase-notice';button.before(notice);}
   cleanup=initializeStudio({openPurchase:async options=>{purchases.push(options);}});
  }
  await flush();prompt.value='A fox running through a forest';prompt.dispatchEvent(new Event('input'));
  assert.equal(duration.value,'5','keep selected duration even when balance is insufficient');
  assert.ok([...duration.options].some(option=>option.value==='4'&&!option.disabled),'new accounts may inspect all available video prices');
  assert.equal(button.disabled,false);
  assert.equal(resolution.value,'768p');assert.deepEqual([...resolution.options].map(option=>option.textContent),['768P','1080P']);
  assert.match(display.textContent,new RegExp(String(total*10)),'display actual balance in the new credit unit, not projected zero');
  assert.equal(button.textContent,'Generate');
  if(total===3)assert.equal(notice.hidden,true,'the summary replaces the duplicate purchase warning');
  if(total===3) for(const seconds of [4,10]){
   assert.equal([...duration.options].find(option=>Number(option.value)===seconds).disabled,false);
   duration.value=String(seconds);duration.dispatchEvent(new Event('change'));await flush();
   assert.equal(duration.value,String(seconds),'an unaffordable duration stays selected for its price quote');
   assert.match(cost.textContent,new RegExp(`${seconds*10} credits`));
   assert.equal(button.textContent,'Generate');
   assert.match(display.textContent,/30/,'show the current spendable balance, not projected zero');
   assert.equal(button.disabled,false);submit();await flush();assert.equal(requests.length,0);
   assert.equal(purchases.at(-1).requiredCredits,seconds,'purchase receives the raw selected cost');
   assert.equal(purchases.at(-1).availableCredits,3,'purchase receives the raw current balance');
  }
  submit();submit();await flush();
  if(total===3){assert.ok(purchases.length>=1);assert.equal(requests.length,0,'insufficient gift never calls generation or security verification');}
  else{assert.equal(requests.length,1);assert.equal(requests[0].url,'/api/videos/generate');assert.equal(new Headers(requests[0].options.headers).get('x-seedance-credit-source'),'video');}
 });
}

test('bonus debit preview combines the video balance but preserves an explicit paid-only choice',()=>{
 const credits={remaining:5,dailyRemaining:0,paidRemaining:2,bonusRemaining:3};
 assert.deepEqual(creditDebitPreview(credits,5),{daily:0,paid:2,dailyAfter:0,bonus:3,bonusAfter:0,paidAfter:0,insufficient:false});
 assert.deepEqual(creditDebitPreview(credits,5,true),{daily:0,paid:5,dailyAfter:0,bonus:0,bonusAfter:3,paidAfter:0,insufficient:true});
});

test('studio paid-only quote and purchase use purchased balance without the video bonus',async context=>{
 const purchases=[],requests=[];
 const env=createStudioEnvironment({modelId:'minimax-h3',fetchImpl:async url=>{
  if(String(url).startsWith('/api/credits/balance'))return Response.json({credits:{remaining:5,paidRemaining:2,bonusRemaining:3,dailyRemaining:0,authenticated:true,guest:false}});
  requests.push(url);return new Promise(()=>{});
 }});
 env.document.querySelector('.studio-shell').dataset.authenticated='true';
 const checkbox=env.document.createElement('input');checkbox.id='paid-only-checkbox';checkbox.type='checkbox';env.element('generate-button').before(checkbox);
 const cleanup=initializeStudio({openPurchase:async options=>purchases.push(options)});
 context.after(()=>{cleanup();env.restore();});await flush();
 assert.match(env.element('current-credit-balance').textContent,/50/);
 checkbox.checked=true;checkbox.dispatchEvent(new Event('change'));
 assert.match(env.element('current-credit-balance').textContent,/20/);
 assert.equal(env.element('generate-button').textContent,'Generate');
 env.element('generate-button').click();await flush();
 assert.equal(purchases[0].requiredCredits,5);assert.equal(purchases[0].availableCredits,2);
 assert.equal(requests.length,0);
});

test('home credit summary is directly below Generate in both static language pages',()=>{
 for(const path of ['index.html','zh/index.html']){
  const document=parseTestHtml(readFileSync(path,'utf8'));
  const button=document.querySelector('[data-home-generate]');
  assert.equal(button.nextElementSibling.id,'home-credit-summary');
  assert.equal(document.querySelector('[data-home-cost] strong').textContent,'50');
 }
});

test('switching from video bonus to signed-in images loads a separate zero image balance',async context=>{
 const urls=[];
 const env=createStudioEnvironment({modelId:'minimax-h3',fetchImpl:async url=>{
  urls.push(String(url));return Response.json({credits:String(url).includes('guest_video')
   ? {remaining:3,bonusRemaining:3,paidRemaining:0,dailyRemaining:0,authenticated:true,guest:false}
   : {remaining:0,bonusRemaining:3,paidRemaining:0,dailyRemaining:0,authenticated:true,guest:false}});
 }});
 env.document.querySelector('.studio-shell').dataset.authenticated='true';
 const cleanup=initializeStudio();context.after(()=>{cleanup();env.restore();});await flush();
 assert.match(env.element('current-credit-balance').textContent,/30 credits/);
 env.selectModel('gpt-image-2');await flush();
 assert.ok(urls.some(url=>url.includes('guest_image=1')));
 assert.equal(env.element('current-credit-balance').textContent,'0 credits');
 env.input('studio-prompt','A fox in a forest');assert.equal(env.element('generate-button').disabled,true);
});

test('anonymous image generation retains its two-image allowance without multiplying image counts',async context=>{
 const env=createStudioEnvironment({modelId:'gpt-image-2',fetchImpl:async()=>Response.json({credits:{remaining:2,guest:true,generationCost:1,maxImages:2,remainingImages:2,expiresDaily:false}})});
 env.document.querySelector('.studio-shell').dataset.authenticated='false';
 const cleanup=initializeStudio();context.after(()=>{cleanup();env.restore();});await flush();
 env.input('studio-prompt','A fox in a forest');
 assert.equal(env.element('generate-button').disabled,false);
 assert.match(env.element('generate-button').textContent,/Generate 1 image.*free/);
 assert.equal(env.element('generation-credit-cost').textContent,'1 free image');
 const quantity=env.element('image-quantity');
 assert.equal([...quantity.options].find(option=>option.value==='2').disabled,false);
 assert.equal([...quantity.options].find(option=>option.value==='3').disabled,true);
});
