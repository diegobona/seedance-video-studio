import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'

const hooks=registerHooks({load(url,context,next){
  if(url.endsWith('.css'))return {format:'module',shortCircuit:true,source:'export default {}'}
  return next(url,context)
}})
const {CreationDownload}=await import('../src/components/creations-page')
hooks.deregister()

const video={id:'bonus-video',kind:'video' as const,status:'succeeded',prompt:'A running fox',model:'video',
  createdAt:'2026-11-14T00:00:00Z',expiresAt:'2026-12-14T00:00:00Z',duration:5,aspectRatio:'16:9',
  mediaState:'available',mediaUrl:'/api/creations/media?id=bonus-video',downloadUrl:null,bonusVideo:true,downloadLocked:true}

test('bonus video download actions remain visible but lead to purchasing, never the media URL',()=>{
  for(const locale of ['en','zh'])for(const compact of [false,true]){
    const html=renderToString(createElement(CreationDownload,{item:video,locale,compact,onState:()=>{}}))
    assert.match(html,new RegExp(`href="${locale==='zh'?'/zh':''}/checkout"`))
    assert.match(html,/aria-haspopup="dialog"/)
    assert.match(html,locale==='zh'?/aria-label="解锁下载"/:/aria-label="Unlock download"/)
    assert.doesNotMatch(html,/api\/creations\/media|download=1/)
    assert.match(html,/<svg/,'the action keeps its download icon')
  }
})

test('a purchased pack unlocks the previous bonus video action without another debit or purchase entry',()=>{
  const item={...video,downloadLocked:false,downloadUrl:'/api/creations/media?id=bonus-video&download=1'}
  const html=renderToString(createElement(CreationDownload,{item,locale:'en',onState:()=>{}}))
  assert.match(html,/href="\/api\/creations\/media\?id=bonus-video&amp;download=1"/)
  assert.match(html,/aria-label="Download"/)
  assert.doesNotMatch(html,/checkout|aria-haspopup|Unlock download/)
})

test('paid video and image downloads keep their existing links; unavailable files expose no action',()=>{
  for(const kind of ['video','image'] as const){
    const item={...video,kind,bonusVideo:false,downloadLocked:false,downloadUrl:`/api/creations/media?id=${kind}&download=1`}
    const html=renderToString(createElement(CreationDownload,{item,locale:'en',onState:()=>{}}))
    assert.match(html,new RegExp(`href="/api/creations/media\\?id=${kind}&amp;download=1"`))
    assert.doesNotMatch(html,/checkout|aria-haspopup/)
  }
  for(const downloadLocked of [false,true]){
    const html=renderToString(createElement(CreationDownload,{item:{...video,downloadLocked,mediaUrl:null},locale:'en',onState:()=>{}}))
    assert.equal(html,'')
  }
})
