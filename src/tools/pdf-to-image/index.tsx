import { useRef, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import { Download, FileText, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()

const ACCEPT = 'application/pdf,.pdf'
const JPEG_QUALITY = 0.92
/** Chrome/Firefox refuse canvases above this edge; cap huge pages so the render never fails. */
const MAX_CANVAS_EDGE = 16_384

type ImageFormat = 'png' | 'jpeg'
type ImageScale = '1' | '2'

const FORMAT_OPTIONS: Array<{ value: ImageFormat; label: string }> = [
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPEG' },
]

const SCALE_OPTIONS: Array<{ value: ImageScale; label: string }> = [
  { value: '1', label: '1x' },
  { value: '2', label: '2x' },
]

interface PageImage {
  page: number
  url: string
  blob: Blob
  width: number
  height: number
}

function parsePage(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null
  const value = Number(raw)
  return Number.isSafeInteger(value) ? value : null
}

/** Empty input means every page; open ends like 8- run to the last page. Null when anything is malformed or out of bounds. */
function parsePages(raw: string, pageCount: number): number[] | null {
  const text = raw.trim()
  if (text === '') return Array.from({ length: pageCount }, (_, index) => index + 1)
  const pages: number[] = []
  for (const piece of text.split(',')) {
    const part = piece.replace(/\s+/g, '')
    if (part === '') continue
    const dash = part.indexOf('-')
    let from: number
    let to: number
    if (dash === -1) {
      const page = parsePage(part)
      if (page === null || page < 1 || page > pageCount) return null
      from = page
      to = page
    } else {
      const rawStart = part.slice(0, dash)
      const rawEnd = part.slice(dash + 1)
      if (rawEnd.includes('-') || (rawStart === '' && rawEnd === '')) return null
      const start = rawStart === '' ? 1 : parsePage(rawStart)
      const end = rawEnd === '' ? pageCount : parsePage(rawEnd)
      if (start === null || end === null) return null
      from = start
      to = end
      if (from < 1 || to < from || to > pageCount) return null
    }
    for (let page = from; page <= to; page += 1) pages.push(page)
  }
  return pages.length > 0 ? [...new Set(pages)] : null
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob !== null) resolve(blob)
        else reject(new Error('Canvas export failed.'))
      },
      type,
      quality,
    )
  })
}

async function renderPages(
  file: File,
  selected: number[],
  format: ImageFormat,
  scale: number,
  onProgress: (done: number, total: number) => void,
): Promise<PageImage[]> {
  const type = format === 'png' ? 'image/png' : 'image/jpeg'
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
  const pdf = await loadingTask.promise
  try {
    const images: PageImage[] = []
    for (let index = 0; index < selected.length; index += 1) {
      const page = await pdf.getPage(selected[index])
      const base = page.getViewport({ scale: 1 })
      const capped = Math.min(scale, MAX_CANVAS_EDGE / Math.max(base.width, base.height))
      const viewport = page.getViewport({ scale: capped })
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.floor(viewport.width))
      canvas.height = Math.max(1, Math.floor(viewport.height))
      await page.render({ canvas, viewport }).promise
      const blob = await canvasToBlob(canvas, type, format === 'jpeg' ? JPEG_QUALITY : undefined)
      images.push({
        page: selected[index],
        url: URL.createObjectURL(blob),
        blob,
        width: canvas.width,
        height: canvas.height,
      })
      onProgress(index + 1, selected.length)
    }
    return images
  } finally {
    void loadingTask.destroy().catch(() => undefined)
  }
}

