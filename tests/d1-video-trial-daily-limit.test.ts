import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import test from 'node:test'
import { unstable_splitSqlQuery } from 'wrangler'
import { createD1VideoGenerationTaskStore } from '../src/db/d1-video-generation-tasks'
import { createD1GenerationCreditStore } from '../src/db/d1-generation-credits'
import { protectVideoGenerationStart, type VideoGenerationTaskStore } from '../src/lib/protected-video-generation'
import { createTrackedVideoTaskStore, createVideoTaskActivity } from '../src/lib/video-task-activity'
import { createD1TestDatabase } from './helpers/d1-test-db'
import { activityBucket } from './helpers/video-activity-bucket'

const code = 'VIDEO_TRIAL_DAILY_LIMIT_EXCEEDED'
const bonusMetadata = { workflowId: 'yir:minimax-h3:metaso:text-to-video', duration: 5, resolution: '768p', aspectRatio: '16:9' }
const paidMetadata = { ...bonusMetadata, workflowId: 'vgenv_v3_base_standard_768p' }
const hash = (value: number) => value.toString(16).padStart(64, '0')

async function bonusUsers(db: D1Database, ids: string[], firstHash = 1) {
  // Real signup grant triggers populate the separate bonus pool; no counter edits.
  const statements = ids.flatMap((id, index) => [
    db.prepare(`INSERT INTO "user"(id,name,email,email_verified,credit_balance,daily_credit_date)
      VALUES(?,?,?,1,20,date('now','+8 hours'))`).bind(id, id, `${id}@example.test`),
    db.prepare('INSERT INTO video_signup_bonus(user_id,network_hash,granted_credits) VALUES(?,?,5)').bind(id, hash(firstHash + index)),
  ])
  for (let offset = 0; offset < statements.length; offset += 40) await db.batch(statements.slice(offset, offset + 40))
}

async function legacyWallet(db: D1Database, suffix: string) {
  const owner = `legacy-owner-${suffix}`, wallet = `legacy-wallet-${suffix}`
  await db.batch([
    db.prepare(`INSERT INTO "user"(id,name,email,email_verified,credit_balance,daily_credit_date)
      VALUES(?,?,?,1,20,date('now','+8 hours'))`).bind(owner, owner, `${owner}@example.test`),
    db.prepare(`INSERT INTO account(id,account_id,provider_id,user_id) VALUES(?,?,'google',?)`).bind(owner, owner, owner),
    db.prepare(`INSERT INTO "user"(id,name,email,plan,credit_balance,daily_credit_date,free_budget_key)
      VALUES(?,?,?,'guest',5,date('now','+8 hours'),?)`).bind(wallet, wallet, `${wallet}@example.test`, wallet),
    db.prepare('INSERT INTO registered_video_trial(user_id,wallet_user_id,network_hash) VALUES(?,?,?)').bind(owner, wallet, hash(9000)),
  ])
  return wallet
}

async function used(db: D1Database) {
  return (await db.prepare(`SELECT used_count FROM video_trial_daily_usage WHERE day=date('now','+8 hours')`)
    .first<{ used_count: number }>())?.used_count ?? 0
}

async function start(store: VideoGenerationTaskStore, userId: string, options: { paid?: boolean; fail?: boolean; onSubmit?: () => void } = {}) {
  const metadata = options.paid ? paidMetadata : bonusMetadata
  return protectVideoGenerationStart({
    request: new Request('https://seedance3-pro.com/api/videos/generate', { method: 'POST' }),
    getSession: async () => ({ user: { id: userId } }),
    creditSource: options.paid ? 'paid' : 'bonus',
    preflight: async () => ({ ok: true, payload: { prompt: 'A local quota test; no provider requests.',
      duration: 5, resolution: '768p', aspectRatio: '16:9' } }),
    resolveWorkflow: () => metadata.workflowId,
    taskStore: store,
    submit: async () => {
      options.onSubmit?.()
      if (options.fail) throw new Error('Synthetic confirmed provider failure')
      return { providerTaskId: `local-only-${crypto.randomUUID()}` }
    },
  })
}

