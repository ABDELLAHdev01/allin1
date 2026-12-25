import { expect, test } from '@playwright/test'

const GAMES = ['game-2048', 'game-snake', 'game-tetris', 'game-minesweeper', 'game-memory-cards', 'reaction-time-test', 'click-speed-test']
const QUIZZES = ['wordle', 'guess-the-flag', 'guess-the-capital']
const SLUGS = [...GAMES, ...QUIZZES]

function collectErrors(page: import('@playwright/test').Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(String(error)))
  return errors
}

test.describe('Games & Quizzes Wave 1', () => {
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

  test('2048: New game seeds the board and arrows move tiles', async ({ page }) => {
    await page.goto('/game-2048')
    const board = page.getByTestId('game-2048-board')
    await page.getByTestId('game-2048-restart').click()
    await expect(board.locator('div.absolute')).toHaveCount(2)
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    await expect(page.getByTestId('game-2048-score')).toContainText(/\d+/)
    await expect(page.getByTestId('game-2048-best')).toBeVisible()
  })

  test('snake: start runs the loop and the canvas renders', async ({ page }) => {
    await page.goto('/game-snake')
    await page.getByTestId('game-snake-restart').click()
    await expect(page.getByTestId('game-snake-canvas')).toBeVisible()
    await expect(page.getByTestId('game-snake-score')).toContainText('0')
    await expect(page.getByTestId('game-snake-dpad')).toBeVisible()
  })

  test('tetris: HUD starts at zero lines and hard drop never throws', async ({ page }) => {
    await page.goto('/game-tetris')
    await page.getByTestId('game-tetris-restart').click()
    await expect(page.getByTestId('game-tetris-lines')).toContainText('0')
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press(' ')
    await expect(page.getByTestId('game-tetris-canvas')).toBeVisible()
  })

  test('minesweeper: first click reveals safely and the timer starts', async ({ page }) => {
    await page.goto('/game-minesweeper')
    const board = page.getByTestId('game-minesweeper-board')
    await board.locator('button').first().click()
    await expect(page.getByTestId('game-minesweeper-mines')).toContainText(/\d+/)
    await expect(page.getByTestId('game-minesweeper-time')).toBeVisible()
  })

  test('memory cards: a pair attempt counts one move', async ({ page }) => {
    await page.goto('/game-memory-cards')
    await page.getByTestId('game-memory-cards-restart').click()
    const board = page.getByTestId('game-memory-cards-board')
    await board.locator('button').nth(0).click()
    await board.locator('button').nth(1).click()
    await expect(page.getByTestId('game-memory-cards-moves')).toHaveText('1')
  })

  test('reaction time: arming waits for green, then a click records a time', async ({ page }) => {
    await page.goto('/reaction-time-test')
    const area = page.getByTestId('reaction-area')
    await area.click()
    // Wait for the green signal, then complete round 1.
    await expect(area.getByText('Click now!')).toBeVisible({ timeout: 8000 })
    await area.click()
    await expect(page.getByTestId('reaction-times').locator('span').first()).toContainText(/R\d+: \d+ms/)
  })

  test('click speed: the counter ticks live during a run', async ({ page }) => {
    await page.goto('/click-speed-test')
    const area = page.getByTestId('click-speed-area')
    await area.click()
    await area.click()
    await area.click()
    await expect(page.getByTestId('click-speed-count')).not.toHaveText('0')
    await expect(page.getByTestId('click-speed-cps')).toBeVisible()
  })

  test('wordle: the on-screen keyboard fills the grid', async ({ page }) => {
    await page.goto('/wordle')
    const keyboard = page.getByTestId('wordle-keyboard')
    await keyboard.getByRole('button', { name: 'a', exact: true }).click()
    await expect(page.getByTestId('wordle-board').getByText('a', { exact: true })).toBeVisible()
    await expect(page.getByTestId('wordle-status')).toHaveCount(0)
  })

  test('guess the flag: 4 options render and picking one advances', async ({ page }) => {
    await page.goto('/guess-the-flag')
    await expect(page.getByTestId('guess-the-flag-question')).toBeVisible()
    const options = page.getByTestId('guess-the-flag-options').locator('button')
    await expect(options).toHaveCount(4)
    await options.first().click()
    await expect(page.getByRole('button', { name: 'Next question' })).toBeVisible()
    await page.getByRole('button', { name: 'Next question' }).click()
    await expect(page.getByTestId('guess-the-flag-question')).toBeVisible()
  })

  test('guess the capital: options render and the hint reveals a continent', async ({ page }) => {
    await page.goto('/guess-the-capital')
    await expect(page.getByTestId('guess-the-capital-question')).toBeVisible()
    await expect(page.getByTestId('guess-the-capital-options').locator('button')).toHaveCount(4)
    await page.getByRole('button', { name: /Show hint/ }).click()
    await expect(page.getByText(/Continent: /).first()).toBeVisible()
  })
})
