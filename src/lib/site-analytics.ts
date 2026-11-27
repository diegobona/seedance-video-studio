// Public, site-specific URL copied from Plausible's installation screen.
export const PLAUSIBLE_SCRIPT_URL = 'https://plausible.io/js/pa-PZq2HOzqSHoOSYMX7k2Ws.js'
export const PLAUSIBLE_INIT = 'window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};plausible.init()'

export const PVUV_SCRIPT_URL = 'https://www.pvuv.ai/f.js'
export const PVUV_SITE_ID = 'J6tQS48A'
export const PVUV_API_URL = 'https://in.pvuv.ai'

export function withSiteAnalytics(request: Request, response: Response) {
  const url = new URL(request.url)
  if (request.method !== 'GET' || !response.ok || !response.headers.get('content-type')?.includes('text/html')
    || !['seedance3-pro.com', 'www.seedance3-pro.com'].includes(url.hostname)
    || /^\/admin(?:\/|$)/.test(url.pathname)) return response

  const headers = new Headers(response.headers)
  headers.delete('content-length')
  headers.delete('etag')
  return new HTMLRewriter().on('head', {
    element(element) {
      element.append(`<script id="plausible-script" async src="${PLAUSIBLE_SCRIPT_URL}"></script><script id="plausible-init">${PLAUSIBLE_INIT}</script>`, { html: true })
      element.append(`<script defer src="${PVUV_SCRIPT_URL}" data-site="${PVUV_SITE_ID}" data-api="${PVUV_API_URL}"></script>`, { html: true })
    },
  }).transform(new Response(response.body, { status: response.status, statusText: response.statusText, headers }))
}
