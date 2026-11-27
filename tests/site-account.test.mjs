import assert from 'node:assert/strict';
import test from 'node:test';
import { loadSiteAccount, initializeSiteAccount } from '../assets/site-account.mjs';

const user = { id: 'account-1', name: 'Example', email: 'example@example.test' };

test('public account reads the cookie session and account balance without caching either response', async () => {
  const calls = [], sessions = [];
  const result = await loadSiteAccount({
    fetchImpl: async (url, options) => {
      calls.push({ url, credentials: options.credentials, cache: options.cache });
      return Response.json(url.includes('/auth/') ? { user } : { credits: { remaining: 515 } });
    },
    onSession: value => sessions.push(value),
  });
  assert.deepEqual(result, { user, credits: 515 });
  assert.deepEqual(sessions, [user]);
  assert.deepEqual(calls, [
    { url: '/api/auth/get-session', credentials: 'same-origin', cache: 'no-store' },
    { url: '/api/credits/balance?account_summary=1', credentials: 'same-origin', cache: 'no-store' },
  ]);
});

test('guests and expired sessions never display a guest allowance as purchased account credits', async () => {
  for (const response of [Response.json(null), new Response(null, { status: 401 })]) {
    const calls = [];
    const result = await loadSiteAccount({ fetchImpl: async url => { calls.push(url); return response; } });
    assert.deepEqual(result, { user: null, credits: null });
    assert.deepEqual(calls, ['/api/auth/get-session']);
  }
  const result = await loadSiteAccount({ fetchImpl: async url => Response.json(url.includes('/auth/') ? { user } : { credits: { remaining: 10, guest: true } }) });
  assert.deepEqual(result, { user, credits: null });
});

test('a balance failure keeps the signed-in account visible, including while the balance is still loading', async () => {
  let shown = null;
  const result = await loadSiteAccount({
    onSession: value => { shown = value; },
    fetchImpl: async url => {
      if (url.includes('/auth/')) return Response.json({ user });
      assert.deepEqual(shown, user);
      throw new Error('Network unavailable');
    },
  });
  assert.deepEqual(result, { user, credits: null });
});

test('a temporary session failure is distinct from being logged out', async () => {
  let changed = false;
  await assert.rejects(loadSiteAccount({ fetchImpl: async () => new Response(null, { status: 503 }), onSession: () => { changed = true; } }), /Account unavailable/);
  assert.equal(changed, false);
});

class Element extends EventTarget {
  constructor(doc) { super(); this.ownerDocument = doc; this.children = []; this.dataset = {}; this.attributes = new Map(); }
  set textContent(value) { this.value = String(value); this.children = []; }
  get textContent() { return (this.value || '') + this.children.map(child => child.textContent).join(''); }
  append(...children) { for (const child of children) { child.parentNode = this; this.children.push(child); } }
  replaceChildren(...children) { for(const child of this.children) child.parentNode = null; this.value = ''; this.children = []; this.append(...children); }
  get lastChild() { return this.children.at(-1); }
  after(child) { const parent=this.parentNode; child.parentNode=parent; parent.children.splice(parent.children.indexOf(this)+1,0,child); }
  remove() { if(this.parentNode){const parent=this.parentNode;parent.children.splice(parent.children.indexOf(this),1);this.parentNode=null;} }
  setAttribute(key, value) { this.attributes.set(key, value); }
  getAttribute(key) { return this.attributes.get(key); }
  removeAttribute(key) { this.attributes.delete(key); }
  contains(node) { return node === this || this.children.some(child => child.contains(node)); }
  focus() { this.ownerDocument.activeElement = this; }
  querySelector(selector) {
    for (const child of this.children) {
      if (selector.startsWith('.') && child.className?.split(' ').includes(selector.slice(1))) return child;
      const found = child.querySelector(selector); if (found) return found;
    }
    return null;
  }
}

function headerFixture(t, fetchImpl, lang = 'en') {
  const doc = new EventTarget(); doc.documentElement = { lang }; doc.querySelector = () => null;
  doc.createElement = () => new Element(doc); doc.createTextNode = value => { const node = new Element(doc); node.textContent = value; return node; };
  const root = new Element(doc), events = new EventTarget();
  events.location = { origin: 'https://seedance.test', pathname: '/', search: '', reload() {} };
  const cleanup = initializeSiteAccount(root, { eventTarget: events, fetchImpl }); t.after(cleanup);
  return { root, events, value: () => root.querySelector('.site-account-credit-value')?.textContent };
}
const flush = async () => { for (let i = 0; i < 5; i++) await new Promise(resolve => setTimeout(resolve, 0)); };