test('D1 accepts 49 real trials then exactly one concurrent final slot; rejection rolls back credits and activity while paid still works', async () => {
  const { db, dispose } = await createD1TestDatabase()
  try {
    const ids = Array.from({ length: 51 }, (_, index) => `global-limit-${index}`)
    await bonusUsers(db, ids)
    const store = createD1VideoGenerationTaskStore(db)
    let submissions = 0
    const onSubmit = () => { submissions++ }
    for (const id of ids.slice(0, 49)) assert.equal((await start(store, id, { onSubmit })).status, 202)
    assert.equal(await used(db), 49)

    const activity = createVideoTaskActivity(activityBucket().bucket)
    const tracked = createTrackedVideoTaskStore(store, activity)
    const final = await Promise.all(ids.slice(49).map(id => start(tracked, id, { onSubmit })))
    assert.deepEqual(final.map(response => response.status).sort(), [202, 429])
    assert.equal(await used(db), 50)
    assert.equal(submissions, 50, 'a refused trial never reaches the video provider')
    const rejectedIndex = final.findIndex(response => response.status === 429)
    const rejected = ids[49 + rejectedIndex]
    assert.equal((await final[rejectedIndex].json() as { code: string }).code, code)
    assert.equal((await activity.snapshot()).tasks.length, 1, 'only the accepted task retains a recovery marker')
    assert.deepEqual(await db.prepare('SELECT credit_balance,video_bonus_credits FROM "user" WHERE id=?').bind(rejected).first(),
      { credit_balance: 25, video_bonus_credits: 5 })
    assert.equal((await db.prepare('SELECT count(*) AS count FROM generation_credit_reservation WHERE user_id=?')
      .bind(rejected).first<{ count: number }>())?.count, 0, 'the preceding reservation and debit roll back together')
    assert.equal((await db.prepare('SELECT count(*) AS count FROM video_generation_task').first<{ count: number }>())?.count, 50)
    assert.equal((await db.prepare('SELECT count(*) AS count FROM video_trial_daily_slot').first<{ count: number }>())?.count, 50,
      'a quota rejection cannot leave a slot ledger record')

    const paidResponse = await start(store, rejected, { paid: true, onSubmit })
    assert.equal(paidResponse.status, 202)
    assert.equal(submissions, 51)
    assert.equal(await used(db), 50, 'purchased credits do not use or require trial slots')
    assert.deepEqual(await db.prepare('SELECT credit_balance,video_bonus_credits FROM "user" WHERE id=?').bind(rejected).first(),
      { credit_balance: 20, video_bonus_credits: 5 }, 'explicit paid generation leaves the signup bonus intact')

    const paidId = (await paidResponse.json() as { task: { id: string } }).task.id
    const paidClaim = await store.claimForPoll(paidId, rejected, new Date(Date.now() + 1000), 30_000)
    assert.ok(paidClaim?.leaseUntil)
    await store.finalizeFailure(paidId, 'Paid failure', paidClaim.leaseUntil)
    assert.equal(await used(db), 50, 'refunding paid generation cannot release somebody else’s trial slot')

    const first = (await db.prepare('SELECT id FROM video_generation_task WHERE user_id=?').bind(ids[0]).first<{ id: string }>())!
    const firstClaim = await store.claimForPoll(first.id, ids[0], new Date(Date.now() + 1000), 30_000)
    assert.ok(firstClaim?.leaseUntil)
    await Promise.all([1, 2].map(() => store.finalizeFailure(first.id, 'Provider failed', firstClaim.leaseUntil!)))
    assert.equal(await used(db), 49, 'two concurrent failure callbacks release exactly one slot')
    assert.equal((await createD1GenerationCreditStore(db).getBreakdown!(ids[0])).bonusRemaining, 5)
    const retry = await Promise.all([ids[0], rejected].map(id => start(store, id, { onSubmit })))
    assert.deepEqual(retry.map(response => response.status).sort(), [202, 429], 'a released slot can be reused immediately, only once')
    assert.equal(await used(db), 50)
    assert.equal(submissions, 52)
    assert.deepEqual(await db.prepare('SELECT count(*) AS slots,sum(released) AS released FROM video_trial_daily_slot').first(),
      { slots: 51, released: 1 })

    const success = (await db.prepare('SELECT id FROM video_generation_task WHERE user_id=?').bind(ids[1]).first<{ id: string }>())!
    const successClaim = await store.claimForPoll(success.id, ids[1], new Date(Date.now() + 1000), 30_000)
    assert.ok(successClaim?.leaseUntil)
    await store.finalizeSuccess(success.id, 'https://example.test/success.mp4', successClaim.leaseUntil)
    const staleFailure = await store.finalizeFailure(success.id, 'Stale failure after success', successClaim.leaseUntil)
    assert.equal(staleFailure.task.status, 'succeeded')
    assert.equal(await used(db), 50, 'successful generations retain their slot despite late failure callbacks')
  } finally { await dispose() }
})

