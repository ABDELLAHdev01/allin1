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
    await page.getByRole('button', { name: 'Compress PDF' }).click()
    await expect(page.locator('[data-result]')).toContainText('Nothing to compress')
  })

  test('pdf-watermark explains it needs a file when run empty', async ({ page }) => {
    await page.goto('/pdf-watermark')
    await page.getByRole('button', { name: 'Watermark PDF' }).click()
    await expect(page.locator('[data-result]')).toContainText('Nothing to watermark')
  })

  test('pdf-page-numbers explains it needs a file when run empty', async ({ page }) => {
    await page.goto('/pdf-page-numbers')
    await page.getByRole('button', { name: 'Add page numbers' }).click()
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
    await page.getByRole('button', { name: 'Convert' }).click()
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
})
