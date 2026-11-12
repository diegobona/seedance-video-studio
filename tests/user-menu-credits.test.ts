import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import * as menu from '../src/components/user-menu'

const flush = async () => { for (let i=0;i<4;i++) await new Promise(resolve=>setImmediate(resolve)) }
const summary = (paid=0,bonus=3) => ({remaining:paid+bonus,paidRemaining:paid,bonusRemaining:bonus,dailyRemaining:0,dailyGrant:0,generationCost:1})
const update = (detail:object) => new CustomEvent('seedance:credits-updated',{detail})

test('first Google login reads authoritative account summary and renders 30 public credits',async()=>{
 assert.equal(typeof menu.subscribeUserMenuCredits,'function')
 const calls:any[]=[],states:any[]=[],events=new EventTarget()
 const stop=menu.subscribeUserMenuCredits({userId:'new-google',eventTarget:events,onChange:state=>states.push(state),fetchImpl:async(url,options)=>{
  calls.push({url,options});return Response.json({credits:summary()})
 }})
 await flush();stop()
 assert.equal(calls[0].url,'/api/credits/balance?account_summary=1')
 assert.equal(calls[0].options.cache,'no-store')
 assert.equal(states.at(-1).remaining,3)
 for(const locale of ['en','zh'] as const){
  const html=renderToString(createElement(menu.UserMenuCreditPill,{credits:states.at(-1),locale}))
  assert.match(html,/<b>30<\/b>/)
  assert.match(html,locale==='zh'?/30 剩余积分/:/30 credits remaining/)
 }
})

test('mixed header and dropdown show 7,030 total, 7,000 purchased and 30 video-only bonus',()=>{
 assert.equal(typeof menu.UserMenuCreditRows,'function')
 for(const locale of ['en','zh'] as const){
  const credits=summary(700)
  const pill=renderToString(createElement(menu.UserMenuCreditPill,{credits,locale}))
  const rows=renderToString(createElement(menu.UserMenuCreditRows,{credits,locale}))
  assert.match(pill,/<b>7,030<\/b>/)
  assert.match(rows,/7,000/);assert.match(rows,/>30</)
  assert.match(rows,locale==='zh'?/视频赠送积分（仅限视频）/:/Video bonus credits \(video only\)/)
  const unknown=renderToString(createElement(menu.UserMenuCreditPill,{credits:null,locale}))
  assert.match(unknown,/<b>—<\/b>/)
 }
})

test('image events cannot replace combined totals; payment and refund events refresh the summary',async()=>{
 assert.equal(typeof menu.subscribeUserMenuCredits,'function')
 const states:any[]=[],events=new EventTarget();let server=summary(700),release:any
 const stop=menu.subscribeUserMenuCredits({userId:'account',eventTarget:events,onChange:state=>states.push(state),fetchImpl:async()=>{
  if(release!==undefined)return new Promise(resolve=>{release=resolve})
  return Response.json({credits:server})
 }})
 await flush();assert.equal(states.at(-1).remaining,703)
 release=null;events.dispatchEvent(update({context:'account',remaining:699}));await flush()
 assert.equal(states.at(-1).remaining,703,'image paid-only event must not overwrite the total')
 release(Response.json({credits:summary(699)}));release=undefined;await flush();assert.equal(states.at(-1).remaining,702)
 server=summary(1399);events.dispatchEvent(new Event('seedance:payment-verified'));await flush();assert.equal(states.at(-1).remaining,1402)
 server=summary(699);events.dispatchEvent(update({context:'account',remaining:699}));await flush();assert.equal(states.at(-1).remaining,702)
 stop()
})

test('stale requests and a previous account cannot overwrite the latest account summary',async()=>{
 assert.equal(typeof menu.subscribeUserMenuCredits,'function')
 const pending:any[]=[],states:any[]=[],events=new EventTarget()
 const fetchImpl:any=async()=>new Promise(resolve=>pending.push(resolve))
 const stop=menu.subscribeUserMenuCredits({userId:'first',eventTarget:events,onChange:state=>states.push(state),fetchImpl})
 await flush();events.dispatchEvent(new Event('focus'));await flush()
 pending[1](Response.json({credits:summary(700)}));await flush()
 pending[0](Response.json({credits:summary()}));await flush();assert.equal(states.at(-1).remaining,703)
 events.dispatchEvent(new Event('focus'));await flush();stop()
 const stopNext=menu.subscribeUserMenuCredits({userId:'second',eventTarget:events,onChange:state=>states.push(state),fetchImpl})
 await flush();pending[3](Response.json({credits:summary()}));await flush()
 pending[2](Response.json({credits:summary(900)}));await flush()
 assert.equal(states.at(-1).userId,'second');assert.equal(states.at(-1).remaining,3)
 const count=pending.length;stopNext();events.dispatchEvent(new Event('focus'));await flush();assert.equal(pending.length,count)
})
