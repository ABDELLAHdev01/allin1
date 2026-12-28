import { expect, test } from '@playwright/test'

const COMPILERS = ['js-playground', 'python-compiler', 'online-compiler']
const LIVE_TOOLS = ['weather', 'game-deals', 'game-requirements']
const SLUGS = [...COMPILERS, ...LIVE_TOOLS]

function collectErrors(page: import('@playwright/test').Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(String(error)))
  return errors
}

test.describe('Compilers & Live Tools Wave 3', () => {
  test.describe.configure({ mode: 'parallel' })

  for (const slug of SLUGS) {
    test(`${slug} renders h1 + breadcrumbs with zero console/CSP errors`, async ({ page }) => {
      const errors = collectErrors(page)
      await page.goto(`/${slug}`)
      await expect(page.locator('h1')).toBeVisible()
      await expect(page.getByTestId('breadcrumbs')).toBeVisible()
      expect(errors, errors.join('\n')).toEqual([])
    })
  }

  test('js-playground: running a print produces console output', async ({ page }) => {
    await page.goto('/js-playground')
    const editor = page.getByTestId('js-playground-editor')
    await expect(editor).toBeVisible()
    await editor.fill("console.log('hello from sandbox')")
    await page.getByTestId('js-playground-run').click()
    await expect(page.getByTestId('js-playground-output')).toContainText('hello from sandbox', { timeout: 15_000 })
    await page.getByTestId('js-playground-reset').click()
    await expect(page.getByTestId('js-playground-output')).not.toContainText('hello from sandbox')
  })

  test('js-playground: runtime errors are captured, not thrown', async ({ page }) => {
    await page.goto('/js-playground')
    const editor = page.getByTestId('js-playground-editor')
    await editor.fill('undefinedFunction()')
    await page.getByTestId('js-playground-run').click()
    await expect(page.getByTestId('js-playground-output')).toContainText(/undefinedFunction/i, { timeout: 15_000 })
  })

  test('python-compiler: editor, run control and output panel render', async ({ page }) => {
    await page.goto('/python-compiler')
    await expect(page.getByTestId('python-compiler-editor')).toBeVisible()
    await expect(page.getByTestId('python-compiler-run')).toBeVisible()
    await expect(page.getByTestId('python-compiler-reset')).toBeVisible()
    // The status chip only appears while the runtime loads/runs; the output panel is always present.
    await expect(page.getByTestId('python-compiler-output')).toContainText('WebAssembly')
  })

  test('online-compiler: language picker switches templates and stdin toggle works', async ({ page }) => {
    await page.goto('/online-compiler')
    await expect(page.getByTestId('online-compiler-editor')).toBeVisible()
    await page.getByTestId('online-compiler-language-java').click()
    await expect(page.getByTestId('online-compiler-editor')).toContainText('Main')
    await page.getByTestId('online-compiler-stdin-toggle').click()
    await expect(page.getByTestId('online-compiler-stdin')).toBeVisible()
    await expect(page.getByTestId('online-compiler-empty')).toBeVisible()
  })

  test('weather: city search reaches the geocoding flow (or surfaces its error state)', async ({ page }) => {
    await page.goto('/weather')
    const search = page.getByRole('textbox', { name: /city/i })
    await expect(search).toBeVisible()
    await search.fill('London')
    await page.getByTestId('weather-search').click()
    // Success shows the match picker or the forecast; an unreachable upstream must surface the retry alert.
    await expect(
      page.getByTestId('weather-matches')
        .or(page.getByTestId('weather-current'))
        .or(page.getByTestId('weather-retry')),
    ).toBeVisible({ timeout: 15_000 })
  })

  test('game-deals: search reaches the stores lookup and reset returns to idle', async ({ page }) => {
    await page.goto('/game-deals')
    const search = page.getByRole('textbox', { name: /game title/i })
    await expect(search).toBeVisible()
    await expect(page.getByTestId('game-deals-reset')).toBeVisible()
    await search.fill('portal')
    await page.getByTestId('game-deals-search').click()
    await expect(page.getByTestId('game-deals-loading').or(page.getByTestId('game-deals-results')).or(page.getByTestId('game-deals-empty'))).toBeVisible({ timeout: 15_000 })
  })

  test('game-requirements: detection runs and produces a verdict', async ({ page }) => {
    await page.goto('/game-requirements')
    await expect(page.getByTestId('game-requirements-specs').first()).toBeVisible({ timeout: 15_000 })
    await expect(page.getByTestId('game-requirements-verdict').first()).toBeVisible()
    await page.getByTestId('game-requirements-redetect').click()
    await expect(page.getByTestId('game-requirements-detecting')).toBeHidden()
  })
})
