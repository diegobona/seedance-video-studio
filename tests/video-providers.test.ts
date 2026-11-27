import assert from 'node:assert/strict'
import test from 'node:test'
import { selectRegisteredVideoCreditSource, selectVideoWorkflow, assertVideoProviderConfigured, submitVideoTask, queryVideoTask, COMPSHARE_FIRST_FRAME_WORKFLOW_ID as compshare, YIR_TEXT_WORKFLOW_ID as yirText, YIR_IMAGE_WORKFLOW_ID as yirImage } from '../src/lib/video-providers'
import { VGENV_WORKFLOW_ID as vgenv } from '../scripts/vgenv-video.mjs'
import { VIDEO_WORKFLOW_ID as text, REFERENCE_VIDEO_WORKFLOW_ID as reference } from '../src/lib/protected-video-generation'
import { SEEAPI_TEXT_WORKFLOW_ID as seeText, SEEAPI_IMAGE_WORKFLOW_ID as seeImage } from '../scripts/seeapi-video.mjs'

const payload = { prompt: 'A cloud moves', duration: 5, resolution: '480p', aspectRatio: '16:9' }
const image = { ...payload, referenceImageIds: [crypto.randomUUID()], referenceImageUrls: ['https://seedance3-pro.com/api/videos/references?id=one'] }
const environment = { H3_REFERENCE_PROVIDER: 'compshare', AUTODL_TOKEN: 'autodl-token', COMPSHARE_API_KEY: 'sk-ml-private' }
const localTaskId = crypto.randomUUID()
const enhancedWorkflow = 'vgenv_v3_base_standard_768p_2x'

test('registered bonus selection needs a full current grant and an eligible request; client preference grants no entitlement', () => {
  const input = { ...payload, resolution: '768p' }
  assert.equal(selectRegisteredVideoCreditSource(input, 5), 'bonus')
  assert.equal(selectRegisteredVideoCreditSource(input, 5, 'paid'), 'paid')
  for (const remaining of [0, 3, 4, NaN]) {
    assert.equal(selectRegisteredVideoCreditSource(input, remaining, 'bonus'), null)
    assert.equal(selectRegisteredVideoCreditSource(input, remaining), 'paid')
  }
  for (const change of [{ duration: 4 }, { duration: 10 }, { resolution: '1080p' },
    { inputMode: 'reference' as const, referenceImageIds: Array.from({ length: 6 }, () => crypto.randomUUID()) }]) {
    assert.equal(selectRegisteredVideoCreditSource({ ...input, ...change }, 5, 'bonus'), null)
    assert.equal(selectRegisteredVideoCreditSource({ ...input, ...change }, 5), 'paid')
  }
  for (const source of ['yir', 'vgenv', 'trial', 'free']) assert.equal(selectRegisteredVideoCreditSource(input, 5, source), null)
})

test('registered bonus always uses Yir independently of guest switches and cannot fall back to paid credentials', async () => {
  const input = { ...payload, resolution: '768p' }
  for (const GUEST_VIDEO_PROVIDER of [undefined, 'yir', 'seeapi', 'typo']) {
    const env = { GUEST_VIDEO_PROVIDER, VGENV_API_KEY: 'paid-test-key', SEEAPI_API_KEY: 'legacy-test-key' }
    assert.equal(selectVideoWorkflow(input, env, { bonus: true }), yirText)
    assert.equal(selectVideoWorkflow({ ...image, resolution: '768p' }, env, { bonus: true }), yirImage)
    assert.equal(selectVideoWorkflow(input, env), vgenv)
    assert.throws(() => assertVideoProviderConfigured(yirText, env))
  }
  let calls = 0
  await assert.rejects(submitVideoTask(input, { workflowId: yirText, localTaskId,
    environment: { VGENV_API_KEY: 'paid-test-key' }, fetchImpl: async () => { calls++; throw Error('must not send') } }))
  assert.equal(calls, 0)
  assert.deepEqual(await submitVideoTask(input, { workflowId: yirText, localTaskId,
    environment: { YIR_API_KEY: 'bonus-test-key' }, fetchImpl: async (url, init) => {
      calls++
      assert.equal(url, 'https://gateway.yir.ai/v1/videos/generations')
      const body = JSON.parse(String(init?.body))
      assert.equal(body.model, 'minimax/minimax-h3')
      assert.deepEqual(body.routing, { only: ['metaso'], fallback: false })
      return Response.json({ id: 'bonus-job' })
    } }), { providerTaskId: 'bonus-job' })
  assert.equal(calls, 1)
})

