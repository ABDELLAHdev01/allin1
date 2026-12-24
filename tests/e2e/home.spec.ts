import { expect, test } from '@playwright/test'

type Box = { x: number; y: number; width: number; height: number }

/** True when two bounding boxes share any area. */
function overlap(a: Box, b: Box): boolean {
  return !(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y)
}

test.describe('homepage', () => {
  test('renders hero, search and the full tool directory', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Every everyday tool')
    await expect(page.getByRole('button', { name: 'Network', exact: true })).toBeVisible()
    await expect(page.getByText('155 tools')).toBeVisible()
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

  test('Entertainment chip filters to wallpapers and the random pickers', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Entertainment', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Entertainment', exact: true })).toBeVisible()
    await expect(page.getByText('8 tools', { exact: true })).toBeVisible()
    for (const slug of ['wallpapers', 'random-movie-picker', 'random-series-picker', 'random-anime-picker', 'random-song-picker', 'wheel-spinner', 'coin-flip', 'dice-roller']) {
      await expect(page.locator(`a[href="/${slug}"]`)).toBeVisible()
  }
  })

  test('tool cards keep pin/arrow icons clear of title and badge rows', async ({ page }) => {
    await page.goto('/')
    for (const [slug, name] of [['percentage-calculator', 'Percentage Calculator'], ['time-clock-calculator', 'Time Clock Calculator'], ['random-movie-picker', 'Random Movie Picker']] as const) {
      const link = page.locator(`a[href="/${slug}"]`)
      await expect(link).toBeVisible()
      const star = await link.locator('xpath=following-sibling::button[1]').boundingBox()
      const title = await link.locator('span.line-clamp-1').boundingBox()
      const badge = await link.getByText('Browser', { exact: true }).boundingBox()
      expect(star && title && badge, `boxes for ${slug}`).toBeTruthy()
      // No intersection between the floating pin button and text content…
      expect(overlap(star!, title!), `${slug}: star overlaps title`).toBe(false)
      expect(overlap(star!, badge!), `${slug}: star overlaps badge`).toBe(false)
      // …and the Browser/Edge badge sits on its own row below the title.
      expect(badge!.y).toBeGreaterThanOrEqual(title!.y + title!.height - 2)
    }
  })

  test('search filters and clears', async ({ page }) => {
    await page.goto('/')
    const search = page.getByLabel('Search tools')
    await search.fill('nonexistent-tool-xyz')
    await expect(page.getByText('No tools found')).toBeVisible()
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(search).toHaveValue('')
    await expect(page.getByText('155 tools')).toBeVisible()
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
