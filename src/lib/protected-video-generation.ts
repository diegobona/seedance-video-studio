import { toDisplayCredits } from '../../app/credit-units.mjs'
import { videoWorkflowCreditCost } from '../../app/video-credit-pricing.mjs'
import { isVgenvWorkflow } from '../../scripts/vgenv-video.mjs'
import { YIR_TEXT_WORKFLOW_ID, YIR_IMAGE_WORKFLOW_ID } from '../../scripts/yir-video.mjs'
import { withCreditHeaders, type CreditReservationOptions } from './generation-credits'
import { creditBudgetErrorResponse } from './credit-budget-response'
import { GUEST_VIDEO_DURATION_SECONDS } from '../../app/guest-video.mjs'

export const VIDEO_WORKFLOW_ID = 'minimax_h3_lightx2v_no_pic'
export const REFERENCE_VIDEO_WORKFLOW_ID = 'minimax_h3_image_audio_to_video_v2_15s'

export type VideoGenerationTaskStatus =
  | 'submitting'
  | 'submission_unknown'
  | 'queued'
  | 'running'
  | 'succeeded'
  | 'failed'
  | 'expired'

export type VideoGenerationPayload = {
  prompt: string
  duration: number
  resolution: string
  aspectRatio: string
  optimizePrompt?: boolean
  inputMode?: 'text' | 'reference' | 'frames'
  referenceImageIds?: string[]
  referenceImageUrls?: string[]
}

export type VideoGenerationPreflight =
  | { ok: true; payload: VideoGenerationPayload }
  | { ok: false; response: Response }

type SessionLike = { user: { id: string; isGuest?: boolean } } | null

export function guestVideoPayloadError(payload: VideoGenerationPayload) {
  if (payload.duration === GUEST_VIDEO_DURATION_SECONDS && payload.resolution === '768p') return null
  return Response.json({ success: false, code: 'GUEST_TRIAL_PARAMETERS',
    message: 'Guest videos support 5 seconds per generation at 768p.' }, {
    status: 400, headers: { 'cache-control': 'no-store' },
  })
}

export type VideoTaskMetadata = Pick<VideoGenerationPayload, 'duration' | 'resolution' | 'aspectRatio'> & { workflowId: string }

export interface VideoGenerationTask {
  id: string
  userId: string
  reservationId: string
  providerTaskId: string | null
  workflowId: string
  duration: number
  resolution: string
  aspectRatio: string
  status: VideoGenerationTaskStatus
  resultUrl: string | null
  providerError: string | null
  pollAttempts: number
  nextPollAt: Date | null
  leaseUntil: Date | null
  lastPolledAt: Date | null
  createdAt: Date
  updatedAt: Date
  completedAt: Date | null
}

export interface VideoTaskTransitionResult {
  task: VideoGenerationTask
  remainingCredits: number
}

export interface VideoGenerationTaskStore {
  reserveAndCreate(userId: string, credits: number, metadata: VideoTaskMetadata, localTaskId?: string, options?: CreditReservationOptions): Promise<VideoTaskTransitionResult | null>
  listUnfinishedTasks(afterId?: string, limit?: number): Promise<Array<Pick<VideoGenerationTask, 'id' | 'status'>>>
  getTaskStates(taskIds: string[]): Promise<Array<Pick<VideoGenerationTask, 'id' | 'status'>>>
  attachProviderTask(localTaskId: string, providerTaskId: string): Promise<VideoGenerationTask>
  finalizeSubmissionFailure(
    localTaskId: string,
    status: 'submission_unknown' | 'failed',
    message: string,
  ): Promise<VideoTaskTransitionResult>
  getForUser(localTaskId: string, userId: string): Promise<VideoGenerationTask | null>
  claimForPoll(localTaskId: string, userId: string, now: Date, leaseDurationMs: number): Promise<VideoGenerationTask | null>
  claimPending(limit: number, now?: Date, leaseDurationMs?: number): Promise<VideoGenerationTask[]>
  scheduleNextPoll(
    localTaskId: string,
    status: 'queued' | 'running',
    now: Date,
    retryAfterSeconds?: number,
    expectedLeaseUntil?: Date,
  ): Promise<VideoGenerationTask>
  markRunning(localTaskId: string, now: Date, retryAfterSeconds: number | undefined, expectedLeaseUntil: Date): Promise<VideoGenerationTask>
  finalizeSuccess(localTaskId: string, resultUrl: string, expectedLeaseUntil: Date): Promise<VideoTaskTransitionResult>
  finalizeFailure(localTaskId: string, message: string, expectedLeaseUntil: Date, freeCostRefundable?: boolean): Promise<VideoTaskTransitionResult>
  expireOverdue(now?: Date): Promise<VideoGenerationTask[]>
  getBalance(userId: string): Promise<number>
}

