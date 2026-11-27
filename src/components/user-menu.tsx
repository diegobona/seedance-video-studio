import { REGISTERED_FREE_CREDITS_ENABLED } from '../../app/credit-policy.mjs'
import { translate, useSiteI18n, type SiteLocale } from '../lib/site-i18n'
import { useEffect, useRef, useState } from 'react'
import { authClient } from '../lib/auth-client'
import { millisecondsUntilCreditReset, millisecondsUntilBonusExpiry } from '../../app/daily-credits.mjs'
import { formatDisplayCredits } from '../../app/credit-units.mjs'
import { guestDeviceHeaders } from '../../assets/guest-device.mjs'
import { creditPurchaseUrl, openCreditPurchase } from '../../assets/credit-checkout.mjs'
import { initializeCheckoutReturnStatus } from '../../assets/checkout-return-status.mjs'
import { BonusCreditBalanceNotice } from './bonus-credit-balance-notice'

interface UserMenuProps {
  onLogin: () => void
}

interface CreditSummary {
  remaining: number
  generationCost: number
  dailyGrant: number
  dailyRemaining: number | null
  paidRemaining: number | null
  bonusRemaining: number | null
  bonusExpiresAt?: number | null
}

interface CreditState extends CreditSummary {
  userId: string
}

export function subscribeUserMenuCredits({ userId, onChange, eventTarget = window, fetchImpl = fetch }: {
  userId: string
  onChange: (credits: CreditState | null) => void
  eventTarget?: EventTarget
  fetchImpl?: typeof fetch
}) {
  let active = true
  let creditVersion = 0
  let controller: AbortController | null = null
  let dailyResetTimer: ReturnType<typeof setTimeout> | undefined
  const loadCredits = async () => {
    const requestVersion = ++creditVersion
    controller?.abort()
    const requestController = new AbortController()
    controller = requestController
    try {
      const headers = { accept: 'application/json', ...(await guestDeviceHeaders()) }
      if (!active || requestVersion !== creditVersion) return
      const response = await fetchImpl('/api/credits/balance?account_summary=1', {
        headers, credentials: 'same-origin', cache: 'no-store', signal: requestController.signal,
      })
      if (!response.ok) return
      const payload = await response.json() as { credits?: Partial<CreditSummary> }
      const summary = payload.credits
      if (!active || requestVersion !== creditVersion || !summary
        || !Number.isSafeInteger(summary.remaining) || (summary.remaining ?? -1) < 0
        || typeof summary.generationCost !== 'number' || typeof summary.dailyGrant !== 'number') return
      const balance = (value: unknown) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null
      onChange({
        userId, remaining: summary.remaining as number,
        generationCost: summary.generationCost, dailyGrant: summary.dailyGrant,
        dailyRemaining: balance(summary.dailyRemaining), paidRemaining: balance(summary.paidRemaining),
        bonusRemaining: balance(summary.bonusRemaining),
        bonusExpiresAt: typeof summary.bonusExpiresAt === 'number' ? summary.bonusExpiresAt : null,
      })
      clearTimeout(dailyResetTimer)
      const bonusDelay = millisecondsUntilBonusExpiry(summary)
      const delays = [REGISTERED_FREE_CREDITS_ENABLED ? millisecondsUntilCreditReset() : null, bonusDelay].filter((delay): delay is number => delay !== null)
      if (delays.length) { dailyResetTimer = setTimeout(() => { void loadCredits() }, Math.min(...delays)); dailyResetTimer?.unref?.() }
    } catch { /* Keep the last confirmed account total during a temporary failure. */ }
  }
  const refreshCredits = () => { void loadCredits() }
  const updateCredits = (event: Event) => {
    const detail = (event as CustomEvent<{ context?: string }>).detail
    if (detail?.context === 'guest-video' || detail?.context === 'guest-image') return
    // Image and video events have different spendable balances. Only the
    // account summary endpoint can supply the combined header balance.
    refreshCredits()
  }
  onChange(null)
  void loadCredits()
  eventTarget.addEventListener('focus', refreshCredits)
  eventTarget.addEventListener('seedance:payment-verified', refreshCredits)
  eventTarget.addEventListener('seedance:credits-updated', updateCredits)
  return () => {
    active = false
    controller?.abort()
    clearTimeout(dailyResetTimer)
    eventTarget.removeEventListener('focus', refreshCredits)
    eventTarget.removeEventListener('seedance:payment-verified', refreshCredits)
    eventTarget.removeEventListener('seedance:credits-updated', updateCredits)
  }
}

const displayedCredits = (value: number | null | undefined, locale: SiteLocale) => value == null ? '—' : formatDisplayCredits(value, locale)

