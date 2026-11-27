import type { AppDatabase } from '../db'
import { createRegisteredVideoTrialStore, isVerifiedRegisteredAccount } from '../db/registered-video-trials'
import { guestVideoNetworkHash } from './guest-video-trial'
import { guestDeviceHash } from './guest-device'

export function googleLoginRequired() {
  return Response.json({ success: false, code: 'AUTH_REQUIRED', message: 'Sign in with a verified account to use your video credits.' },
    { status: 401, headers: { 'cache-control': 'no-store' } })
}

export async function claimRegisteredVideoTrial(request: Request, userId: string, secret: string, db: AppDatabase) {
  if (!await isVerifiedRegisteredAccount(db,userId)) return null
  const [network, device] = await Promise.all([guestVideoNetworkHash(request,secret),guestDeviceHash(request,secret)])
  return createRegisteredVideoTrialStore(db).claim(userId,network,device)
}
