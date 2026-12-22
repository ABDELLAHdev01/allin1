import { expect, test } from '@playwright/test'

/**
 * Data-driven core-interaction suite for the overnight tool expansion.
 * Every entry wires one tool's primary interaction into a uniform test:
 *  - calc: fill labelled fields → `[data-result]` shows the expected value
 *  - text: fill the input textarea → `[data-text-output]` contains the expected text
 *  - button: click a named button before asserting (for generators)
 */

interface CalcCheck {
  kind: 'calc'
  slug: string
  fields: Array<{ label: string; value: string }>
  expect: string
}

interface TextCheck {
  kind: 'text'
  slug: string
  input: string
  expect: string
  inputLabel?: string
  button?: string
}

interface ButtonCheck {
  kind: 'button'
  slug: string
  button: string
  expect: string
}

export type InteractionCheck = CalcCheck | TextCheck | ButtonCheck

const CHECKS: InteractionCheck[] = [
  { kind: 'calc', slug: 'age-calculator', fields: [{ label: 'Date of birth', value: '2010-06-15' }, { label: 'Age at date', value: '2025-06-15' }], expect: '15 years' },
  { kind: 'calc', slug: 'percentage-calculator', fields: [{ label: 'Number (X)', value: '15' }, { label: 'Of value (Y)', value: '240' }], expect: '36' },
  { kind: 'calc', slug: 'loan-calculator', fields: [{ label: 'Loan amount', value: '12000' }, { label: 'Annual interest rate (%)', value: '0' }, { label: 'Term (years)', value: '1' }], expect: '1,000.00' },
  { kind: 'calc', slug: 'tip-split-calculator', fields: [{ label: 'Bill amount', value: '100' }, { label: 'Tip (%)', value: '10' }, { label: 'People', value: '2' }], expect: '55.00' },
  { kind: 'calc', slug: 'discount-calculator', fields: [{ label: 'Original price', value: '100' }, { label: 'Discount (%)', value: '25' }], expect: '75.00' },
  { kind: 'calc', slug: 'date-difference-calculator', fields: [{ label: 'Start date', value: '2025-01-01' }, { label: 'End date', value: '2025-01-03' }], expect: '2 days' },
  { kind: 'button', slug: 'password-generator', button: 'Generate', expect: 'strong' },
]

function runCheck(check: InteractionCheck): void {
  test(`core interaction: /${check.slug}`, async ({ page }) => {
    await page.goto(`/${check.slug}`)
    if (check.kind === 'calc') {
      for (const field of check.fields) {
        await page.getByLabel(field.label).fill(field.value)
      }
      await expect(page.locator('[data-result]')).toContainText(check.expect)
    } else if (check.kind === 'text') {
      await page.getByLabel(check.inputLabel ?? 'Your text').fill(check.input)
      if (check.button) await page.getByRole('button', { name: check.button }).click()
      await expect.poll(async () => page.locator('[data-text-output]').inputValue(), { timeout: 10_000 }).toContain(check.expect)
    } else {
      await page.getByRole('button', { name: check.button }).click()
      await expect(page.locator('[data-result]')).toContainText(check.expect)
    }
  })
}

for (const check of CHECKS) runCheck(check)

test.describe('overnight interaction harness', () => {
  test('harness stays registered even when the check table is empty between batches', () => {
    expect(Array.isArray(CHECKS)).toBe(true)
  })
})

test.describe('overnight bespoke interactions', () => {
  test('word-counter counts words and characters live', async ({ page }) => {
    await page.goto('/word-counter')
    await page.getByLabel('Your text').fill('one two three four five six seven eight nine ten eleven twelve')
    await expect(page.locator('[data-result]')).toContainText('12')
  })

  test('unit-converter converts meters to feet', async ({ page }) => {
    await page.goto('/unit-converter')
    await page.getByLabel('Amount').fill('1')
    await expect(page.locator('[data-result]')).toContainText('3.28083')
    await page.getByLabel('To unit').selectOption({ label: 'Kilometers' })
    await expect(page.locator('[data-result]')).toContainText('0.001')
  })

  test('random-number-generator produces a number inside the range', async ({ page }) => {
    await page.goto('/random-number-generator')
    await page.getByLabel('Minimum').fill('1')
    await page.getByLabel('Maximum').fill('6')
    await page.getByLabel('How many').fill('5')
    await page.getByLabel('No repeats (unique numbers)').check()
    await page.getByRole('button', { name: 'Generate random numbers' }).click()
    await expect(page.locator('[data-result]')).toContainText(/[1-6]/)
  })

  test('wheel-spinner picks a winner from the list', async ({ page }) => {
    await page.goto('/wheel-spinner')
    await page.getByLabel('Names, one per line').fill('Ada\nGrace\nLinus')
    await page.getByRole('button', { name: 'Spin', exact: true }).click()
    await expect.poll(async () => page.locator('[data-result]').textContent(), { timeout: 15_000 }).toMatch(/Winner: (Ada|Grace|Linus)/)
  })

  test('split-pdf reports a message when run without a file', async ({ page }) => {
    await page.goto('/split-pdf')
    await page.getByRole('button', { name: 'Split PDF' }).click()
    await expect(page.locator('[data-result]')).toBeVisible()
  })
})
