import assert from 'node:assert/strict'
import test from 'node:test'
import { createD1TestDatabase } from './helpers/d1-test-db'
import { createRegisteredVideoTrialStore } from '../src/db/registered-video-trials'
import { createD1VideoGenerationTaskStore } from '../src/db/d1-video-generation-tasks'

test('Google trial is account-bound, one-time, atomic, refundable and separate from purchased credits', async () => {
  const { db, dispose } = await createD1TestDatabase()
  try {
    const addUser = async (id: string, google = true) => {
      await db.prepare('INSERT INTO user(id,name,email,email_verified,credit_balance,daily_credit_date) VALUES(?,?,?,1,100,date(\'now\',\'+8 hours\'))').bind(id,id,`${id}@example.test`).run()
      if (google) await db.prepare('INSERT INTO account(id,account_id,provider_id,user_id) VALUES(?,?,\'google\',?)').bind(id,id,id).run()
    }
    await addUser('google-user'); await addUser('other-user'); await addUser('email-user', false)
    // A wallet issued before migration 0020 keeps its original allowance.
    await db.prepare(`INSERT INTO user(id,name,email,plan,credit_balance,daily_credit_date,free_budget_key)
      VALUES('legacy-wallet','Trial','legacy@trial.invalid','guest',10,date('now','+8 hours'),'legacy-wallet')`).run()
    await db.prepare('INSERT INTO registered_video_trial(user_id,wallet_user_id,network_hash,device_hash) VALUES(?,?,?,?)')
      .bind('google-user','legacy-wallet','a'.repeat(64),'b'.repeat(64)).run()
    const store = createRegisteredVideoTrialStore(db)
    const network = 'a'.repeat(64), device = 'b'.repeat(64)
    const trials = await Promise.all(Array.from({ length: 4 }, () => store.claim('google-user', network, device)))
    assert.ok(trials[0])
    const wallet = trials[0]!.walletUserId
    assert.ok(trials.every(trial => trial?.walletUserId === wallet && trial.remaining === 10))
    assert.equal((await db.prepare('SELECT count(*) AS n FROM registered_video_trial').first<{ n: number }>())!.n,1)
    assert.equal((await store.claim('email-user','c'.repeat(64),null))?.remaining,5,'any verified registered account is eligible')
    assert.equal(await store.claim('other-user',network,null),null,'another account cannot reuse a network')
    assert.equal(await store.claim('other-user','d'.repeat(64),device),null,'another account cannot reuse a device')
    const tasks = createD1VideoGenerationTaskStore(db,network)
    const metadata = { workflowId: 'yir:minimax-h3:metaso:text-to-video',duration:5,resolution:'768p',aspectRatio:'16:9' }
    const jobs = await Promise.all(Array.from({ length:3 },()=>tasks.reserveAndCreate(wallet,5,metadata)))
    assert.equal(jobs.filter(Boolean).length,2)
    assert.equal((await store.claim('google-user','e'.repeat(64),null))?.remaining,0,'relogin or a new network cannot refill')
    const job = jobs.find(Boolean)!
    await tasks.finalizeSubmissionFailure(job.task.id,'failed','Confirmed failure')
    assert.equal((await store.get('google-user'))?.remaining,5)
    assert.equal((await db.prepare('SELECT credit_balance FROM user WHERE id=?').bind('google-user').first<{ credit_balance:number }>())!.credit_balance,100)
    await db.prepare('UPDATE user SET billing_hold=1 WHERE id=?').bind('google-user').run()
    await assert.rejects(tasks.reserveAndCreate(wallet,5,metadata),/BILLING_HOLD/)
  } finally { await dispose() }
})