test('1080p selects a distinct trusted workflow and dispatches 768p plus 2x', async () => {
  const input = { ...payload, resolution: '1080p' }
  const environment = { VGENV_API_KEY: 'test-key', GUEST_VIDEO_PROVIDER: 'yir' }
  assert.equal(selectVideoWorkflow(input, environment), enhancedWorkflow)
  assert.throws(() => selectVideoWorkflow(input, environment, { guest: true }))
  let calls = 0
  const fetchImpl: typeof fetch = async (url, init) => {
    calls++
    assert.equal(url, 'https://api.vgenv.com/v3/videos')
    const body = JSON.parse(String(init?.body))
    assert.equal(body.resolution, '768p'); assert.equal(body.upscale, '2x')
    return Response.json({ id: 'enhanced-job' })
  }
  assert.deepEqual(await submitVideoTask(input, { workflowId: enhancedWorkflow, environment, localTaskId, fetchImpl }), { providerTaskId: 'enhanced-job' })
  for (const [resolution, workflowId] of [['768p', enhancedWorkflow], ['1080p', vgenv]]) {
    await assert.rejects(submitVideoTask({ ...input, resolution }, { workflowId, environment, localTaskId, fetchImpl }))
  }
  assert.equal(calls, 1)
})

test('both persisted V3 workflows use the same query transport and fail closed for missing credentials', async () => {
  for (const workflowId of [vgenv, enhancedWorkflow]) {
    assert.doesNotThrow(() => assertVideoProviderConfigured(workflowId, { VGENV_API_KEY: 'test-key' }))
    await assert.rejects(queryVideoTask('job123', { workflowId, environment: {} }), error => (error as { retriable?: boolean }).retriable === true)
    assert.deepEqual(await queryVideoTask('job123', { workflowId, environment: { VGENV_API_KEY: 'test-key' }, fetchImpl: async url => {
      assert.equal(url, 'https://api.vgenv.com/v3/videos/job123')
      return Response.json({ status: 'running', progress: 60 })
    } }), { status: 'running', terminal: false, progress: 60, retryAfterSeconds: 5 })
  }
})

test('SeeAPI local switch affects guest text/reference jobs only; paid uses V3 and historical AutoDL remains queryable', async () => {
  const environment = { GUEST_VIDEO_PROVIDER: 'seeapi', SEEAPI_API_KEY: 'see-key', AUTODL_TOKEN: 'old-key', H3_REFERENCE_PROVIDER: 'autodl-upgraded' }
  const input = { ...payload, resolution: '768p' }
  assert.equal(selectVideoWorkflow(input, environment, { guest: true }), seeText)
  assert.equal(selectVideoWorkflow({ ...image, resolution: '768p' }, environment, { guest: true }), seeImage)
  assert.equal(selectVideoWorkflow(input, environment), vgenv)
  assert.equal(selectVideoWorkflow({ ...image, resolution: '768p' }, environment), vgenv)
  assert.throws(() => selectVideoWorkflow({ ...input, duration: 10 }, environment, { guest: true }))
  assert.throws(() => selectVideoWorkflow({ ...image, resolution: '768p', referenceImageIds: [crypto.randomUUID(), crypto.randomUUID()] }, environment, { guest: true }))
  assert.doesNotThrow(() => assertVideoProviderConfigured(seeText, environment))
  assert.throws(() => assertVideoProviderConfigured(seeText, { AUTODL_TOKEN: 'never-fallback' }))
  assert.deepEqual(await submitVideoTask(input, { workflowId: seeText, environment, localTaskId, fetchImpl: async url => {
    assert.equal(url, 'https://api.seeapi.com/v1/generations')
    return Response.json({ generation: { id: 'task-seeapi' } }, { status: 202 })
  } }), { providerTaskId: 'task-seeapi' })
  assert.deepEqual(await queryVideoTask('task-seeapi', { workflowId: seeText, environment: { SEEAPI_API_KEY: 'see-key' }, fetchImpl: async url => {
    assert.equal(url, 'https://api.seeapi.com/v1/generations/task-seeapi')
    return Response.json({ generation: { status: 'processing' } })
  } }), { status: 'running', terminal: false })
})

test('old upgraded setting cannot submit new AutoDL jobs; historical polling still works', async () => {
  const workflowId = 'minimax_h3_zm_u24'
  const environment = { H3_REFERENCE_PROVIDER: 'autodl-upgraded', AUTODL_TOKEN: 'token' }
  const payload = { prompt: 'Combine references', duration: 5, resolution: '768p', aspectRatio: '1:1',
    referenceImageIds: Array.from({ length: 9 }, () => crypto.randomUUID()),
    referenceImageUrls: Array.from({ length: 9 }, (_, i) => `https://example.com/${i}.png`) }
  assert.equal(selectVideoWorkflow(payload, environment), vgenv)
  assert.doesNotThrow(() => assertVideoProviderConfigured(workflowId, environment))
  await assert.rejects(submitVideoTask(payload, { workflowId, environment, localTaskId, fetchImpl: async () => { throw Error('must not call AutoDL') } }))
  assert.deepEqual(await queryVideoTask('upgraded-1', { workflowId,
    environment: { ...environment, H3_REFERENCE_PROVIDER: 'compshare' }, fetchImpl: async url => {
      assert.equal(url, 'https://autodl.art/api/v1/comfyui/comfyui_workflow/result/upgraded-1')
      return Response.json({ code: 'Success', data: { status: 'QUEUED' } })
    } }), { status: 'queued', terminal: false })
})

