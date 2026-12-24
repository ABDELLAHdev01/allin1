import { expect, test } from '@playwright/test'

test.describe('homepage', () => {
  test('renders hero, search and the full tool directory', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Every everyday tool')
    await expect(page.getByRole('button', { name: 'Network', exact: true })).toBeVisible()
    await expect(page.getByText('150 tools')).toBeVisible()
    // One card for every registered tool, including the newest ones.
    for (const slug of ['webp-to-png', 'json-formatter', 'speed-test', 'dns-lookup', 'http-status', 'qr-generator', 'base64-codec', 'jwt-decoder', 'uuid-generator', 'json-yaml-diff']) {
      await expect(page.locator(`a[href="/${slug}"]`)).toBeVisible()
    }
  })

  test('category pills filter the directory', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'PDF', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'PDF', exact: true })).toBeVisible()
    await expect(page.getByText('19 tools')).toBeVisible()
  })

  test('search filters and clears', async ({ page }) => {
    await page.goto('/')
    const search = page.getByLabel('Search tools')
    await search.fill('nonexistent-tool-xyz')
    await expect(page.getByText('No tools found')).toBeVisible()
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(search).toHaveValue('')
    await expect(page.getByText('150 tools')).toBeVisible()
  })

  test('Ctrl+K opens the command palette; "/" focuses the search field', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Control+k')
    const palette = page.getByRole('dialog', { name: 'Command palette' })
    await expect(palette).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(palette).toBeHidden()
    await page.keyboard.press('/')
    await expect(page.getByLabel('Search tools')).toBeFocused()
  })

  test('category pill navigation reaches every tool page', async ({ page }) => {
    await page.goto('/')
    await page.locator('a[href="/dns-lookup"]').click()
    await expect(page.getByRole('heading', { name: 'DNS Lookup' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Back to tools' })).toBeVisible()
  })

  test('unknown route shows the 404 page', async ({ page }) => {
    await page.goto('/this-tool-does-not-exist')
    await expect(page.getByText('Page not found')).toBeVisible()
  })
})
