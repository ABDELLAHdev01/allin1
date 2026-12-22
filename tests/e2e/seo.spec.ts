import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { TOOL_SEO } from '../../src/data/tool-seo'

const SITE_URL = 'https://allin1place.app'
// The vite preview server (started by playwright.config.ts) serves the built
// dist/ including prerendered route shells — i.e. what crawlers fetch.
const PREVIEW = 'http://127.0.0.1:4173'
const SLUGS = Object.keys(TOOL_SEO)

test.describe('SEO: metadata & on-page content (runtime)', () => {
  for (const slug of SLUGS) {
    test(`/${slug} exposes unique title, description, canonical, h1 and visible FAQ`, async ({ page }) => {
      const seo = TOOL_SEO[slug]
      await page.goto(`/${slug}`)

      await expect(page).toHaveTitle(seo.title)
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', seo.description)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE_URL}/${slug}`)
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', seo.title)
      await expect(page.getByRole('heading', { level: 1 })).toContainText(/[A-Za-z]/)

      // Visible FAQ must match the FAQPage structured data source.
      await expect(page.getByRole('heading', { name: 'Frequently asked questions' })).toBeVisible()
      await expect(page.getByRole('heading', { name: seo.faqs[0].question })).toBeVisible()
      await expect(page.getByText(seo.faqs[0].answer)).toBeVisible()

      // Internal linking: related tools section with links to other tools.
      const relatedSection = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Related tools' }) })
      await expect(relatedSection.locator('a[href^="/"]')).toHaveCount(3)
    })
  }

  test('every tool has a unique title and description', () => {
    const titles = Object.values(TOOL_SEO).map((entry) => entry.title)
    const descriptions = Object.values(TOOL_SEO).map((entry) => entry.description)
    expect(new Set(titles).size).toBe(titles.length)
    expect(new Set(descriptions).size).toBe(descriptions.length)
  })
})

test.describe('SEO: crawler-facing static output & hygiene', () => {
  test('prerendered shells serve unique metadata, canonical and FAQ JSON-LD without JS', async ({ request }) => {
    const titles = new Set<string>()
    for (const slug of SLUGS) {
      const seo = TOOL_SEO[slug]
      const response = await request.get(`${PREVIEW}/${slug}/`)
      expect(response.status(), slug).toBe(200)
      const html = await response.text()

      const esc = (value: string) => value.replace(/&/g, '&amp;')
      expect(html, slug).toContain(`<title>${esc(seo.title)}</title>`)
      expect(html, slug).toContain(`<meta name="description" content="${esc(seo.description)}"`)
      expect(html, slug).toContain(`<link rel="canonical" href="${SITE_URL}/${slug}"`)
      expect(html, slug).toContain(`"${'@type'}":"FAQPage"`)
      expect(html, slug).toContain(seo.faqs[0].question)
      titles.add(html.match(/<title>(.*)<\/title>/)?.[1] ?? '')
    }
    expect(titles.size).toBe(SLUGS.length)
  })

  test('homepage shell keeps suite-level metadata and self-canonical', async ({ request }) => {
    const response = await request.get(`${PREVIEW}/`)
    expect(response.status()).toBe(200)
    const html = await response.text()
    expect(html).toContain('<title>allin1place.app — The everyday toolkit</title>')
    expect(html).toContain(`<link rel="canonical" href="${SITE_URL}/"`)
    expect(html).toContain('meta name="description"')
    expect(html).not.toContain('noindex')
  })

  test('sitemap lists every tool route exactly once, matching robots.txt', async ({ request }) => {
    const sitemapResponse = await request.get(`${PREVIEW}/sitemap.xml`)
    expect(sitemapResponse.status()).toBe(200)
    const sitemap = await sitemapResponse.text()
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])

    for (const slug of SLUGS) expect(locs, slug).toContain(`${SITE_URL}/${slug}`)
    expect(locs).toContain(`${SITE_URL}/`)
    expect(new Set(locs).size).toBe(locs.length)
    expect(sitemap).not.toContain('#')

    const robots = await (await request.get(`${PREVIEW}/robots.txt`)).text()
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`)
    expect(robots.toLowerCase()).not.toContain('noindex')
    expect(robots).not.toContain('Disallow: /')
  })

  test('static security headers never block crawlers', () => {
    const headers = readFileSync(join(process.cwd(), 'public', '_headers'), 'utf8')
    expect(headers.toLowerCase()).not.toContain('x-robots-tag')
    expect(headers).not.toContain('noindex')
    expect(headers).toContain('X-Frame-Options: DENY')
    expect(headers).toContain('Content-Security-Policy:')
  })
})
