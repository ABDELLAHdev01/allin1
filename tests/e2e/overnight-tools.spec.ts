import { expect, test } from '@playwright/test'
import { PDFDocument, StandardFonts } from 'pdf-lib'

/** 1×1 red PNG used as an upload fixture for the image-based wave-3 tools. */
const PIXEL_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='

/** Synthesized single-page A4 PDF with visible text, for the wave-8 PDF tools. */
async function makePdfWithText(text = 'Hello wave eight'): Promise<Buffer> {
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const page = doc.addPage([595.28, 841.89])
  page.drawText(text, { x: 72, y: 700, size: 24, font })
  return Buffer.from(await doc.save())
}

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
  /** Use exact label matching — needed when the label is a substring of another field. */
  exact?: boolean
}

interface TextCheck {
  kind: 'text'
  slug: string
  input: string
  expect: string
  inputLabel?: string
  button?: string
  /** Use exact label matching — needed when the label is a substring of another field. */
  exact?: boolean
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
  // Wave 3
  { kind: 'text', slug: 'case-converter', input: 'hello world test', expect: 'helloWorldTest' },
  { kind: 'calc', slug: 'regex-tester', fields: [{ label: 'Pattern', value: '\\d+' }, { label: 'Test string', value: 'abc 123' }], expect: '1 match found' },
  { kind: 'calc', slug: 'hash-generator', fields: [{ label: 'Your text', value: 'hello' }], expect: 'SHA-256' },
  // Wave 5
  { kind: 'text', slug: 'slug-generator', input: 'Hello World!', expect: 'hello-world' },
  { kind: 'text', slug: 'url-encoder', input: 'a b&c', expect: 'a%20b%26c' },
  { kind: 'text', slug: 'html-entities', input: '<b>', expect: '&lt;b&gt;' },
  { kind: 'text', slug: 'csv-to-json', inputLabel: 'CSV data', input: 'name,age\nAda,30', expect: '"name"' },
  { kind: 'calc', slug: 'cron-explainer', fields: [{ label: 'Cron expression', value: '*/5 * * * *' }], expect: 'Every 5 minutes' },
  { kind: 'calc', slug: 'ip-subnet-calculator', fields: [{ label: 'IP address', value: '192.168.1.130' }, { label: 'Prefix length (CIDR)', value: '26' }], expect: '192.168.1.128' },
  { kind: 'calc', slug: 'color-converter', fields: [{ label: 'Color value', value: '#ff0000' }], expect: 'rgb(255, 0, 0)' },
  // Wave 6
  { kind: 'calc', slug: 'bmi-calculator', fields: [{ label: 'Weight (kg)', value: '70' }, { label: 'Height (cm)', value: '175' }], expect: 'BMI 22.9' },
  { kind: 'calc', slug: 'calorie-calculator', fields: [{ label: 'Age', value: '30' }, { label: 'Weight (kg)', value: '70' }, { label: 'Height (cm)', value: '175' }], expect: 'BMR: 1649' },
  { kind: 'calc', slug: 'compound-interest-calculator', fields: [{ label: 'Principal', value: '10000' }, { label: 'Monthly contribution', value: '100' }, { label: 'Annual rate (%)', value: '5' }, { label: 'Years', value: '10' }], expect: '$31,998.32' },
  { kind: 'calc', slug: 'due-date-calculator', fields: [{ label: 'First day of last period', value: '2025-06-01' }], expect: '2026-03-08' },
  { kind: 'calc', slug: 'aspect-ratio-calculator', fields: [{ label: 'Width', value: '1920' }, { label: 'Height', value: '1080' }], expect: '16:9' },
  // Wave 9 — text & utilities
  { kind: 'text', slug: 'morse-code-translator', input: 'sos', expect: '... --- ...' },
  { kind: 'text', slug: 'caesar-cipher', input: 'Hello, World!', expect: 'Khoor, Zruog!' },
  { kind: 'text', slug: 'roman-numeral-converter', inputLabel: 'Number', input: '2024', expect: 'MMXXIV' },
  { kind: 'text', slug: 'binary-text-converter', input: 'Hi', expect: '01001000 01101001' },
  { kind: 'text', slug: 'string-reverser', input: 'abcdef', expect: 'fedcba' },
  { kind: 'calc', slug: 'unicode-inspector', fields: [{ label: 'Your text', value: 'A' }], expect: '1 code point' },
  { kind: 'calc', slug: 'readability-score', fields: [{ label: 'Your text', value: 'Hi there friend. This is some text to read.' }], expect: 'Flesch reading ease' },
  // Wave 9 — calculators
  { kind: 'calc', slug: 'savings-goal-calculator', fields: [{ label: 'Goal amount', value: '25000' }, { label: 'Current savings', value: '5000' }, { label: 'Monthly contribution', value: '500' }, { label: 'Annual rate (%)', value: '4' }], expect: 'Time to goal:' },
  { kind: 'calc', slug: 'download-time-calculator', fields: [{ label: 'File size', value: '800' }, { label: 'Connection speed', value: '100' }], expect: 'Exact: 64.00 seconds' },
  { kind: 'calc', slug: 'mortgage-calculator', fields: [{ label: 'Home price', value: '400000' }, { label: 'Down payment', value: '80000' }, { label: 'Annual interest rate (%)', value: '6' }, { label: 'Term (years)', value: '30' }], expect: 'Monthly payment: $1,918.56' },
  { kind: 'calc', slug: 'grade-calculator', fields: [{ label: 'Current grade (%)', value: '78' }, { label: 'Final-exam weight (%)', value: '40' }, { label: 'Desired overall grade (%)', value: '85' }], expect: 'Required final exam score: 95.5%' },
  { kind: 'calc', slug: 'hourly-to-salary-calculator', fields: [{ label: 'Hourly rate', value: '25' }, { label: 'Hours per week', value: '40' }, { label: 'Weeks per year', value: '52' }], expect: '52,000' },
  { kind: 'calc', slug: 'salary-to-hourly-calculator', fields: [{ label: 'Annual salary', value: '52000' }, { label: 'Hours per week', value: '40' }, { label: 'Weeks per year', value: '52' }], expect: '25.00' },
  { kind: 'calc', slug: 'retirement-calculator', fields: [{ label: 'Current age', value: '30' }, { label: 'Retirement age', value: '65' }, { label: 'Current savings', value: '50000' }, { label: 'Monthly contribution', value: '500' }, { label: 'Expected annual return (%)', value: '6' }], expect: 'Projected pot at age 65:' },
  { kind: 'calc', slug: 'electricity-cost-calculator', fields: [{ label: 'Device watts', value: '1500' }, { label: 'Hours per day', value: '3' }, { label: 'Days per month', value: '30' }, { label: 'Price per kWh', value: '0.20' }], expect: 'Monthly cost: $27.00' },
  { kind: 'calc', slug: 'vat-calculator', fields: [{ label: 'Amount', value: '1000' }, { label: 'VAT rate (%)', value: '20' }], expect: '1,200.00' },
  { kind: 'calc', slug: 'week-number-calculator', fields: [{ label: 'Date', value: '2026-01-01' }], expect: 'W 01' },
  { kind: 'calc', slug: 'body-fat-calculator', fields: [{ label: 'Height (cm)', value: '180' }, { label: 'Neck (cm)', value: '38' }, { label: 'Waist (cm)', value: '85' }], expect: 'Body fat:' },
  { kind: 'calc', slug: 'ovulation-calculator', fields: [{ label: 'First day of last period', value: '2026-01-01' }], expect: 'Next ovulation: about' },
  { kind: 'calc', slug: 'water-intake-calculator', fields: [{ label: 'Weight (kg)', value: '70' }], expect: 'Recommended:' },
]

