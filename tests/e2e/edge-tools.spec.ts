import { expect, test } from '@playwright/test'

test.describe('edge & network tools (through the local worker)', () => {
  test('DNS Lookup resolves records for example.com', async ({ page }) => {
    await page.goto('/dns-lookup')
    await page.getByPlaceholder('example.com').fill('example.com')
    await page.getByRole('button', { name: 'Look up DNS' }).click()
    await expect(page.getByRole('table')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByRole('cell', { name: 'A', exact: true }).first()).toBeVisible()
  })

  test('DNS Lookup rejects malformed domains', async ({ page }) => {
    await page.goto('/dns-lookup')
    await page.getByPlaceholder('example.com').fill('not_a_domain')
    await page.getByRole('button', { name: 'Look up DNS' }).click()
    await expect(page.getByRole('alert')).toContainText(/valid domain/i)
  })

  test('Domain Checker reports registration state', async ({ page }) => {
    await page.goto('/domain-check')
    await page.getByPlaceholder('example.com').fill('example.com')
    await page.getByRole('button', { name: 'Look up domain' }).click()
    await expect(page.getByText('example.com — Registered')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByText('Nameservers', { exact: true })).toBeVisible()
  })

  test('HTTP Status Checker reports a reachable URL', async ({ page }) => {
    await page.goto('/http-status')
    await page.getByPlaceholder('https://example.com').fill('https://example.com')
    await page.getByRole('button', { name: 'Check status' }).click()
    await expect(page.getByText(/200/).first()).toBeVisible({ timeout: 30_000 })
    await expect(page.getByText('Final URL:')).toBeVisible()
  })

  test('Username Checker checks every platform', async ({ page }) => {
    await page.goto('/username-check')
    await page.getByPlaceholder('yourname').fill('torvalds')
    await page.getByRole('button', { name: 'Check availability' }).click()
    for (const platform of ['GitHub', 'GitLab', 'Reddit', 'Telegram', 'Bluesky']) {
      await expect(page.locator('li').filter({ hasText: platform })).toBeVisible({ timeout: 30_000 })
    }
  })

  test('speed test runs, shows live stats and honours cancel', async ({ page }) => {
    await page.goto('/speed-test')
    await expect(page.getByText(/A full run transfers roughly/)).toBeVisible()
    await page.getByRole('button', { name: 'Start test' }).click()
    await expect(page.getByText(/Measuring latency|Testing download|Testing upload/)).toBeVisible()
    const cancel = page.getByRole('button', { name: 'Cancel' })
    if (await cancel.isVisible().catch(() => false)) await cancel.click()
    await expect(page.getByText(/Test cancelled|Data used:/)).toBeVisible({ timeout: 30_000 })
    // Both stat cards and reset are always available afterwards.
    for (const label of ['Download', 'Upload', 'Ping', 'Jitter']) {
      await expect(page.getByText(label, { exact: true })).toBeVisible()
    }
    await expect(page.getByRole('button', { name: /Run again|Start test/ })).toBeVisible()
  })
})
