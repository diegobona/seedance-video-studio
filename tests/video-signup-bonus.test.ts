import assert from 'node:assert/strict'
import test from 'node:test'
import { videoCreditCost } from '../app/video-credit-pricing.mjs'
import { createD1TestDatabase } from './helpers/d1-test-db'
import { createRegisteredVideoTrialStore } from '../src/db/registered-video-trials'
import { createD1GenerationCreditStore } from '../src/db/d1-generation-credits'
import { createD1VideoGenerationTaskStore } from '../src/db/d1-video-generation-tasks'
import { createStripePaymentStore } from '../src/db/stripe-payments'

test('verified signup has five video-only credits, reserves one full basic video atomically and refunds to its original pool', async () => {
 const {db,dispose}=await createD1TestDatabase()
 try {
  for(const id of ['owner','other']) {
   await db.prepare('INSERT INTO user(id,name,email,email_verified,credit_balance) VALUES(?,?,?,1,0)').bind(id,id,`${id}@example.test`).run()
   await db.prepare('INSERT INTO account(id,account_id,provider_id,user_id) VALUES(?,?,\'google\',?)').bind(id,id,id).run()
  }
  const claims=createRegisteredVideoTrialStore(db), network='a'.repeat(64),device='b'.repeat(64)
  const results=await Promise.all(Array.from({length:4},()=>claims.claim('owner',network,device)))
  assert.ok(results.every(r=>r?.remaining===5),'registration funds one five-second basic video')
  assert.equal(await claims.claim('other',network,null),null)
  assert.equal(await claims.claim('other','c'.repeat(64),device),null)
  const images=createD1GenerationCreditStore(db),videos=createD1VideoGenerationTaskStore(db,network)
  assert.equal(await images.getBalance('owner'),0,'video bonus cannot fund images')
  assert.equal(await images.reserve('owner',1),null)
  const meta={workflowId:'vgenv_v3_base_standard_768p',duration:5,resolution:'768p',aspectRatio:'16:9'}
  assert.equal(await videos.reserveAndCreate('owner',4,{...meta,duration:4},undefined,{bonusOnly:true}),null)
  assert.equal(await videos.reserveAndCreate('owner',8,{...meta,resolution:'1080p'},undefined,{bonusOnly:true}),null)
  await db.prepare('UPDATE user SET credit_balance=credit_balance+2 WHERE id=?').bind('owner').run()
  assert.equal(await videos.reserveAndCreate('owner',5,meta,undefined,{paidOnly:true}),null)
  const jobs=await Promise.all(Array.from({length:3},()=>videos.reserveAndCreate('owner',5,meta,undefined,{bonusOnly:true})))
  assert.equal(jobs.filter(Boolean).length,1,'concurrent requests cannot overspend either pool')
  const job=jobs.find(Boolean)!
  assert.equal((await claims.get('owner'))?.remaining,0)
  await videos.finalizeSubmissionFailure(job.task.id,'failed','Confirmed failure')
  await videos.finalizeSubmissionFailure(job.task.id,'failed','Confirmed failure')
  assert.equal((await claims.get('owner'))?.remaining,5,'refund restores original bonus once')
  assert.equal(await images.getBalance('owner'),2,'refund restores purchased part once')
  assert.equal((await claims.claim('owner','d'.repeat(64),null))?.remaining,5,'relogin does not refill')
  await db.prepare('UPDATE user SET billing_hold=1 WHERE id=?').bind('owner').run()
  await assert.rejects(videos.reserveAndCreate('owner',5,meta,undefined,{videoBonus:true}),/BILLING_HOLD/)
  await db.prepare('UPDATE user SET billing_hold=0 WHERE id=?').bind('owner').run()
  const partial=await images.reserve('owner',5,{videoBonus:true})
  assert.ok(partial)
  await images.settle(partial.id,2)
  assert.equal((await claims.get('owner'))?.remaining,3,'partial settlement consumes bonus first')
  assert.equal(await images.getBalance('owner'),2,'partial settlement returns all unused paid credits')
  assert.equal(await images.reserve('owner',5,{bonusOnly:true}),null,'partial bonus cannot combine with paid funds in bonus-only mode')
 } finally {await dispose()}
})


test('video quotes reject unsupported durations, models and resolutions', () => {
 assert.equal(videoCreditCost({duration:4,resolution:'768p'}),4)
 assert.equal(videoCreditCost({duration:5,resolution:'768p'}),5)
 for(const duration of [0,3,16,300,4.5,NaN]) assert.equal(videoCreditCost({duration,resolution:'768p'}),null)
 assert.equal(videoCreditCost({duration:5,resolution:'1080p'}),8)
 assert.equal(videoCreditCost({duration:5,resolution:'720p'}),null)
 assert.equal(videoCreditCost({duration:5,resolution:'768p',model:'unpriced-model'}),null)
})

test('refunds and disputes revoke purchased credits without touching the video bonus', async () => {
 const {db,dispose}=await createD1TestDatabase()
 try {
  const payments=createStripePaymentStore(db), credits=createD1GenerationCreditStore(db)
  for(const [index,reason] of ['charge.refunded','charge.dispute.created'].entries()) {
   const id=`refund-owner-${index}`
   await db.prepare(`INSERT INTO user(id,name,email,email_verified,credit_balance,daily_credit_date) VALUES(?,?,?,1,0,date('now','+8 hours'))`).bind(id,id,`${id}@example.test`).run()
   await db.prepare(`INSERT INTO account(id,account_id,provider_id,user_id) VALUES(?,?,'google',?)`).bind(id,id,id).run()
   await createRegisteredVideoTrialStore(db).claim(id,String(index+1).repeat(64),null)
   await payments.createOrder(id,id,'price_test',false)
   await payments.fulfill({eventId:`paid-${id}`,orderId:id,sessionId:`cs-${id}`,paymentIntentId:`pi-${id}`})
   const image=await credits.reserve(id,1)
   assert.ok(image);await credits.settle(image.id)
   await payments.reverse(`reversed-${id}`,`pi-${id}`,reason)
   const balance=await db.prepare('SELECT credit_balance,video_bonus_credits,billing_hold FROM user WHERE id=?').bind(id).first<{credit_balance:number;video_bonus_credits:number;billing_hold:number}>()
   assert.equal(balance?.credit_balance,5,'refund must preserve all unspent bonus credits')
   assert.equal(balance?.video_bonus_credits,5)
   assert.equal(balance?.billing_hold,index)
   assert.equal(await credits.getBalance(id),0)
  }
 } finally {await dispose()}
})
