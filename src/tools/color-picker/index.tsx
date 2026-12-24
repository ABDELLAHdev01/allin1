import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, PointerEvent } from 'react'
import { Check, Copy, Pipette, RefreshCw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { formatBytes } from '../../lib/files'
import { loadImage } from '../../lib/imageTools'

type CopyField = 'hex' | 'rgb' | 'hsl'

interface PickedColor {
  hex: string
  rgb: string
  hsl: string
}

/** Cap the canvas edge so huge photos stay responsive; clicks scale back to source pixels. */
const MAX_CANVAS_EDGE = 2048

function toHex(red: number, green: number, blue: number): string {
  return `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}

function rgbToHsl(red: number, green: number, blue: number): string {
  const r = red / 255
  const g = green / 255
  const b = blue / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const lightness = (max + min) / 2
  let hue = 0
  let saturation = 0
  if (max !== min) {
    const delta = max - min
    saturation = delta / (1 - Math.abs(2 * lightness - 1))
    if (max === r) hue = ((g - b) / delta) % 6
    else if (max === g) hue = (b - r) / delta + 2
    else hue = (r - g) / delta + 4
    hue *= 60
    if (hue < 0) hue += 360
  }
  return `hsl(${Math.round(hue)}, ${Math.round(saturation * 100)}%, ${Math.round(lightness * 100)}%)`
}

function describeColor(red: number, green: number, blue: number): PickedColor {
  return {
    hex: toHex(red, green, blue),
    rgb: `rgb(${red}, ${green}, ${blue})`,
    hsl: rgbToHsl(red, green, blue),
  }
}

const READOUTS: { field: CopyField; label: string; value: (color: PickedColor) => string }[] = [
  { field: 'hex', label: 'HEX', value: (color) => color.hex },
  { field: 'rgb', label: 'RGB', value: (color) => color.rgb },
  { field: 'hsl', label: 'HSL', value: (color) => color.hsl },
]

export default function ColorPickerPage() {
  const [file, setFile] = useState<File | null>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [picked, setPicked] = useState<PickedColor | null>(null)
  const [hover, setHover] = useState<{ color: PickedColor; x: number; y: number } | null>(null)
  const [copied, setCopied] = useState<CopyField | null>(null)
  const [error, setError] = useState('')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const requestTokenRef = useRef(0)
  const copiedTimerRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current)
    },
    [],
  )

  // Paint the decoded image into the visible canvas whenever a new file is chosen.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !image) return
    const scale = Math.min(1, MAX_CANVAS_EDGE / Math.max(image.naturalWidth, image.naturalHeight))
    const width = Math.max(1, Math.round(image.naturalWidth * scale))
    const height = Math.max(1, Math.round(image.naturalHeight * scale))
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) return
    context.drawImage(image, 0, 0, width, height)
  }, [image])

  function readPixelAt(clientX: number, clientY: number): PickedColor | null {
    const canvas = canvasRef.current
    if (!canvas || canvas.width === 0 || canvas.height === 0) return null
    const rect = canvas.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return null
    const x = Math.floor(((clientX - rect.left) / rect.width) * canvas.width)
    const y = Math.floor(((clientY - rect.top) / rect.height) * canvas.height)
    if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return null
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) return null
    const pixel = context.getImageData(x, y, 1, 1).data
    return describeColor(pixel[0], pixel[1], pixel[2])
  }

  async function handleSelect(incoming: File[]) {
    const next = incoming[0]
    if (next === undefined) return
    requestTokenRef.current += 1
    const token = requestTokenRef.current
    setError('')
    try {
      const decoded = await loadImage(next)
      if (requestTokenRef.current !== token) return
      setImage(decoded)
      setFile(next)
      setPicked(null)
      setHover(null)
      setCopied(null)
    } catch (loadError) {
      if (requestTokenRef.current !== token) return
      setImage(null)
      setFile(null)
      setPicked(null)
      setHover(null)
      setCopied(null)
      setError(loadError instanceof Error ? loadError.message : 'Could not decode this image.')
    }
  }

  function reset() {
    requestTokenRef.current += 1
    setImage(null)
    setFile(null)
    setPicked(null)
    setHover(null)
    setCopied(null)
    setError('')
  }

  function handlePick(event: MouseEvent<HTMLCanvasElement>) {
    const color = readPixelAt(event.clientX, event.clientY)
    if (color) {
      setPicked(color)
      setCopied(null)
    }
  }

  function handleHover(event: PointerEvent<HTMLCanvasElement>) {
    const color = readPixelAt(event.clientX, event.clientY)
    if (!color) {
      setHover(null)
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    setHover({ color, x: event.clientX - rect.left, y: event.clientY - rect.top })
  }

  async function copyValue(value: string, field: CopyField) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(field)
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current)
      copiedTimerRef.current = window.setTimeout(() => setCopied(null), 1500)
    } catch {
      setError('Copy failed — your browser blocked clipboard access.')
    }
  }

  return (
    <ToolLayout slug="color-picker" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept="image/*" title="Drop an image here" hint="JPG, PNG, WebP and more" onSelect={(files) => void handleSelect(files)} />

        {error !== '' ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-danger">
            {error}
          </p>
        ) : null}

        {file !== null && image !== null ? (
          <>
            <p className="mt-2 text-xs text-muted">
              {file.name} · {formatBytes(file.size)} · {image.naturalWidth} × {image.naturalHeight} px
            </p>

            <div className="mt-4 flex justify-center rounded-[12px] border border-line bg-soft p-4">
              <div className="relative">
                <canvas
                  ref={canvasRef}
                  role="img"
                  aria-label="Loaded image, click anywhere on it to sample the pixel color"
                  onClick={handlePick}
                  onPointerMove={handleHover}
                  onPointerLeave={() => setHover(null)}
                  className="block h-auto max-h-[420px] w-auto max-w-full cursor-crosshair"
                />
                {hover !== null ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute z-10 flex -translate-x-1/2 -translate-y-[130%] items-center gap-2 rounded-[8px] border border-line bg-surface px-2 py-1 shadow-sm"
                    style={{ left: hover.x, top: hover.y }}
                  >
                    <span className="size-4 rounded-[4px] border border-line" style={{ backgroundColor: hover.color.hex }} />
                    <span className="font-mono text-xs font-semibold text-ink">{hover.color.hex}</span>
                  </div>
                ) : null}
              </div>
            </div>

            <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-ink">
              <Pipette size={15} aria-hidden="true" /> Picked color
            </p>
            <div data-result className="mt-2 flex items-center gap-3 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
              {picked ? (
                <>
                  <span aria-hidden="true" className="size-8 shrink-0 rounded-[8px] border border-line" style={{ backgroundColor: picked.hex }} />
                  <span className="font-mono font-semibold text-ink">{picked.hex}</span>
                </>
              ) : (
                <span className="text-muted">Click the image to pick a color</span>
              )}
            </div>

            {picked ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {READOUTS.map((readout) => {
                  const value = readout.value(picked)
                  const isCopied = copied === readout.field
                  return (
                    <div key={readout.field} className="rounded-[12px] border border-line bg-soft px-4 py-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{readout.label}</p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="min-w-0 truncate font-mono text-sm font-semibold text-ink">{value}</span>
                        <button
                          type="button"
                          aria-label={`Copy ${readout.label} value`}
                          onClick={() => void copyValue(value, readout.field)}
                          className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-[10px] border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
                        >
                          {isCopied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                          {isCopied ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="mt-2 text-xs text-muted">Hover for an eyedropper preview, then click to lock the color in.</p>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                aria-label="Copy HEX color to clipboard"
                onClick={() => picked && void copyValue(picked.hex, 'hex')}
                disabled={!picked}
                className={primaryButton}
              >
                {copied === 'hex' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                {copied === 'hex' ? 'Copied!' : 'Copy HEX'}
              </button>
              <button type="button" onClick={reset} disabled={file === null} className={secondaryButton}>
                <RefreshCw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
            <p className="mt-2 text-xs text-muted">Pixels are read locally in your browser — the image never leaves your device.</p>
          </>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