for(const lang of ['en','zh']) test(`${lang}: public menu removes used and expired bonuses, and restores only an active balance`,async t=>{
 let credits={remaining:5,bonusRemaining:5,bonusExpiresAt:Date.now()+86400000,guest:false};
 const f=headerFixture(t,async url=>Response.json(url.includes('/auth/')?{user}:{credits}),lang);
 await flush();assert.match(f.root.querySelector('.site-account-bonus-notice').textContent,lang==='zh'?/还有 50 赠送积分/:/50 bonus credits left/);
 for(const next of [{bonusRemaining:0,bonusExpiresAt:Date.now()+86400000},{bonusRemaining:5,bonusExpiresAt:Date.now()-1},{bonusRemaining:5,bonusExpiresAt:null}]){
  credits={...credits,...next};f.events.dispatchEvent(new Event('seedance:credits-updated'));await flush();
  assert.doesNotMatch(f.root.textContent,/bonus credits left|赠送积分|Bonus credits expire/);
 }
 credits={...credits,bonusRemaining:5,bonusExpiresAt:Date.now()+86400000};f.events.dispatchEvent(new Event('focus'));await flush();
 assert.match(f.root.textContent,lang==='zh'?/还有 50 赠送积分/:/50 bonus credits left/);
});

test('public header formats the combined account summary once and explains bonus expiry', async t => {
  for (const [remaining, paidRemaining, expected] of [[5, 0, '50'], [705, 700, '7,050']]) {
    const calls = [];
    const f = headerFixture(t, async url => {
      calls.push(url);
      return Response.json(url.includes('/auth/') ? { user } : { credits: {
        remaining: url.includes('account_summary=1') ? remaining : paidRemaining,
        paidRemaining, bonusRemaining: 5, bonusExpiresAt: Date.now()+86400000, guest: false,
      } });
    });
    await flush();
    assert.equal(f.value(), expected);
    assert.deepEqual(calls, ['/api/auth/get-session', '/api/credits/balance?account_summary=1']);
    assert.match(f.root.querySelector('.site-account-credits').title, /bonus credits.*only.*videos/i);
    assert.match(f.root.textContent, /50 bonus credits left · Expires in 1 day/);
    assert.match(f.root.textContent, /Purchased credits never expire/);
  }
});

test('signed-in header shows an unknown balance while loading, not a false zero', async t => {
  let finish;
  const response = new Promise(resolve => { finish = resolve; });
  const f = headerFixture(t, url => url.includes('/auth/') ? Response.json({ user }) : response);
  await flush(); assert.equal(f.value(), '—');
  finish(Response.json({ credits: { remaining: 3, bonusRemaining: 3 } }));
  await flush(); assert.equal(f.value(), '30');
});

test('guest image events cannot replace the header; account, payment and focus events reload the authoritative summary', async t => {
  let remaining = 3; const calls = [];
  const f = headerFixture(t, async url => { calls.push(url); return Response.json(url.includes('/auth/') ? { user } : { credits: { remaining } }); });
  await flush(); const initial = calls.length;
  f.events.dispatchEvent(new CustomEvent('seedance:credits-updated', { detail: { context: 'guest-image', remaining: 999 } }));
  await flush(); assert.equal(calls.length, initial); assert.equal(f.value(), '30');
  for (const type of ['seedance:credits-updated', 'seedance:payment-verified', 'focus']) {
    remaining += 1;
    f.events.dispatchEvent(new CustomEvent(type, { detail: { context: 'account', remaining: 999 } }));
    await flush(); assert.equal(f.value(), String(remaining * 10));
    assert.equal(calls.at(-1), '/api/credits/balance?account_summary=1');
  }
});

test('account switches and logout ignore an older pending credit response', async t => {
  let currentUser = user, first = true, finish;
  const oldResponse = new Promise(resolve => { finish = resolve; });
  const f = headerFixture(t, async url => {
    if (url.includes('/auth/')) return Response.json(currentUser ? { user: currentUser } : null);
    if (first) { first = false; return oldResponse; }
    return Response.json({ credits: { remaining: 3 } });
  });
  await flush(); assert.equal(f.value(), '—');
  currentUser = { ...user, id: 'account-2' };
  f.events.dispatchEvent(new Event('seedance:auth-changed')); await flush(); assert.equal(f.value(), '30');
  currentUser = null;
  f.events.dispatchEvent(new Event('seedance:auth-changed')); await flush(); assert.equal(f.value(), undefined);
  finish(Response.json({ credits: { remaining: 700 } })); await flush();
  assert.equal(f.value(), undefined); assert.ok(f.root.querySelector('.site-account-login'));
});
