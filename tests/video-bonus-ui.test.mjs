import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeHomeVideo } from '../app/home-video.mjs';
import { initializeStudio } from '../app/studio.js';
import { createStudioEnvironment, parseTestHtml } from './helpers/studio-dom.mjs';
import { creditDebitPreview, millisecondsUntilBonusExpiry } from '../app/daily-credits.mjs';

async function flush() { for(let i=0;i<5;i++) await new Promise(resolve=>setImmediate(resolve)); }

for (const page of ['home', 'studio']) test(`${page}: bonus video download opens packs and unlocks the existing video after payment`, async context => {
 const taskId='123e4567-e89b-42d3-a456-426614174000';
 const mediaUrl=`https://seedance.test/api/creations/media?id=${taskId}`, downloadUrl=`${mediaUrl}&download=1`;
 let paid=false, generated=false; const purchases=[],requests=[];
 const fetchImpl=async(url,options)=>{
  requests.push(String(url));
  if(String(url).startsWith('/api/credits/balance')) return Response.json({credits:{remaining:generated?0:5,paidRemaining:0,bonusRemaining:generated?0:5,guest:false,authenticated:true}});
  if(String(url).startsWith('/api/creations?id=')) return Response.json({item:{id:taskId,mediaUrl,downloadUrl:paid?downloadUrl:null,bonusVideo:true,downloadLocked:!paid}});
  if(url==='/api/videos/generate'){generated=true;return Response.json({success:true,task:{id:taskId,status:'queued'}},{status:202});}
  if(String(url).startsWith('/api/videos/status?')) return Response.json({success:true,task:{id:taskId,status:'succeeded',resultUrl:mediaUrl,downloadUrl,bonusVideo:true,downloadLocked:true}});
  throw new Error(`Unexpected request ${url}`);
 };
 const env=createStudioEnvironment({modelId:'minimax-h3',fetchImpl});
 const oldMedia=Object.getOwnPropertyDescriptor(globalThis,'matchMedia');let cleanup,link,player;
 context.after(async()=>{cleanup?.();await flush();env.restore();if(oldMedia)Object.defineProperty(globalThis,'matchMedia',oldMedia);else delete globalThis.matchMedia;});
 const openPurchase=async options=>{purchases.push(options);};
 if(page==='home'){
  const document=parseTestHtml(readFileSync('index.html','utf8'));document.defaultView=env.window;document.documentElement.lang='en';globalThis.document=document;globalThis.matchMedia=()=>({matches:false});
  const root=document.querySelector('[data-home-video]'), find=name=>root.querySelector(`[data-home-${name}]`);
  find('player').pause=()=>{};find('player').load=()=>{};find('player').play=()=>Promise.resolve();
  cleanup=initializeHomeVideo(root,{fetchImpl,openPurchase});await flush();
  find('prompt').value='A fox running through the forest';find('prompt').dispatchEvent(new Event('input'));
  find('form').dispatchEvent(new Event('submit',{cancelable:true}));await flush();
  link=find('download');player=find('player');
 }else{
  cleanup=initializeStudio({openPurchase});await flush();
  env.input('studio-prompt','A fox running through the forest');env.element('generate-button').click();await flush();
  link=env.document.querySelector('.video-result-item a');player=env.document.querySelector('.video-result-item video');
 }
 assert.ok(link,'generated video has a download entry');
 assert.equal(player.src,mediaUrl,'bonus playback stays on the protected streaming endpoint');
 assert.equal(player.getAttribute('controlslist'),'nodownload');assert.equal(link.textContent,'Unlock download');
 if(page==='studio'){
  env.selectModel('gpt-image-2');await flush();env.selectModel('minimax-h3');await flush();
  assert.equal(env.document.querySelector('.video-result-item a'),link,'restored preview retains its protected action');
  assert.equal(player.getAttribute('controlslist'),'nodownload');
 }
 const click=new Event('click',{cancelable:true});link.dispatchEvent(click);await flush();
 assert.equal(click.defaultPrevented,true);assert.equal(purchases.length,1);assert.deepEqual(env.navigations,[]);
 const before=requests.filter(url=>url==='/api/videos/generate').length;
 paid=true;env.window.dispatchEvent(new Event('seedance:payment-verified'));await flush();
 assert.equal(link.href,downloadUrl);assert.equal(link.textContent,'Download');
 assert.equal(player.getAttribute('controlslist'),null);
 assert.equal(requests.filter(url=>url==='/api/videos/generate').length,before,'unlock never generates another video');
});
test('studio balance top-up opens the shared picker without navigating or clearing the draft',async context=>{
 const env=createStudioEnvironment({modelId:'minimax-h3',fetchImpl:async()=>Response.json({credits:{remaining:0,paidRemaining:0,bonusRemaining:0,guest:false,authenticated:true}})});
 let cleanup;const purchases=[];
 context.after(async()=>{cleanup?.();await flush();env.restore();});
 const link=env.document.createElement('a');link.className='credit-summary-more';
 env.element('credit-summary').append(link);
 cleanup=initializeStudio({openPurchase:async options=>{purchases.push(options);return false;}});
 await flush();env.input('studio-prompt','Keep my unfinished scene');
 const click=Object.assign(new Event('click',{cancelable:true}),{button:0});
 link.dispatchEvent(click);await flush();
 assert.equal(click.defaultPrevented,true);assert.equal(purchases.length,1);
 assert.equal(purchases[0].locale,'en');assert.equal(env.element('studio-prompt').value,'Keep my unfinished scene');
 assert.equal(link.getAttribute('aria-haspopup'),'dialog');
});
for(const page of ['home','studio']) for(const total of [0,5]) {
 test(`${page}: video bonus ${total===0?'is unavailable after expiry and offers purchase':'covers one complete five-second standard video'}`,async context=>{
  const requests=[],purchases=[];
  const fetchImpl=async(url,options)=>{
   if(String(url).startsWith('/api/credits/balance'))return Response.json({credits:{remaining:total,paidRemaining:0,bonusRemaining:total,dailyRemaining:0,guest:false,authenticated:true,signupGrant:5,minVideoCost:4,videoResolutionLabel:'768P'}});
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
  assert.equal(resolution.value,'768p');assert.deepEqual([...resolution.options].map(option=>option.textContent),['720P','1080P']);
  assert.match(display.textContent,new RegExp(String(total*10)),'display actual balance in the new credit unit, not projected zero');
  assert.equal(button.textContent,'Generate');
  if(total===0)assert.equal(notice.hidden,true,'the summary replaces the duplicate purchase warning');
  if(total===0) for(const seconds of [4,10]){
   assert.equal([...duration.options].find(option=>Number(option.value)===seconds).disabled,false);
   duration.value=String(seconds);duration.dispatchEvent(new Event('change'));await flush();
   assert.equal(duration.value,String(seconds),'an unaffordable duration stays selected for its price quote');
   assert.match(cost.textContent,new RegExp(`${seconds*10} credits`));
   assert.equal(button.textContent,'Generate');
   assert.match(display.textContent,/0/,'expired bonus never appears spendable');
   assert.equal(button.disabled,false);submit();await flush();assert.equal(requests.length,0);
   assert.equal(purchases.at(-1).requiredCredits,seconds,'purchase receives the raw selected cost');
   assert.equal(purchases.at(-1).availableCredits,0,'purchase receives the raw current balance');
  }
  submit();submit();await flush();
  if(total===0){assert.ok(purchases.length>=1);assert.equal(requests.length,0,'expired gift never calls generation or security verification');}
  else{assert.equal(requests.length,1);assert.equal(requests[0].url,'/api/videos/generate');assert.equal(new Headers(requests[0].options.headers).get('x-seedance-credit-source'),'bonus');}
 });
}

test('bonus debit preview never mixes partial bonus and paid credits',()=>{
 const credits={remaining:5,dailyRemaining:0,paidRemaining:2,bonusRemaining:3};
 assert.deepEqual(creditDebitPreview(credits,5),{daily:0,paid:5,dailyAfter:0,bonus:0,bonusAfter:3,paidAfter:0,insufficient:true});
 assert.deepEqual(creditDebitPreview(credits,5,true),{daily:0,paid:5,dailyAfter:0,bonus:0,bonusAfter:3,paidAfter:0,insufficient:true});
 assert.deepEqual(creditDebitPreview({...credits,bonusRemaining:5,remaining:7},5),{daily:0,paid:0,dailyAfter:0,bonus:5,bonusAfter:0,paidAfter:2,insufficient:false});
});

test('bonus refresh uses the server expiry timestamp without resetting the seven-day window',()=>{
 assert.equal(millisecondsUntilBonusExpiry({bonusRemaining:5,bonusExpiresAt:5000},1000),5000);
 assert.equal(millisecondsUntilBonusExpiry({bonusRemaining:5,bonusExpiresAt:5000},3000),3000);
 assert.equal(millisecondsUntilBonusExpiry({bonusRemaining:0,bonusExpiresAt:5000},1000),null);
 assert.equal(millisecondsUntilBonusExpiry({bonusRemaining:5,bonusExpiresAt:5000},6000),null);
});

test('studio paid-only quote and purchase use purchased balance without the video bonus',async context=>{
 const purchases=[],requests=[];
 const env=createStudioEnvironment({modelId:'minimax-h3',fetchImpl:async url=>{
  if(String(url).startsWith('/api/credits/balance'))return Response.json({credits:{remaining:7,paidRemaining:2,bonusRemaining:5,dailyRemaining:0,authenticated:true,guest:false}});
  requests.push(url);return new Promise(()=>{});
 }});
 env.document.querySelector('.studio-shell').dataset.authenticated='true';
 const checkbox=env.document.createElement('input');checkbox.id='paid-only-checkbox';checkbox.type='checkbox';env.element('generate-button').before(checkbox);
 const cleanup=initializeStudio({openPurchase:async options=>purchases.push(options)});
 context.after(()=>{cleanup();env.restore();});await flush();
 assert.match(env.element('current-credit-balance').textContent,/70/);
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

test('home consumes the welcome video and keeps a shared purchase entry beside the zero balance', async context => {
 const env=createStudioEnvironment({modelId:'minimax-h3'});
 const oldMedia=Object.getOwnPropertyDescriptor(globalThis,'matchMedia');let cleanup, serverBonus=5;
 context.after(async()=>{cleanup?.();await flush();env.restore();if(oldMedia)Object.defineProperty(globalThis,'matchMedia',oldMedia);else delete globalThis.matchMedia;});
 const document=parseTestHtml(readFileSync('index.html','utf8'));document.defaultView=env.window;document.documentElement.lang='en';globalThis.document=document;globalThis.matchMedia=()=>({matches:false});
 const root=document.querySelector('[data-home-video]'),find=name=>root.querySelector(`[data-home-${name}]`);
 find('player').pause=()=>{};find('player').load=()=>{};find('player').play=()=>Promise.resolve();
 const expiresAt=Date.now()+1.5*86400000;
 const balance=()=>({remaining:serverBonus,paidRemaining:0,bonusRemaining:serverBonus,bonusExpiresAt:expiresAt,context:'account',guest:false,authenticated:true});
 cleanup=initializeHomeVideo(root,{
  fetchImpl:async()=>Response.json({credits:balance()}),
  requestImpl:async options=>{
   assert.equal(options.creditSource,'bonus');assert.equal(options.paidOnly,false);
   options.onStatus({status:'queued',credits:{remaining:5,bonusRemaining:5,context:'account'}});
   assert.equal(root.querySelector('.home-credit-bonus-note').textContent,'50 bonus credits left · Expires in 2 days','partial confirmed bonus response retains account expiry');
   options.onStatus({status:'running',credits:{remaining:5,context:'account'}});
   assert.equal(root.querySelector('.home-credit-bonus-note'),null,'a total-only response cannot confirm remaining bonus');
   serverBonus=0;return {videoUrl:'https://example.com/welcome.mp4',credits:balance()};
  },
 });
 await flush();assert.equal(root.querySelector('.home-credit-bonus-note').textContent,'50 bonus credits left · Expires in 2 days');
 find('prompt').value='A fox running through a forest';find('prompt').dispatchEvent(new Event('input'));
 find('form').dispatchEvent(new Event('submit',{cancelable:true}));await flush();
 assert.match(find('balance').textContent,/Available 0/);
 const link=root.querySelector('.home-credit-more');assert.equal(link.href,'/checkout');assert.equal(link.dataset.homeBuy,'');assert.equal(link.getAttribute('aria-haspopup'),'dialog');
 assert.equal(root.querySelector('.home-credit-bonus-note'),null,'spent bonus leaves no notice element in the DOM');
 assert.equal([...find('model').options].find(option=>option.value==='minimax-h3').textContent,'Seedance 2.0','next generation uses paid model after bonus is spent');
});

for(const locale of ['en','zh']) test(`home ${locale}: remaining-bonus notice requires current authenticated unexpired account data`,async context=>{
 const env=createStudioEnvironment({modelId:'minimax-h3'});
 const oldMedia=Object.getOwnPropertyDescriptor(globalThis,'matchMedia');let cleanup,fail=false;
 context.after(async()=>{cleanup?.();await flush();env.restore();if(oldMedia)Object.defineProperty(globalThis,'matchMedia',oldMedia);else delete globalThis.matchMedia;});
 const document=parseTestHtml(readFileSync(locale==='zh'?'zh/index.html':'index.html','utf8'));document.defaultView=env.window;document.documentElement.lang=locale;globalThis.document=document;globalThis.matchMedia=()=>({matches:false});
 const root=document.querySelector('[data-home-video]'),find=name=>root.querySelector(`[data-home-${name}]`);
 find('player').pause=()=>{};find('player').play=()=>Promise.resolve();
 const valid=()=>({remaining:12,paidRemaining:10,bonusRemaining:2,bonusExpiresAt:Date.now()+0.5*86400000,authenticated:true,guest:false});
 let credits=valid();
 cleanup=initializeHomeVideo(root,{fetchImpl:async()=>{if(fail)throw Error('offline');return Response.json({credits});}});
 await flush();
 const notice=()=>root.querySelector('.home-credit-bonus-note');
 assert.equal(notice().textContent,locale==='zh'?'还有 20 赠送积分 · 1 天后过期':'20 bonus credits left · Expires in 1 day');
 find('resolution').value='1080p';find('resolution').dispatchEvent(new Event('change'));
 assert.ok(notice(),'existing bonus ownership is shown even when paid-only output is selected');
 for(const change of [{bonusRemaining:0},{bonusExpiresAt:null},{bonusExpiresAt:Date.now()-1},{authenticated:false}]){
  credits={...valid(),...change};env.window.dispatchEvent(new Event('focus'));await flush();assert.equal(notice(),null);
 }
 credits=valid();env.window.dispatchEvent(new Event('focus'));await flush();assert.ok(notice());
 fail=true;env.window.dispatchEvent(new Event('focus'));await flush();assert.equal(notice(),null,'failed balance load removes stale notice');
 fail=false;credits=valid();env.window.dispatchEvent(new Event('focus'));await flush();assert.ok(notice());
 credits={...valid(),authenticated:false};env.window.dispatchEvent(new Event('seedance:auth-changed'));assert.equal(notice(),null,'logout removes the DOM before fetching');await flush();assert.equal(notice(),null);
});

test('switching from video bonus to signed-in images loads a separate zero image balance',async context=>{
 const urls=[];
 const env=createStudioEnvironment({modelId:'minimax-h3',fetchImpl:async url=>{
  urls.push(String(url));return Response.json({credits:String(url).includes('guest_video')
   ? {remaining:5,bonusRemaining:5,paidRemaining:0,dailyRemaining:0,authenticated:true,guest:false}
   : {remaining:0,bonusRemaining:5,paidRemaining:0,dailyRemaining:0,authenticated:true,guest:false}});
 }});
 env.document.querySelector('.studio-shell').dataset.authenticated='true';
 const cleanup=initializeStudio();context.after(()=>{cleanup();env.restore();});await flush();
 assert.match(env.element('current-credit-balance').textContent,/50 credits/);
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
