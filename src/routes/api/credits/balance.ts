import { NEW_VIDEO_BONUS_CREDITS, MIN_VIDEO_CREDIT_COST } from '../../../../app/video-credit-pricing.mjs'
import { createFileRoute } from '@tanstack/react-router'
import '@tanstack/react-start'
import { env } from 'cloudflare:workers'
import { createAppDatabase } from '../../../db'
import { createGenerationCreditStore } from '../../../db/generation-credits'
import { createAuth } from '../../../lib/auth'
import { getCreditBalanceResponse } from '../../../lib/credit-balance-response'
import { guestVideoTrialErrorResponse } from '../../../lib/guest-video-trial'
import { createGuestImageTrialStore } from '../../../db/guest-image-trials'
import { getGuestImageBalance } from '../../../lib/guest-image-trial'
import { reconcileGuestCredits } from '../../../lib/guest-credit-reconciliation'
import { claimRegisteredVideoTrial, googleLoginRequired } from '../../../lib/registered-video-trial'
import { isVerifiedRegisteredAccount } from '../../../db/registered-video-trials'

export const Route = createFileRoute('/api/credits/balance')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          const db = createAppDatabase(env)
          const creditStore = createGenerationCreditStore(db)
          const session = await createAuth(request,env).api.getSession({ headers: request.headers })
          const params = new URL(request.url).searchParams
          const accountSummary = params.get('account_summary') === '1'
          const video = !accountSummary && params.get('guest_video') === '1'
          if (!session?.user?.id && params.get('guest_image') === '1' && !video && !accountSummary) {
            return Response.json({ success: true, credits: await getGuestImageBalance(request,{
              secret: env.BETTER_AUTH_SECRET,store: createGuestImageTrialStore(db),
            }) }, { headers: { 'cache-control': 'no-store' } })
          }
          if (!session?.user?.id || video && !await isVerifiedRegisteredAccount(db,session.user.id)) {
            if (!video) return googleLoginRequired()
            return Response.json({ success: true, credits: { remaining: 0, guest: false, authenticated: false,
              loginRequired: true, signupGrant: NEW_VIDEO_BONUS_CREDITS, minVideoCost: MIN_VIDEO_CREDIT_COST, generationCost: 5, maxDuration: 15, expiresDaily: false,
              bonusRemaining:0,paidRemaining:0,bonusExpiresAt:null,videoResolutionLabel: '720P', maxReferences: 5 } }, { headers: { 'cache-control': 'no-store' } })
          }
          const trial = video ? await claimRegisteredVideoTrial(request,session.user.id,env.BETTER_AUTH_SECRET,db) : null
          if (video && trial?.kind === 'legacy_trial' && trial.remaining >= 5) {
            const paidRemaining = await creditStore.getBalance(session.user.id)
            return Response.json({ success: true, credits: { remaining: trial.remaining, trialRemaining: trial.remaining,
              paidRemaining, guest: true, authenticated: true, loginRequired: false,
              generationCost: 5, maxDuration: 5, expiresDaily: false,
              videoModelName: 'Seedance 2.0',
              videoResolutionLabel: '720P', maxReferences: env.GUEST_VIDEO_PROVIDER === 'seeapi' ? 1 : 5,
              videoInputModes: ['text','reference','frames'] } }, { headers: { 'cache-control': 'no-store' } })
          }
          if (video) {
            await reconcileGuestCredits(request,session.user.id,env.BETTER_AUTH_SECRET,db)
            const breakdown = await creditStore.getBreakdown?.(session.user.id)
            const paidRemaining = breakdown?.paidRemaining ?? await creditStore.getBalance(session.user.id)
            const bonusRemaining = breakdown?.bonusRemaining ?? 0
            return Response.json({success:true, credits:{ remaining:paidRemaining+bonusRemaining, paidRemaining, bonusRemaining,
              guest:false,authenticated:true,loginRequired:false,signupGrant:NEW_VIDEO_BONUS_CREDITS,minVideoCost:MIN_VIDEO_CREDIT_COST,
              bonusExpiresAt:breakdown?.bonusExpiresAt ?? null,
              generationCost:5,maxDuration:15,expiresDaily:false,videoResolutionLabel:'720P',maxReferences:9,
              videoInputModes:['text','reference','frames'] }},{headers:{'cache-control':'no-store'}})
          }
          return await getCreditBalanceResponse({
            request,
            getSession: async (sessionRequest) => {
              if (session?.user?.id) {
                await reconcileGuestCredits(sessionRequest, session.user.id, env.BETTER_AUTH_SECRET, db)
                // The header can load before a video form. Await the idempotent grant
                // so its first balance includes any eligible registration bonus.
                if (accountSummary) await claimRegisteredVideoTrial(sessionRequest, session.user.id, env.BETTER_AUTH_SECRET, db)
              }
              return session?.user?.id ? { user: { id: session.user.id } } : null
            },
            getBalance: (userId) => creditStore.getBalance(userId),
            ...(creditStore.getBreakdown ? { getBreakdown: async (userId: string) => {
              const breakdown = await creditStore.getBreakdown!(userId)
              // Video-only credits belong in the account total, but must remain
              // excluded from the ordinary balance used by image generation.
              return accountSummary
                ? { ...breakdown, remaining: breakdown.remaining + (breakdown.bonusRemaining ?? 0) }
                : breakdown
            } } : {}),
          })
        } catch (error) { return guestVideoTrialErrorResponse(error) }
      },
    },
  },
})
