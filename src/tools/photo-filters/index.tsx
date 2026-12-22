import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, Loader2, RefreshCw, SlidersHorizontal, Sparkles } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { canvasToBlob, loadImage } from '../../lib/imageTools'

interface Adjustments {
  brightness: number
  contrast: number
  saturation: number
  grayscale: number
  sepia: number
  blur: number
  hue: number
}

type AdjustmentKey = keyof Adjustments

interface Preset {
  name: string
  values: Partial<Adjustments>
}

interface SliderSpec {
  key: AdjustmentKey
  label: string
  min: number
  max: number
  readout: string
  summary: string
}

const DEFAULT_ADJUSTMENTS: Adjustments = { brightness: 100, contrast: 100, saturation: 100, grayscale: 0, sepia: 0, blur: 0, hue: 0 }

const ADJUSTMENT_KEYS = Object.keys(DEFAULT_ADJUSTMENTS) as AdjustmentKey[]

const SLIDERS: SliderSpec[] = [
  { key: 'brightness', label: 'Brightness', min: 0, max: 200, readout: '%', summary: '%' },
  { key: 'contrast', label: 'Contrast', min: 0, max: 200, readout: '%', summary: '%' },
  { key: 'saturation', label: 'Saturation', min: 0, max: 200, readout: '%', summary: '%' },
  { key: 'grayscale', label: 'Grayscale', min: 0, max: 100, readout: '%', summary: '%' },
  { key: 'sepia', label: 'Sepia', min: 0, max: 100, readout: '%', summary: '%' },
  { key: 'blur', label: 'Blur', min: 0, max: 20, readout: ' px', summary: 'px' },
  { key: 'hue', label: 'Hue', min: -180, max: 180, readout: '°', summary: 'deg' },
]

const PRESETS: Preset[] = [
  { name: 'Original', values: {} },
  { name: 'Vivid', values: { saturation: 140, contrast: 110 } },
  { name: 'Noir', values: { grayscale: 100, contrast: 115 } },
  { name: 'Sepia', values: { sepia: 85 } },
  { name: 'Cool', values: { hue: -25, saturation: 115 } },
  { name: 'Warm', values: { hue: 18, saturation: 115 } },
]

const FILTER_UNSUPPORTED_ERROR = 'Your browser does not support live canvas filters — try Chrome, Edge or Firefox.'

const MAX_PREVIEW_EDGE = 1600

function buildFilterString(a: Adjustments): string {
  return `brightness(${a.brightness}%) contrast(${a.contrast}%) saturate(${a.saturation}%) grayscale(${a.grayscale}%) sepia(${a.sepia}%) blur(${a.blur}px) hue-rotate(${a.hue}deg)`
}

function buildSummary(a: Adjustments): string {
  const parts = SLIDERS.filter((slider) => a[slider.key] !== DEFAULT_ADJUSTMENTS[slider.key]).map(
    (slider) => `${slider.key} ${a[slider.key]}${slider.summary}`,
  )
  return parts.length > 0 ? parts.join(', ') : 'no adjustments'
}

function matchesPreset(current: Adjustments, values: Partial<Adjustments>): boolean {
  return ADJUSTMENT_KEYS.every((key) => current[key] === (values[key] ?? DEFAULT_ADJUSTMENTS[key]))
}

function FilterSlider({ slider, value, onChange }: { slider: SliderSpec; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-sm font-semibold">
        {slider.label}
        <span className="font-mono text-xs font-semibold text-muted">
          {value}
          {slider.readout}
        </span>
      </span>
      <input
        type="range"
        min={slider.min}
        max={slider.max}
        value={value}
        aria-label={`${slider.label} adjustment`}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-accent"
      />
    </label>
  )
}

