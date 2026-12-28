import { expect, test } from '@playwright/test'

const TYPING_TOOLS = ['typing-speed-test', 'typing-falling-words', 'typing-word-sprint', 'typing-code-practice']

test.describe('Typing Speed category', () => {
  for (const slug of TYPING_TOOLS) {
    test(`${slug} renders cleanly with zero console/CSP errors`, async ({ page }) => {
      const errors: string[] = []
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text())
      })
      page.on('pageerror', (error) => errors.push(String(error)))
      await page.goto(`/${slug}`)
      await expect(page.locator('h1')).toBeVisible()
      await expect(page.getByTestId('breadcrumbs')).toBeVisible()
      await expect(page.getByTestId('breadcrumbs').getByRole('link', { name: 'Typing Speed' })).toBeVisible()
      expect(errors, errors.join('\n')).toEqual([])
    })
  }

  test('speed test: typing moves the caret and starts the live stats', async ({ page }) => {
    await page.goto('/typing-speed-test')
    const caret = page.getByTestId('caret')
    // The hidden input auto-focuses; the caret is visible before any keypress.
    await expect(caret).toBeVisible()
    const before = await caret.evaluate((element) => element.style.left)
    await page.keyboard.type('aaaaaaaaaaaa', { delay: 40 })
    await expect(page.getByTestId('live-stats')).toBeVisible()
    const after = await caret.evaluate((element) => element.style.left)
    expect(after).not.toBe(before)
  })

  test('speed test: Esc restarts cleanly and results never leak into the next run', async ({ page }) => {
    await page.goto('/typing-speed-test')
    await expect(page.getByTestId('word-display')).toBeVisible()
    await page.keyboard.type('some text to start the timer')
    await page.keyboard.press('Escape')
    await expect(page.getByTestId('results')).toHaveCount(0)
    // Tab+Enter two-step restart keeps the user on the page.
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/typing-speed-test/)
    await expect(page.getByTestId('word-display')).toBeVisible()
  })

  test('falling words: start spawns words, lives render, pause works', async ({ page }) => {
    await page.goto('/typing-falling-words')
    await page.getByRole('button', { name: /Start game/ }).click()
    await expect(page.getByTestId('falling-area').locator('span.absolute').first()).toBeVisible()
    await expect(page.getByTestId('falling-lives')).toBeVisible()
    await page.keyboard.type('zzq')
    await expect(page.getByTestId('falling-score')).toContainText(/\d+/)
    await page.getByRole('button', { name: 'Pause' }).click()
    await expect(page.getByTestId('falling-overlay')).toContainText('Paused')
  })

  test('word sprint: the survival clock ticks down from 15s', async ({ page }) => {
    await page.goto('/typing-word-sprint')
    await page.getByRole('button', { name: /Start sprint/ }).click()
    await expect(page.getByTestId('sprint-timer')).toContainText(/15\.0s/)
    await page.waitForTimeout(1200)
    const after = await page.getByTestId('sprint-timer').textContent()
    expect(parseFloat((after ?? '15').replace('s', ''))).toBeLessThan(15)
  })

  test('code practice: all five languages switch and snippets render', async ({ page }) => {
    await page.goto('/typing-code-practice')
    const pills = page.getByTestId('code-lang-pills')
    for (const label of ['TypeScript', 'Python', 'Java', 'SQL', 'Bash']) {
      await expect(pills.getByRole('button', { name: label })).toBeVisible()
    }
    await pills.getByRole('button', { name: 'Python' }).click()
    await expect(page.getByTestId('code-display')).toContainText('def fib')
    await pills.getByRole('button', { name: 'SQL' }).click()
    await expect(page.getByTestId('code-display')).toContainText('SELECT')
  })
})