export type VideoProviderQueryResult =
  | { status: 'queued' | 'running' | 'unknown'; terminal: false; retryAfterSeconds?: number; progress?: number }
  | { status: 'failed'; terminal: true; freeCostRefundable?: boolean }
  | { status: 'succeeded'; terminal: true; videoUrl: string }

export type VideoTaskProviderContext = { workflowId: string; localTaskId: string }

interface ProtectedVideoGenerationStartOptions {
  request: Request
  getSession: (request: Request) => Promise<SessionLike>
  preflight: (request: Request, userId: string) => Promise<VideoGenerationPreflight>
  taskStore: VideoGenerationTaskStore
  // Selected by the server from current entitlement, never copied from a header.
  creditSource?: 'bonus' | 'paid'
  resolveWorkflow?: (payload: VideoGenerationPayload) => string
  submit: (payload: VideoGenerationPayload, context: VideoTaskProviderContext) => Promise<{ providerTaskId: string }>
}

interface ProtectedVideoGenerationPollOptions {
  request: Request
  localTaskId: string
  getSession: (request: Request) => Promise<SessionLike>
  taskStore: VideoGenerationTaskStore
  query: (providerTaskId: string, context: VideoTaskProviderContext) => Promise<VideoProviderQueryResult>
  now?: Date
  leaseDurationMs?: number
}

function safeErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : 'Video provider request failed.'
  return message.slice(0, 500)
}

async function retryOnce<T>(operation: () => Promise<T>) {
  try {
    return await operation()
  } catch {
    return operation()
  }
}

