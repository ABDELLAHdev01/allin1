import { expect, test } from '@playwright/test'

test.describe('client-side tools', () => {
  test('JSON Formatter validates, formats and reports syntax errors', async ({ page }) => {
    await page.goto('/json-formatter')
    await expect(page.getByRole('heading', { name: 'JSON Formatter' })).toBeVisible()

    await page.getByLabel('JSON input').fill('{ "broken": true,]')
    await page.getByRole('button', { name: 'Validate' }).click()
    await expect(page.getByRole('alert')).toContainText(/Expected|position|Invalid/)

    await page.getByRole('button', { name: 'Load sample' }).click()
    await page.getByRole('button', { name: 'Validate' }).click()
    await expect(page.getByText('Valid JSON — no syntax errors found.')).toBeVisible()

    await page.getByRole('button', { name: 'Minify' }).click()
    await expect(page.getByText('Minified — still valid JSON.')).toBeVisible()
    const value = await page.getByLabel('JSON input').inputValue()
    expect(value).not.toContain('\n  "tool"')
  })

  test('JSON Formatter formats with the selected indent', async ({ page }) => {
    await page.goto('/json-formatter')
    await page.getByLabel('JSON input').fill('{"a":1,"b":[1,2]}')
    await page.getByRole('radio', { name: '4 spaces' }).click()
    // exact: true — "Format" would also substring-match the "Pin JSON Formatter" star button.
    await page.getByRole('button', { name: 'Format', exact: true }).click()
    await expect(page.getByText('Formatted with 4 spaces.')).toBeVisible()
    const value = await page.getByLabel('JSON input').inputValue()
    expect(value).toContain('\n    "a"')
  })

  test('QR Generator renders a live preview and downloads are gated', async ({ page }) => {
    await page.goto('/qr-generator')
    await expect(page.getByText('Enter text or a link above', { exact: false })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled()

    await page.getByPlaceholder('https://allin1place.app').fill('https://allin1place.app/qr-test')
    await expect(page.locator('canvas')).toBeVisible({ timeout: 10_000 })
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeEnabled()
    await expect(page.getByRole('button', { name: 'Download SVG' })).toBeEnabled()

    await page.getByRole('button', { name: 'Clear' }).click()
    await expect(page.getByText('Enter text or a link above')).toBeVisible()
  })

  test('webp-to-png converter offers the format selector and lossless note', async ({ page }) => {
    await page.goto('/webp-to-png')
    await expect(page.getByRole('heading', { name: 'WebP to PNG' })).toBeVisible()
    await expect(page.getByText(/Drop images here|PNG is always lossless/i).first()).toBeVisible()
  })

  test('Base64 codec round-trips UTF-8 text', async ({ page }) => {
    await page.goto('/base64-codec')
    await page.getByLabel('Text to encode').fill('héllo ✨ allin1place')
    await expect(page.getByLabel('Base64 result')).toHaveValue(/^[A-Za-z0-9+/]+=*$/)
    const encoded = await page.getByLabel('Base64 result').inputValue()
    expect(encoded.length).toBeGreaterThan(0)
    await page.getByRole('button', { name: 'Swap' }).click()
    await expect(page.getByLabel('Decoded text')).toHaveValue('héllo ✨ allin1place')
    await page.getByRole('button', { name: 'Clear' }).click()
    // Swap left the tool in decode mode, so the input textarea carries the decode label.
    await expect(page.getByLabel('Base64 to decode')).toHaveValue('')
  })

  test('Base64 codec rejects invalid input', async ({ page }) => {
    await page.goto('/base64-codec')
    await page.getByRole('radio', { name: 'Decode' }).click()
    await page.getByLabel('Base64 to decode').fill('!!!not-base64@@@')
    await expect(page.getByRole('alert')).toContainText(/not valid Base64/i)
  })

  test('JWT Decoder inspects claims and reports expiry state', async ({ page }) => {
    await page.goto('/jwt-decoder')
    // header {"alg":"HS256","typ":"JWT"} / payload {"sub":"u1","name":"Ada","exp":10000000000}
    const token =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1MSIsIm5hbWUiOiJBZGEiLCJleHAiOjEwMDAwMDAwMDAwfQ.tE_pF9LNCOIvJ9xOJRBgi9NvBwyE0ZGUtnRVyRo'
    await page.getByLabel('JWT token').fill(token)
    await expect(page.getByRole('heading', { name: 'Payload' })).toBeVisible()
    await expect(page.getByText('Ada', { exact: true })).toBeVisible()
    await expect(page.getByText('Sat, 20 Nov 2286')).toBeVisible()
    await expect(page.getByText('Not expired')).toBeVisible()
    await expect(page.getByText('not verified')).toBeVisible()
  })

  test('JWT Decoder rejects a malformed token', async ({ page }) => {
    await page.goto('/jwt-decoder')
    await page.getByLabel('JWT token').fill('not-a-jwt')
    await expect(page.getByRole('alert')).toContainText(/three dot-separated/i)
  })

  test('UUID Generator produces unique v4 UUIDs', async ({ page }) => {
    await page.goto('/uuid-generator')
    await page.getByLabel('How many').fill('8')
    await page.getByRole('button', { name: 'Generate' }).click()
    const output = page.getByLabel('Generated UUIDs')
    await expect(output).toBeVisible()
    const value = await output.inputValue()
    const ids = value.split('\n')
    expect(ids).toHaveLength(8)
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    for (const id of ids) expect(id).toMatch(uuidPattern)
    expect(new Set(ids).size).toBe(8)
    await page.getByRole('radio', { name: 'Uppercase' }).click()
    const upper = await output.inputValue()
    expect(upper.split('\n').every((id) => /^[0-9A-F-]+$/.test(id))).toBe(true)
  })
})
