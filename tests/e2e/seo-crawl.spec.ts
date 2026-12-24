import { expect, test } from '@playwright/test'
import { findTool } from '../../src/data/tools'

const SITE_URL = 'https://allin1place.app'
// Static shell assertions hit the vite preview server (serves dist/ with the
// prerendered route shells — what crawlers fetch). Runtime checks use dev.
const PREVIEW = 'http://127.0.0.1:4173'
const SAMPLES = ['wallpapers', 'random-anime-picker', 'pdf-to-text']

function jsonLdBlocks(html: string): Record<string, unknown>[] {
  return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map((match) => JSON.parse(match[1]) as Record<string, unknown>)
}

test.describe('SEO crawl graph: breadcrumbs', () => {
  for (const slug of SAMPLES) {
    test(`/ ${slug} renders visible Home > Category > Tool breadcrumbs`, async ({ page }) => {
      const tool = findTool(slug)
      expect(tool, `registry entry for ${slug}`).toBeTruthy()
      await page.goto(`/${slug}`)
      const crumbs = page.getByTestId('breadcrumbs')
      await expect(crumbs).toBeVisible()
      await expect(crumbs.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
      await expect(crumbs.getByRole('link', { name: tool!.category })).toHaveAttribute('href', `/#category-${tool!.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`)
      await expect(crumbs.getByText(tool!.name)).toBeVisible()
    })
  }

  test('every prerendered shell carries valid BreadcrumbList JSON-LD with clean site URLs', async ({ request }) => {
    for (const slug of SAMPLES) {
      const tool = findTool(slug)
      expect(tool).toBeTruthy()
      const response = await request.get(`${PREVIEW}/${slug}/`)
      expect(response.status(), slug).toBe(200)
      const html = await response.text()
      const ld = jsonLdBlocks(html).find((entry) => entry['@type'] === 'BreadcrumbList')
      expect(ld, `BreadcrumbList in /${slug}`).toBeTruthy()
      const items = ld!.itemListElement as { position: number; name: string; item: string }[]
      expect(items).toHaveLength(3)
      expect(items.map((entry) => entry.name)).toEqual(['Home', tool!.category, tool!.name])
      for (const entry of items) {
        expect(entry.item.startsWith(`${SITE_URL}/`), entry.item).toBe(true)
        expect(entry.item.includes('?'), entry.item).toBe(false)
      }
      expect(items[0].item).toBe(`${SITE_URL}/`)
      expect(items[2].item).toBe(`${SITE_URL}/${slug}`)
    }
  })
})

test.describe('SEO crawl graph: WebApplication structured data', () => {
  test('prerendered shells carry compact WebApplication JSON-LD with a free offer', async ({ request }) => {
    for (const slug of SAMPLES) {
      const response = await request.get(`${PREVIEW}/${slug}/`)
      expect(response.status(), slug).toBe(200)
      const html = await response.text()
      const ld = jsonLdBlocks(html).find((entry) => entry['@type'] === 'WebApplication')
      expect(ld, `WebApplication in /${slug}`).toBeTruthy()
      expect(typeof ld!.name).toBe('string')
      expect(ld!.url).toBe(`${SITE_URL}/${slug}`)
      expect(typeof ld!.applicationCategory).toBe('string')
      expect(ld!.applicationCategory).not.toBe('')
      expect(ld!.operatingSystem).toBe('Any')
      const offers = ld!.offers as { '@type': string; price: string; priceCurrency: string }
      expect(offers['@type']).toBe('Offer')
      expect(offers.price).toBe('0')
      expect(offers.priceCurrency).toBe('USD')
    }
  })
})

test.describe('SEO crawl graph: related tools internal links', () => {
  for (const slug of SAMPLES) {
    test(`/ ${slug} renders 4-6 related links that never link to itself`, async ({ page }) => {
      await page.goto(`/${slug}`)
      const section = page.getByTestId('related-tools')
      await expect(section).toBeVisible()
      const links = section.locator('a[href^="/"]')
      const count = await links.count()
      expect(count).toBeGreaterThanOrEqual(4)
      expect(count).toBeLessThanOrEqual(6)
      const hrefs = await links.evaluateAll((anchors) => anchors.map((anchor) => (anchor as HTMLAnchorElement).getAttribute('href')))
      for (const href of hrefs) {
        expect(href, href ?? '').toMatch(/^\/[a-z0-9-]+$/)
        expect(href, href ?? '').not.toBe(`/${slug}`)
      }
      expect(new Set(hrefs).size).toBe(hrefs.length)
    })
  }
})

test.describe('SEO crawl graph: command palette', () => {
  test('Ctrl+K opens the palette from a tool page and filters tools', async ({ page }) => {
    await page.goto('/wallpapers')
    await page.keyboard.press('Control+k')
    const dialog = page.getByRole('dialog', { name: 'Command palette' })
    await expect(dialog).toBeVisible()
    await page.getByRole('combobox').fill('pdf')
    await expect(page.getByRole('option').first()).toBeVisible()
    const options = await page.getByRole('option').allTextContents()
    expect(options.length).toBeGreaterThan(0)
    expect(options.join(' ').toLowerCase()).toContain('pdf')
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })
})
