import { nextCreditOfferReset } from '../../assets/credit-pack-offer.mjs'

/** Public, uncached clock calibration; deliberately independent of auth and storage. */
export function creditPromotionResponse(request: Request, now: () => number = Date.now): Response | null {
  if (new URL(request.url).pathname !== '/api/credit-promotion') return null
  const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { ...headers, allow: 'GET, HEAD' } })
  }
  const serverNow = now()
  return new Response(request.method === 'HEAD' ? null : JSON.stringify({
    serverNow, endsAt: nextCreditOfferReset(serverNow), active: true,
  }), { headers })
}