test('failed trials refund their bonus and release slots once; deletion, legacy trials, network guards and prior-day usage remain independent', async () => {
  const { db, dispose } = await createD1TestDatabase()
  try {
    await bonusUsers(db, ['refunded', 'network-a', 'network-b', 'network-c', 'unknown', 'expired'])
    await db.prepare(`INSERT INTO video_trial_daily_usage(day,used_count) VALUES(date('now','+8 hours','-1 day'),50)`).run()
    const store = createD1VideoGenerationTaskStore(db)
    const response = await start(store, 'refunded', { fail: true })
    assert.equal(response.status, 502)
    assert.equal(await used(db), 0, 'yesterday being full cannot block today, and submission failure returns today’s slot')
    assert.equal((await createD1GenerationCreditStore(db).getBreakdown!('refunded')).bonusRemaining, 5)
    assert.equal((await start(store, 'refunded')).status, 202)
    assert.equal(await used(db), 1, 'the retry only holds one slot while the failed attempt is released')
    await db.prepare('DELETE FROM "user" WHERE id=?').bind('refunded').run()
    assert.equal((await db.prepare('SELECT count(*) AS count FROM video_generation_task WHERE user_id=?')
      .bind('refunded').first<{ count: number }>())?.count, 0)
    assert.equal(await used(db), 1, 'cascade deletion cannot restore capacity')

    const wallet = await legacyWallet(db, 'current')
    assert.ok(await store.reserveAndCreate(wallet, 5, bonusMetadata))
    assert.equal(await used(db), 2, 'the old registered trial wallet uses the same global limit')
    assert.equal((await db.prepare('SELECT video_bonus_credits FROM generation_credit_reservation WHERE user_id=?')
      .bind(wallet).first<{ video_bonus_credits: number }>())?.video_bonus_credits, 0)

    const networkStore = createD1VideoGenerationTaskStore(db, hash(8000))
    for (const id of ['network-a', 'network-b']) assert.ok(await networkStore.reserveAndCreate(id, 5, bonusMetadata, undefined, { bonusOnly: true }))
    const beforeNetworkRejection = await used(db)
    await assert.rejects(networkStore.reserveAndCreate('network-c', 5, bonusMetadata, undefined, { bonusOnly: true }),
      (error: unknown) => (error as { code: string }).code === 'NETWORK_FREE_BUDGET_EXCEEDED')
    assert.equal(await used(db), beforeNetworkRejection, 'an earlier network-policy rejection does not consume global capacity')
    assert.equal((await createD1GenerationCreditStore(db).getBreakdown!('network-c')).bonusRemaining, 5)
    assert.equal((await db.prepare(`SELECT used_count FROM video_trial_daily_usage WHERE day=date('now','+8 hours','-1 day')`)
      .first<{ used_count: number }>())?.used_count, 50)

    const unknown = (await store.reserveAndCreate('unknown', 5, bonusMetadata, undefined, { bonusOnly: true }))!
    assert.equal(await used(db), beforeNetworkRejection + 1)
    await Promise.all([1, 2].map(() => store.finalizeSubmissionFailure(unknown.task.id, 'submission_unknown', 'Submission was not confirmed')))
    assert.equal(await used(db), beforeNetworkRejection)
    assert.equal((await createD1GenerationCreditStore(db).getBreakdown!('unknown')).bonusRemaining, 5)

    const expired = (await store.reserveAndCreate('expired', 5, bonusMetadata, undefined, { bonusOnly: true }))!
    await db.prepare('UPDATE video_generation_task SET created_at=? WHERE id=?')
      .bind(Date.now() - 2 * 60 * 60_000 - 10_000, expired.task.id).run()
    assert.equal((await store.expireOverdue()).length, 1)
    assert.equal(await used(db), beforeNetworkRejection)
    assert.equal((await createD1GenerationCreditStore(db).getBreakdown!('expired')).bonusRemaining, 5)
    assert.equal((await store.expireOverdue()).length, 0)
    assert.equal(await used(db), beforeNetworkRejection, 'repeated timeout cleanup cannot decrement twice')
  } finally { await dispose() }
})

