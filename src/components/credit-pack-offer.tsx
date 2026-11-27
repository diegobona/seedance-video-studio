import { useEffect, useState } from 'react'
import { createCreditOfferClock, subscribeCreditOfferCountdown } from '../../assets/credit-pack-offer.mjs'
import { useSiteI18n } from '../lib/site-i18n'
import '../../assets/credit-pack-offer.css'

export function CreditPackOffer() {
  const { locale } = useSiteI18n()
  const zh = locale === 'zh'
  const [offer, setOffer] = useState(() => createCreditOfferClock()())
  useEffect(() => subscribeCreditOfferCountdown(setOffer), [])
  if (!offer.active) return null

  return <div className="credit-pack-offer">
    <span className="credit-offer-badge"><span aria-hidden="true">✦</span><span>50% OFF</span></span>
    {/* Seconds can tick between server render and hydration; the subscription updates this text. */}
    <span className="credit-offer-timer" role="timer" suppressHydrationWarning aria-label={zh ? '计时重置还有' : 'Weekly timer resets in'}>{zh ? '计时重置还有 ' : 'Weekly timer resets in '}{offer.days}{zh ? ' 天 ' : ' days '}{offer.hours}:{offer.minutes}:{offer.seconds}</span>
  </div>
}
