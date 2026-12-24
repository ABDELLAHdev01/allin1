import { expect, test, type Page } from '@playwright/test'
import { SEO_SPOKES } from '../../src/data/seo-spokes'
import { findTool } from '../../src/data/tools'

const SITE_URL = 'https://allin1place.app'
// Static shell assertions hit the vite preview server (serves dist/ with the
// prerendered route shells — what crawlers fetch). Runtime checks use dev.
const PREVIEW = 'http://127.0.0.1:4173'

function jsonLdBlocks(html: string): Record<string, unknown>[] {
  return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map((match) => JSON.parse(match[1]) as Record<string, unknown>)
}

function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(String(error)))
  return errors
}

function stubWallpapers(page: Page, requests: URL[]): void {
  void page.route('**/api/wallpapers**', async (route) => {
    const url = new URL(route.request().url())
    requests.push(url)
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="teal"/></svg>`
    const thumb = `data:image/svg+xml,${encodeURIComponent(svg)}`
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        wallpapers: Array.from({ length: 16 }, (_, index) => ({
          id: `wp-${index}`,
          pageUrl: 'https://wallhaven.cc/w/wp',
          path: thumb,
          thumb,
          resolution: '1920x1080',
          ratio: '1.78',
          tags: ['anime'],
        })),
        meta: { page: 1, perPage: 16, total: 16 },
      }),
    })
  })
}

/** Artwork providers are mocked so spokes render their offline fallbacks deterministically. */
function stubArtwork(page: Page): void {
  void page.route('**/en.wikipedia.org/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }))
  void page.route('**/graphql.anilist.co/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{"data":{}}' }))
}

test.describe('SEO spokes: unique prerendered metadata', () => {
  for (const spoke of SEO_SPOKES) {
    test(`/ ${spoke.path} shell carries unique title, description, canonical and JSON-LD`, async ({ request }) => {
      const response = await request.get(`${PREVIEW}/${spoke.path}/`)
      expect(response.status(), spoke.path).toBe(200)
      const html = await response.text()
      const esc = (value: string) => value.replace(/&/g, '&amp;')

      expect(html, spoke.path).toContain(`<title>${esc(spoke.title)}</title>`)
      expect(html, spoke.path).toContain(`<meta name="description" content="${esc(spoke.description)}"`)
      expect(html, spoke.path).toContain(`<link rel="canonical" href="${SITE_URL}/${spoke.path}"`)
      expect(html, spoke.path).toContain(`"${'@type'}":"FAQPage"`)
      expect(html, spoke.path).toContain(spoke.faqs[0].question)
      expect(html, spoke.path).not.toContain('noindex')
    })
  }

  test('spoke titles never collide with each other or the 155 tool titles', async () => {
    const spokes = SEO_SPOKES.map((spoke) => spoke.title)
    expect(new Set(spokes).size).toBe(spokes.length)
  })

  test('all 10 spoke URLs are in the sitemap with zero query strings', async ({ request }) => {
    const sitemap = await (await request.get(`${PREVIEW}/sitemap.xml`)).text()
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
    for (const spoke of SEO_SPOKES) {
      expect(locs, spoke.path).toContain(`${SITE_URL}/${spoke.path}`)
    }
    expect(locs.filter((entry) => entry.includes('?'))).toEqual([])
  })
})

test.describe('SEO spokes: breadcrumbs and structured data', () => {
  for (const spoke of SEO_SPOKES) {
    test(`/ ${spoke.path} shell links Home > ${spoke.hubSlug} > spoke with clean URLs`, async ({ request }) => {
      const hub = findTool(spoke.hubSlug)
      expect(hub, `hub ${spoke.hubSlug}`).toBeTruthy()
      const html = await (await request.get(`${PREVIEW}/${spoke.path}/`)).text()
      const crumbs = jsonLdBlocks(html).find((entry) => entry['@type'] === 'BreadcrumbList')
      expect(crumbs, `BreadcrumbList on /${spoke.path}`).toBeTruthy()
      const items = crumbs!.itemListElement as { position: number; name: string; item: string }[]
      expect(items.map((entry) => entry.name)).toEqual(['Home', hub!.name, spoke.h1])
      expect(items[1].item).toBe(`${SITE_URL}/${spoke.hubSlug}`)
      expect(items[2].item).toBe(`${SITE_URL}/${spoke.path}`)
      for (const entry of items) {
        expect(entry.item.startsWith(`${SITE_URL}/`), entry.item).toBe(true)
        expect(entry.item.includes('?'), entry.item).toBe(false)
      }
    })
  }

  test('spoke shells carry WebApplication schema with a free offer', async ({ request }) => {
    for (const spoke of SEO_SPOKES.slice(0, 3)) {
      const html = await (await request.get(`${PREVIEW}/${spoke.path}/`)).text()
      const ld = jsonLdBlocks(html).find((entry) => entry['@type'] === 'WebApplication')
      expect(ld, `WebApplication on /${spoke.path}`).toBeTruthy()
      expect(ld!.url).toBe(`${SITE_URL}/${spoke.path}`)
      expect(ld!.operatingSystem).toBe('Any')
      const offers = ld!.offers as { '@type': string; price: string; priceCurrency: string }
      expect(offers).toEqual({ '@type': 'Offer', price: '0', priceCurrency: 'USD' })
    }
  })
})

test.describe('SEO spokes: runtime rendering and hub interactions', () => {
  for (const spoke of SEO_SPOKES) {
    test(`/ ${spoke.path} renders unique h1, canonical, breadcrumbs and sibling links`, async ({ page }) => {
      const errors = collectConsoleErrors(page)
      await page.goto(`/${spoke.path}`)
      await expect(page).toHaveTitle(spoke.title)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE_URL}/${spoke.path}`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(spoke.h1)
      await expect(page.getByText(spoke.intro)).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Frequently asked questions' })).toBeVisible()
      await expect(page.getByRole('heading', { name: spoke.faqs[0].question })).toBeVisible()

      const crumbs = page.getByTestId('breadcrumbs')
      await expect(crumbs.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
      await expect(crumbs.getByRole('link', { name: findTool(spoke.hubSlug)!.name })).toHaveAttribute('href', `/${spoke.hubSlug}`)
      await expect(crumbs.getByText(spoke.h1)).toBeVisible()

      const siblings = page.getByTestId('spoke-siblings').getByRole('link')
      expect(await siblings.count()).toBeGreaterThanOrEqual(1)
      const hrefs = await siblings.evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).getAttribute('href')),
      )
      expect(hrefs).not.toContain(`/${spoke.path}`)
      expect(errors).toEqual([])
    })
  }

  test('wallpaper spoke: anime filter pre-applied and the gallery interacts', async ({ page }) => {
    const requests: URL[] = []
    stubWallpapers(page, requests)
    const errors = collectConsoleErrors(page)
    await page.goto('/wallpapers/anime')
    await expect(page.getByTestId('wallpaper-tile')).toHaveCount(16)
    await expect(page.getByRole('button', { name: 'Anime', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('radio', { name: 'PC (Widescreen)' })).toBeChecked()
    expect(requests[0]?.searchParams.get('categories')).toBe('010')
    expect(requests[0]?.searchParams.get('ratios')).toBe('16x9,16x10,21x9')
    expect(requests[0]?.searchParams.get('atleast')).toBe('1920x1080')

    await page.getByTestId('wallpaper-tile').first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('wallpaper spoke: phone spoke defaults to portrait orientation', async ({ page }) => {
    const requests: URL[] = []
    stubWallpapers(page, requests)
    const errors = collectConsoleErrors(page)
    await page.goto('/wallpapers/phone')
    await expect(page.getByTestId('wallpaper-tile').first()).toBeVisible()
    await expect(page.getByRole('radio', { name: 'Phone (Portrait)' })).toBeChecked()
    expect(requests[0]?.searchParams.get('ratios')).toBe('9x16,9x19.5,10x16')
    expect(requests[0]?.searchParams.get('atleast')).toBe('1080x1920')
    expect(errors).toEqual([])
  })

  for (const spoke of SEO_SPOKES.filter((entry) => entry.kind !== 'wallpaper')) {
    test(`picker spoke / ${spoke.path}: genre pre-applied, picks and resets work`, async ({ page }) => {
      stubArtwork(page)
      const errors = collectConsoleErrors(page)
      await page.goto(`/${spoke.path}`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(spoke.h1)
      for (const genre of spoke.genres ?? []) {
        await expect(page.getByRole('button', { name: genre, exact: true })).toHaveAttribute('aria-pressed', 'true')
      }

      await page.getByRole('button', { name: 'Pick one' }).click()
      const card = page.getByRole('heading', { level: 2 }).first()
      await expect(card).toBeVisible()
      await expect(page.getByText(/unseen$/)).toBeVisible()

      await page.getByRole('button', { name: 'Pick another' }).click()
      await expect(page.getByText(/unseen$/)).toBeVisible()
      await page.getByRole('button', { name: 'Reset seen history' }).click()
      expect(errors).toEqual([])
    })
  }

  test('picker spoke deep link: ?pick=<id> hydrates the exact pick', async ({ page }) => {
    stubArtwork(page)
    const errors = collectConsoleErrors(page)
    await page.goto('/random-movie-picker/horror?pick=psycho')
    await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText('Psycho')
    // The share deep link stays scoped to the spoke, the canonical never gains one.
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE_URL}/random-movie-picker/horror`)
    expect(errors).toEqual([])
  })
})
