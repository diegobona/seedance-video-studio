import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import test from 'node:test'
import { unstable_splitSqlQuery } from 'wrangler'
import { createD1TestDatabase } from './helpers/d1-test-db'
import { createRegisteredVideoTrialStore } from '../src/db/registered-video-trials'
import { createD1GenerationCreditStore, VIDEO_BONUS_LIFETIME_MS } from '../src/db/d1-generation-credits'
import { createD1VideoGenerationTaskStore } from '../src/db/d1-video-generation-tasks'

const hash = (n: number) => n.toString(16).padStart(64,'0')
async function addUser(db: D1Database,id:string,paid=20,createdAt=Date.now(),verified=1) {
 await db.prepare(`INSERT INTO user(id,name,email,email_verified,credit_balance,daily_credit_date,created_at)
  VALUES(?,?,?,?,?,date('now','+8 hours'),?)`).bind(id,id,`${id}@example.test`,verified,paid,createdAt).run()
}

test('bonus expires seven days from signup; paid funds, late claims and expiry refunds cannot extend or convert it',async()=>{
 const {db,dispose}=await createD1TestDatabase()
 try {
  const claims=createRegisteredVideoTrialStore(db),credits=createD1GenerationCreditStore(db)
  const createdAt=Date.now()-6*24*60*60*1000
  await addUser(db,'expiry',20,createdAt)
  assert.equal((await claims.claim('expiry',hash(1),null))?.remaining,5)
  let balance=await credits.getBreakdown!('expiry')
  assert.equal(balance.bonusExpiresAt,createdAt+VIDEO_BONUS_LIFETIME_MS,'lazy claim must not start a new seven-day window')
  assert.equal(balance.bonusRemaining,5);assert.equal(balance.paidRemaining,20)
  await db.prepare('UPDATE user SET created_at=? WHERE id=?').bind(Date.now()-VIDEO_BONUS_LIFETIME_MS-1000,'expiry').run()
  balance=await credits.getBreakdown!('expiry')
  assert.equal(balance.bonusRemaining,0);assert.equal(balance.paidRemaining,20)
  assert.deepEqual(await db.prepare('SELECT credit_balance,video_bonus_credits FROM user WHERE id=?').bind('expiry').first(),{credit_balance:20,video_bonus_credits:0})
  assert.equal((await claims.claim('expiry',hash(2),null))?.remaining,0,'expired claims remain spent tombstones')

  await addUser(db,'late',20,Date.now()-VIDEO_BONUS_LIFETIME_MS-1000)
  assert.equal((await claims.claim('late',hash(3),null))?.remaining,0,'claim after seven days cannot grant fresh credits')
  assert.equal(await credits.getBalance('late'),20)
  assert.equal((await db.prepare('SELECT granted_credits FROM video_signup_bonus WHERE user_id=?').bind('late').first<{granted_credits:number}>())?.granted_credits,0)
  await addUser(db,'unverified',20,Date.now(),0)
  assert.equal(await claims.claim('unverified',hash(4),null),null)

  for(const [index,mode] of ['refund','partial','success'].entries()) {
   const id=`pending-${mode}`
   await addUser(db,id)
   await claims.claim(id,hash(index+10),null)
   const reservation=await credits.reserve(id,8,{videoBonus:true})
   assert.ok(reservation,'historical mixed reservations must retain safe refund support')
   await db.prepare('UPDATE user SET created_at=? WHERE id=?').bind(Date.now()-VIDEO_BONUS_LIFETIME_MS-1000,id).run()
   if(mode==='refund') {await credits.refund(reservation.id);await credits.refund(reservation.id)}
   else {await credits.settle(reservation.id,mode==='partial'?2:8);await credits.refund(reservation.id)}
   const row=await db.prepare('SELECT credit_balance,video_bonus_credits FROM user WHERE id=?').bind(id).first()
   assert.deepEqual(row,{credit_balance:mode==='success'?17:20,video_bonus_credits:0},`${mode}: only unused paid credits may return after expiry`)
   balance=await credits.getBreakdown!(id)
   assert.equal(balance.bonusRemaining,0)
   assert.equal(balance.paidRemaining,mode==='success'?17:20)
  }

  await addUser(db,'paid-1080')
  await claims.claim('paid-1080',hash(20),null)
  const tasks=createD1VideoGenerationTaskStore(db)
  const job=await tasks.reserveAndCreate('paid-1080',8,{workflowId:'vgenv_v3_base_standard_768p_2x',duration:5,resolution:'1080p',aspectRatio:'16:9'},undefined,{paidOnly:true})
  assert.ok(job)
  balance=await credits.getBreakdown!('paid-1080')
  assert.equal(balance.paidRemaining,12);assert.equal(balance.bonusRemaining,5)
  await tasks.finalizeSubmissionFailure(job.task.id,'failed','Synthetic failure')
  assert.equal((await credits.getBreakdown!('paid-1080')).paidRemaining,20)
 } finally {await dispose()}
})

