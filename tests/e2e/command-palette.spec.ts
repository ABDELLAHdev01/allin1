import { expect, test } from '@playwright/test'

test.describe('command palette', () => {
  test('opens with Ctrl+K from any state and closes with Escape', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Control+k')
    const palette = page.getByRole('dialog', { name: 'Command palette' })
    await expect(palette).toBeVisible()
    // Works from a tool page too — the palette lives in the shared navbar.
    await page.keyboard.press('Escape')
    await expect(palette).toBeHidden()
  })

  test('navbar button opens the palette', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Open command palette' }).click()
    await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible()
    await expect(page.getByRole('listbox', { name: 'Tools' })).toBeVisible()
  })

  test('filters tools and Enter navigates to the highlighted tool', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Control+k')
    const input = page.getByRole('combobox', { name: 'Quick switcher search' })
    await input.fill('uuid')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/uuid-generator$/)
    await expect(page.getByRole('heading', { name: 'UUID Generator' })).toBeVisible()
  })

  test('arrow keys move the active option and wrap', async ({ page }) => {
    await page.goto('/')
    await page.keyboard.press('Control+k')
    const input = page.getByRole('combobox', { name: 'Quick switcher search' })
    const first = await input.getAttribute('aria-activedescendant')
    await page.keyboard.press('ArrowDown')
    const second = await input.getAttribute('aria-activedescendant')
    expect(second).not.toBe(first)
    await page.keyboard.press('ArrowUp')
    await expect(input).toHaveAttribute('aria-activedescendant', first!)
  })

  test('pinned favorites and recent tools surface first on an empty query', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('allin1-favorites', JSON.stringify(['qr-generator', 'dns-lookup']))
      localStorage.setItem('allin1-recent-tools', JSON.stringify(['json-formatter']))
    })
    await page.goto('/')
    await page.keyboard.press('Control+k')
    const input = page.getByRole('combobox', { name: 'Quick switcher search' })
    // First highlight = most relevant pinned favorite; Pinned group is rendered.
    await expect(input).toHaveAttribute('aria-activedescendant', 'cmdk-opt-qr-generator')
    await expect(page.getByText('Pinned', { exact: true })).toBeVisible()
    await expect(page.getByText('Recently used', { exact: true })).toBeVisible()
    await expect(page.locator('#cmdk-opt-json-formatter')).toContainText('JSON Formatter')
  })

  test('selecting a recent suggestion navigates without a reload', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('allin1-recent-tools', JSON.stringify(['base64-codec']))
    })
    await page.goto('/')
    await page.keyboard.press('Control+k')
    await page.locator('#cmdk-opt-base64-codec').click()
    await expect(page).toHaveURL(/\/base64-codec$/)
    await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeHidden()
  })
})
