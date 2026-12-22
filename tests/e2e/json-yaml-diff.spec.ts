import { expect, test } from '@playwright/test'

const INPUT_A = 'JSON/YAML input A'
const INPUT_B = 'JSON/YAML input B'

test.describe('JSON / YAML Diff', () => {
  test('reports no differences when only key order and format differ', async ({ page }) => {
    await page.goto('/json-yaml-diff')
    await page.getByLabel('JSON/YAML input A').fill('{\n  "name": "allin1place",\n  "version": "1.0.0"\n}')
    await page.getByLabel('JSON/YAML input B').fill('version: 1.0.0\nname: allin1place')
    await expect(page.getByText('No differences')).toBeVisible()
    await expect(page.locator('[data-op="add"]')).toHaveCount(0)
    await expect(page.locator('[data-op="remove"]')).toHaveCount(0)
  })

  test('shows added and removed lines with a summary', async ({ page }) => {
    await page.goto('/json-yaml-diff')
    await page.getByLabel('JSON/YAML input A').fill('{"keep": 1, "drop": 2}')
    await page.getByLabel('JSON/YAML input B').fill('keep: 1\nadded: 3')
    await expect(page.locator('[data-op="remove"]')).toHaveCount(1)
    await expect(page.locator('[data-op="add"]')).toHaveCount(1)
    await expect(page.getByText('1 added · 1 removed')).toBeVisible()
  })

  test('surfaces JSON parse errors with the JSON format pinned', async ({ page }) => {
    await page.goto('/json-yaml-diff')
    await page.getByRole('radiogroup', { name: 'Format A' }).getByRole('radio', { name: 'JSON' }).click()
    await page.getByLabel('JSON/YAML input A').fill('{"broken": tru}')
    const alert = page.getByRole('alert')
    await expect(alert).toContainText('Invalid JSON')
  })

  test('surfaces YAML parse errors with line numbers', async ({ page }) => {
    await page.goto('/json-yaml-diff')
    await page.getByLabel('JSON/YAML input B').fill('ok: 1\n  misaligned: 2')
    await expect(page.getByRole('alert')).toContainText(/line \d+/)
  })

  test('loads the sample, then clears both panes', async ({ page }) => {
    await page.goto('/json-yaml-diff')
    await page.getByRole('button', { name: 'Load sample' }).click()
    await expect(page.getByLabel('JSON/YAML input A')).not.toBeEmpty()
    await expect(page.getByLabel('JSON/YAML input B')).not.toBeEmpty()
    await expect(page.getByText('No differences')).toBeVisible()
    await page.getByRole('button', { name: 'Clear' }).click()
    await expect(page.getByLabel('JSON/YAML input A')).toBeEmpty()
    await expect(page.getByLabel('JSON/YAML input B')).toBeEmpty()
  })

  test('exports the diff as allin1place-diff.txt', async ({ page }) => {
    await page.goto('/json-yaml-diff')
    await page.getByLabel('JSON/YAML input A').fill('{"a": 1}')
    await page.getByLabel('JSON/YAML input B').fill('a: 2')
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Export diff' }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toBe('allin1place-diff.txt')
  })
})
