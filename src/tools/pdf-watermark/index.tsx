import { useRef, useState } from 'react'
import { degrees, PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import { FileText, Loader2, RotateCcw, Stamp } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

const ACCEPT = 'application/pdf,.pdf'

type WatermarkLayout = 'diagonal' | 'horizontal'
type WatermarkColor = 'gray' | 'black' | 'red'
type WatermarkSize = 'small' | 'medium' | 'large'
type WatermarkOpacity = 'subtle' | 'medium' | 'strong'

const LAYOUT_OPTIONS: Array<{ value: WatermarkLayout; label: string }> = [
  { value: 'diagonal', label: 'Diagonal' },
  { value: 'horizontal', label: 'Horizontal' },
]

const COLOR_OPTIONS: Array<{ value: WatermarkColor; label: string }> = [
  { value: 'gray', label: 'Gray' },
  { value: 'black', label: 'Black' },
  { value: 'red', label: 'Red' },
]

const SIZE_OPTIONS: Array<{ value: WatermarkSize; label: string }> = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
]

const OPACITY_OPTIONS: Array<{ value: WatermarkOpacity; label: string }> = [
  { value: 'subtle', label: 'Subtle' },
  { value: 'medium', label: 'Medium' },
  { value: 'strong', label: 'Strong' },
]

const COLORS: Record<WatermarkColor, { r: number; g: number; b: number }> = {
  gray: { r: 0.45, g: 0.45, b: 0.45 },
  black: { r: 0, g: 0, b: 0 },
  red: { r: 0.85, g: 0.15, b: 0.15 },
}

const SIZES: Record<WatermarkSize, number> = { small: 24, medium: 48, large: 72 }

const OPACITIES: Record<WatermarkOpacity, number> = { subtle: 0.15, medium: 0.3, strong: 0.5 }

interface WatermarkResult {
  pages: number
  name: string
}

export default function PdfWatermarkPage() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [reading, setReading] = useState(false)
  const [watermarkText, setWatermarkText] = useState('')
  const [layout, setLayout] = useState<WatermarkLayout>('diagonal')
  const [color, setColor] = useState<WatermarkColor>('gray')
  const [size, setSize] = useState<WatermarkSize>('medium')
  const [opacity, setOpacity] = useState<WatermarkOpacity>('subtle')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<WatermarkResult | null>(null)
  const inspectToken = useRef(0)

  function clearOutcomes() {
    setError(null)
    setResult(null)
  }

  function handleSelect(incoming: File[]) {
    const chosen = incoming[0]
    if (chosen === undefined) return
    const token = inspectToken.current + 1
    inspectToken.current = token
    clearOutcomes()
    setFile(chosen)
    setPageCount(0)
    setReading(true)
    void inspect(chosen, token)
  }

  /** Reads the page count up front; encrypted or broken files surface here. */
  async function inspect(chosen: File, token: number): Promise<void> {
    try {
      const doc = await PDFDocument.load(await chosen.arrayBuffer())
      if (inspectToken.current !== token) return
      setPageCount(doc.getPageCount())
    } catch {
      if (inspectToken.current !== token) return
      setFile(null)
      setError('That PDF is encrypted, password-protected or corrupt — try another file.')
    } finally {
      if (inspectToken.current === token) setReading(false)
    }
  }

  async function run() {
    if (reading || busy) return
    clearOutcomes()
    if (file === null) {
      setError('Nothing to watermark yet — drop a PDF above first; the request is invalid without a file.')
      return
    }
    if (pageCount < 1) return
    const text = watermarkText.trim()
    if (text === '') {
      setError('Enter the watermark text first — the request is invalid without text.')
      return
    }
    setBusy(true)
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer())
      const font = await doc.embedFont(StandardFonts.HelveticaBold)
      const fontSize = SIZES[size]
      const tone = COLORS[color]
      const alpha = OPACITIES[opacity]
      const docPages = doc.getPages()
      for (const page of docPages) {
        const { width, height } = page.getSize()
        const tw = font.widthOfTextAtSize(text, fontSize)
        if (layout === 'horizontal') {
          page.drawText(text, { x: (width - tw) / 2, y: height / 2 - fontSize / 2, size: fontSize, font, color: rgb(tone.r, tone.g, tone.b), opacity: alpha })
        } else {
          page.drawText(text, {
            x: (width - tw * Math.SQRT1_2) / 2,
            y: (height - fontSize * Math.SQRT1_2) / 2,
            size: fontSize,
            font,
            color: rgb(tone.r, tone.g, tone.b),
            opacity: alpha,
            rotate: degrees(45),
          })
        }
      }
      const bytes = await doc.save()
      const name = `${baseName(file.name)}-watermarked.pdf`
      downloadBlob(new Blob([bytes.slice()]), name)
      setResult({ pages: docPages.length, name })
    } catch {
      setError('Watermarking failed — the PDF may be encrypted, password-protected or corrupt.')
    } finally {
      setBusy(false)
    }
  }

  function reset() {
    if (reading || busy) return
    inspectToken.current += 1
    setFile(null)
    setPageCount(0)
    setReading(false)
    setWatermarkText('')
    setLayout('diagonal')
    setColor('gray')
    setSize('medium')
    setOpacity('subtle')
    clearOutcomes()
  }

  return (
    <ToolLayout slug="pdf-watermark" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop a PDF here" hint="Watermark locally — nothing is uploaded" onSelect={handleSelect} />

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
        ) : (
          <div className="mt-4 rounded-[12px] border border-line bg-soft p-8 text-center">
            <p className="text-sm font-semibold">No PDF loaded yet</p>
            <p className="mt-1 text-xs text-muted">Drop a PDF above to see its page count and stamp a watermark on it.</p>
          </div>
        )}

        <div className="mt-4 w-full sm:w-80">
          <TextField
            label="Watermark text"
            value={watermarkText}
            onChange={(value) => {
              setWatermarkText(value)
              clearOutcomes()
            }}
            placeholder="CONFIDENTIAL"
            onEnter={() => void run()}
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SegmentedControl
            label="Layout"
            value={layout}
            onChange={(value) => {
              setLayout(value)
              clearOutcomes()
            }}
            options={LAYOUT_OPTIONS}
          />
          <SegmentedControl
            label="Color"
            value={color}
            onChange={(value) => {
              setColor(value)
              clearOutcomes()
            }}
            options={COLOR_OPTIONS}
          />
          <SegmentedControl
            label="Size"
            value={size}
            onChange={(value) => {
              setSize(value)
              clearOutcomes()
            }}
            options={SIZE_OPTIONS}
          />
          <SegmentedControl
            label="Opacity"
            value={opacity}
            onChange={(value) => {
              setOpacity(value)
              clearOutcomes()
            }}
            options={OPACITY_OPTIONS}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void run()} disabled={reading || busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Stamp size={15} aria-hidden="true" />}
            {busy ? 'Watermarking…' : 'Watermark PDF'}
          </button>
          <button type="button" onClick={reset} disabled={reading || busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">Processed locally in your browser — the PDF never leaves your device.</p>

        {error !== null ? (
          <div data-result role="alert" className="mt-3 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {error}
          </div>
        ) : null}
        {error === null && result !== null ? (
          <div data-result role="status" className="mt-3 rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
            Watermarked {result.pages} {result.pages === 1 ? 'page' : 'pages'} · {result.name}
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