export default function PdfToImagePage() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [reading, setReading] = useState(false)
  const [ranges, setRanges] = useState('')
  const [format, setFormat] = useState<ImageFormat>('png')
  const [scale, setScale] = useState<ImageScale>('1')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [images, setImages] = useState<PageImage[]>([])
  const inspectToken = useRef(0)
  const thumbsRef = useRef<string[]>([])

  function revokeThumbs(): void {
    for (const url of thumbsRef.current) URL.revokeObjectURL(url)
    thumbsRef.current = []
  }

  function clearOutcomes(): void {
    setError(null)
    setProgress(null)
  }

  function handleSelect(incoming: File[]): void {
    const chosen = incoming[0]
    if (chosen === undefined) return
    const token = inspectToken.current + 1
    inspectToken.current = token
    revokeThumbs()
    clearOutcomes()
    setImages([])
    setFile(chosen)
    setPageCount(0)
    setReading(true)
    void inspect(chosen, token)
  }

  /** Reads the page count up front; encrypted or broken files surface here. */
  async function inspect(chosen: File, token: number): Promise<void> {
    try {
      const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(await chosen.arrayBuffer()) })
      const pdf = await loadingTask.promise
      if (inspectToken.current !== token) {
        void loadingTask.destroy().catch(() => undefined)
        return
      }
      setPageCount(pdf.numPages)
    } catch {
      if (inspectToken.current !== token) return
      setFile(null)
      setError('That PDF could not be read — it may be corrupt, damaged or password-protected.')
    } finally {
      if (inspectToken.current === token) setReading(false)
    }
  }

  async function run(): Promise<void> {
    if (reading || busy) return
    setError(null)
    revokeThumbs()
    setImages([])
    if (file === null) {
      setError('Drop a PDF first — there is nothing to convert yet.')
      return
    }
    if (pageCount < 1) return
    const selected = parsePages(ranges, pageCount)
    if (selected === null) {
      setError(`Page range looks invalid — use forms like 1-3, 5 or 8- within 1 to ${pageCount}.`)
      return
    }
    setBusy(true)
    setProgress({ done: 0, total: selected.length })
    try {
      const rendered = await renderPages(file, selected, format, scale === '1' ? 1 : 2, (done, total) => setProgress({ done, total }))
      thumbsRef.current = rendered.map((image) => image.url)
      setImages(rendered)
    } catch {
      setError('Conversion failed — the PDF may be corrupt, password-protected or too complex to render.')
    } finally {
      setBusy(false)
      setProgress(null)
    }
  }

  function reset(): void {
    if (reading || busy) return
    inspectToken.current += 1
    revokeThumbs()
    setFile(null)
    setPageCount(0)
    setReading(false)
    setRanges('')
    setFormat('png')
    setScale('1')
    clearOutcomes()
    setImages([])
  }

  function downloadName(page: number): string {
    const stem = file !== null ? baseName(file.name) : 'page'
    return `${stem}-page-${page}.${format === 'png' ? 'png' : 'jpg'}`
  }

  return (
    <ToolLayout slug="pdf-to-image" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop a PDF here" hint="Converted locally — nothing is uploaded" onSelect={handleSelect} />

        {file !== null ? (
          <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
              {reading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <FileText size={16} strokeWidth={1.7} aria-hidden="true" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{file.name}</span>
              <span className="mt-0.5 block text-xs text-muted">
                {formatBytes(file.size)}
                {reading ? <> · Reading pages…</> : <> · {pageCount} {pageCount === 1 ? 'page' : 'pages'}</>}
              </span>
            </span>
          </div>
        ) : null}

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <TextField
            label="Pages"
            value={ranges}
            onChange={(value) => {
              setRanges(value)
              setError(null)
            }}
            placeholder="All pages"
            hint="Empty means every page — or use forms like 1-3, 5 or 8-."
            onEnter={() => void run()}
          />
          <SegmentedControl
            label="Format"
            value={format}
            onChange={(value) => {
              setFormat(value)
              setError(null)
            }}
            options={FORMAT_OPTIONS}
          />
          <SegmentedControl
            label="Scale"
            value={scale}
            onChange={(value) => {
              setScale(value)
              setError(null)
            }}
            options={SCALE_OPTIONS}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void run()} disabled={reading || busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <FileText size={15} aria-hidden="true" />}
            {busy ? 'Converting…' : 'Convert'}
          </button>
          <button type="button" onClick={reset} disabled={reading || busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" className="mt-4">
          {error !== null ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : busy && progress !== null ? (
            <p className="text-xs text-muted">
              Rendering page {Math.max(progress.done, 1)} of {progress.total} — running locally in your browser.
            </p>
          ) : images.length > 0 ? (
            <>
              <p role="status" className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
                Converted {images.length} {images.length === 1 ? 'page' : 'pages'} to {format === 'png' ? 'PNG' : 'JPEG'} at {scale}x scale
              </p>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {images.map((image) => (
                  <li key={image.page} className="rounded-[12px] border border-line bg-soft p-3">
                    <img
                      src={image.url}
                      alt={`Page ${image.page} rendered preview`}
                      width={image.width}
                      height={image.height}
                      loading="lazy"
                      className="max-h-56 w-full rounded-[8px] border border-line bg-white object-contain"
                    />
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-muted">
                        Page {image.page} · {image.width}×{image.height} · {formatBytes(image.blob.size)}
                      </span>
                      <button type="button" onClick={() => downloadBlob(image.blob, downloadName(image.page))} className={secondaryButton}>
                        <Download size={14} aria-hidden="true" /> Download
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-xs text-muted">Pages are rasterized to PNG or JPEG entirely in your browser — nothing is uploaded.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
