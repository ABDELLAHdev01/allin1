import { expect, test } from '@playwright/test'

// The local wrangler worker (started by playwright.config.ts) serves /api/*
// exactly as the production Pages Function does, so header and error-shape
// assertions here hold for production too.
const API = 'http://127.0.0.1:8787'

test.describe('/api/* hardening', () => {
  test('ping responds with no-store and hardened security headers', async ({ request }) => {
    const response = await request.get(`${API}/api/speed/ping`)
    expect(response.status()).toBe(200)
    expect(response.headers()['cache-control']).toBe('no-store')
    expect(response.headers()['x-content-type-options']).toBe('nosniff')
    expect(response.headers()['x-frame-options']).toBe('DENY')
    expect(response.headers()['referrer-policy']).toBe('strict-origin-when-cross-origin')
  })

  test('unknown /api path returns a JSON 404 that is never cached', async ({ request }) => {
    const response = await request.get(`${API}/api/does-not-exist`)
    expect(response.status()).toBe(404)
    expect(response.headers()['content-type']).toContain('application/json')
    expect(response.headers()['cache-control']).toBe('no-store')
    expect(response.headers()['x-content-type-options']).toBe('nosniff')
    expect((await response.json()).error).toBeTruthy()
  })

  test('GET-only endpoints reject POST with JSON 405', async ({ request }) => {
    const response = await request.post(`${API}/api/dns`, {
      headers: { 'content-type': 'application/json' },
      data: '{}',
    })
    expect(response.status()).toBe(405)
    expect((await response.json()).error).toBeTruthy()
  })

  test('CORS preflight answers 204 without reflecting arbitrary origins', async ({ request }) => {
    const response = await request.fetch(`${API}/api/dns`, {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example' },
    })
    expect(response.status()).toBe(204)
    expect(response.headers()['access-control-allow-origin']).toBeUndefined()
  })

  test('missing or invalid parameters return JSON 400', async ({ request }) => {
    const cases = ['/api/dns', '/api/rdap', '/api/username?username=not%20valid!']
    for (const path of cases) {
      const response = await request.get(`${API}${path}`)
      expect(response.status(), path).toBe(400)
      const body = await response.json()
      expect(typeof (body as { error?: unknown }).error, path).toBe('string')
    }
  })

  test('http-status refuses loopback targets (SSRF guard)', async ({ request }) => {
    const response = await request.get(`${API}/api/http-status?url=${encodeURIComponent('http://127.0.0.1:8787/api/speed/ping')}`)
    expect(response.status()).toBe(400)
    expect(((await response.json()) as { error: string }).error).toContain('not allowed')
  })
})
