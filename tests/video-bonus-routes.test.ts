import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'
import { createD1TestDatabase } from './helpers/d1-test-db'
import * as providers from '../src/lib/video-providers'
import { optimizeGuestVideoPrompt } from '../src/lib/guest-prompt-optimization'
import { appendVideoQualityGuidance, MAX_PAID_USER_VIDEO_PROMPT_LENGTH, VIDEO_QUALITY_GUIDANCE } from '../src/lib/video-quality-guidance'
import { createD1VideoGenerationTaskStore } from '../src/db/d1-video-generation-tasks'

async function routeHarness({ optimizerFails = false } = {}) {
  const { db, dispose } = await createD1TestDatabase()
  await db.prepare(`INSERT INTO "user"(id,name,email,email_verified,credit_balance,daily_credit_date)
    VALUES('bonus-route-user','Bonus user','bonus-route@example.test',1,0,date('now','+8 hours'))`).run()
  const submissions: { url: string; body: Record<string, any> }[] = []
  const optimizationCalls: { url: string; body: Record<string, any> }[] = []
  const callOrder: string[] = []
  let signedIn = true
  // No Google provider record is needed: any verified registered account is eligible.
  // Guest configuration cannot change the registered bonus provider.
  const env = { DATABASE_BACKEND: 'd1', DB: db, BETTER_AUTH_SECRET: 'bonus-routes-test-secret-at-least-32-characters',
    GUEST_VIDEO_PROVIDER: 'seeapi', VGENV_API_KEY: 'test-only', YIR_API_KEY: 'bonus-test-only', DEEPSEEK_API_KEY: 'optimizer-test-only',
    VIDEO_REFERENCES: {}, IMAGE_RATE_LIMITER: { limit: async () => ({ success: true }) } }
  async function load(route: string, method: 'GET' | 'POST') {
    const file = new URL(`../src/routes/api/${route}.ts`, import.meta.url)
    const fallback = createRequire(file)
    const modules: Record<string, unknown> = {
      '@tanstack/react-router': { createFileRoute: () => (value: unknown) => value }, '@tanstack/react-start': {}, 'cloudflare:workers': { env },
      '../../../lib/auth': { createAuth: () => ({ api: { getSession: async () => signedIn ? { user: { id: 'bonus-route-user' } } : null } }) },
      '../../../lib/video-task-activity': { createTrackedVideoTaskStore: (store: unknown) => store, createVideoTaskActivity: () => ({}) },
      '../../../lib/creation-library': { recordVideoCreation: async () => {} },
      '../../../lib/guest-prompt-optimization': {
        optimizeGuestVideoPrompt: (payload: Parameters<typeof optimizeGuestVideoPrompt>[0], options: Parameters<typeof optimizeGuestVideoPrompt>[1]) => optimizeGuestVideoPrompt(payload, {
          ...options, fetchImpl: async (url, init) => {
            optimizationCalls.push({ url: String(url), body: JSON.parse(String(init?.body)) }); callOrder.push('deepseek')
            const task = await db.prepare('SELECT status FROM video_generation_task WHERE user_id=?').bind('bonus-route-user').first<{ status: string }>()
            assert.ok(task, 'reserve credits and create the protected task before any optimizer call')
            if (optimizerFails) return new Response('', { status: 503 })
            return Response.json({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ alignment: '',
              integrated_multimodal_description: '[Shot 1] A paper boat glides across a moonlit lake in one continuous five-second shot.',
              overall_soundscape: 'Quiet water.', non_diegetic_music: 'N/A' }) } }] })
          },
        }),
      },
      '../../../lib/video-providers': { ...providers,
        submitVideoTask: async (payload: Parameters<typeof providers.submitVideoTask>[0], options: Parameters<typeof providers.submitVideoTask>[1]) => providers.submitVideoTask(payload, {
          ...options, fetchImpl: async (url, init) => {
            submissions.push({ url: String(url), body: JSON.parse(String(init?.body)) })
            callOrder.push(String(url).includes('vgenv') ? 'vgenv' : 'yir')
            return Response.json({ id: `provider-job-${submissions.length}` })
          },
        }) },
    }
    const exports = {} as { Route: { server: { handlers: Record<string, (input: { request: Request }) => Promise<Response>> } } }
    const compiled = ts.transpileModule(await readFile(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
    runInNewContext(compiled, { exports, require: (name: string) => modules[name] ?? fallback(name), Request, Response, Headers, URL, crypto, console, Date })
    return (query = '', body?: object, source = 'video') => exports.Route.server.handlers[method]({ request: new Request(`https://seedance3-pro.com/api/${route}${query}`, {
      method, headers: { origin: 'https://seedance3-pro.com', 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.37', 'x-seedance-credit-source': source },
      ...(body ? { body: JSON.stringify(body) } : {}),
    }) })
  }
  return { db, dispose, submissions, optimizationCalls, callOrder, env, balance: await load('credits/balance', 'GET'), generate: await load('videos/generate', 'POST'),
    signOut: () => { signedIn = false } }
}

const payload = { prompt: 'A paper boat floats across a quiet moonlit lake', duration: 5, resolution: '768p', aspectRatio: '16:9', optimizePrompt: false }

test('global trial cap stops the actual bonus route before optimization or submission and leaves paid generation available', async () => {
  const { db, dispose, submissions, optimizationCalls, balance, generate } = await routeHarness()
  try {
    await balance('?account_summary=1')
    await db.prepare('UPDATE "user" SET credit_balance=credit_balance+8 WHERE id=?').bind('bonus-route-user').run()
    await db.prepare(`INSERT INTO video_trial_daily_usage(day,used_count) VALUES(date('now','+8 hours'),50)
      ON CONFLICT(day) DO UPDATE SET used_count=50`).run()
    const response = await generate('', { ...payload, optimizePrompt: true }, 'bonus')
    assert.equal(response.status, 429)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    const body = await response.json() as any
    assert.equal(body.code, 'VIDEO_TRIAL_DAILY_LIMIT_EXCEEDED')
    assert.match(body.message, /50 free video trial/)
    assert.equal(submissions.length, 0)
    assert.equal(optimizationCalls.length, 0)
    for (const table of ['generation_credit_reservation', 'video_generation_task']) {
      assert.equal((await db.prepare(`SELECT count(*) AS count FROM ${table}`).first<{ count: number }>())?.count, 0)
    }
    const credits = (await (await balance('?account_summary=1')).json() as any).credits
    assert.equal(credits.bonusRemaining, 5)
    assert.equal(credits.paidRemaining, 8)
    assert.equal((await generate('', { ...payload, resolution: '1080p' }, 'paid')).status, 202)
    assert.equal(submissions.length, 1)
    assert.equal(submissions[0].url, 'https://api.vgenv.com/v3/videos')
    assert.equal((await db.prepare(`SELECT used_count FROM video_trial_daily_usage WHERE day=date('now','+8 hours')`).first<{ used_count: number }>())?.used_count, 50)
    assert.equal((await (await balance('?account_summary=1')).json() as any).credits.bonusRemaining, 5)
  } finally { await dispose() }
})

for (const firstRead of ['header-first', 'concurrent'] as const) test(`${firstRead}: full signup bonus uses Yir once and concurrent quotes never spend purchased credits`, async () => {
  const harness = await routeHarness()
  const { db, dispose, submissions, balance, generate } = harness
  try {
    const firstResponses = firstRead === 'header-first' ? [await balance('?account_summary=1')]
      : await Promise.all([balance('?account_summary=1'), balance('?guest_video=1')])
    for (const response of firstResponses) {
      assert.equal(response.status, 200)
      assert.equal((await response.json() as any).credits.remaining, 5)
    }
    assert.equal((await db.prepare('SELECT count(*) AS claims FROM video_signup_bonus WHERE user_id=?').bind('bonus-route-user').first<{ claims: number }>())?.claims, 1)
    assert.equal((await (await balance()).json() as any).credits.remaining, 0, 'video-only bonus cannot fund images')
    const initial = (await (await balance('?guest_video=1')).json() as any).credits
    assert.equal(initial.bonusRemaining, 5)
    assert.equal(initial.paidRemaining, 0)
    assert.ok(initial.bonusExpiresAt > Date.now())
    assert.equal(initial.minVideoCost, 4)
    assert.equal((await generate('', payload, 'paid')).status, 402, 'paid selection cannot spend a bonus')
    assert.equal((await generate('', payload, 'trial')).status, 403, 'legacy trial header cannot mint a second grant')
    for (const change of [{ duration: 4 }, { resolution: '1080p' }]) {
      const response = await generate('', { ...payload, ...change }, 'bonus')
      assert.equal(response.status, 402)
      assert.equal((await response.json() as any).code, 'VIDEO_BONUS_UNAVAILABLE')
    }
    for (const source of ['yir', 'vgenv', 'free']) assert.equal((await generate('', payload, source)).status, 400)
    for (const invalid of [{ resolution: '4k' }, { upscale: '2x' }, { provider: 'yir' }, { workflowId: providers.YIR_TEXT_WORKFLOW_ID }]) {
      assert.equal((await generate('', { ...payload, ...invalid }, 'bonus')).status, 400)
    }
    assert.equal(submissions.length, 0)
    await db.prepare('UPDATE "user" SET credit_balance=credit_balance+700 WHERE id=?').bind('bonus-route-user').run()
    const responses = await Promise.all([generate('', payload, 'bonus'), generate('', payload, 'bonus')])
    assert.deepEqual(responses.map(response => response.status).sort(), [202, 402])
    const rejected = responses.find(response => response.status === 402)!
    assert.equal((await rejected.json() as any).code, 'VIDEO_BONUS_UNAVAILABLE')
    assert.equal(submissions.length, 1)
    assert.equal(submissions[0].url, 'https://gateway.yir.ai/v1/videos/generations')
    assert.equal(submissions[0].body.model, 'minimax/minimax-h3')
    assert.deepEqual(submissions[0].body.routing, { only: ['metaso'], fallback: false })
    assert.equal(submissions[0].body.parameters.resolution, '768P')
    const task = await db.prepare('SELECT workflow_id FROM video_generation_task WHERE user_id=?').bind('bonus-route-user').first<{ workflow_id: string }>()
    assert.equal(task?.workflow_id, providers.YIR_TEXT_WORKFLOW_ID, 'polling persists the actual provider workflow')
    const remaining = (await (await balance('?account_summary=1')).json() as any).credits
    assert.equal(remaining.remaining, 700)
    assert.equal(remaining.bonusRemaining, 0)
    assert.equal(remaining.paidRemaining, 700)
    assert.equal((await generate('', payload, 'bonus')).status, 402, 'exhausted bonus never silently charges paid')
    assert.equal(submissions.length, 1)
    harness.signOut()
    assert.equal((await balance('?account_summary=1')).status, 401)
    assert.equal((await generate('', payload, 'bonus')).status, 401)
    const anonymous = (await (await balance('?guest_video=1')).json() as any).credits
    assert.equal(anonymous.loginRequired, true)
    assert.equal(anonymous.signupGrant, 5)
  } finally { await dispose() }
})

test('purchased 1080p generation uses Vgenv exclusively and refunds only its paid source', async () => {
  const { db, dispose, submissions, optimizationCalls, balance, generate } = await routeHarness()
  try {
    await balance('?account_summary=1')
    await db.prepare('UPDATE "user" SET credit_balance=credit_balance+8 WHERE id=?').bind('bonus-route-user').run()
    const oversized = await generate('', { ...payload, prompt: 'x'.repeat(MAX_PAID_USER_VIDEO_PROMPT_LENGTH + 1), resolution: '1080p' }, 'paid')
    assert.equal(oversized.status, 400)
    assert.equal(submissions.length, 0)
    assert.equal(optimizationCalls.length, 0)
    assert.equal((await db.prepare('SELECT count(*) AS count FROM video_generation_task WHERE user_id=?').bind('bonus-route-user').first<{ count: number }>())?.count, 0)
    const before = (await (await balance('?account_summary=1')).json() as any).credits
    assert.equal(before.paidRemaining, 8, 'oversized prompt cannot reserve purchased credits')
    assert.equal(before.bonusRemaining, 5)
    const response = await generate('', { ...payload, resolution: '1080p', optimizePrompt: true }, 'paid')
    assert.equal(response.status, 202)
    assert.equal(submissions.length, 1)
    assert.equal(submissions[0].url, 'https://api.vgenv.com/v3/videos')
    assert.equal(submissions[0].body.resolution, '768p')
    assert.equal(submissions[0].body.upscale, '2x')
    assert.equal(optimizationCalls.length, 0, 'paid optimization remains at Vgenv')
    assert.equal(submissions[0].body.prompt_optimization.mode, 'enhance')
    assert.equal(submissions[0].body.prompt, appendVideoQualityGuidance(payload.prompt))
    const after = (await (await balance('?account_summary=1')).json() as any).credits
    assert.equal(after.remaining, 5)
    assert.equal(after.bonusRemaining, 5)
    assert.equal(after.paidRemaining, 0)
    const task = await db.prepare('SELECT id,workflow_id,resolution FROM video_generation_task WHERE user_id=?').bind('bonus-route-user').first<{ id: string; workflow_id: string; resolution: string }>()
    assert.ok(task)
    assert.equal(task.workflow_id, providers.VGENV_UPSCALE_WORKFLOW_ID)
    assert.equal(task.resolution, '1080p')
    const store = createD1VideoGenerationTaskStore(db)
    const claimed = await store.claimForPoll(task.id, 'bonus-route-user', new Date(Date.now() + 1000), 30000)
    assert.ok(claimed?.leaseUntil)
    await store.finalizeFailure(task.id, 'Synthetic provider failure', claimed.leaseUntil)
    await store.finalizeFailure(task.id, 'Duplicate failure', claimed.leaseUntil)
    const refunded = (await (await balance('?account_summary=1')).json() as any).credits
    assert.equal(refunded.remaining, 13)
    assert.equal(refunded.bonusRemaining, 5)
    assert.equal(refunded.paidRemaining, 8)
    assert.equal((await (await balance('?guest_image=1')).json() as any).credits.remaining, 8)
  } finally { await dispose() }
})

for (const scenario of [
  { name: 'short English', prompt: 'camera '.repeat(79), expected: 'optimized' },
  { name: '80-word boundary', prompt: 'camera '.repeat(80), expected: 'off' },
  { name: 'short Chinese', prompt: '画'.repeat(149), expected: 'optimized' },
  { name: '150-character boundary', prompt: '画'.repeat(150), expected: 'off' },
  { name: 'mixed below threshold', prompt: 'camera '.repeat(40) + '画'.repeat(74), expected: 'optimized' },
  { name: 'mixed at threshold', prompt: 'camera '.repeat(40) + '画'.repeat(75), expected: 'off' },
  { name: 'manual enable overrides long prompt', prompt: '画'.repeat(151), choice: true, expected: 'optimized' },
  { name: 'manual disable overrides short prompt', prompt: 'A paper boat moves.', choice: false, expected: 'off' },
  { name: 'optimizer failure falls back to original', prompt: 'A paper boat moves.', fails: true, expected: 'fallback' },
  { name: 'long bonus prompt keeps YIR capacity', prompt: 'x'.repeat(10000), choice: false, expected: 'off' },
]) test(`signup bonus optimization: ${scenario.name}`, async () => {
  const { dispose, balance, generate, submissions, optimizationCalls, callOrder } = await routeHarness({ optimizerFails: scenario.fails })
  try {
    await balance('?account_summary=1')
    const response = await generate('', { ...payload, prompt: scenario.prompt, optimizePrompt: scenario.choice }, 'bonus')
    assert.equal(response.status, 202)
    assert.equal(response.headers.get('x-seedance-prompt-optimization'), scenario.expected)
    assert.equal(submissions.length, 1)
    assert.ok(!submissions[0].url.includes('vgenv'))
    assert.deepEqual(callOrder, scenario.expected === 'off' ? ['yir'] : ['deepseek', 'yir'])
    const body = await response.json() as any
    assert.equal(submissions[0].body.input.prompt.split(VIDEO_QUALITY_GUIDANCE).length, 2, 'fixed guidance is added exactly once')
    if (optimizationCalls.length) {
      const input = JSON.parse(optimizationCalls[0].body.messages[1].content[0].text)
      assert.equal(input.user_prompt, scenario.prompt.trim(), 'DeepSeek only receives original user text')
      assert.ok(!input.user_prompt.includes(VIDEO_QUALITY_GUIDANCE))
    }
    if (scenario.expected === 'optimized') {
      assert.equal(optimizationCalls[0].url, 'https://api.deepseek.com/chat/completions')
      assert.equal(optimizationCalls[0].body.model, 'deepseek-flash')
      assert.equal(body.promptOptimization.prompt, submissions[0].body.input.prompt)
      assert.ok(body.promptOptimization.prompt.length <= 6000)
      assert.notEqual(submissions[0].body.input.prompt, scenario.prompt.trim())
    } else {
      assert.equal(submissions[0].body.input.prompt, appendVideoQualityGuidance(scenario.prompt.trim()))
      assert.equal(body.promptOptimization, undefined)
    }
    const after = (await (await balance('?account_summary=1')).json() as any).credits
    assert.equal(after.bonusRemaining, 0)
    assert.equal(after.paidRemaining, 0)
    assert.equal((await generate('', { ...payload, optimizePrompt: true }, 'bonus')).status, 402)
    assert.equal(submissions.length, 1, 'no repeat provider or optimizer call when bonus is exhausted')
    assert.equal(optimizationCalls.length, scenario.expected === 'off' ? 0 : 1)
  } finally { await dispose() }
})
