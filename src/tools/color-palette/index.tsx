import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Loader2, Palette, RefreshCw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { formatBytes } from '../../lib/files'
import { drawToCanvas, loadImage } from '../../lib/imageTools'

interface PaletteColor {
  hex: string
  count: number
}

interface Bucket {
  count: number
  red: number
  green: number
  blue: number
}

const PALETTE_COUNT = 8
/** Downscale target: a small canvas makes bucketing instant even for huge photos. */
const SAMPLE_EDGE = 96
/** Ignore nearly transparent pixels so the palette reflects visible colors. */
const ALPHA_THRESHOLD = 128

function toHex(red: number, green: number, blue: number): string {
  return `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}

/** Buckets pixels into 4 bits per channel (16 levels each), then averages each top bucket. */
function extractPalette(image: HTMLImageElement): PaletteColor[] {
  const scale = Math.min(1, SAMPLE_EDGE / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = drawToCanvas(image, image.naturalWidth * scale, image.naturalHeight * scale)
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Canvas 2D context unavailable.')
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
  const buckets = new Map<number, Bucket>()
  for (let index = 0; index < data.length; index += 4) {
    if (data[index + 3] < ALPHA_THRESHOLD) continue
    const red = data[index]
    const green = data[index + 1]
    const blue = data[index + 2]
    const key = ((red >> 4) << 8) | ((green >> 4) << 4) | (blue >> 4)
    const bucket = buckets.get(key)
    if (bucket) {
      bucket.count += 1
      bucket.red += red
      bucket.green += green
      bucket.blue += blue
    } else {
      buckets.set(key, { count: 1, red, green, blue })
    }
  }
  return Array.from(buckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, PALETTE_COUNT)
    .map((bucket) => ({
      hex: toHex(Math.round(bucket.red / bucket.count), Math.round(bucket.green / bucket.count), Math.round(bucket.blue / bucket.count)),
      count: bucket.count,
    }))
}

export default function ColorPalettePage() {
  const [file, setFile] = useState<File | null>(null)
  const [dims, setDims] = useState({ width: 0, height: 0 })
  const [colors, setColors] = useState<PaletteColor[]>([])
  const [busy, setBusy] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [error, setError] = useState('')
  const requestTokenRef = useRef(0)
  const copiedTimerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current)
    },
    [],
  )

  async function handleSelect(incoming: File[]) {
    const next = incoming[0]
    if (next === undefined) return
    requestTokenRef.current += 1
    const token = requestTokenRef.current
    setBusy(true)
    setError('')
    setCopiedKey(null)
    try {
      const image = await loadImage(next)
      if (requestTokenRef.current !== token) return
      const palette = extractPalette(image)
      if (requestTokenRef.current !== token) return
      if (palette.length === 0) throw new Error('No visible pixels found in this image.')
      setFile(next)
      setDims({ width: image.naturalWidth, height: image.naturalHeight })
      setColors(palette)
    } catch (extractError) {
      if (requestTokenRef.current !== token) return
      setFile(null)
      setDims({ width: 0, height: 0 })
      setColors([])
      setError(extractError instanceof Error ? extractError.message : 'Could not decode this image.')
    } finally {
      if (requestTokenRef.current === token) setBusy(false)
    }
  }

  function reset() {
    requestTokenRef.current += 1
    setFile(null)
    setDims({ width: 0, height: 0 })
    setColors([])
    setBusy(false)
    setCopiedKey(null)
    setError('')
  }

  async function copyText(value: string, key: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current)
      copiedTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1500)
    } catch {
      setError('Copy failed — your browser blocked clipboard access.')
    }
  }

  const [first] = colors
  const resultText =
    first === undefined
      ? ''
      : colors.length > 1
        ? `Palette ready — ${first.hex} and ${colors.length - 1} more`
        : `Palette ready — ${first.hex}`

  return (
    <ToolLayout slug="color-palette" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept="image/*" title="Drop an image here" hint="JPG, PNG, WebP and more" onSelect={(files) => void handleSelect(files)} />

        {error !== '' ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-danger">
            {error}
          </p>
        ) : null}

        {busy ? (
          <p className="mt-3 flex items-center gap-2 text-sm text-muted">
            <Loader2 size={15} className="animate-spin" aria-hidden="true" /> Extracting palette…
          </p>
        ) : null}

        {colors.length > 0 && first !== undefined ? (
          <>
            <p className="mt-2 text-xs text-muted">
              {file?.name} · {formatBytes(file?.size ?? 0)} · {dims.width} × {dims.height} px
            </p>

            <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-ink">
              <Palette size={15} aria-hidden="true" /> Dominant colors
            </p>
            <div data-result className="mt-2 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm font-semibold text-ink">
              {resultText}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {colors.map((color, index) => (
                <div key={`${color.hex}-${index}`} className="rounded-[12px] border border-line bg-soft p-2">
                  <div aria-hidden="true" className="h-16 rounded-[8px] border border-line" style={{ backgroundColor: color.hex }} />
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate font-mono text-xs font-semibold text-ink">{color.hex}</span>
                    <button
                      type="button"
                      aria-label={`Copy ${color.hex}`}
                      onClick={() => void copyText(color.hex, String(index))}
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-line bg-surface text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      {copiedKey === String(index) ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                aria-label="Copy all palette colors"
                onClick={() => void copyText(colors.map((color) => color.hex).join('\n'), 'all')}
                disabled={colors.length === 0}
                className={primaryButton}
              >
                {copiedKey === 'all' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                {copiedKey === 'all' ? 'Copied!' : 'Copy all'}
              </button>
              <button type="button" onClick={reset} disabled={file === null || busy} className={secondaryButton}>
                <RefreshCw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
            <p className="mt-2 text-xs text-muted">Colors are computed on your device — the image is never uploaded or stored.</p>
          </>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
