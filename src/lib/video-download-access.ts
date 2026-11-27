import { isD1Database, type AppDatabase } from '../db'
import { CREATION_ID, findCreation, publicCreation } from './creation-library'

// Apply only to responses from the protected generation flow, after it has
// authenticated the caller and verified ownership of the returned task.
export async function withVideoDownloadAccess(response: Response, db: AppDatabase, requestUrl: string) {
  if (!response.ok || !isD1Database(db)) return response
  try {
    const body = await response.clone().json() as {
      task?: { id?: string; status?: string; resultUrl?: string; [key: string]: unknown }
      [key: string]: unknown
    }
    const task = body.task
    if (task?.status !== 'succeeded' || !task.resultUrl) return response
    if (!task.id || !CREATION_ID.test(task.id)) throw new Error('Invalid task')
    const source = await db.prepare(`SELECT v.user_id,coalesce(r.video_bonus_credits,0) AS bonus_credits
      FROM video_generation_task v LEFT JOIN generation_credit_reservation r ON r.id=v.reservation_id
      WHERE v.id=?`).bind(task.id).first<{ user_id: string; bonus_credits: number }>()
    if (!source) throw new Error('Missing task')
    if (source.bonus_credits <= 0) return response

    const row = await findCreation(db, [source.user_id], task.id)
    const creation = row && publicCreation(row)
    const headers = new Headers(response.headers)
    headers.set('cache-control', 'private, no-store')
    headers.set('vary', 'Cookie')
    headers.delete('content-length')
    if (!creation?.mediaUrl) {
      return Response.json({ success: false, code: 'VIDEO_UNAVAILABLE', message: 'This video is no longer available.' }, { status: 410, headers })
    }
    // Keep the provider URL server-side. Both playback and download use the
    // authenticated media endpoint, which rechecks purchase entitlement.
    const mediaUrl = new URL(creation.mediaUrl, requestUrl)
    const downloadUrl = new URL(mediaUrl)
    downloadUrl.searchParams.set('download', '1')
    return Response.json({ ...body, task: { ...task, resultUrl: mediaUrl.href,
      downloadUrl: downloadUrl.href, bonusVideo: true, downloadLocked: creation.downloadLocked,
    } }, { status: response.status, headers })
  } catch {
    // Never fall back to leaking a provider URL when the access check fails.
    return Response.json({ success: false, code: 'VIDEO_ACCESS_UNAVAILABLE', message: 'Could not check video access. Please try again.' }, {
      status: 503, headers: { 'cache-control': 'private, no-store', vary: 'Cookie' },
    })
  }
}
