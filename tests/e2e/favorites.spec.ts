import { expect, test } from '@playwright/test'

test.describe('favorites: pinning & recently used', () => {
  test('strips stay hidden on a fresh visit', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Pinned Tools' })).toHaveCount(0)
    await expect(page.getByRole('heading', { name: 'Recently Used' })).toHaveCount(0)
  })

  test('pinning a tool persists across reload and shows in Pinned Tools', async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { name: 'Pinned Tools' })).toHaveCount(0)
    await page.getByRole('button', { name: 'Pin JavaScript Playground' }).click()
    await expect(page.getByRole('button', { name: 'Pin JavaScript Playground' })).toHaveAttribute('aria-pressed', 'true')

    // The pin is reflected in the pinned strip immediately.
    const strip = page.locator('section[aria-labelledby="pinned-tools-heading"]')
    await expect(page.getByRole('heading', { name: 'Pinned Tools' })).toBeVisible()
    await expect(strip.locator('a[href="/js-playground"]')).toHaveCount(1)

    // Persisted: still pinned after a full reload.
    await page.reload()
    await expect(page.getByRole('button', { name: 'Pin JavaScript Playground' })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('heading', { name: 'Pinned Tools' })).toBeVisible()
    await expect(strip.locator('a[href="/js-playground"]')).toHaveCount(1)

    // Unpinning empties the strip again.
    await page.getByRole('button', { name: 'Pin JavaScript Playground' }).click()
    await expect(page.getByRole('button', { name: 'Pin JavaScript Playground' })).toHaveAttribute('aria-pressed', 'false')
    await expect(page.getByRole('heading', { name: 'Pinned Tools' })).toHaveCount(0)
  })

  test('pinning from the tool page shows the pinned state', async ({ page }) => {
    await page.goto('/qr-generator')
    await expect(page.getByRole('heading', { name: 'QR Generator' })).toBeVisible()
    const star = page.getByRole('button', { name: 'Pin QR Generator' })
    await expect(star).toHaveAttribute('aria-pressed', 'false')
    await star.click()
    await expect(star).toHaveAttribute('aria-pressed', 'true')
  })

  test('visiting a tool adds it to Recently Used, newest first', async ({ page }) => {
    await page.goto('/qr-generator')
    await page.goto('/uuid-generator')
    await page.goto('/')

    await expect(page.getByRole('heading', { name: 'Recently Used' })).toBeVisible()
    const recentLinks = page.locator('section[aria-labelledby="recently-used-heading"] a')
    await expect(recentLinks).toHaveCount(2)
    // Newest first: uuid-generator was opened last.
    await expect(recentLinks.first()).toContainText('UUID Generator')
    await expect(recentLinks.nth(1)).toContainText('QR Generator')
    await expect(page.getByRole('heading', { name: 'Pinned Tools' })).toHaveCount(0)
  })

  test('zero CSP violations while pinning and visiting tools', async ({ page }) => {
    const violations: string[] = []
    page.on('pageerror', (error) => violations.push(String(error)))
    page.on('console', (message) => {
      if (/content security policy|refused to (load|execute|apply|send|connect)/i.test(message.text())) {
        violations.push(message.text())
      }
    })

    await page.goto('/')
    await page.getByRole('button', { name: 'Pin JavaScript Playground' }).click()
    await page.goto('/js-playground')
    await page.getByRole('button', { name: 'Pin JavaScript Playground' }).click()
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Pinned Tools' })).toHaveCount(0) // strips are homepage-only

    expect(violations).toEqual([])
  })
})
