import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {initializeHomeVideo} from '../app/home-video.mjs';
import {initializeStudio} from '../app/studio.js';
import {createStudioEnvironment, parseTestHtml} from './helpers/studio-dom.mjs';

async function flush(){for(let i=0;i<5;i++)await new Promise(resolve=>setImmediate(resolve));}
for(const page of ['home','studio'])for(const locale of ['en','zh'])test(`${page} ${locale}: signup bonus retains length defaults, manual overrides and paid mode`,async context=>{
 const requests=[];
 const fetchImpl=async(url,options)=>{
  if(String(url).startsWith('/api/credits/balance'))return Response.json({credits:{authenticated:true,guest:false,remaining:25,paidRemaining:20,bonusRemaining:5,bonusExpiresAt:Date.now()+86400000,dailyRemaining:0}});
  requests.push({body:JSON.parse(options.body),headers:new Headers(options.headers)});
  return new Promise(()=>{});
 };
 const env=createStudioEnvironment({modelId:'minimax-h3',fetchImpl});
 const oldMedia=Object.getOwnPropertyDescriptor(globalThis,'matchMedia');
 let cleanup,prompt,resolution,root,submit;
 context.after(async()=>{cleanup?.();await flush();env.restore();if(oldMedia)Object.defineProperty(globalThis,'matchMedia',oldMedia);else delete globalThis.matchMedia;});
 if(page==='home'){
  const document=parseTestHtml(readFileSync(locale==='zh'?'zh/index.html':'index.html','utf8'));
  document.defaultView=env.window;document.documentElement.lang=locale;globalThis.document=document;globalThis.matchMedia=()=>({matches:false});
  root=document.querySelector('[data-home-video]');
  const find=name=>root.querySelector(`[data-home-${name}]`);
  find('player').play=()=>Promise.resolve();find('player').pause=()=>{};
  prompt=find('prompt');resolution=find('resolution');submit=()=>find('form').dispatchEvent(new Event('submit',{cancelable:true}));
  cleanup=initializeHomeVideo(root,{fetchImpl,requestImpl:options=>{requests.push({body:{optimizePrompt:options.optimizePrompt},source:options.creditSource});return new Promise(()=>{});}});
 }else{
  if(locale==='zh')globalThis.history.pushState({},'', '/zh/app/?model=minimax-h3');
  root=env.document;prompt=env.element('studio-prompt');resolution=env.element('video-resolution');submit=()=>env.element('generate-button').click();
  cleanup=initializeStudio();
 }
 await flush();
 const control=[...root.querySelectorAll('div')].find(element=>Object.hasOwn(element.dataset,'promptOptimization'));
 const checkbox=control.querySelector('input');
 const setPrompt=value=>{prompt.value=value;prompt.dispatchEvent(new Event('input'));};
 for(const [value,expected] of [['camera '.repeat(79),true],['camera '.repeat(80),false],['画'.repeat(149),true],['画'.repeat(150),false],['camera '.repeat(40)+'画'.repeat(74),true],['camera '.repeat(40)+'画'.repeat(75),false]]){
  setPrompt(value);assert.equal(checkbox.checked,expected,'visible checkbox uses the same automatic threshold as the server');
 }
 resolution.value='1080p';resolution.dispatchEvent(new Event('change'));
 assert.equal(checkbox.checked,true,'purchased Vgenv mode keeps its existing default');
 resolution.value='768p';resolution.dispatchEvent(new Event('change'));
 assert.equal(checkbox.checked,false,'switching back to bonus restores its automatic default');
 checkbox.checked=false;checkbox.dispatchEvent(new Event('change'));setPrompt('A paper boat moves.');
 assert.equal(checkbox.checked,false,'manual disable overrides a short prompt');
 checkbox.checked=true;checkbox.dispatchEvent(new Event('change'));setPrompt('画'.repeat(150));
 assert.equal(checkbox.checked,true,'manual enable overrides a long prompt');
 submit();await flush();
 assert.equal(requests.length,1);
 assert.equal(requests[0].body.optimizePrompt,true,'the manual choice reaches the video request');
 assert.equal(requests[0].source??requests[0].headers.get('x-seedance-credit-source'),'bonus');
});