async function protectVideoGenerationStartUnsafe({
  request,
  getSession,
  preflight,
  taskStore,
  creditSource,
  resolveWorkflow,
  submit,
}: ProtectedVideoGenerationStartOptions) {
  const session = await getSession(request)
  if (!session?.user?.id) {
    return Response.json({
      success: false,
      code: 'AUTH_REQUIRED',
      message: 'Log in to generate videos.',
    }, {
      status: 401,
      headers: { 'cache-control': 'no-store' },
    })
  }

  const validation = await preflight(request, session.user.id)
  if (!validation.ok) return validation.response

  const payload = validation.payload
  if (session.user.isGuest) {
    const error = guestVideoPayloadError(payload)
    if (error) return error
  }
  const workflowId = resolveWorkflow?.(payload)
    ?? (payload.referenceImageIds?.length ? REFERENCE_VIDEO_WORKFLOW_ID : VIDEO_WORKFLOW_ID)
  const creditCost = videoWorkflowCreditCost(payload, workflowId)
  if (creditCost === null) return Response.json({ success: false, code: 'INVALID_VIDEO_REQUEST', message: 'Unsupported video model, duration or resolution.' }, { status: 400 })
  if (creditSource === 'bonus' && (session.user.isGuest || creditCost !== 5 || payload.duration !== 5 || payload.resolution !== '768p'
    || ![YIR_TEXT_WORKFLOW_ID, YIR_IMAGE_WORKFLOW_ID].includes(workflowId))) {
    return Response.json({ success: false, code: 'BONUS_VIDEO_PARAMETERS', message: 'Welcome video credits support one 5-second video at 720P.' }, { status: 400, headers: { 'cache-control': 'no-store' } })
  }
  if (creditSource === 'paid' && !isVgenvWorkflow(workflowId)) {
    return Response.json({ success: false, code: 'INVALID_VIDEO_REQUEST', message: 'The selected video configuration is unavailable.' }, { status: 400, headers: { 'cache-control': 'no-store' } })
  }
  let reservation
  try {
    reservation = await taskStore.reserveAndCreate(session.user.id, creditCost, {
      workflowId,
      duration: payload.duration,
      resolution: payload.resolution,
      aspectRatio: payload.aspectRatio,
    }, undefined, {
      unitCostMicros: 60_000,
      paidOnly: creditSource === 'paid' || creditSource !== 'bonus' && request.headers.get('x-seedance-credit-source') === 'paid',
      videoBonus: creditSource === 'bonus',
      ...(creditSource === 'bonus' ? { bonusOnly: true } : {}),
    })
  } catch (error) {
    const response = creditBudgetErrorResponse(error)
    if (response) return response
    throw error
  }
  if (!reservation) {
    const remainingCredits = await taskStore.getBalance(session.user.id)
    if (creditSource === 'bonus') return withCreditHeaders(Response.json({ success: false, code: 'VIDEO_BONUS_UNAVAILABLE',
      message: 'Welcome video credits are unavailable for this request. Refresh your balance or use purchased credits.',
      credits: { cost: creditCost, remaining: remainingCredits } }, { status: 402 }), creditCost, remainingCredits)
    return withCreditHeaders(Response.json({
      success: false,
      code: session.user.isGuest ? 'GUEST_TRIAL_INSUFFICIENT' : 'INSUFFICIENT_CREDITS',
      message: session.user.isGuest
        ? 'Not enough free video seconds for this duration. Choose 5 seconds or sign up to keep creating.'
        : `You need ${toDisplayCredits(creditCost)} credits to generate this video.`,
      credits: { cost: creditCost, remaining: remainingCredits },
    }, { status: 402 }), creditCost, remainingCredits)
  }

  let providerTaskId: string
  try {
    providerTaskId = (await submit(payload, {
      workflowId: reservation.task.workflowId, localTaskId: reservation.task.id,
    })).providerTaskId
  } catch (error) {
    const ambiguous = Boolean((error as { ambiguous?: unknown } | null)?.ambiguous)
    const status = ambiguous ? 'submission_unknown' : 'failed'
    const finalized = await retryOnce(() => taskStore.finalizeSubmissionFailure(
      reservation.task.id,
      status,
      safeErrorMessage(error),
    ))
    return withCreditHeaders(Response.json({
      success: false,
      code: ambiguous ? 'VIDEO_SUBMISSION_UNKNOWN' : 'VIDEO_SUBMISSION_FAILED',
      message: ambiguous
        ? 'Video submission could not be confirmed. Your credits were refunded.'
        : 'Video submission failed. Your credits were refunded.',
    }, { status: 502 }), creditCost, finalized.remainingCredits)
  }

  let attached: VideoGenerationTask
  try {
    attached = await retryOnce(() => taskStore.attachProviderTask(reservation.task.id, providerTaskId))
  } catch {
    let remainingCredits = reservation.remainingCredits
    try {
      const finalized = await retryOnce(() => taskStore.finalizeSubmissionFailure(
        reservation.task.id,
        'submission_unknown',
        'Provider submission could not be safely attached.',
      ))
      remainingCredits = finalized.remainingCredits
    } catch {
      // The task remains recoverable as `submitting`; never leak provider details.
    }
    return withCreditHeaders(Response.json({
      success: false,
      code: 'VIDEO_SUBMISSION_UNAVAILABLE',
      message: 'Video submission could not be safely recorded. Please try again later.',
    }, { status: 503 }), creditCost, remainingCredits)
  }

  return withCreditHeaders(Response.json({
    success: true,
    task: { id: attached.id, status: attached.status },
    credits: { cost: creditCost, remaining: reservation.remainingCredits },
  }, { status: 202 }), creditCost, reservation.remainingCredits)
}

