import { useEffect, useMemo, useState } from 'react'
import { Download, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { downloadBlob, formatBytes } from '../../lib/files'
import { canvasToBlob } from '../../lib/imageTools'

type Format = 'png' | 'svg'

interface Dimensions {
  width: number
  height: number
}

const FORMAT_OPTIONS: Array<{ value: Format; label: string }> = [
  { value: 'png', label: 'PNG' },
  { value: 'svg', label: 'SVG' },
]

const DEFAULT_DIMENSIONS: Dimensions = { width: 600, height: 400 }
const MIN_SIZE = 1
const MAX_SIZE = 5000
const DEFAULT_BACKGROUND = '#454bd6'
const DEFAULT_FOREGROUND = '#ffffff'

/** Parses a whole pixel size inside the allowed range; null when invalid. */
function parseSize(raw: string): number | null {
  const trimmed = raw.trim()
  if (trimmed === '') return null
  const value = Number(trimmed)
  if (!Number.isInteger(value) || value < MIN_SIZE || value > MAX_SIZE) return null
  return value
}

function fontFor(size: number): string {
  return `600 ${size}px sans-serif`
}

/** Largest font size whose label still fits inside 82% of the box width. */
function fitFontSize(context: CanvasRenderingContext2D, width: number, height: number, label: string): number {
  let size = Math.max(12, Math.round(Math.min(width, height) * 0.18))
  context.font = fontFor(size)
  while (size > 12 && context.measureText(label).width > width * 0.82) {
    size = Math.max(12, Math.floor(size * 0.9))
    context.font = fontFor(size)
  }
  return size
}

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    if (char === '&') return '&amp;'
    if (char === '<') return '&lt;'
    if (char === '>') return '&gt;'
    if (char === '"') return '&quot;'
    return '&apos;'
  })
}

function drawPng(canvas: HTMLCanvasElement, dimensions: Dimensions, label: string, background: string, foreground: string): void {
  canvas.width = dimensions.width
  canvas.height = dimensions.height
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas 2D context unavailable.')
  context.fillStyle = background
  context.fillRect(0, 0, dimensions.width, dimensions.height)
  const fontSize = fitFontSize(context, dimensions.width, dimensions.height, label)
  context.font = fontFor(fontSize)
  context.fillStyle = foreground
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(label, dimensions.width / 2, dimensions.height / 2)
}

function buildSvg(dimensions: Dimensions, label: string, background: string, foreground: string): string {
  const measure = document.createElement('canvas').getContext('2d')
  const fontSize =
    measure !== null
      ? fitFontSize(measure, dimensions.width, dimensions.height, label)
      : Math.max(12, Math.round(Math.min(dimensions.width, dimensions.height) * 0.18))
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${dimensions.width}" height="${dimensions.height}" viewBox="0 0 ${dimensions.width} ${dimensions.height}">`,
    `<rect width="100%" height="100%" fill="${escapeXml(background)}"/>`,
    `<text x="50%" y="50%" fill="${escapeXml(foreground)}" font-family="sans-serif" font-weight="600" font-size="${fontSize}" text-anchor="middle" dominant-baseline="central">${escapeXml(label)}</text>`,
    '</svg>',
  ].join('')
}