test('all new paid jobs use V3 regardless of legacy provider switches; missing V3 key fails closed', () => {
  for (const H3_REFERENCE_PROVIDER of ['autodl', 'autodl-upgraded', 'compshare', 'typo']) {
    assert.equal(selectVideoWorkflow(payload, { H3_REFERENCE_PROVIDER }), vgenv)
    assert.equal(selectVideoWorkflow(image, { H3_REFERENCE_PROVIDER }), vgenv)
  }
  assert.throws(() => assertVideoProviderConfigured(vgenv, environment))
  assert.doesNotThrow(() => assertVideoProviderConfigured(vgenv, { VGENV_API_KEY: 'test-key' }))
})

test('credentials are required for the selected allowlisted workflow only', () => {
  assert.doesNotThrow(() => assertVideoProviderConfigured(compshare, { COMPSHARE_API_KEY: 'key' }))
  assert.doesNotThrow(() => assertVideoProviderConfigured(text, { AUTODL_TOKEN: 'token' }))
  assert.doesNotThrow(() => assertVideoProviderConfigured(reference, { AUTODL_TOKEN: 'token' }))
  for (const workflow of [compshare, text, reference, 'unknown']) assert.throws(() => assertVideoProviderConfigured(workflow, {}))
})

test('submit dispatches the chosen workflow without fallback or additional provider calls', async () => {
  let calls = 0
  const fetchImpl: typeof fetch = async (url, init) => {
    calls++
    assert.equal(url, 'https://cp.compshare.cn/minimax/v2/video_generation')
    assert.equal((init!.headers as Record<string, string>)['Idempotency-Key'], `seedance-video:${localTaskId}`)
    return Response.json({ task_id: 'c1' })
  }
  assert.deepEqual(await submitVideoTask(image, { workflowId: compshare, localTaskId, environment, fetchImpl }), { providerTaskId: 'c1' })
  assert.equal(calls, 1)
  await assert.rejects(submitVideoTask(image, { workflowId: 'unknown', localTaskId, environment, fetchImpl }))
  assert.equal(calls, 1)
  await assert.rejects(submitVideoTask(image, { workflowId: compshare, localTaskId, environment, fetchImpl: async () => { calls++; throw new Error('network'); } }), error => Boolean((error as { ambiguous?: boolean }).ambiguous))
  assert.equal(calls, 2)
})

test('persisted workflow determines queries regardless of switch; legacy records remain AutoDL', async () => {
  for (const workflowId of [text, reference, compshare]) {
    let calls = 0
    const fetchImpl: typeof fetch = async (url, init) => {
      calls++
      if (workflowId === compshare) {
        assert.equal(url, 'https://cp.compshare.cn/minimax/v2/query/video_generation/task1')
        assert.equal((init!.headers as Record<string, string>).Authorization, 'Bearer sk-ml-private')
        return Response.json({ task: { id: 'task1', status: 'queued' } })
      }
      assert.equal(url, 'https://autodl.art/api/v1/comfyui/comfyui_workflow/result/task1')
      assert.equal((init!.headers as Record<string, string>).Authorization, 'autodl-token')
      return Response.json({ code: 'Success', data: { status: 'QUEUED' } })
    }
    assert.deepEqual(await queryVideoTask('task1', { workflowId, environment: { ...environment, H3_REFERENCE_PROVIDER: 'autodl' }, fetchImpl }), { status: 'queued', terminal: false })
    assert.equal(calls, 1)
  }
})

test('query missing credentials is retriable and never falls back; unknown workflows fail closed', async () => {
  let calls = 0
  const fetchImpl: typeof fetch = async () => { calls++; throw new Error('must not fetch') }
  for (const workflowId of [text, reference, compshare]) await assert.rejects(queryVideoTask('task1', { workflowId, environment: {}, fetchImpl }), error => Boolean((error as { retriable?: boolean }).retriable))
  await assert.rejects(queryVideoTask('task1', { workflowId: 'minimax-other', environment, fetchImpl }))
  assert.equal(calls, 0)
})

test('expired AutoDL credentials are also retriable when querying accepted tasks', async () => {
  for (const workflowId of [text, reference]) for (const status of [401, 403]) {
    await assert.rejects(queryVideoTask('old-task', { workflowId, environment,
      fetchImpl: async () => Response.json({}, { status }),
    }), error => (error as { retriable?: boolean }).retriable === true)
  }
})
