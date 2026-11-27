import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import * as menu from '../src/components/user-menu'

const flush = async () => { for (let i=0;i<4;i++) await new Promise(resolve=>setImmediate(resolve)) }
const summary = (paid=0,bonus=5) => ({remaining:paid+bonus,paidRemaining:paid,bonusRemaining:bonus,bonusExpiresAt:Date.now()+86400000,dailyRemaining:0,dailyGrant:0,generationCost:1})
const update = (detail:object) => new CustomEvent('seedance:credits-updated',{detail})

test('first login reads authoritative account summary and renders 50 public credits',async()=>{
 assert.equal(typeof menu.subscribeUserMenuCredits,'function')
 const calls:any[]=[],states:any[]=[],events=new EventTarget()
 const stop=menu.subscribeUserMenuCredits({userId:'new-google',eventTarget:events,onChange:state=>states.push(state),fetchImpl:async(url,options)=>{
  calls.push({url,options});return Response.json({credits:summary()})
 }})
 await flush();stop()
 assert.equal(calls[0].url,'/api/credits/balance?account_summary=1')
 assert.equal(calls[0].options.cache,'no-store')
 assert.equal(states.at(-1).remaining,5)
 for(const locale of ['en','zh'] as const){
  const html=renderToString(createElement(menu.UserMenuCreditPill,{credits:states.at(-1),locale}))
  assert.match(html,/<b>50<\/b>/)
  assert.match(html,locale==='zh'?/50 剩余积分/:/50 credits remaining/)
 }
})

test('header and dropdown show 7,050 total and distinguish paid and expiring 720P bonus',()=>{
 assert.equal(typeof menu.UserMenuCreditRows,'function')
 for(const locale of ['en','zh'] as const){
  const credits=summary(700)
  const pill=renderToString(createElement(menu.UserMenuCreditPill,{credits,locale}))
  const rows=renderToString(createElement(menu.UserMenuCreditRows,{credits,locale}))
  assert.match(pill,/<b>7,050<\/b>/)
  assert.match(rows,/7,000/)
  assert.match(rows,locale==='zh'?/还有 50 赠送积分 · 1 天后过期/:/50 bonus credits left · Expires in 1 day/)
  const unknown=renderToString(createElement(menu.UserMenuCreditPill,{credits:null,locale}))
  assert.match(unknown,/<b>—<\/b>/)
 }
})

test('menu hides the entire bonus line for empty, expired or unknown bonus balances',()=>{
 for(const locale of ['en','zh'] as const) for(const credits of [null,summary(700,0),{...summary(700),bonusExpiresAt:Date.now()-1},{...summary(700),bonusExpiresAt:null}]){
  const rows=renderToString(createElement(menu.UserMenuCreditRows,{credits,locale}))
  assert.doesNotMatch(rows,/credit-bonus-notice|赠送积分|bonus credits/i)
 }
})

test('image events cannot replace combined totals; payment and refund events refresh the summary',async()=>{
 assert.equal(typeof menu.subscribeUserMenuCredits,'function')
 const states:any[]=[],events=new EventTarget();let server=summary(700),release:any
 const stop=menu.subscribeUserMenuCredits({userId:'account',eventTarget:events,onChange:state=>states.push(state),fetchImpl:async()=>{
  if(release!==undefined)return new Promise(resolve=>{release=resolve})
  return Response.json({credits:server})
 }})
 await flush();assert.equal(states.at(-1).remaining,705)
 release=null;events.dispatchEvent(update({context:'account',remaining:699}));await flush()
 assert.equal(states.at(-1).remaining,705,'image paid-only event must not overwrite the total')
 release(Response.json({credits:summary(699)}));release=undefined;await flush();assert.equal(states.at(-1).remaining,704)
 server=summary(1399);events.dispatchEvent(new Event('seedance:payment-verified'));await flush();assert.equal(states.at(-1).remaining,1404)
 server=summary(699);events.dispatchEvent(update({context:'account',remaining:699}));await flush();assert.equal(states.at(-1).remaining,704)
 stop()
})

test('stale requests and a previous account cannot overwrite the latest account summary',async()=>{
 assert.equal(typeof menu.subscribeUserMenuCredits,'function')
 const pending:any[]=[],states:any[]=[],events=new EventTarget()
 const fetchImpl:any=async()=>new Promise(resolve=>pending.push(resolve))
 const stop=menu.subscribeUserMenuCredits({userId:'first',eventTarget:events,onChange:state=>states.push(state),fetchImpl})
 await flush();events.dispatchEvent(new Event('focus'));await flush()
 pending[1](Response.json({credits:summary(700)}));await flush()
 pending[0](Response.json({credits:summary()}));await flush();assert.equal(states.at(-1).remaining,705)
 events.dispatchEvent(new Event('focus'));await flush();stop()
 const stopNext=menu.subscribeUserMenuCredits({userId:'second',eventTarget:events,onChange:state=>states.push(state),fetchImpl})
 await flush();pending[3](Response.json({credits:summary()}));await flush()
 pending[2](Response.json({credits:summary(900)}));await flush()
 assert.equal(states.at(-1).userId,'second');assert.equal(states.at(-1).remaining,5)
 const count=pending.length;stopNext();events.dispatchEvent(new Event('focus'));await flush();assert.equal(pending.length,count)
})