test('migration backfills all accepted trial states in the Shanghai day, including refunds and legacy wallets, even above 50', async () => {
  const { db, dispose } = await createD1TestDatabase({ migrations: false })
  try {
    const directory = new URL('../migrations/d1/', import.meta.url)
    const names = (await readdir(directory)).filter(name => name.endsWith('.sql')).sort()
    const target = names.find(name => name.startsWith('0022_'))!
    assert.ok(target)
    const apply = async (name: string) => {
      const source = await readFile(new URL(name, directory), 'utf8')
      const statements = source.split(/^\s*--> statement-breakpoint\s*$/m).filter(statement => statement.trim())
      if (name >= target) assert.equal(unstable_splitSqlQuery(source).length, statements.length, 'Wrangler must parse complete trigger statements')
      for (const statement of statements) await db.prepare(statement).run()
    }
    for (const name of names.filter(name => name < target)) await apply(name)
    const ids = Array.from({ length: 56 }, (_, index) => `backfill-${index}`)
    await bonusUsers(db, ids)
    const store = createD1VideoGenerationTaskStore(db)
    const statuses = ['submitting', 'queued', 'running', 'succeeded', 'failed', 'expired', 'submission_unknown'] as const
    const dayStart = (await db.prepare(`SELECT unixepoch(date('now','+8 hours'),'-8 hours')*1000 AS value`).first<{ value: number }>())!.value
    for (const [index, id] of ids.slice(0, 55).entries()) {
      const created = (await store.reserveAndCreate(id, 5, bonusMetadata, undefined, { bonusOnly: true }))!
      assert.ok(created)
      const state = statuses[index % statuses.length]
      const timestamp = index === 53 ? dayStart - 1 : index === 54 ? dayStart + 86400000 : dayStart + index
      await db.batch([
        db.prepare('UPDATE video_generation_task SET status=?,created_at=? WHERE id=?').bind(state, timestamp, created.task.id),
        db.prepare('UPDATE generation_credit_reservation SET status=? WHERE id=?')
          .bind(state === 'succeeded' ? 'settled' : ['failed', 'expired', 'submission_unknown'].includes(state) ? 'refunded' : 'reserved', created.task.reservationId),
      ])
    }
    const wallet = await legacyWallet(db, 'backfill')
    assert.ok(await store.reserveAndCreate(wallet, 5, bonusMetadata))
    assert.ok(await store.reserveAndCreate(ids[55], 5, paidMetadata, undefined, { paidOnly: true }))
    await apply(target)
    assert.equal(await used(db), 54, '53 current-day bonus attempts plus one legacy trial; paid and adjacent days excluded')
    await assert.rejects(store.reserveAndCreate(ids[55], 5, bonusMetadata, undefined, { bonusOnly: true }),
      (error: unknown) => (error as { code: string }).code === code)
    assert.equal(await used(db), 54, 'rejection must also roll back the attempted ledger increment')
    assert.equal((await createD1GenerationCreditStore(db).getBreakdown!(ids[55])).bonusRemaining, 5)
    assert.ok(await store.reserveAndCreate(ids[55], 5, paidMetadata, undefined, { paidOnly: true }))
    assert.equal(await used(db), 54)

    // Deleted tasks must not be forgotten by a reconstruction of the live table.
    await db.prepare(`UPDATE video_trial_daily_usage SET used_count=used_count+2 WHERE day=date('now','+8 hours')`).run()
    const releaseMigration = names.find(name => name.startsWith('0023_'))!
    assert.ok(releaseMigration)
    await apply(releaseMigration)
    assert.equal(await used(db), 35, '56 prior slots minus 21 known failed/expired/unknown attempts; two deleted tasks stay counted')
    assert.deepEqual(await db.prepare('SELECT count(*) AS slots,sum(released) AS released FROM video_trial_daily_slot').first(),
      { slots: 54, released: 21 })
    await db.prepare(`UPDATE video_generation_task SET status='failed' WHERE user_id=?`).bind(ids[4]).run()
    assert.equal(await used(db), 35, 'repeating a migrated failure cannot release its slot again')
    const pending = (await db.prepare('SELECT id FROM video_generation_task WHERE user_id=?').bind(ids[0]).first<{ id: string }>())!
    await store.finalizeSubmissionFailure(pending.id, 'failed', 'Failed after upgrade')
    assert.equal(await used(db), 34, 'a pre-migration active task can later release its backfilled slot')
    assert.ok(await store.reserveAndCreate(ids[55], 5, bonusMetadata, undefined, { bonusOnly: true }))
    assert.equal(await used(db), 35, 'new bonus generation can use capacity released by the migration')
  } finally { await dispose() }
})

