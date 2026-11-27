import { useEffect, useState } from 'react'
import { bonusCreditNotice } from '../../app/bonus-credit-notice.mjs'

export function BonusCreditBalanceNotice({ bonusRemaining, bonusExpiresAt, locale }: {
  bonusRemaining?: number | null; bonusExpiresAt?: number | null; locale: string
}) {
  const [, refresh] = useState(0)
  const notice = bonusCreditNotice({ authenticated: true, bonusRemaining, bonusExpiresAt }, locale)
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => refresh(value => value + 1), notice.nextUpdateIn)
    return () => clearTimeout(timer)
  }, [bonusRemaining, bonusExpiresAt, locale, notice?.nextUpdateIn])
  return notice ? <p className="credit-bonus-notice">{notice.text}</p> : null
}