export default function PlaceholderGeneratorPage() {
  const [widthText, setWidthText] = useState(String(DEFAULT_DIMENSIONS.width))
  const [heightText, setHeightText] = useState(String(DEFAULT_DIMENSIONS.height))
  const [labelText, setLabelText] = useState('')
  const [format, setFormat] = useState<Format>('png')
  const [background, setBackground] = useState(DEFAULT_BACKGROUND)
  const [foreground, setForeground] = useState(DEFAULT_FOREGROUND)
  const [previewUri, setPreviewUri] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedLine, setSavedLine] = useState('')

  const width = parseSize(widthText)
  const height = parseSize(heightText)
  const dimensions = useMemo<Dimensions | null>(() => (width !== null && height !== null ? { width, height } : null), [width, height])
  const label =
    labelText.trim() !== ''
      ? labelText.trim()
      : `${width ?? DEFAULT_DIMENSIONS.width}×${height ?? DEFAULT_DIMENSIONS.height}`

  function clearOutcomes(): void {
    setError(null)
    setSavedLine('')
  }

  useEffect(() => {
    if (dimensions === null) {
      setPreviewUri('')
      return
    }
    const timer = window.setTimeout(() => {
      try {
        if (format === 'svg') {
          setPreviewUri(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildSvg(dimensions, label, background, foreground))}`)
        } else {
          const canvas = document.createElement('canvas')
          drawPng(canvas, dimensions, label, background, foreground)
          setPreviewUri(canvas.toDataURL('image/png'))
        }
      } catch {
        setPreviewUri('')
      }
    }, 120)
    return () => window.clearTimeout(timer)
  }, [dimensions, label, format, background, foreground])

  async function downloadPlaceholder(): Promise<void> {
    if (busy) return
    clearOutcomes()
    if (dimensions === null) {
      setError(`Width and height must be whole numbers from ${MIN_SIZE} to ${MAX_SIZE} pixels.`)
      return
    }
    setBusy(true)
    try {
      const name = `placeholder-${dimensions.width}x${dimensions.height}.${format}`
      const blob =
        format === 'svg'
          ? new Blob([buildSvg(dimensions, label, background, foreground)], { type: 'image/svg+xml;charset=utf-8' })
          : await (async () => {
              const canvas = document.createElement('canvas')
              drawPng(canvas, dimensions, label, background, foreground)
              return canvasToBlob(canvas, 'image/png')
            })()
      downloadBlob(blob, name)
      setSavedLine(`Saved — ${name} · ${formatBytes(blob.size)}`)
    } catch {
      setError('Could not render the placeholder in this browser — try smaller dimensions.')
    } finally {
      setBusy(false)
    }
  }

  function reset(): void {
    if (busy) return
    setWidthText(String(DEFAULT_DIMENSIONS.width))
    setHeightText(String(DEFAULT_DIMENSIONS.height))
    setLabelText('')
    setFormat('png')
    setBackground(DEFAULT_BACKGROUND)
    setForeground(DEFAULT_FOREGROUND)
    clearOutcomes()
  }

  return (
    <ToolLayout slug="placeholder-generator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Width (px)"
            value={widthText}
            onChange={(value) => {
              setWidthText(value)
              clearOutcomes()
            }}
            placeholder="600"
            hint={`Whole number from ${MIN_SIZE} to ${MAX_SIZE}.`}
          />
          <TextField
            label="Height (px)"
            value={heightText}
            onChange={(value) => {
              setHeightText(value)
              clearOutcomes()
            }}
            placeholder="400"
            hint={`Whole number from ${MIN_SIZE} to ${MAX_SIZE}.`}
          />
        </div>

        <div className="mt-4 w-full sm:w-80">
          <TextField
            label="Label (optional)"
            value={labelText}
            onChange={(value) => {
              setLabelText(value)
              clearOutcomes()
            }}
            placeholder="Defaults to width × height"
            hint={`Empty label shows the size, e.g. ${dimensions === null ? '600×400' : `${dimensions.width}×${dimensions.height}`}.`}
          />
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <SegmentedControl
            label="Format"
            value={format}
            onChange={(value) => {
              setFormat(value)
              clearOutcomes()
            }}
            options={FORMAT_OPTIONS}
          />
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Background</span>
            <input
              type="color"
              value={background}
              onChange={(event) => setBackground(event.target.value)}
              aria-label="Background color"
              className="h-11 w-full cursor-pointer rounded-[10px] border border-line bg-soft p-1"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Foreground</span>
            <input
              type="color"
              value={foreground}
              onChange={(event) => setForeground(event.target.value)}
              aria-label="Foreground color"
              className="h-11 w-full cursor-pointer rounded-[10px] border border-line bg-soft p-1"
            />
          </label>
        </div>

        {dimensions !== null && previewUri !== '' ? (
          <div className="mt-5 flex justify-center rounded-[12px] bg-soft p-3">
            <img src={previewUri} alt="Placeholder preview" className="max-h-[320px] w-auto max-w-full rounded-[8px]" />
          </div>
        ) : (
          <div className="mt-5 rounded-[12px] bg-soft p-8 text-center text-sm text-muted">
            Enter a valid width and height to see a live preview of the placeholder.
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void downloadPlaceholder()} disabled={busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
            Download placeholder
          </button>
          <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" aria-live="polite" className="mt-4">
          {error !== null ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : savedLine !== '' ? (
            <p className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
              {savedLine}
            </p>
          ) : (
            <p className="text-sm text-muted">
              Placeholders are generated locally in your browser — your images are never uploaded.
            </p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
