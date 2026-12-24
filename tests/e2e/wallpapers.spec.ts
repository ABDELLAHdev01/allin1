import { expect, test, type Page } from '@playwright/test'

/** Deterministic data-URI thumbnails keep the gallery fully offline in tests. */
function thumb(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="${color}"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function wallpaperItems(page: number, count: number) {
  return Array.from({ length: count }, (_, index) => {
    const n = (page - 1) * 16 + index + 1
    return {
      id: `wp-${n}`,
      pageUrl: `https://wallhaven.cc/w/wp-${n}`,
      path: thumb('steelblue'),
      thumb: thumb('teal'),
      resolution: n % 2 === 0 ? '3840x2160' : '1920x1080',
      ratio: '1.78',
      tags: ['nature', 'minimal'],
    }
  })
}

/** Intercepts the /api/wallpapers edge proxy and records every query for assertions. */
function stubWallpapers(page: Page, requests: URL[]): void {
  void page.route('**/api/wallpapers**', async (route) => {
    const url = new URL(route.request().url())
    requests.push(url)
    const page = Number(url.searchParams.get('page') ?? '1')
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        wallpapers: wallpaperItems(page, page === 1 ? 16 : 8),
        meta: { page, perPage: 16, total: 24 },
      }),
    })
  })
}

function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(String(error)))
  return errors
}

test.describe('wallpapers gallery', () => {
  test('PC default: widescreen request, resolution badges, zero console errors', async ({ page }) => {
    const requests: URL[] = []
    stubWallpapers(page, requests)
    const errors = collectConsoleErrors(page)
    await page.goto('/wallpapers')
    await expect(page.getByRole('heading', { name: 'Wallpapers', exact: true })).toBeVisible()
    await expect(page.getByRole('radio', { name: 'PC (Widescreen)' })).toBeChecked()
    await expect(page.getByTestId('wallpaper-tile')).toHaveCount(16)
    await expect(page.locator('[data-testid="wallpaper-tile"] span').first()).toHaveText('1920x1080')
    expect(requests[0]?.searchParams.get('ratios')).toBe('16x9,16x10,21x9')
    expect(requests[0]?.searchParams.get('atleast')).toBe('1920x1080')
    expect(errors).toEqual([])
  })

  test('Phone toggle switches to portrait ratios and resolution floor', async ({ page }) => {
    const requests: URL[] = []
    stubWallpapers(page, requests)
    await page.goto('/wallpapers')
    await expect(page.getByTestId('wallpaper-tile').first()).toBeVisible()
    await page.getByRole('radio', { name: 'Phone (Portrait)' }).click()
    await expect(page.getByTestId('wallpaper-tile').first()).toBeVisible()
    const lastRatios = requests.at(-1)?.searchParams.get('ratios')
    expect(lastRatios).toBe('9x16,9x19.5,10x16')
    expect(requests.at(-1)?.searchParams.get('atleast')).toBe('1080x1920')
  })

  test('search commits instantly on Enter and also fires after the debounce', async ({ page }) => {
    const requests: URL[] = []
    stubWallpapers(page, requests)
    await page.goto('/wallpapers')
    await expect(page.getByTestId('wallpaper-tile').first()).toBeVisible()

    const search = page.getByTestId('wallpaper-search')
    await search.fill('cyberpunk car')
    await search.press('Enter')
    await expect.poll(() => requests.map((request) => request.searchParams.get('q'))).toContain('cyberpunk car')

    await search.fill('dragon ball')
    // No Enter this time — the debounced commit must fire the request on its own.
    await expect.poll(() => requests.map((request) => request.searchParams.get('q'))).toContain('dragon ball')
  })

  test('category chips and sort re-query the gallery', async ({ page }) => {
    const requests: URL[] = []
    stubWallpapers(page, requests)
    await page.goto('/wallpapers')
    await expect(page.getByTestId('wallpaper-tile').first()).toBeVisible()

    await page.getByRole('button', { name: 'Anime' }).click()
    await expect.poll(() => requests.at(-1)?.searchParams.get('categories')).toBe('010')

    await page.getByRole('button', { name: 'Cars' }).click()
    await expect.poll(() => requests.at(-1)?.searchParams.get('q')).toBe('car')

    await page.getByRole('radio', { name: 'Random' }).click()
    await expect.poll(() => requests.at(-1)?.searchParams.get('sorting')).toBe('random')
  })

  test('lightbox shows tags, download and open original, closes on Escape', async ({ page }) => {
    stubWallpapers(page, [])
    const errors = collectConsoleErrors(page)
    await page.goto('/wallpapers')
    await expect(page.getByTestId('wallpaper-tile').first()).toBeVisible()

    await page.getByTestId('wallpaper-tile').first().click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('nature')).toBeVisible()
    await expect(dialog.getByRole('link', { name: 'Download' })).toBeVisible()
    await expect(dialog.getByRole('link', { name: 'Open original' })).toHaveAttribute('target', '_blank')

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    expect(errors).toEqual([])
  })

  test('load more appends page 2 and hides when exhausted', async ({ page }) => {
    const requests: URL[] = []
    stubWallpapers(page, requests)
    await page.goto('/wallpapers')
    await expect(page.getByTestId('wallpaper-tile')).toHaveCount(16)

    await page.getByTestId('load-more').click()
    await expect(page.getByTestId('wallpaper-tile')).toHaveCount(24)
    await expect(page.getByTestId('load-more')).toBeHidden()
    expect(requests.at(-1)?.searchParams.get('page')).toBe('2')
  })

  test('rate-limit state offers a retry that recovers', async ({ page }) => {
    const four29 = (route) => route.fulfill({ status: 429, contentType: 'application/json', body: '{"error":"rate limited"}' })
    const ok200 = (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ wallpapers: wallpaperItems(1, 16), meta: { page: 1, perPage: 16, total: 16 } }),
    })
    // StrictMode double-mounts in dev: both initial fetches may hit the route.
    let handled = 0
    await page.route('**/api/wallpapers**', async (route) => {
      handled += 1
      if (handled <= 2) return four29(route)
      return ok200(route)
    })

    await page.goto('/wallpapers')
    await expect(page.getByText('Rate limit reached')).toBeVisible()
    // Swap to always-success before retrying so the retry itself cannot race.
    await page.unroute('**/api/wallpapers**')
    await page.route('**/api/wallpapers**', (route) => ok200(route))
    await page.getByRole('button', { name: 'Retry' }).click()
    await expect(page.getByTestId('wallpaper-tile')).toHaveCount(16)
  })
})
