import assert from 'node:assert/strict'
import test from 'node:test'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createMemoryHistory, createRootRoute, createRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { localizeHead, localizedContent, localizedPath, localeFromPath, translate, useSiteI18n } from '../src/lib/site-i18n'
import { h3VideoCases, h3VideoCaseTryUrl } from '../src/data/h3-video-cases'
import { gptImageCases, gptImageCaseTryUrl } from '../src/data/gpt-image-cases'
import { t as clientTranslate } from '../app/i18n.mjs'
import { modelDisplayNames, withModelDisplayNames } from '../app/model-display-names.mjs'
import { withSiteNavigation } from '../app/site-navigation.mjs'
import { renderRelatedVideoCases } from '../app/showcase-related.mjs'

test('bonus balance copy and neutral model labels survive translation and navigation rendering', () => {
  const source = 'Bonus credits: 5s · 720P. Purchased credits: Seedance 2.5.'
  for (const locale of ['en', 'zh'] as const) {
    const serverCopy = translate(locale, source, { preserveModelNames: true })
    const clientCopy = clientTranslate(source, {}, locale, { preserveModelNames: true })
    assert.equal(serverCopy, clientCopy)
    assert.doesNotMatch(serverCopy, /MiniMax H3/)
    assert.match(serverCopy, /Seedance 2\.0/)
    const html = renderToString(createElement('p', { 'data-preserve-model-names': true }, serverCopy))
    assert.equal(withModelDisplayNames(html), html)
  }
  assert.match(withModelDisplayNames('<option data-preserve-model-names>MiniMax H3</option>'), />Video generator</)
  const releaseDisclosure = '<p data-preserve-model-names>One 5-second 720P video · MiniMax H3<br>Bonus credits expire 7 days after signup</p>'
  assert.doesNotMatch(withSiteNavigation(releaseDisclosure, '/seedance-3-0-release-date'), /MiniMax H3/)
  assert.equal(modelDisplayNames('MiniMax H3'), 'Video generator')
  assert.equal(modelDisplayNames('MiniMax-H3 Max Turbo', { preserveModelNames: true }), 'Video generator')
  const sourceMarkup = '<meta property="og:url" content="https://example.com/minimax-h3"><a href="/minimax-h3" data-model="minimax-h3" title="MiniMax-H3">MiniMax H3</a><script>const model="minimax-h3";</script>'
  const markup = withModelDisplayNames(sourceMarkup)
  assert.ok(markup.includes('content="https://example.com/minimax-h3"'))
  assert.ok(markup.includes('href="/minimax-h3" data-model="minimax-h3"'))
  assert.ok(markup.includes('<script>const model="minimax-h3";</script>'))
  assert.ok(markup.includes('title="Video generator">Video generator</a>'))
})

test('Seedance display rename preserves existing routes, provider values and GPT Image names', () => {
  assert.equal(modelDisplayNames('Seedance 2.5 · SEEDANCE2.5 · S2.5 · GPT Image 2.5'), 'Seedance 2.0 · SEEDANCE 2.0 · S2.0 · GPT Image 2.5')
  assert.equal(modelDisplayNames('Seedance 2.5.', { preserveModelNames: true }), 'Seedance 2.0.')
  const source = '<html lang="zh"><head><meta property="og:url" content="https://seedance3-pro.com/zh/app/video/seedance-2-0"><script type="application/ld+json">{"name":"Seedance 2.5","url":"https://seedance3-pro.com/zh/app/video/seedance-2-0"}</script></head><body><a href="/zh/app/video/seedance-2-0" data-model="seedance-2-5" title="Seedance 2.5">S2.5</a><script>const model="seedance-2-5";const prompt="Seedance 2.5";</script></body></html>'
  const html = withModelDisplayNames(source)
  assert.ok(html.includes('title="Seedance 2.0">S2.0</a>'))
  assert.ok(html.includes('"name":"Seedance 2.0"'))
  assert.equal((html.match(/https:\/\/seedance3-pro.com\/zh\/app\/video\/seedance-2-0/g) || []).length, 2)
  assert.ok(html.includes('href="/zh/app/video/seedance-2-0" data-model="seedance-2-5"'))
  assert.ok(html.includes('const model="seedance-2-5";const prompt="Seedance 2.5";'))
  assert.equal(clientTranslate('Seedance 2.0 supports up to 9 reference images.', {}, 'zh'), 'Seedance 2.0 最多支持 9 张参考图。')
  for (const locale of ['en', 'zh'] as const) {
    const related = renderRelatedVideoCases([], { locale, translate: (text: string) => translate(locale, text) })
    assert.match(related, /Seedance 2\.0/)
    assert.doesNotMatch(related, /Seedance 2\.5|S2\.5/)
    assert.ok(related.includes(`href="${locale === 'zh' ? '/zh' : ''}/seedance-2-5-prompts"`))
  }
  assert.match(renderRelatedVideoCases([]), /Seedance 2\.0 Prompt Library/)
})