test('migration tops up only untouched active grants and preserves spent claims, deadlines and in-flight refunds',async()=>{
 const {db,dispose}=await createD1TestDatabase({migrations:false})
 try {
  const directory=new URL('../migrations/d1/',import.meta.url)
  const names=(await readdir(directory)).filter(name=>name.endsWith('.sql')).sort()
  const apply=async(name:string)=>{
   const source=await readFile(new URL(name,directory),'utf8')
   const chunks=source.split(/^\s*--> statement-breakpoint\s*$/m).filter(statement=>statement.trim())
   const statements=name.startsWith('0021_')?unstable_splitSqlQuery(source):chunks
   assert.equal(statements.length,chunks.length,`${name}: CLI parser must preserve every complete migration statement`)
   for(const statement of statements) if(statement.trim()) await db.prepare(statement).run()
  }
  for(const name of names.filter(name=>name<'0021')) await apply(name)
  const oldDate=Date.now()-VIDEO_BONUS_LIFETIME_MS-1000
  const activeDate=Date.now()-6*24*60*60*1000
  for(const [index,id] of ['old-active','old-spent','old-expired','old-pending','old-held','old-used','old-inflight'].entries()) {
   await addUser(db,id,20,id==='old-expired'||id==='old-pending'?oldDate:activeDate)
   await db.prepare(`INSERT INTO account(id,account_id,provider_id,user_id) VALUES(?,?,'google',?)`).bind(id,id,id).run()
   await db.prepare('INSERT INTO video_signup_bonus(user_id,network_hash,granted_credits) VALUES(?,?,3)').bind(id,hash(100+index)).run()
  }
  await db.prepare(`UPDATE user SET credit_balance=20,video_bonus_credits=0 WHERE id='old-spent'`).run()
  await db.prepare(`UPDATE user SET billing_hold=1 WHERE id='old-held'`).run()
  for(const id of ['old-used','old-inflight']) {
   await db.prepare(`INSERT INTO generation_credit_reservation(id,user_id,credits,video_bonus_credits,daily_credit_date,status)
    VALUES(?,?,1,1,date('now','+8 hours'),'reserved')`).bind(`${id}-reservation`,id).run()
  }
  await db.prepare(`UPDATE generation_credit_reservation SET status='settled' WHERE id='old-used-reservation'`).run()
  // Reserve through the old trigger so the migration has a real pending mixed debit.
  await db.prepare(`INSERT INTO generation_credit_reservation(id,user_id,credits,video_bonus_credits,daily_credit_date,status)
   VALUES('old-pending-reservation','old-pending',5,3,date('now','+8 hours'),'reserved')`).run()
  for(const name of names.filter(name=>name>='0021')) await apply(name)
  const credits=createD1GenerationCreditStore(db),claims=createRegisteredVideoTrialStore(db)
  assert.equal((await claims.claim('old-active',hash(200),null))?.remaining,5,'untouched active grants receive the approved two-credit top-up')
  assert.equal((await credits.getBreakdown!('old-active')).bonusExpiresAt,activeDate+VIDEO_BONUS_LIFETIME_MS,'top-up does not reset the signup deadline')
  assert.equal((await claims.claim('old-active',hash(200),null))?.remaining,5,'repeat claims cannot reapply the top-up')
  assert.equal((await claims.claim('old-spent',hash(201),null))?.remaining,0,'spent grant does not reset')
  assert.equal((await claims.claim('old-expired',hash(202),null))?.remaining,0)
  assert.equal(await credits.getBalance('old-expired'),20,'migration removes only the expired bonus')
  for(const id of ['old-held','old-used','old-inflight']) {
   const row=await db.prepare('SELECT granted_credits FROM video_signup_bonus WHERE user_id=?').bind(id).first<{granted_credits:number}>()
   assert.equal(row?.granted_credits,3,`${id} must not receive a top-up`)
  }
  await credits.refund('old-pending-reservation');await credits.refund('old-pending-reservation')
  assert.deepEqual(await db.prepare(`SELECT credit_balance,video_bonus_credits FROM user WHERE id='old-pending'`).first(),{credit_balance:20,video_bonus_credits:0})
  const rows=await db.prepare('SELECT granted_credits FROM video_signup_bonus').all<{granted_credits:number}>()
  assert.equal(rows.results.length,7);assert.equal(rows.results.filter(row=>row.granted_credits===5).length,1,'only the approved eligible row is upgraded')
  await addUser(db,'new-after-migration')
  assert.equal((await claims.claim('new-after-migration',hash(203),null))?.remaining,5)
 } finally {await dispose()}
})
