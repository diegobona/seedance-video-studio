import test from 'node:test';
import assert from 'node:assert/strict';
import { createStudioEnvironment } from './helpers/studio-dom.mjs';
import { initializeStudio } from '../app/studio.js';

async function flush() { for(let i=0;i<5;i++) await new Promise(resolve=>setImmediate(resolve)); }

for(const locale of ['en','zh']) for(const state of ['unused','used','expired','paid-only','guest','failed']) {
 test(`${locale}: signup offer visibility for ${state}`,async context=>{
  const credits={authenticated:state!=='guest',guest:state==='guest',remaining:state==='paid-only'?100:state==='unused'?5:0,paidRemaining:state==='paid-only'?100:0,dailyRemaining:0,bonusRemaining:['unused','expired'].includes(state)?5:0,bonusExpiresAt:Date.now()+(state==='expired'?-60000:86400000)};
  const env=createStudioEnvironment({modelId:'minimax-h3',fetchImpl:async()=>state==='failed'?new Response('',{status:503}):Response.json({credits})});
  if(locale==='zh') history.pushState({},'','/zh/app/video/seedance-2-0');
  const shell=env.document.querySelector('.studio-shell');shell.dataset.authenticated=String(state!=='guest');shell.dataset.authPending='false';
  const notice=env.document.createElement('aside');notice.className='studio-trial-notice';shell.append(notice);
  const cleanup=initializeStudio();context.after(async()=>{cleanup();await flush();env.restore();});
  if(state!=='guest')assert.equal(notice.hidden,true,'Do not flash an offer before balance is confirmed');
  await flush();assert.equal(notice.hidden,!['unused','guest'].includes(state));
  if(state==='unused'){
   credits.bonusRemaining=0;credits.remaining=0;
   const event=new Event('seedance:credits-updated');Object.defineProperty(event,'detail',{value:{...credits,context:'account'}});env.window.dispatchEvent(event);
   assert.equal(notice.hidden,true,'Hide the entire box as soon as the gift is consumed');
   await flush();assert.equal(notice.hidden,true);
  }
 });
}
