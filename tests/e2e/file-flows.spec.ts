import { deflateSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import { PDFDocument } from 'pdf-lib'

test.describe('real binary file flows', () => {
  function crc32(buf: Buffer): number {
    let c = ~0
    for (const byte of buf) {
      c ^= byte
      for (let bit = 0; bit < 8; bit++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
    }
    return ~c
  }

  function pngChunk(type: string, data: Buffer): Buffer {
    const length = Buffer.alloc(4)
    length.writeUInt32BE(data.length)
    const typeBuf = Buffer.from(type, 'ascii')
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])) >>> 0)
    return Buffer.concat([length, typeBuf, data, crc])
  }

  /** Builds a valid truecolor PNG in memory — no committed fixtures. */
  function makePng(width: number, height: number, [r, g, b]: [number, number, number]): Buffer {
    const ihdr = Buffer.alloc(13)
    ihdr.writeUInt32BE(width, 0)
    ihdr.writeUInt32BE(height, 4)
    ihdr[8] = 8 // bit depth
    ihdr[9] = 2 // truecolor RGB
    const scanline = Buffer.alloc(1 + width * 3)
    for (let x = 0; x < width; x++) {
      scanline[1 + x * 3] = r
      scanline[2 + x * 3] = g
      scanline[3 + x * 3] = b
    }
    const raw = Buffer.concat(Array.from({ length: height }, () => scanline))
    return Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      pngChunk('IHDR', ihdr),
      pngChunk('IDAT', deflateSync(raw)),
      pngChunk('IEND', Buffer.alloc(0)),
    ])
  }

  async function makePdf(pages: number): Promise<Buffer> {
    const doc = await PDFDocument.create()
    for (let i = 0; i < pages; i++) doc.addPage([200, 200])
    return Buffer.from(await doc.save())
  }

  test('Image Compressor produces a downloadable compressed image', async ({ page }) => {
    await page.goto('/image-compress')
    const png = makePng(140, 140, [200, 30, 30])
    await page.setInputFiles('input[type="file"]', [{ name: 'red.png', mimeType: 'image/png', buffer: png }])
    await expect(page.getByText('red.png')).toBeVisible()
    await page.getByRole('button', { name: 'Compress all' }).click()
    const row = page.locator('li').filter({ hasText: 'red.png' })
    await expect(row.getByText(/smaller|bigger|no change/)).toBeVisible({ timeout: 20_000 })
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Download compressed red.png' }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toBe('red-compressed.png')
    const bytes = readFileSync(await download.path())
    expect(bytes.length).toBeGreaterThan(0)
  })

  test('Image to PDF reorders pages and produces a real two-page PDF', async ({ page }) => {
    await page.goto('/image-to-pdf')
    await page.setInputFiles('input[type="file"]', [
      { name: 'page1.png', mimeType: 'image/png', buffer: makePng(80, 80, [10, 10, 200]) },
      { name: 'page2.png', mimeType: 'image/png', buffer: makePng(80, 80, [200, 120, 10]) },
    ])
    await expect(page.getByText('page1.png')).toBeVisible()
    await page.getByRole('button', { name: 'Move page2.png up' }).click()
    const rows = page.locator('main li span.truncate')
    await expect(rows.first()).toHaveText('page2.png')
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Create PDF' }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toBe('allin1place-images.pdf')
    const parsed = await PDFDocument.load(readFileSync(await download.path()))
    expect(parsed.getPageCount()).toBe(2)
  })

  test('Merge PDF combines two files into a five-page PDF', async ({ page }) => {
    await page.goto('/merge-pdf')
    await page.setInputFiles('input[type="file"]', [
      { name: 'two.pdf', mimeType: 'application/pdf', buffer: await makePdf(2) },
      { name: 'three.pdf', mimeType: 'application/pdf', buffer: await makePdf(3) },
    ])
    await expect(page.getByText('2 of 2 files ready · 5 pages total')).toBeVisible({ timeout: 20_000 })
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Merge & Download' }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toBe('allin1place-merged.pdf')
    const parsed = await PDFDocument.load(readFileSync(await download.path()))
    expect(parsed.getPageCount()).toBe(5)
  })

  test('Merge PDF reports a corrupt file instead of failing silently', async ({ page }) => {
    await page.goto('/merge-pdf')
    await page.setInputFiles('input[type="file"]', [{ name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('this is not a pdf') }])
    await expect(page.getByText('Encrypted, password-protected or corrupt PDF.')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByRole('button', { name: 'Merge & Download' })).toBeDisabled()
  })
})
