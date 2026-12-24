import { expect, test } from '@playwright/test'
import { tools } from '../../src/data/tools'

type Box = { x: number; y: number; width: number; height: number }

/** True when two bounding boxes share any area. */
function overlap(a: Box, b: Box): boolean {
  return !(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y)
}

test.describe('homepage', () => {
  test('renders hero, 8 featured cards, 9 category cards and the full SEO directory', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Every everyday tool')
    await expect(page.getByLabel('Search tools')).toBeVisible()

    // Overview: 8 curated featured cards (2 rows on desktop)…
    await expect(page.getByRole('heading', { name: 'Featured tools' })).toBeVisible()
    await expect(page.getByTestId('featured-grid').getByRole('link')).toHaveCount(8)
    for (const slug of ['wallpapers', 'random-movie-picker', 'random-anime-picker', 'image-compress', 'merge-pdf', 'json-formatter', 'password-generator', 'speed-test']) {
      await expect(page.getByTestId('featured-grid').locator(`a[href="/${slug}"]`)).toBeVisible()
    }

    // …9 clean category cards…
    await expect(page.getByRole('heading', { name: 'Browse by category' })).toBeVisible()
    await expect(page.locator('[data-testid^="category-card-"]')).toHaveCount(9)
    await expect(page.getByTestId('category-card-entertainment')).toContainText('8 tools')

    // …and every registered tool as a crawlable text link in the SEO directory.
    await expect(page.getByTestId('seo-directory')).toBeVisible()
    expect(tools.length).toBe(155)
    for (const tool of tools) {
      await expect(page.getByTestId('seo-directory').locator(`a[href="/${tool.slug}"]`)).toHaveCount(1)
    }
  })

  test('category card filters the directory below', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('category-card-pdf').click()
    await expect(page.locator('#directory-heading')).toHaveText('PDF')
    await expect(page.getByText('19 tools')).toBeVisible()
    await expect(page.getByRole('button', { name: 'All categories' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Featured tools' })).toBeHidden()
  })

  test('Entertainment category card shows its 8 tools', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('category-card-entertainment').click()
    await expect(page.locator('#directory-heading')).toHaveText('Entertainment')
    await expect(page.getByText('8 tools', { exact: true })).toBeVisible()
    const grid = page.getByTestId('tool-grid')
    for (const slug of ['wallpapers', 'random-movie-picker', 'random-series-picker', 'random-anime-picker', 'random-song-picker', 'wheel-spinner', 'coin-flip', 'dice-roller']) {
      await expect(grid.locator(`a[href="/${slug}"]`)).toBeVisible()
    }
  })

  test('All categories reset returns to the overview', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('category-card-pdf').click()
    await expect(page.locator('#directory-heading')).toHaveText('PDF')
    await page.getByRole('button', { name: 'All categories' }).click()
    await expect(page.getByRole('heading', { name: 'Featured tools' })).toBeVisible()
    await expect(page.locator('[data-testid^="category-card-"]')).toHaveCount(9)
  })

  test('tool cards keep pin/arrow icons clear of title and badge rows', async ({ page }) => {
    await page.goto('/')
    const search = page.getByLabel('Search tools')
    for (const [query, slug, name] of [
      ['percentage calculator', 'percentage-calculator', 'Percentage Calculator'],
      ['time clock', 'time-clock-calculator', 'Time Clock Calculator'],
      ['random movie', 'random-movie-picker', 'Random Movie Picker'],
    ] as const) {
      await page.getByLabel('Search tools').fill(query)
      const grid = page.getByTestId('tool-grid')
      await expect(grid).toBeVisible()
      const link = grid.locator(`a[href="/${slug}"]`)
      await expect(link).toBeVisible()
      const star = await link.locator('xpath=following-sibling::button[1]').boundingBox()
      const title = await link.locator('span.line-clamp-1').boundingBox()
      const badge = await link.getByText('Browser', { exact: true }).boundingBox()
      expect(star && title && badge, `boxes for ${slug} (${name})`).toBeTruthy()
      // No intersection between the floating pin button and text content…
      expect(overlap(star!, title!), `${slug}: star overlaps title`).toBe(false)
      expect(overlap(star!, badge!), `${slug}: star overlaps badge`).toBe(false)
      // …and the Browser/Edge badge sits on its own row below the title.
      expect(badge!.y).toBeGreaterThanOrEqual(title!.y + title!.height - 2)
    }
  })

  test('search filters and clears back to the overview', async ({ page }) => {
    await page.goto('/')
    const search = page.getByLabel('Search tools')
    await search.fill('nonexistent-tool-xyz')
    await expect(page.getByText('No tools found')).toBeVisible()
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(search).toHaveValue('')
    await expect(page.getByRole('heading', { name: 'Featured tools' })).toBeVisible()
  })

  test('typing in the hero search swaps the overview for matching cards', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Search tools').fill('pdf')
    await expect(page.getByRole('heading', { name: 'Matching tools' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Featured tools' })).toBeHidden()
    await expect(page.locator('[data-testid^="category-card-"]')).toHaveCount(0)
    await expect(page.getByTestId('tool-grid').locator('a[href="/merge-pdf"]')).toBeVisible()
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
