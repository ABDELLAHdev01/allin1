import { expect, test } from '@playwright/test'
import { tools } from '../../src/data/tools'

type Box = { x: number; y: number; width: number; height: number }

/** Sidebar accordion toggle for a category (e.g. "PDF"). */
function sidebarCategory(page: import('@playwright/test').Page, name: string) {
  return page.getByTestId(`sidebar-category-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`)
}

/** Expanded tool list under a sidebar category. */
function sidebarGroup(page: import('@playwright/test').Page, name: string) {
  return page.locator(`#sidebar-group-category-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`)
}

/** True when two bounding boxes share any area. */
function overlap(a: Box, b: Box): boolean {
  return !(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y)
}

test.describe('homepage', () => {
  test('renders hero, 8 recently added cards, the sidebar and the full SEO directory', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Every everyday tool')
    await expect(page.getByLabel('Search tools')).toBeVisible()

    // Overview: the 8 newest tools as cards, newest first…
    await expect(page.getByRole('heading', { name: 'Recently added' })).toBeVisible()
    await expect(page.getByTestId('recent-grid').getByRole('link')).toHaveCount(8)
    for (const slug of ['game-requirements', 'game-deals', 'weather', 'online-compiler', 'python-compiler', 'js-playground', 'screen-ruler', 'sprite-sheet-editor']) {
      await expect(page.getByTestId('recent-grid').locator(`a[href="/${slug}"]`)).toBeVisible()
    }

    // …a persistent sidebar with all 17 category accordions + counts,
    // every category expanded by default…
    await expect(page.getByTestId('app-sidebar')).toBeVisible()
    await expect(page.locator('[data-testid^="sidebar-category-"]')).toHaveCount(17)
    await expect(sidebarGroup(page, 'entertainment').locator('a[href]')).toHaveCount(5)
    await expect(sidebarGroup(page, 'pdf-tools').locator('a[href="/merge-pdf"]')).toBeVisible()

    // …and every registered tool as a crawlable text link in the SEO directory.
    await expect(page.getByTestId('seo-directory')).toBeVisible()
    expect(tools.length).toBe(199)
    for (const tool of tools) {
      await expect(page.getByTestId('seo-directory').locator(`a[href="/${tool.slug}"]`)).toHaveCount(1)
    }
  })

  test('sidebar category filters the workspace below', async ({ page }) => {
    await page.goto('/')
    await sidebarCategory(page, 'PDF Tools').click()
    await expect(page.locator('#directory-heading')).toHaveText('PDF Tools')
    await expect(page.getByText('19 tools')).toBeVisible()
    await expect(page.getByRole('button', { name: 'All categories' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Recently added' })).toBeHidden()
  })

  test('sidebar Entertainment category shows its 5 tools', async ({ page }) => {
    await page.goto('/')
    await sidebarCategory(page, 'Entertainment').click()
    await expect(page.locator('#directory-heading')).toHaveText('Entertainment')
    await expect(page.getByText('5 tools', { exact: true })).toBeVisible()
    const grid = page.getByTestId('tool-grid')
    for (const slug of ['wallpapers', 'random-movie-picker', 'random-series-picker', 'random-anime-picker', 'random-song-picker']) {
      await expect(grid.locator(`a[href="/${slug}"]`)).toBeVisible()
    }
  })

  test('All categories reset returns to the overview', async ({ page }) => {
    await page.goto('/')
    await sidebarCategory(page, 'PDF Tools').click()
    await expect(page.locator('#directory-heading')).toHaveText('PDF Tools')
    await page.getByRole('button', { name: 'All categories' }).click()
    await expect(page.getByRole('heading', { name: 'Recently added' })).toBeVisible()
    await expect(page.getByTestId('tool-grid')).toHaveCount(0)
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
    await expect(page.getByRole('heading', { name: 'Recently added' })).toBeVisible()
  })

  test('typing in the hero search swaps the overview for matching cards', async ({ page }) => {
    await page.goto('/')
    await page.getByLabel('Search tools').fill('pdf')
    await expect(page.getByRole('heading', { name: 'Matching tools' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Recently added' })).toBeHidden()
    await expect(page.getByTestId('recent-grid')).toHaveCount(0)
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

  test('sidebar tool link navigation reaches every tool page', async ({ page }) => {
    await page.goto('/')
    await sidebarCategory(page, 'Network & Domain').click()
    await sidebarGroup(page, 'network-domain').locator('a[href="/dns-lookup"]').click()
    await expect(page.getByRole('heading', { name: 'DNS Lookup' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Back to tools' })).toBeVisible()
  })

  test('mobile hamburger opens the drawer and its links navigate', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await expect(page.getByTestId('app-sidebar')).toBeHidden()
    await page.getByRole('button', { name: 'Open navigation menu' }).click()
    const drawer = page.getByRole('dialog', { name: 'Site navigation' })
    await expect(drawer).toBeVisible()
    // Tapping a category filters the workspace and auto-closes the drawer.
    await drawer.getByTestId('sidebar-category-entertainment').click()
    await expect(drawer).toBeHidden()
    await expect(page.locator('#directory-heading')).toHaveText('Entertainment')
    await expect(page.getByText('5 tools', { exact: true })).toBeVisible()
  })

  test('recently added cards show category, name, one-line description and run location', async ({ page }) => {
    await page.goto('/')
    const grid = page.getByTestId('recent-grid')
    await expect(grid.getByRole('link')).toHaveCount(8)
    // Newest first: the requirements checker runs Local (on-device hardware detection)…
    const first = grid.locator('a[href="/game-requirements"]')
    await expect(first.getByTestId('card-title')).toHaveText('PC Game Requirements Checker')
    await expect(first.getByText('Online Compilers & Playgrounds', { exact: true })).toBeVisible()
    await expect(first.getByTestId('card-run')).toHaveText('Local')
    // …and every card carries a valid run-location chip.
    const chips = await grid.getByTestId('card-run').allTextContents()
    expect(chips).toHaveLength(8)
    for (const chip of chips) {
      expect(['Browser', 'Local', 'Edge'], `run chip "${chip}"`).toContain(chip)
    }
  })

  test('sidebar accordions start expanded and toggle per category', async ({ page }) => {
    await page.goto('/')
    const toggle = page.getByTestId('sidebar-toggle-entertainment')
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(sidebarGroup(page, 'entertainment').locator('a[href]')).toHaveCount(5)
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(sidebarGroup(page, 'entertainment')).toBeHidden()
    await toggle.click()
    await expect(sidebarGroup(page, 'entertainment').locator('a[href]')).toHaveCount(5)
  })

  test('collapsing the sidebar swaps to an icon rail with hover tooltips', async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('sidebar-collapse').click()
    const railItem = page.getByTestId('sidebar-rail-pdf-tools')
    await expect(railItem).toBeVisible()
    await expect(page.getByTestId('sidebar-category-pdf-tools')).toHaveCount(0)
    // Hovering a rail icon reveals the category tooltip.
    const tooltip = railItem.getByTestId('rail-tooltip')
    await expect(tooltip).toBeHidden()
    await railItem.hover()
    await expect(tooltip).toBeVisible()
    await expect(tooltip).toHaveText('PDF Tools · 19')
    // Expanding restores the full navigation.
    await page.getByTestId('sidebar-expand').click()
    await expect(page.getByTestId('sidebar-category-pdf-tools')).toBeVisible()
  })

  test('the active category is highlighted with the light-purple tint', async ({ page }) => {
    await page.goto('/')
    await sidebarCategory(page, 'PDF Tools').click()
    await expect(page.locator('#directory-heading')).toHaveText('PDF Tools')
    await expect(page.locator('#category-pdf-tools')).toHaveClass(/bg-tint/)
    // Back to the overview clears the active highlight.
    await page.getByRole('button', { name: 'All categories' }).click()
    await expect(page.locator('#category-pdf-tools')).not.toHaveClass(/bg-tint/)
  })

  test('unknown route shows the 404 page', async ({ page }) => {
    await page.goto('/this-tool-does-not-exist')
    await expect(page.getByText('Page not found')).toBeVisible()
  })
})
