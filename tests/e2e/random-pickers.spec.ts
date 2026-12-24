import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, test, type Page } from '@playwright/test'

const PICKERS = [
  { slug: 'random-movie-picker', name: 'Random Movie Picker' },
  { slug: 'random-series-picker', name: 'Random Series Picker' },
  { slug: 'random-anime-picker', name: 'Random Anime Picker' },
  { slug: 'random-song-picker', name: 'Random Song Picker' },
] as const

/** Provider lookups answer with empty JSON so picks resolve to the offline cover. */
function stubArtwork(page: Page): void {
  void page.route(/graphql\.anilist\.co|en\.wikipedia\.org|api\.tvmaze\.com|itunes\.apple\.com/, (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }),
  )
}

test.describe('random pickers', () => {
  test('picks across all four tools without back-to-back repeats', async ({ page }) => {
    test.setTimeout(90_000)
    stubArtwork(page)
    for (const picker of PICKERS) {
      await page.goto(`/${picker.slug}`)
      await expect(page.getByRole('heading', { name: picker.name })).toBeVisible()
      await expect(page.getByText(/^\d+ \/ \d+ unseen$/)).toBeVisible()

      await page.getByRole('button', { name: 'Pick one' }).click()
      const result = page.locator('div[aria-live="polite"]').first()
      const titles: string[] = []
      for (let i = 0; i < 6; i += 1) {
        await expect(result.getByRole('heading', { level: 2 })).toBeVisible()
        const title = await result.getByRole('heading', { level: 2 }).innerText()
        if (titles.length > 0) expect(title, `${picker.slug} repeat at draw ${i}`).not.toBe(titles[titles.length - 1])
        titles.push(title)
        await page.getByRole('button', { name: 'Pick another' }).click()
      }
      // The share deep link is stripped from the URL after each fresh pick.
      expect(page.url()).not.toContain('?pick=')
    }
  })

  test('genre chips narrow the pool and All genres restores it', async ({ page }) => {
    stubArtwork(page)
    await page.goto('/random-movie-picker')
    const counter = page.getByText(/^\d+ \/ \d+ unseen$/)
    await expect(counter).toHaveText('104 / 104 unseen')

    await page.getByRole('button', { name: 'Animation' }).click()
    const narrowed = await counter.textContent()
    const match = (narrowed ?? '').match(/^(\d+) \/ (\d+) unseen$/)
    expect(match).not.toBeNull()
    const unseen = Number(match?.[1])
    const pool = Number(match?.[2])
    expect(unseen).toBe(pool)
    expect(pool).toBeGreaterThan(0)
    expect(pool).toBeLessThan(104)

    await page.getByRole('button', { name: 'All genres' }).click()
    await expect(counter).toHaveText('104 / 104 unseen')
  })

  test('reset seen history restores the full unseen pool', async ({ page }) => {
    stubArtwork(page)
    await page.goto('/random-song-picker')
    const counter = page.getByText(/^\d+ \/ \d+ unseen$/)
    await expect(counter).toHaveText('116 / 116 unseen')

    await page.getByRole('button', { name: 'Pick one' }).click()
    await page.getByRole('button', { name: 'Pick another' }).click()
    await page.getByRole('button', { name: 'Pick another' }).click()
    const afterPicks = await counter.textContent()
    expect(afterPicks).toMatch(/^113 \/ 116 unseen$/)

    await page.getByRole('button', { name: 'Reset seen history' }).click()
    await expect(counter).toHaveText('116 / 116 unseen')
  })

  test('copy share link puts a ?pick deep link on the clipboard', async ({ page }) => {
    stubArtwork(page)
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/random-anime-picker')
    await page.getByRole('button', { name: 'Pick one' }).click()

    await page.getByRole('button', { name: 'Copy share link' }).click()
    await expect(page.getByRole('button', { name: 'Copied', exact: true })).toBeVisible()
    const link = await page.evaluate(() => navigator.clipboard.readText())
    expect(link).toContain('/random-anime-picker?pick=')
    const pickId = new URL(link).searchParams.get('pick')
    expect(pickId).toMatch(/^[a-z0-9-]+$/)
  })

  test('?pick=<id> hydrates directly on load', async ({ page }) => {
    stubArtwork(page)
    await page.goto('/random-song-picker?pick=bohemian-rhapsody')
    const result = page.locator('div[aria-live="polite"]').first()
    await expect(result.getByRole('heading', { level: 2 })).toHaveText('Bohemian Rhapsody')
    // The deep link survives hydration so a refresh shows the same pick.
    expect(page.url()).toContain('?pick=bohemian-rhapsody')
  })

  test('invalid ?pick values are ignored without console errors', async ({ page }) => {
    const pageErrors: string[] = []
    page.on('pageerror', (error) => pageErrors.push(error.message))
    stubArtwork(page)
    await page.goto('/random-song-picker?pick=not-a-real-pick')
    await expect(page.getByRole('button', { name: 'Pick one' })).toBeVisible()
    expect(pageErrors).toEqual([])
  })

  test('aborted artwork lookups fall back to the offline cover', async ({ page }) => {
    const consoleErrors: string[] = []
    const pageErrors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text())
    })
    page.on('pageerror', (error) => pageErrors.push(error.message))
    await page.route(/api\.tvmaze\.com/, (route) => route.abort())

    await page.goto('/random-series-picker')
    await page.getByRole('button', { name: 'Pick one' }).click()
    const result = page.locator('div[aria-live="polite"]').first()
    await expect(result.getByRole('heading', { level: 2 })).toBeVisible()
    const title = await result.getByRole('heading', { level: 2 }).textContent()

    // The deterministic fallback cover stays visible: no live <img> ever mounts.
    const cover = page.getByTestId('media-cover')
    await expect(cover).toBeVisible()
    await expect(cover).toContainText(title ?? '')
    await expect(cover.locator('img')).toHaveCount(0)
    expect(pageErrors).toEqual([])
    expect(consoleErrors.filter((text) => /Content Security Policy|Refused to/i.test(text))).toEqual([])
  })

  test('CSP sweep across picker routes and heavy media tools shows no violations', async ({ page }) => {
    const headers = readFileSync(resolve(process.cwd(), 'public/_headers'), 'utf8')
    for (const host of ['graphql.anilist.co', 'en.wikipedia.org', 'api.tvmaze.com', 'itunes.apple.com', 's1.anilist.co', 's2.anilist.co', 's3.anilist.co', 's4.anilist.co', 'upload.wikimedia.org', 'thumb.wikimedia.org', 'static.tvmaze.com', 'is1-ssl.mzstatic.com']) {
      expect(headers, `CSP allowlist missing ${host}`).toContain(host)
    }

    const violations: string[] = []
    const pageErrors: string[] = []
    page.on('console', (message) => {
      if (message.type() === 'error' && /Content Security Policy|Refused to/i.test(message.text())) violations.push(message.text())
    })
    page.on('pageerror', (error) => pageErrors.push(error.message))

    for (const route of [
      '/random-movie-picker',
      '/random-series-picker',
      '/random-anime-picker',
      '/random-song-picker',
      '/pdf-to-text',
      '/video-to-gif',
      '/qr-scan',
    ]) {
      await page.goto(route)
      await expect(page.locator('h1')).toBeVisible()
    }
    expect(violations).toEqual([])
    expect(pageErrors).toEqual([])
  })
})
