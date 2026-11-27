import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { creditPromotionResponse } from '../src/lib/credit-promotion-response'
const RESET_AT = Date.UTC(2026, 10, 27)
const WEEK_MS = 7 * 86400000

const request = (method = 'GET', path = '/api/credit-promotion') => new Request(`https://example.com${path}`, { method })

test('public server time has a weekly UTC reset and no cache', async () => {
  for (const serverNow of [RESET_AT - 1, RESET_AT, RESET_AT + 1000]) {
    const response = creditPromotionResponse(request(), () => serverNow)
    assert.ok(response)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.match(response.headers.get('content-type') ?? '', /application\/json/)
    assert.deepEqual(await response.json(), { serverNow, endsAt: serverNow < RESET_AT ? RESET_AT : RESET_AT + WEEK_MS, active: true })
  }
})

test('HEAD is uncached and contains no body', async () => {
  const response = creditPromotionResponse(request('HEAD'), () => RESET_AT)
  assert.ok(response)
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal(response.body, null)
  assert.equal(await response.text(), '')
})

test('only this route is intercepted and mutation methods are rejected', () => {
  assert.equal(creditPromotionResponse(request('GET', '/api/credit-promotion-extra')), null)
  const response = creditPromotionResponse(request('POST'))
  assert.ok(response)
  assert.equal(response.status, 405)
  assert.equal(response.headers.get('allow'), 'GET, HEAD')
  assert.equal(response.headers.get('cache-control'), 'no-store')
})

test('promotion route is handled before database or authentication paths', () => {
  const source = readFileSync(new URL('../src/server.ts', import.meta.url), 'utf8')
  const route = source.indexOf('const promotion = creditPromotionResponse(request)')
  assert.ok(route >= 0)
  assert.ok(route < source.indexOf('const maintenance = databaseMaintenanceResponse'))
  assert.ok(route < source.indexOf('await handler.fetch(request)'))
})
