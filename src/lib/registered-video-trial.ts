import type { AppDatabase } from '../db'
import { createRegisteredVideoTrialStore, isGoogleAccount } from '../db/registered-video-trials'
import { guestVideoNetworkHash } from './guest-video-trial'
import { guestDeviceHash } from './guest-device'

export function googleLoginRequired() {
  return Response.json({ success: false, code: 'AUTH_REQUIRED', message: 'Continue with Google to claim welcome video credits. Additional credits are required to generate a video.' },
    { status: 401, headers: { 'cache-control': 'no-store' } })
}

export async function claimRegisteredVideoTrial(request: Request, userId: string, secret: string, db: AppDatabase) {
  if (!await isGoogleAccount(db,userId)) return null
  const [network, device] = await Promise.all([guestVideoNetworkHash(request,secret),guestDeviceHash(request,secret)])
  return createRegisteredVideoTrialStore(db).claim(userId,network,device)
}