export default function PhotoFiltersPage() {
  const [file, setFile] = useState<File | null>(null)
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [adjustments, setAdjustments] = useState<Adjustments>(DEFAULT_ADJUSTMENTS)
  const [filtersSupported, setFiltersSupported] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const requestTokenRef = useRef(0)

  const filterString = buildFilterString(adjustments)
  const filterSummary = buildSummary(adjustments)
  const activePresetName = PRESETS.find((preset) => matchesPreset(adjustments, preset.values))?.name ?? null

  useEffect(() => {
    const canvas = previewCanvasRef.current
    if (canvas === null || image === null) return
    const scale = Math.min(1, MAX_PREVIEW_EDGE / Math.max(image.naturalWidth, image.naturalHeight))
    const width = Math.max(1, Math.round(image.naturalWidth * scale))
    const height = Math.max(1, Math.round(image.naturalHeight * scale))
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (context === null) return
    if (filtersSupported) context.filter = filterString
    context.drawImage(image, 0, 0, width, height)
  }, [adjustments, filterString, filtersSupported, image])

  async function handleSelect(incoming: File[]) {
    const next = incoming[0]
    if (next === undefined) return
    requestTokenRef.current += 1
    const token = requestTokenRef.current
    setError('')
    try {
      const decoded = await loadImage(next)
      if (requestTokenRef.current !== token) return
      const probe = document.createElement('canvas').getContext('2d')
      const supported = probe !== null && 'filter' in probe
      setFiltersSupported(supported)
      setImage(decoded)
      setFile(next)
      setAdjustments({ ...DEFAULT_ADJUSTMENTS })
      if (!supported) setError(FILTER_UNSUPPORTED_ERROR)
    } catch (loadError) {
      if (requestTokenRef.current !== token) return
      setImage(null)
      setFile(null)
      setAdjustments({ ...DEFAULT_ADJUSTMENTS })
      setError(loadError instanceof Error ? loadError.message : 'Could not decode this image.')
    }
  }

  function applyPreset(preset: Preset) {
    setAdjustments({ ...DEFAULT_ADJUSTMENTS, ...preset.values })
  }

  function updateAdjustment(key: AdjustmentKey, value: number) {
    setAdjustments((current) => {
      const next: Adjustments = { ...current }
      next[key] = value
      return next
    })
  }

  function reset() {
    requestTokenRef.current += 1
    setImage(null)
    setFile(null)
    setAdjustments({ ...DEFAULT_ADJUSTMENTS })
    setFiltersSupported(true)
    setBusy(false)
    setError('')
  }

  async function downloadPng() {
    if (file === null || image === null || busy || !filtersSupported) return
    const token = requestTokenRef.current
    setBusy(true)
    try {
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('Canvas export failed.')
      context.filter = filterString
      context.drawImage(image, 0, 0)
      const blob = await canvasToBlob(canvas, 'image/png')
      if (requestTokenRef.current !== token) return
      downloadBlob(blob, `${baseName(file.name)}-edited.png`)
    } catch (downloadError) {
      if (requestTokenRef.current === token) {
        setError(downloadError instanceof Error ? downloadError.message : 'Export failed.')
      }
    } finally {
      if (requestTokenRef.current === token) setBusy(false)
    }
  }

  return (
    <ToolLayout slug="photo-filters" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept="image/*" title="Drop an image here" hint="JPG, PNG, WebP and more" onSelect={(files) => void handleSelect(files)} />

        {file !== null && image !== null ? (
          <>
            <figure className="mt-4 flex flex-col items-center rounded-[12px] border border-line bg-soft p-4">
              <canvas
                ref={previewCanvasRef}
                role="img"
                aria-label="Live filtered preview"
                className="max-w-full rounded-[8px] border border-line bg-surface"
              />
              <figcaption className="mt-2 text-xs text-muted">
                {file.name} · {formatBytes(file.size)} · {image.naturalWidth} × {image.naturalHeight} px
              </figcaption>
            </figure>

            <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-ink">
              <SlidersHorizontal size={15} aria-hidden="true" /> Adjustments
            </p>
            <div className="mt-2 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {SLIDERS.map((slider) => (
                <FilterSlider
                  key={slider.key}
                  slider={slider}
                  value={adjustments[slider.key]}
                  onChange={(value) => updateAdjustment(slider.key, value)}
                />
              ))}
            </div>

            <p className="mt-5 flex items-center gap-2 text-sm font-semibold text-ink">
              <Sparkles size={15} aria-hidden="true" /> Presets
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESETS.map((preset) => {
                const active = preset.name === activePresetName
                return (
                  <button
                    key={preset.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => applyPreset(preset)}
                    className={
                      active
                        ? 'inline-flex min-h-9 items-center rounded-[10px] border border-accent bg-surface px-3 text-xs font-semibold text-accent transition-colors'
                        : 'inline-flex min-h-9 items-center rounded-[10px] border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent'
                    }
                  >
                    {preset.name}
                  </button>
                )
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => void downloadPng()} disabled={busy || !filtersSupported} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <ArrowDownToLine size={16} aria-hidden="true" />}
                {busy ? 'Exporting…' : 'Download PNG'}
              </button>
              <button type="button" onClick={reset} className={secondaryButton}>
                <RefreshCw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
            <p className="mt-2 text-xs text-muted">Processed locally in your browser — the image never leaves your device.</p>
          </>
        ) : null}

        {file !== null || error !== '' ? (
          <div data-result aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
            {error !== '' ? (
              <p role="alert" className="font-semibold text-danger">
                {error}
              </p>
            ) : image !== null ? (
              <p>
                <span className="text-muted">Ready — </span>
                <span className="font-semibold text-ink">
                  {image.naturalWidth} × {image.naturalHeight} px
                </span>
                <span className="text-muted"> · </span>
                <span className="font-mono text-xs">{filterSummary}</span>
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