test('localized navigation retains queries and leaves API and media URLs neutral', () => {
  assert.equal(localeFromPath('/zh/app/video/minimax-h3'), 'zh')
  assert.equal(localeFromPath('/app'), 'en')
  assert.equal(localizedPath('/minimax-h3-prompts/corgi-sprint', 'zh'), '/zh/seedance-2-5-prompts/corgi-sprint')
  assert.equal(localizedPath('/zh/app/?model=pose-to-image#scene', 'en'), '/app/?model=pose-to-image#scene')
  assert.equal(localizedPath('/api/credits/balance', 'zh'), '/api/credits/balance')
  assert.equal(localizedPath('/media/showcase-h3/corgi.mp4', 'zh'), '/media/showcase-h3/corgi.mp4')
})

test('signup bonus instructions retain the current allowance and expiry when localized', () => {
  const instructions = translate('zh', 'Sign up to get 50 video bonus credits for one 5-second 720P video. Bonus credits expire 7 days after signup.')
  assert.match(instructions, /50 个视频积分/)
  assert.match(instructions, /一条 5 秒 720P 视频/)
  assert.match(instructions, /注册后 7 天过期/)
  assert.equal(translate('zh', 'Bonus credits cover one 5-second 720P video.'), clientTranslate('Bonus credits cover one 5-second 720P video.', {}, 'zh'))
});

test('Chinese editorial case data preserves the exact generation prompt and payload', () => {
  for (const original of [...h3VideoCases, ...gptImageCases]) {
    const chinese = localizedContent(original, 'zh')
    assert.notEqual(chinese.title, original.title)
    assert.notEqual(chinese.summary, original.summary)
    assert.notEqual(chinese.creativeNote, original.creativeNote)
    assert.equal(chinese.prompt, original.prompt)
    assert.equal(chinese.slug, original.slug)
    const tryUrl = 'videoUrl' in original ? h3VideoCaseTryUrl(original) : gptImageCaseTryUrl(original)
    const localized = new URL(localizedPath(tryUrl, 'zh'), 'https://seedance3-pro.com')
    assert.equal(localized.searchParams.get('prompt'), original.prompt)
    assert.match(localized.pathname, /^\/zh\/app\//)
  }
})

test('Chinese route metadata has translated text, OG locale and self canonical', () => {
  const head = localizeHead({
    meta: [{ title: 'Seedance 2.5 Prompt Library | Original Examples' }, { name: 'description', content: h3VideoCases[0].summary + ' Watch the original video and read the exact prompt used to create it.' }],
    links: [{ rel: 'canonical', href: 'https://seedance3-pro.com/minimax-h3-prompts/foldable-origami-crane' }],
  }, '/minimax-h3-prompts/$slug', 'zh')
  assert.equal(head.meta[0].title, 'Seedance 2.0 提示词库 | 原创示例')
  assert.match(String(head.meta[1].content), /咖啡馆/)
  assert.ok(!String(head.meta[1].content).includes('Watch the original'))
  assert.equal(head.links[0].href, 'https://seedance3-pro.com/zh/seedance-2-5-prompts/foldable-origami-crane')
  assert.equal(head.meta.at(-1)?.content, 'zh_CN')
})

test('SSR derives Chinese from router pathname without a browser or language cookie', async () => {
  function LocaleProbe() {
    const { t, path } = useSiteI18n()
    return createElement('section', null, createElement('h1', null, t('Seedance 2.5 Prompt Library')), createElement('a', { href: path('/app/video/minimax-h3') }, t('Try Now')))
  }
  const root = createRootRoute()
  const page = createRoute({ getParentRoute: () => root, path: '/zh/minimax-h3-prompts', component: LocaleProbe })
  const router = createRouter({ routeTree: root.addChildren([page]), history: createMemoryHistory({ initialEntries: ['/zh/minimax-h3-prompts'] }) })
  await router.load()
  const html = renderToString(createElement(RouterProvider, { router }))
  assert.match(html, /Seedance 2.0 提示词库/)
  assert.match(html, /href="\/zh\/app\/video\/seedance-2-0"/)
  assert.match(html, /立即试用/)
  assert.equal(translate('en', 'Try Now'), 'Try Now')
})