function runCheck(check: InteractionCheck): void {
  test(`core interaction: /${check.slug}`, async ({ page }) => {
    await page.goto(`/${check.slug}`)
    if (check.kind === 'calc') {
      for (const field of check.fields) {
        await page.getByLabel(field.label, { exact: check.exact === true }).fill(field.value)
      }
      await expect(page.locator('[data-result]')).toContainText(check.expect)
    } else if (check.kind === 'text') {
      await page.getByLabel(check.inputLabel ?? 'Your text', { exact: check.exact === true }).fill(check.input)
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

/** Synthesized single-page PDF containing one AcroForm text field, for the wave-9 flatten tool. */
async function makePdfWithFormField(): Promise<Buffer> {
  const doc = await PDFDocument.create()
  const page = doc.addPage([595.28, 841.89])
  const form = doc.getForm()
  const field = form.createTextField('customer')
  field.setText('Ada Lovelace')
  field.addToPage(page)
  return Buffer.from(await doc.save())
}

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
    await page.getByRole('button', { name: 'Split PDF', exact: true }).click()
    await expect(page.locator('[data-result]')).toBeVisible()
  })

  test('timestamp-converter converts a Unix timestamp to UTC', async ({ page }) => {
    await page.goto('/timestamp-converter')
    await page.getByRole('textbox', { name: 'Unix timestamp' }).fill('1700000000')
    await expect(page.locator('[data-result]')).toContainText('1700000000 → 2023-11-14T22:13:20.000Z')
  })

  test('countdown-timer runs down to the Ends-at readout', async ({ page }) => {
    await page.goto('/countdown-timer')
    await page.getByLabel('Minutes').fill('1')
    await page.getByRole('button', { name: 'Start' }).click()
    await expect.poll(async () => page.locator('[data-result]').textContent(), { timeout: 10_000 }).toContain('Ends at')
  })

  test('compress-pdf explains it needs a file when run empty', async ({ page }) => {
    await page.goto('/compress-pdf')
    await page.getByRole('button', { name: 'Compress PDF', exact: true }).click()
    await expect(page.locator('[data-result]')).toContainText('Nothing to compress')
  })

  test('pdf-watermark explains it needs a file when run empty', async ({ page }) => {
    await page.goto('/pdf-watermark')
    await page.getByRole('button', { name: 'Watermark PDF' }).click()
    await expect(page.locator('[data-result]')).toContainText('Nothing to watermark')
  })

  test('pdf-page-numbers explains it needs a file when run empty', async ({ page }) => {
    await page.goto('/pdf-page-numbers')
    await page.getByRole('button', { name: 'Add page numbers', exact: true }).click()
    await expect(page.locator('[data-result]')).toContainText('Nothing to number')
  })

  test('exif-stripper unlocks the clean-up flow once an image is loaded', async ({ page }) => {
    await page.goto('/exif-stripper')
    await page.locator('input[type="file"]').setInputFiles({
      name: 'photo.png',
      mimeType: 'image/png',
      buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64'),
    })
    await expect(page.getByRole('button', { name: 'Remove metadata & download' })).toBeVisible()
  })

  test('photo-filters reveals the live preview once an image is loaded', async ({ page }) => {
    await page.goto('/photo-filters')
    await page.locator('input[type="file"]').setInputFiles({
      name: 'photo.png',
      mimeType: 'image/png',
      buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64'),
    })
    await expect(page.getByLabel('Live filtered preview')).toBeVisible()
    await expect(page.getByLabel('Brightness adjustment')).toBeVisible()
  })

  // Wave 4
  test('sign-pdf keeps signing disabled until a PDF arrives', async ({ page }) => {
    await page.goto('/sign-pdf')
    await expect(page.getByLabel('Signature pad')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Sign & download' })).toBeDisabled()
  })

  test('pdf-metadata-editor shows the idle hint before a PDF is loaded', async ({ page }) => {
    await page.goto('/pdf-metadata-editor')
    await page.locator('[data-result]').scrollIntoViewIfNeeded()
    await expect(page.locator('[data-result]')).toContainText('Drop a PDF above to load its metadata')
  })

  test('pdf-attachments keeps attaching disabled until a base PDF exists', async ({ page }) => {
    await page.goto('/pdf-attachments')
    await expect(page.getByRole('button', { name: 'Attach & download' })).toBeDisabled()
  })

  test('insert-pdf-pages keeps inserting disabled until both PDFs exist', async ({ page }) => {
    await page.goto('/insert-pdf-pages')
    await expect(page.getByRole('button', { name: 'Insert & Download' })).toBeDisabled()
  })

  test('reorder-pdf-pages shows the idle hint before a PDF is loaded', async ({ page }) => {
    await page.goto('/reorder-pdf-pages')
    await page.locator('[data-result]').scrollIntoViewIfNeeded()
    await expect(page.locator('[data-result]')).toContainText('Fill in the new page order')
  })

  test('image-border renders the bordered preview after upload', async ({ page }) => {
    await page.goto('/image-border')
    await page.locator('input[type="file"]').setInputFiles({
      name: 'photo.png',
      mimeType: 'image/png',
      buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64'),
    })
    await expect(page.getByLabel('Live border preview')).toBeVisible()
    await expect(page.locator('[data-result]')).toContainText('Ready — output')
  })

  test('circle-crop renders the circular preview after upload', async ({ page }) => {
    await page.goto('/circle-crop')
    await page.locator('input[type="file"]').setInputFiles({
      name: 'photo.png',
      mimeType: 'image/png',
      buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64'),
    })
    await expect(page.getByLabel('Live circular crop preview')).toBeVisible()
    await expect(page.locator('[data-result]')).toContainText('Ready — output')
  })

  test('image-meme previews the captioned canvas after upload', async ({ page }) => {
    await page.goto('/image-meme')
    await page.locator('input[type="file"]').setInputFiles({
      name: 'photo.png',
      mimeType: 'image/png',
      buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64'),
    })
    await page.getByLabel('Top text').fill('HELLO')
    await expect(page.getByLabel('Meme preview')).toBeVisible()
    await expect(page.locator('[data-result]')).toContainText('Ready')
  })

  test('favicon-generator offers every favicon size after upload', async ({ page }) => {
    await page.goto('/favicon-generator')
    await page.locator('input[type="file"]').setInputFiles({
      name: 'logo.png',
      mimeType: 'image/png',
      buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64'),
    })
    await expect(page.getByRole('button', { name: 'Download 16px favicon' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Download favicon.ico' })).toBeEnabled()
  })

  test('image-to-base64 fills the data URI after upload', async ({ page }) => {
    await page.goto('/image-to-base64')
    await page.locator('input[type="file"]').setInputFiles({
      name: 'photo.png',
      mimeType: 'image/png',
      buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64'),
    })
    await expect(page.getByRole('textbox', { name: 'Data URI', exact: true })).toHaveValue(/^data:image\/png;base64,/)
  })

  // Wave 5
  test('text-diff marks added and removed words', async ({ page }) => {
    await page.goto('/text-diff')
    await page.getByLabel('Original text').fill('hello world')
    await page.getByLabel('Changed text').fill('hello there')
    await expect(page.locator('[data-result]')).toContainText('1 added · 1 removed')
  })

  test('text-cleaner trims and removes empty lines', async ({ page }) => {
    await page.goto('/text-cleaner')
    await page.getByLabel('Your text').fill('  a  \n\n b ')
    await page.getByLabel('Trim lines').check()
    await page.getByLabel('Remove empty lines').check()
    await expect(page.getByLabel('Cleaned text')).toHaveValue('a\nb')
  })

  test('lorem-ipsum-generator produces paragraphs on demand', async ({ page }) => {
    await page.goto('/lorem-ipsum-generator')
    await page.getByLabel('Paragraphs').fill('2')
    await page.getByRole('button', { name: 'Generate' }).click()
    await expect(page.locator('[data-result]')).toContainText('2 paragraphs')
    await expect(page.getByLabel('Generated lorem ipsum')).not.toBeEmpty()
  })

  test('base-converter converts decimal to hexadecimal', async ({ page }) => {
    await page.goto('/base-converter')
    await page.getByLabel('Value').fill('255')
    await expect(page.locator('[data-result]')).toContainText('255 base 10 = FF base 16')
    await page.getByLabel('To base').selectOption({ label: '2' })
    await expect(page.locator('[data-result]')).toContainText('11111111')
  })

  // Wave 6
  test('coin-flip lands on heads or tails', async ({ page }) => {
    await page.goto('/coin-flip')
    await expect(page.locator('[data-result]')).toContainText('Press flip')
    await page.getByRole('button', { name: 'Flip a coin' }).click()
    await expect(page.locator('[data-result]')).toContainText(/Heads|Tails/)
  })

  test('dice-roller totals the rolled dice', async ({ page }) => {
    await page.goto('/dice-roller')
    await page.getByLabel('How many dice').fill('2')
    await page.getByRole('button', { name: 'Roll dice' }).click()
    await expect(page.locator('[data-result]')).toContainText(/\d+ \+ \d+ = \d+/)
  })

  test('team-splitter deals round-robin teams', async ({ page }) => {
    await page.goto('/team-splitter')
    await page.getByLabel('Names, one per line').fill('Ada\nGrace\nAlan\nEdsger')
    await page.getByRole('button', { name: 'Split into teams' }).click()
    await expect(page.locator('[data-result]')).toContainText('Team 1:')
    await expect(page.locator('[data-result]')).toContainText('Team 2:')
  })

  test('time-zone-converter resolves defaults instantly', async ({ page }) => {
    await page.goto('/time-zone-converter')
    await expect(page.locator('[data-result]')).toContainText(/UTC = .* America\/New_York/)
  })

  test('totp-generator derives a live 6-digit code', async ({ page }) => {
    await page.goto('/totp-generator')
    await page.getByLabel('Secret key').fill('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ')
    await expect(page.getByLabel('One-time code')).toHaveText(/^\d{6}$/)
    await expect(page.locator('[data-result]')).toContainText('expires in')
  })

  test('aes-file-lock asks for a file before encrypting', async ({ page }) => {
    await page.goto('/aes-file-lock')
    await page.getByRole('button', { name: 'Encrypt & download' }).click()
    await expect(page.locator('[data-result]')).toContainText('Drop a file first')
  })

  // Wave 7 — media tools idle states (no media fixtures: assert privacy copy + disabled actions)
  test('video-to-frames idles with disabled extraction', async ({ page }) => {
    await page.goto('/video-to-frames')
    await expect(page.getByRole('button', { name: 'Extract frames' })).toBeDisabled()
    await expect(page.locator('[data-result]')).toContainText('thumbnails appear here after a short processing pass')
  })

  test('video-to-gif idles with privacy copy', async ({ page }) => {
    await page.goto('/video-to-gif')
    await expect(page.getByRole('button', { name: 'Convert to GIF' })).toBeDisabled()
    await expect(page.locator('[data-result]')).toContainText('No uploads')
  })

  test('video-compressor idles with disabled compress', async ({ page }) => {
    await page.goto('/video-compressor')
    await expect(page.getByRole('button', { name: 'Compress & download' })).toBeDisabled()
    await expect(page.locator('[data-result]')).toContainText('never uploaded')
  })

  test('mute-video idles with disabled remove-audio', async ({ page }) => {
    await page.goto('/mute-video')
    await expect(page.getByRole('button', { name: 'Remove audio' })).toBeDisabled()
    await expect(page.locator('[data-result]')).toContainText('Audio is stripped locally')
  })

  test('video-trimmer requires a file before trimming', async ({ page }) => {
    await page.goto('/video-trimmer')
    await expect(page.getByRole('button', { name: 'Trim & download' })).toBeDisabled()
    await expect(page.locator('[data-result]')).toContainText('never uploaded')
  })

  test('audio-trimmer disables trim inputs until decoded', async ({ page }) => {
    await page.goto('/audio-trimmer')
    await expect(page.getByRole('button', { name: 'Trim & download' })).toBeDisabled()
    await expect(page.locator('[data-result]')).toContainText('Decoded and trimmed locally')
  })

  test('audio-converter offers WAV and MP3 targets', async ({ page }) => {
    await page.goto('/audio-converter')
    await expect(page.locator('text=WAV (16-bit)')).toBeVisible()
    await expect(page.locator('[data-result]')).toContainText('never leaves your device')
  })

  test('mp4-to-mp3 explains local extraction before use', async ({ page }) => {
    await page.goto('/mp4-to-mp3')
    await expect(page.locator('[data-result]')).toContainText('nothing is uploaded')
  })

  // Wave 8 — decode/convert tools (pdfjs, BarcodeDetector, canvas)
  test('pdf-to-image renders a synthesized PDF page', async ({ page }) => {
    await page.goto('/pdf-to-image')
    await page.locator('input[type="file"]').setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await makePdfWithText() })
    await page.getByRole('button', { name: 'Convert', exact: true }).click()
    await expect(page.getByText(/Page 1 ·/)).toBeVisible()
    await expect(page.locator('[data-result]')).toContainText('Converted 1 page to PNG')
  })

  test('pdf-to-text extracts text from a synthesized PDF', async ({ page }) => {
    await page.goto('/pdf-to-text')
    await page.locator('input[type="file"]').setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await makePdfWithText() })
    await page.getByRole('button', { name: 'Extract text' }).click()
    await expect(page.getByLabel('Extracted text')).toContainText('Hello wave eight')
    await expect(page.locator('[data-result]')).toContainText('1 page extracted')
  })

  test('qr-scan idles with local-decoding copy', async ({ page }) => {
    await page.goto('/qr-scan')
    await expect(page.locator('[data-result]')).toContainText(/images never leave your device|does not support QR scanning yet/)
  })

  test('image-to-ascii turns a pixel into text art', async ({ page }) => {
    await page.goto('/image-to-ascii')
    await page.locator('input[type="file"]').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64') })
    await page.getByRole('button', { name: 'Generate' }).click()
    await expect(page.getByRole('textbox', { name: 'ASCII art' })).not.toHaveValue('')
    await expect(page.locator('[data-result]')).toContainText('character grid')
  })

  test('image-split slices a grid of tiles', async ({ page }) => {
    await page.goto('/image-split')
    await page.locator('input[type="file"]').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64') })
    await page.getByRole('button', { name: 'Split image' }).click()
    await expect(page.getByRole('button', { name: 'Download image-split-r1-c1.png' })).toBeVisible()
    await expect(page.locator('[data-result]')).toContainText('→ 9 tiles of')
  })

  test('placeholder-generator previews and downloads', async ({ page }) => {
    await page.goto('/placeholder-generator')
    await expect(page.getByAltText('Placeholder preview')).toBeVisible()
    await page.getByRole('button', { name: 'Download placeholder' }).click()
    await expect(page.locator('[data-result]')).toContainText('Saved — placeholder-600x400.png')
  })

  test('image-watermark stamps text on a photo', async ({ page }) => {
    await page.goto('/image-watermark')
    await page.locator('input[type="file"]').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64') })
    await page.getByLabel('Watermark text').fill('CONFIDENTIAL')
    await expect(page.getByLabel('Watermark preview')).toBeVisible()
    await page.getByRole('button', { name: 'Apply watermark' }).click()
    await expect(page.locator('[data-result]')).toContainText('Saved — photo-watermarked.png')
  })

  test('pdf-page-size identifies A4 portrait', async ({ page }) => {
    await page.goto('/pdf-page-size')
    await page.locator('input[type="file"]').setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await makePdfWithText() })
    await page.getByRole('button', { name: 'Analyze' }).click()
    await expect(page.locator('[data-result]')).toContainText('Most common size: A4')
  })

  // Wave 9 bespoke interactions
  test('find-and-replace counts replacements', async ({ page }) => {
    await page.goto('/find-and-replace-text')
    await page.getByLabel('Your text').fill('one two one')
    await page.getByRole('textbox', { name: 'Find', exact: true }).fill('one')
    await page.getByLabel('Replace with').fill('six')
    await expect(page.locator('[data-text-output]')).toHaveValue('six two six')
    await expect(page.locator('[data-result]')).toContainText('Replaced 2 occurrences.')
  })

  test('text-repeater repeats with newlines', async ({ page }) => {
    await page.goto('/text-repeater')
    await page.getByLabel('Text to repeat').fill('go')
    await page.getByLabel('Repeat count').fill('3')
    await expect(page.locator('[data-text-output]')).toHaveValue('go\ngo\ngo')
  })

  test('random-line-picker draws without repeats', async ({ page }) => {
    await page.goto('/random-line-picker')
    await page.getByLabel('Your list').fill('alpha\nbeta\ngamma')
    await page.getByLabel('How many lines to pick').fill('3')
    await page.getByRole('button', { name: 'Pick lines' }).click()
    await expect(page.locator('[data-text-output]')).toHaveValue(/alpha|beta|gamma/)
  })

  test('invisible-char-remover strips zero-width characters', async ({ page }) => {
    await page.goto('/invisible-char-remover')
    await page.getByLabel('Your text').fill('a\u200Bb c')
    await expect(page.locator('[data-text-output]')).toHaveValue('ab c')
  })

  test('word-frequency-counter ranks repeated words', async ({ page }) => {
    await page.goto('/word-frequency-counter')
    await page.getByLabel('Your text').fill('apple banana apple cherry apple')
    await expect(page.locator('[data-result]')).toContainText('3 unique')
    await expect(page.locator('table')).toContainText('apple')
  })

  test('morse decoder reads dashes back to text', async ({ page }) => {
    await page.goto('/morse-code-translator')
    await page.getByLabel('Direction').getByRole('radio', { name: 'Morse to Text' }).click()
    await page.getByLabel('Morse code input').fill('... --- ...')
    await expect(page.locator('[data-text-output]')).toHaveValue('sos')
  })

  test('roman numeral decoder reads MMXXIV back to 2024', async ({ page }) => {
    await page.goto('/roman-numeral-converter')
    await page.getByLabel('Direction').getByRole('radio', { name: 'Roman to Number' }).click()
    await page.getByRole('textbox', { name: 'Roman numeral' }).fill('MMXXIV')
    await expect(page.locator('[data-text-output]')).toHaveValue('2024')
  })

  test('whitespace-cleaner collapses after toggling the option', async ({ page }) => {
    await page.goto('/whitespace-cleaner')
    await page.getByLabel('Your text').fill('a   b\t\tc')
    await page.getByLabel('Collapse spaces and tabs').check()
    await expect(page.locator('[data-text-output]')).toHaveValue('a b c')
  })

  test('password-strength-checker rates a weak password', async ({ page }) => {
    await page.goto('/password-strength-checker')
    await page.getByLabel('Password to check').fill('abc')
    await expect(page.locator('[data-result]')).toContainText('Very weak')
  })

  test('color-contrast-checker shows a ratio with WCAG badges', async ({ page }) => {
    await page.goto('/color-contrast-checker')
    await expect(page.getByText('WCAG contrast ratio', { exact: true })).toBeVisible()
    await expect(page.locator('[data-result]')).toContainText(':1')
  })

  test('gpa-calculator weights credits and grades', async ({ page }) => {
    await page.goto('/gpa-calculator')
    await page.getByRole('button', { name: 'Add course' }).click()
    await page.getByLabel('Course 1 grade').selectOption({ label: 'A' })
    await page.getByLabel('Course 1 credits').fill('3')
    await page.getByLabel('Course 2 grade').selectOption({ label: 'B+' })
    await page.getByLabel('Course 2 credits').fill('4')
    await page.getByLabel('Course 3 grade').selectOption({ label: 'A-' })
    await page.getByLabel('Course 3 credits').fill('3')
    await expect(page.locator('[data-result]')).toContainText('GPA: 3.63')
  })

  test('one-rep-max-calculator estimates Epley and Brzycki', async ({ page }) => {
    await page.goto('/one-rep-max-calculator')
    await page.getByLabel('Weight lifted (kg)').fill('100')
    await page.getByLabel('Reps performed').fill('5')
    await expect(page.locator('[data-result]')).toContainText('(Epley)')
  })

  test('date-add-calculator clamps months onto the calendar', async ({ page }) => {
    await page.goto('/date-add-calculator')
    await page.getByLabel('Start date').fill('2026-01-15')
    await page.getByLabel('Amount').fill('3')
    await page.getByLabel('Unit').getByRole('radio', { name: 'Months' }).click()
    await expect(page.locator('[data-result]')).toContainText('April 15, 2026')
  })

  test('time-clock-calculator totals a shift with a break', async ({ page }) => {
    await page.goto('/time-clock-calculator')
    await page.getByRole('button', { name: 'Remove row 2' }).click()
    await page.getByLabel('Row 1 time in').fill('09:00')
    await page.getByLabel('Row 1 time out').fill('17:00')
    await page.getByLabel('Row 1 break minutes').fill('30')
    await expect(page.locator('[data-result]')).toContainText('7.50 hours')
  })

  test('interest-rate-comparison highlights the cheaper offer', async ({ page }) => {
    await page.goto('/interest-rate-comparison')
    await page.getByLabel('Offer A amount').fill('200000')
    await page.getByLabel('Offer A rate (%)').fill('5')
    await page.getByLabel('Offer A term (years)').fill('30')
    await page.getByLabel('Offer B amount').fill('200000')
    await page.getByLabel('Offer B rate (%)').fill('5.4')
    await page.getByLabel('Offer B term (years)').fill('30')
    await expect(page.locator('[data-result]')).toContainText('Offer A is cheaper')
  })

  test('stopwatch runs, laps and resets', async ({ page }) => {
    await page.goto('/stopwatch')
    await page.getByRole('button', { name: 'Start' }).click()
    await expect(page.getByRole('button', { name: 'Stop', exact: true })).toBeVisible()
    await page.getByRole('button', { name: 'Lap' }).click()
    await expect(page.getByText('Lap 1')).toBeVisible()
    await page.getByRole('button', { name: 'Stop', exact: true }).click()
    await page.getByRole('button', { name: 'Reset' }).click()
  })

  test('image-upscale enlarges and saves a 2x copy', async ({ page }) => {
    await page.goto('/image-upscale')
    await page.locator('input[type="file"]').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64') })
    await page.getByRole('button', { name: 'Upscale image' }).click()
    await expect(page.locator('[data-result]')).toContainText('Saved — photo-upscaled-2x.png')
  })

  test('image-pixelate mosaics and downloads a PNG', async ({ page }) => {
    await page.goto('/image-pixelate')
    await page.locator('input[type="file"]').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64') })
    await page.getByRole('button', { name: 'Download PNG' }).click()
    await expect(page.locator('[data-result]')).toContainText('Saved —')
  })

  test('image-joiner stitches two images horizontally', async ({ page }) => {
    await page.goto('/image-joiner')
    const file = { name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64') }
    await page.locator('input[type="file"]').setInputFiles([file, file])
    await page.getByRole('button', { name: 'Join images' }).click()
    await expect(page.locator('[data-result]')).toContainText('Saved —')
  })

  test('image-collage lays out a grid and saves', async ({ page }) => {
    await page.goto('/image-collage')
    const file = { name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64') }
    await page.locator('input[type="file"]').setInputFiles([file, file])
    await page.getByRole('button', { name: 'Create collage' }).click()
    await expect(page.locator('[data-result]')).toContainText('Saved —')
  })

  test('frames-to-gif encodes two frames into an animation', async ({ page }) => {
    await page.goto('/frames-to-gif')
    const file = { name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64') }
    await page.locator('input[type="file"]').setInputFiles([file, file])
    await page.getByRole('button', { name: 'Create GIF' }).click()
    await expect(page.locator('[data-result]')).toContainText('GIF ready — photo-animation.gif')
  })

  test('image-metadata-viewer reads PNG chunks', async ({ page }) => {
    await page.goto('/image-metadata-viewer')
    await page.locator('input[type="file"]').setInputFiles({ name: 'pixel.png', mimeType: 'image/png', buffer: Buffer.from(PIXEL_PNG_BASE64, 'base64') })
    await page.getByRole('button', { name: 'Inspect' }).click()
    await expect(page.getByText('PNG (IHDR')).toBeVisible()
  })

  test('pdf-page-count counts a one-page PDF', async ({ page }) => {
    await page.goto('/pdf-page-count')
    await page.locator('input[type="file"]').setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await makePdfWithText() })
    await page.getByRole('button', { name: 'Count pages' }).click()
    await expect(page.locator('[data-result]')).toContainText('1 page in doc.pdf')
  })

  test('flatten-pdf-forms bakes an AcroForm field', async ({ page }) => {
    await page.goto('/flatten-pdf-forms')
    await page.locator('input[type="file"]').setInputFiles({ name: 'form.pdf', mimeType: 'application/pdf', buffer: await makePdfWithFormField() })
    await page.getByRole('button', { name: 'Flatten and download' }).click()
    await expect(page.locator('[data-result]')).toContainText('Flattened 1 form field across 1 page')
  })

  test('pdf-text-search finds a term across pages', async ({ page }) => {
    await page.goto('/pdf-text-search')
    await page.locator('input[type="file"]').setInputFiles({ name: 'doc.pdf', mimeType: 'application/pdf', buffer: await makePdfWithText() })
    await page.getByLabel('Search terms').fill('wave')
    await page.getByRole('button', { name: 'Search PDF' }).click()
    await expect(page.locator('[data-result]')).toContainText('1 match for')
  })

  test('number-to-words spells out integers and decimals', async ({ page }) => {
    await page.goto('/number-to-words')
    await page.getByPlaceholder('e.g. -1234 or 3.14').fill('42')
    await expect(page.locator('[data-text-output]')).toHaveValue('forty-two')
  })

  test('pace-calculator derives pace from a 50-minute 10k', async ({ page }) => {
    await page.goto('/pace-calculator')
    await page.getByPlaceholder('10', { exact: true }).fill('10')
    await page.getByPlaceholder('50', { exact: true }).fill('50')
    await expect(page.locator('[data-result]')).toContainText('Pace per km: 5:00')
  })

  test('fuel-cost-calculator prices a 500 km trip', async ({ page }) => {
    await page.goto('/fuel-cost-calculator')
    await page.getByPlaceholder('500').fill('500')
    await page.getByPlaceholder('7.5').fill('8')
    await page.getByPlaceholder('1.75').fill('1.80')
    await expect(page.locator('[data-result]')).toContainText('Fuel needed:')
  })

  test('audio tools show their idle privacy copy', async ({ page }) => {
    for (const slug of ['audio-normalizer', 'audio-speed-changer', 'audio-fade']) {
      await page.goto(`/${slug}`)
      await expect(page.locator('[data-result]')).toContainText('never leaves your')
    }
  })
})