export function UserMenuCreditPill({ credits, locale }: { credits: CreditSummary | null; locale: SiteLocale }) {
  const total = displayedCredits(credits?.remaining, locale)
  return <span className="credit-pill" aria-label={`${credits ? total : translate(locale, 'Unknown')} ${translate(locale, 'credits remaining')}`}>
    <b>{total}</b>{translate(locale, 'credits')}</span>
}

export function UserMenuCreditRows({ credits, locale }: { credits: CreditSummary | null; locale: SiteLocale }) {
  const t = (value: string) => translate(locale, value)
  return <>
    <div className="user-menu-credit-row"><span>{t('Credits')}</span><strong>{displayedCredits(credits?.remaining, locale)}</strong></div>
    {REGISTERED_FREE_CREDITS_ENABLED && <div className="user-menu-credit-row"><span>{t('Daily credits')}</span><strong>{displayedCredits(credits?.dailyRemaining, locale)}</strong></div>}
    <div className="user-menu-credit-row"><span>{t('Purchased credits')}</span><strong>{displayedCredits(credits?.paidRemaining, locale)}</strong></div>
    <BonusCreditBalanceNotice bonusRemaining={credits?.bonusRemaining} bonusExpiresAt={credits?.bonusExpiresAt} locale={locale} />
    <small>{t(REGISTERED_FREE_CREDITS_ENABLED ? 'Daily: resets at 00:00 Asia/Shanghai. Purchased: never expires.' : 'Purchased credits never expire.')}</small>
  </>
}

export function UserMenu({ onLogin }: UserMenuProps) {
  const { t, locale } = useSiteI18n()
  const { data: session, isPending, error } = authClient.useSession()
  const [open, setOpen] = useState(false)
  const [purchasing, setPurchasing] = useState(false)
  const [purchaseError, setPurchaseError] = useState(false)
  const [credits, setCredits] = useState<CreditState | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const closeOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', closeOutside)
    return () => document.removeEventListener('mousedown', closeOutside)
  }, [])

  useEffect(() => {
    if (!session?.user) {
      setCredits(null)
      return
    }

    return subscribeUserMenuCredits({ userId: session.user.id, onChange: setCredits })
  }, [session?.user?.id])

  useEffect(() => {
    // BillingPage already verifies its returned checkout against account history.
    if (/^\/(?:zh\/)?billing\/?$/.test(window.location.pathname)) return
    return initializeCheckoutReturnStatus({ userId: session?.user?.id || '' })
  }, [session?.user?.id])

  if (isPending && !error) return <span className="auth-loading" aria-label={t("Loading account")} />

  if (!session?.user) {
    return <button className="login-entry" type="button" onClick={onLogin}>{t("Log in")}</button>
  }

  const displayName = session.user.name || session.user.email
  const initial = displayName.slice(0, 1).toUpperCase()
  const currentCredits = credits?.userId === session.user.id ? credits : null

  return (
    <div className="auth-user-menu" ref={containerRef}>
      <UserMenuCreditPill credits={currentCredits} locale={locale} />
      <button className="user-avatar-button" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={t("Open account menu")}>
        {session.user.image ? <img src={session.user.image} alt="" referrerPolicy="no-referrer" /> : <span>{initial}</span>}
      </button>
      {open && (
        <div className="user-menu-panel">
          <strong>{displayName}</strong>
          <small>{session.user.email}</small>
          <a className="user-menu-billing" href={locale==='zh'?'/zh/creations':'/creations'}>{locale==='zh'?'我的作品':'My creations'}</a>
          <a className="user-menu-billing" href={(locale==='zh'?'/zh':'')+'/billing#orders'}>{locale==='zh'?'订单记录':'Order history'}</a>
          <UserMenuCreditRows credits={currentCredits} locale={locale} />
          <a className="user-menu-billing" href={creditPurchaseUrl(locale)} target="_blank" rel="noopener noreferrer" aria-busy={purchasing} aria-haspopup="dialog"
            onPointerDown={event => { event.currentTarget.href = creditPurchaseUrl(locale) }}
            onContextMenu={event => { event.currentTarget.href = creditPurchaseUrl(locale) }}
            onKeyDown={event => { event.currentTarget.href = creditPurchaseUrl(locale) }} onClick={async event => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            if (purchasing) return
            setPurchasing(true); setPurchaseError(false)
            try { await openCreditPurchase({ locale }) }
            catch { setPurchaseError(true) }
            finally { setPurchasing(false) }
          }}>{locale==='zh'?'购买积分':'Buy credits'}</a>
          {purchaseError && <p role="alert">{locale === 'zh' ? '无法打开付款页面，请重试。' : 'Could not open checkout. Please try again.'}</p>}
          <button type="button" onClick={async () => {
            await authClient.signOut()
            setOpen(false)
          }}>{t("Log out")}</button>
        </div>
      )}
    </div>
  )
}
