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
    await page.getByRole('button', { name: 'Format' }).click()
    await expect(page.getByText('Formatted with 4 spaces.')).toBeVisible()
    const value = await page.getByLabel('JSON input').inputValue()
    expect(value).toContain('\n    "a"')
  })

  test('QR Generator renders a live preview and downloads are gated', async ({ page }) => {
    await page.goto('/qr-generator')
    await expect(page.getByText('Enter text or a link above', { exact: false })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeDisabled()

    await page.getByPlaceholder('https://allin1.app').fill('https://allin1.app/qr-test')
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
})