test('a failure after Shanghai midnight releases its original submission day without changing today’s capacity', async () => {
  const { db, dispose } = await createD1TestDatabase()
  try {
    await bonusUsers(db, ['previous-day', 'current-day'])
    const store = createD1VideoGenerationTaskStore(db)
    const older = (await store.reserveAndCreate('previous-day', 5, bonusMetadata, undefined, { bonusOnly: true }))!
    // Move the persisted admission to yesterday to model an in-flight job crossing
    // midnight. Its result is finalized using the real current DB clock.
    await db.batch([
      db.prepare(`UPDATE video_trial_daily_slot SET day=date('now','+8 hours','-1 day') WHERE task_id=?`).bind(older.task.id),
      db.prepare(`INSERT INTO video_trial_daily_usage(day,used_count) VALUES(date('now','+8 hours','-1 day'),1)`),
      db.prepare(`UPDATE video_trial_daily_usage SET used_count=0 WHERE day=date('now','+8 hours')`),
      db.prepare(`UPDATE video_generation_task SET created_at=unixepoch(date('now','+8 hours'),'-8 hours')*1000-1 WHERE id=?`).bind(older.task.id),
    ])
    assert.ok(await store.reserveAndCreate('current-day', 5, bonusMetadata, undefined, { bonusOnly: true }))
    assert.equal(await used(db), 1)
    await store.finalizeSubmissionFailure(older.task.id, 'failed', 'Failure received after midnight')
    await store.finalizeSubmissionFailure(older.task.id, 'failed', 'Duplicate failure received after midnight')
    assert.equal(await used(db), 1, 'today’s unrelated in-flight job keeps its slot')
    assert.equal((await db.prepare(`SELECT used_count FROM video_trial_daily_usage WHERE day=date('now','+8 hours','-1 day')`)
      .first<{ used_count: number }>())?.used_count, 0)
    assert.equal((await createD1GenerationCreditStore(db).getBreakdown!('previous-day')).bonusRemaining, 5)
  } finally { await dispose() }
})
