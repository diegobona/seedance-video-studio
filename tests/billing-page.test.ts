import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { isStudioDocument } from '../src/lib/site-static-proxy'
import { CREDIT_PACKS, creditPackValue } from '../assets/credit-packs.mjs'
const hooks = registerHooks({
  load(url, context, next) {
    if (url.endsWith('.css')) return { format: 'module', shortCircuit: true, source: 'export default {}' }
    return next(url, context)
  },
})
const billing = await import('../src/components/billing-page')
const { BillingPage } = billing
hooks.deregister()

test('billing pages show the same three video packs as pricing and preserve order history in both languages', async () => {
  for (const path of ['/billing', '/zh/billing']) {
    const root = createRootRoute()
    const route = createRoute({ getParentRoute: () => root, path, component: BillingPage })
    const router = createRouter({ routeTree: root.addChildren([route]), history: createMemoryHistory({ initialEntries: [path + '?checkout=success&session_id=unverified'] }) })
    await router.load()
    const html = renderToString(createElement(RouterProvider, { router }))
    const copy = html.replace(/<!--.*?-->/g, '')
    const cards=[...copy.matchAll(/<article class="credit-tier[^>]*>([\s\S]*?)<\/article>/g)]
    assert.equal(cards.length,3)
    for(const [index,pack] of CREDIT_PACKS.entries()) {
      const card=cards[index][0],value=creditPackValue(pack)
      assert.ok(card.includes(`data-pack-id="${pack.id}"`))
      assert.ok(card.includes(path.startsWith('/zh')?`约 ${pack.videoCount} 条 5 秒视频 · 768P`:`About ${pack.videoCount} videos at 5s · 768P`))
      assert.doesNotMatch(card,/4S-15S|data-promo-countdown|50% OFF|<del|credit-tier-unit-price|credit-tier-savings/)
      assert.match(card,new RegExp(`<button[^>]*class="credit-tier-buy"[^>]*aria-label="[^"]*${(pack.credits * 10).toLocaleString('en-US')} [^"]*US\\$${value.price}"[^>]*>${path.startsWith('/zh')?'购买积分':'Buy credits'}</button>`))
    }
    assert.equal((copy.match(/class="credit-pack-terms-summary"/g)||[]).length,1)
    assert.match(copy,/class="credit-pricing-footnote"/)
    assert.doesNotMatch(copy,/images and videos|1 credit per image|images<|2 images|图片和视频|每张图片|2 张图片/)
    assert.match(copy,/id="orders"/)
    assert.doesNotMatch(html, /每天获得 5 积分|5 daily credits/)
    assert.match(html, path.startsWith('/zh') ? /一次性获赠 30 个视频积分/ : /30 video bonus credits once/)
    assert.match(html, path.startsWith('/zh') ? /视频生成 40 积分起/ : /Videos start at 40 credits/)
    assert.doesNotMatch(html, /Payment verified|支付已核实/)
    assert.match(html, /href="mailto:zw83716@gmail\.com"/)
    const prefix = path.startsWith('/zh') ? '/zh' : ''
    for (const page of ['refund-policy', 'privacy', 'terms']) {
      assert.ok(html.includes(`href="${prefix}/${page}"`), `${path}: ${page}`)
    }
    assert.equal(isStudioDocument(path), true)
    assert.equal(isStudioDocument(path + '/'), true)
  }
})

test('billing separates purchased credits and video-only bonus in public units', () => {
  assert.equal(typeof billing.BillingCreditBalances, 'function')
  for (const locale of ['en', 'zh']) {
    const html = renderToString(createElement(billing.BillingCreditBalances, { locale, remaining: 7, bonusRemaining: 3 })).replace(/<!--.*?-->/g, '')
    assert.match(html, locale === 'zh' ? /购买积分：70/ : /Purchased credits: 70/)
    assert.match(html, locale === 'zh' ? /视频赠送积分：30/ : /Video bonus credits: 30/)
    assert.match(html, locale === 'zh' ? /仅限视频/ : /Video generation only/)
  }
})