function unavailableResponse() {
  return Response.json({
    success: false,
    code: 'VIDEO_SERVICE_UNAVAILABLE',
    message: 'Video generation is temporarily unavailable. Please try again later.',
  }, { status: 503, headers: { 'cache-control': 'no-store' } })
}

export async function protectVideoGenerationStart(options: ProtectedVideoGenerationStartOptions) {
  try {
    let scope = 'account'
    const response = await protectVideoGenerationStartUnsafe({ ...options, getSession: async request => {
      const session = await options.getSession(request)
      scope = session?.user.isGuest ? 'guest-video' : 'account'
      return session
    } })
    response.headers.set('x-seedance-credit-scope', scope)
    return response
  } catch {
    return unavailableResponse()
  }
}

function isTerminal(status: VideoGenerationTaskStatus) {
  return status === 'submission_unknown' || status === 'succeeded' || status === 'failed' || status === 'expired'
}

function taskCreditCost(task: VideoGenerationTask) {
  // Historical jobs may use resolutions no longer available for new submissions.
  return videoWorkflowCreditCost(task, task.workflowId) ?? task.duration
}

function terminalResponse(task: VideoGenerationTask, remainingCredits: number) {
  if (task.status === 'succeeded' && task.resultUrl) {
    return withCreditHeaders(Response.json({
      success: true,
      task: { id: task.id, status: task.status, resultUrl: task.resultUrl },
    }), taskCreditCost(task), remainingCredits)
  }
  const expired = task.status === 'expired'
  return withCreditHeaders(Response.json({
    success: false,
    code: expired ? 'VIDEO_TASK_EXPIRED' : 'VIDEO_GENERATION_FAILED',
    message: expired
      ? 'This video generation task expired. Your credits were refunded.'
      : 'Video generation failed. Your credits were refunded.',
    task: { id: task.id, status: task.status },
  }, { status: expired ? 410 : 502 }), taskCreditCost(task), remainingCredits)
}

function pendingResponse(task: VideoGenerationTask, remainingCredits: number, retriable = false, progress?: number) {
  return withCreditHeaders(Response.json({
    success: true,
    retriable,
    task: { id: task.id, status: task.status, ...(typeof progress === 'number' && Number.isFinite(progress) ? { progress: Math.max(0, Math.min(100, progress)) } : {}) },
  }, { status: 202 }), taskCreditCost(task), remainingCredits)
}

function isUsableMp4Url(value: string, signedDownload = false) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password && (signedDownload || url.pathname.toLowerCase().endsWith('.mp4'))
  } catch {
    return false
  }
}

