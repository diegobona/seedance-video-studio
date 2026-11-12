import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeHomeVideo } from '../app/home-video.mjs';
import { initializeStudio } from '../app/studio.js';
import { createStudioEnvironment, parseTestHtml } from './helpers/studio-dom.mjs';

async function flush() { for (let i = 0; i < 4; i++) await new Promise(resolve => setImmediate(resolve)); }

for (const page of ['home','studio']) for (const zh of [false,true]) {
  test(`${page} (${zh?'zh':'en'}): anonymous video shows its price and opens Google sign-in before prompt validation`, async context => {
    const requests = [];
    const fetchImpl = async url => {
      if (String(url).startsWith('/api/credits/balance')) return Response.json({ credits: { remaining:0,guest:false,authenticated:false,loginRequired:true,maxReferences:9,expiresDaily:false } });
      requests.push(url); throw new Error('Anonymous video must not submit');
    };
    const environment = createStudioEnvironment({modelId:'minimax-h3',fetchImpl});
    let cleanup, authEvents=0;
    const matchMedia = Object.getOwnPropertyDescriptor(globalThis,'matchMedia');
    context.after(async()=>{ cleanup?.(); await flush(); environment.restore();
      if(matchMedia)Object.defineProperty(globalThis,'matchMedia',matchMedia);else delete globalThis.matchMedia; });
    environment.window.addEventListener(page==='home'?'seedance:home-auth':'seedance:auth-required',()=>authEvents++);
    let button,submit,duration;
    if(page==='home') {
      const document=parseTestHtml(readFileSync(zh?'zh/index.html':'index.html','utf8'));
      document.defaultView=environment.window; document.documentElement.lang=zh?'zh':'en';globalThis.document=document;
      globalThis.matchMedia=()=>({matches:false});
      const root=document.querySelector('[data-home-video]');
      const find=name=>root.querySelector(`[data-home-${name}]`);
      find('player').pause=()=>{};find('player').play=()=>Promise.resolve();
      find('prompt').value='';button=find('generate');duration=find('duration');
      assert.equal(button.textContent,zh?'生成 | 50 积分':'Generate | 50 Credits','static CTA matches default quote');
      submit=()=>find('form').dispatchEvent(new Event('submit',{cancelable:true}));
      cleanup=initializeHomeVideo(root,{fetchImpl});
    } else {
      environment.document.querySelector('.studio-shell').dataset.authenticated='false';
      if(zh)history.pushState({},'','/zh/app/?model=minimax-h3');
      environment.element('studio-prompt').value='';button=environment.element('generate-button');duration=environment.element('video-duration');
      submit=()=>button.click();cleanup=initializeStudio();
    }
    await flush();assert.equal(button.disabled,false);assert.equal(duration.value,'5');
    for(const seconds of [5,4,10]){
      duration.value=String(seconds);duration.dispatchEvent(new Event('change'));await flush();
      assert.equal(button.textContent,zh?`生成 | ${seconds*10} 积分`:`Generate | ${seconds*10} Credits`);
      assert.doesNotMatch(button.textContent,/Google|bonus|赠送|free/i);
      submit();await flush();
    }
    assert.equal(authEvents,3);assert.deepEqual(requests,[]);
  });
}

for (const page of ['home', 'studio']) {
  for (const zh of [false, true]) {
    test(`${page} (${zh ? 'zh' : 'en'}): empty input is actionable without submitting, and a valid draft submits only once`, async context => {
      const requests = [];
      const fetchImpl = async (url, options) => {
        if (String(url).startsWith('/api/credits/balance')) return Response.json({ credits: { remaining: 10, guest: true, authenticated: true, maxReferences: 5, expiresDaily: false } });
        requests.push({ url, options });
        return new Promise(() => {});
      };
      const environment = createStudioEnvironment({ modelId: 'minimax-h3', fetchImpl });
      let cleanup;
      const previousMatchMedia = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
      context.after(async () => {
        try { cleanup?.(); await flush(); } finally {
          environment.restore();
          if (previousMatchMedia) Object.defineProperty(globalThis, 'matchMedia', previousMatchMedia);
          else delete globalThis.matchMedia;
        }
      });
      let document = environment.document, prompt, error, button, submit, chooseReference;
      if (page === 'home') {
        document = parseTestHtml(readFileSync(zh ? 'zh/index.html' : 'index.html', 'utf8'));
        document.defaultView = environment.window;
        document.documentElement.lang = zh ? 'zh' : 'en';
        globalThis.document = document;
        globalThis.matchMedia = () => ({ matches: false });
        const root = document.querySelector('[data-home-video]');
        const find = name => root.querySelector(`[data-home-${name}]`);
        find('player').pause = () => {};
        find('player').play = () => Promise.resolve();
        prompt = find('prompt'); error = find('prompt-error'); button = find('generate');
        submit = () => find('form').dispatchEvent(new Event('submit', { cancelable: true }));
        chooseReference = () => root.querySelector('[data-home-mode="reference"]').click();
        cleanup = initializeHomeVideo(root, { fetchImpl });
      } else {
        document.querySelector('.studio-shell').dataset.authenticated = 'true';
        if (zh) history.pushState({}, '', '/zh/app/?model=minimax-h3');
        prompt = environment.element('studio-prompt');
        error = document.createElement('p'); error.setAttribute('id', 'studio-prompt-error'); error.hidden = true;
        prompt.after(error);
        button = environment.element('generate-button');
        submit = () => button.click();
        chooseReference = () => document.querySelector('[data-video-mode="reference"]').click();
        cleanup = initializeStudio();
      }
      await flush();
      prompt.value = '  ';
      prompt.dispatchEvent(new Event('input'));
      assert.equal(button.disabled, false);
      submit(); await flush();
      assert.equal(document.activeElement, prompt);
      assert.equal(error.hidden, false);
      assert.match(error.textContent, zh ? /请先描述/ : /Please describe/);
      assert.equal(requests.length, 0, 'empty prompts never call generation or verification endpoints');
      prompt.value = 'A fox running through a forest';
      prompt.dispatchEvent(new Event('input'));
      assert.equal(error.hidden, true);
      chooseReference();
      assert.equal(button.disabled, false);
      submit(); await flush();
      assert.equal(requests.length, 0, 'missing reference images are validated before any request');
      document.querySelector(page === 'home' ? '[data-home-mode="text"]' : '[data-video-mode="text"]').click();
      submit(); submit(); await flush();
      assert.equal(requests.filter(request => request.url === '/api/videos/generate').length, 1);
      assert.equal(button.disabled, true, 'pending requests cannot be duplicated');
    });
  }
}