async function protectVideoGenerationPollUnsafe({
  request,
  localTaskId,
  getSession,
  taskStore,
  query,
  now = new Date(),
  leaseDurationMs = 30_000,
}: ProtectedVideoGenerationPollOptions): Promise<Response> {
  const session = await getSession(request)
  if (!session?.user?.id) {
    return Response.json({
      success: false,
      code: 'AUTH_REQUIRED',
      message: 'Log in to check video generation.',
    }, { status: 401, headers: { 'cache-control': 'no-store' } })
  }

  const existing = await taskStore.getForUser(localTaskId, session.user.id)
  if (!existing) {
    return Response.json({
      success: false,
      code: 'VIDEO_TASK_NOT_FOUND',
      message: 'Video generation task was not found.',
    }, { status: 404, headers: { 'cache-control': 'no-store' } })
  }
  const balance = await taskStore.getBalance(session.user.id)
  if (isTerminal(existing.status)) return terminalResponse(existing, balance)

  const claimed = await taskStore.claimForPoll(localTaskId, session.user.id, now, leaseDurationMs)
  if (!claimed?.providerTaskId || !claimed.leaseUntil) return pendingResponse(existing, balance)

  let providerResult: VideoProviderQueryResult
  try {
    providerResult = await query(claimed.providerTaskId, { workflowId: claimed.workflowId, localTaskId: claimed.id })
  } catch (error) {
    if (Boolean((error as { retriable?: unknown } | null)?.retriable)) {
      const retryAfterSeconds = (error as { retryAfterSeconds?: unknown }).retryAfterSeconds
      const retryAfter = typeof retryAfterSeconds === 'number' ? retryAfterSeconds : undefined
      const scheduled = await taskStore.scheduleNextPoll(
        claimed.id,
        claimed.status as 'queued' | 'running',
        now,
        retryAfter,
        claimed.leaseUntil,
      )
      if (isTerminal(scheduled.status)) {
        return terminalResponse(scheduled, await taskStore.getBalance(session.user.id))
      }
      return pendingResponse(scheduled, balance, true)
    }
    const finalized = await taskStore.finalizeFailure(
      claimed.id,
      'Video provider returned an invalid response.',
      claimed.leaseUntil,
    )
    if (!isTerminal(finalized.task.status)) return pendingResponse(finalized.task, finalized.remainingCredits, true)
    return terminalResponse(finalized.task, finalized.remainingCredits)
  }

  if (!providerResult.terminal) {
    const scheduled = providerResult.status === 'running'
      ? await taskStore.markRunning(claimed.id, now, providerResult.retryAfterSeconds, claimed.leaseUntil)
      : await taskStore.scheduleNextPoll(
          claimed.id,
          claimed.status as 'queued' | 'running',
          now,
          providerResult.retryAfterSeconds,
          claimed.leaseUntil,
        )
    if (isTerminal(scheduled.status)) {
      return terminalResponse(scheduled, await taskStore.getBalance(session.user.id))
    }
    return pendingResponse(scheduled, balance, providerResult.status === 'unknown', providerResult.progress)
  }

  if (providerResult.status === 'failed') {
    const finalized = providerResult.freeCostRefundable
      ? await taskStore.finalizeFailure(claimed.id, 'Video generation failed.', claimed.leaseUntil, true)
      : await taskStore.finalizeFailure(claimed.id, 'Video generation failed.', claimed.leaseUntil)
    if (!isTerminal(finalized.task.status)) return pendingResponse(finalized.task, finalized.remainingCredits, true)
    return terminalResponse(finalized.task, finalized.remainingCredits)
  }

  if (!isUsableMp4Url(providerResult.videoUrl, isVgenvWorkflow(claimed.workflowId))) {
    const finalized = await taskStore.finalizeFailure(
      claimed.id,
      'Video provider returned an unusable result.',
      claimed.leaseUntil,
    )
    if (!isTerminal(finalized.task.status)) return pendingResponse(finalized.task, finalized.remainingCredits, true)
    return terminalResponse(finalized.task, finalized.remainingCredits)
  }
  const finalized = await taskStore.finalizeSuccess(claimed.id, providerResult.videoUrl, claimed.leaseUntil)
  if (!isTerminal(finalized.task.status)) return pendingResponse(finalized.task, finalized.remainingCredits, true)
  return terminalResponse(finalized.task, finalized.remainingCredits)
}

export async function protectVideoGenerationPoll(options: ProtectedVideoGenerationPollOptions) {
  try {
    let scope = 'account'
    const response = await protectVideoGenerationPollUnsafe({ ...options, getSession: async request => {
      const session = await options.getSession(request)
      scope = session?.user.isGuest ? 'guest-video' : 'account'
      return session
    } })
    response.headers.set('x-seedance-credit-scope', scope)
    return response
  } catch {
    return unavailableResponse()
  }
}
