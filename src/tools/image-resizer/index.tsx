import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, Loader2, Lock, LockOpen, RefreshCw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { canvasToBlob, drawToCanvas, loadImage } from '../../lib/imageTools'

type Scale = '25' | '50' | '75' | '100' | 'custom'

const SCALE_OPTIONS: { value: Scale; label: string }[] = [
  { value: '25', label: '25%' },
  { value: '50', label: '50%' },
  { value: '75', label: '75%' },
  { value: '100', label: '100%' },
  { value: 'custom', label: 'Custom' },
]

const PRESETS: { label: string; width: number; height: number }[] = [
  { label: 'Instagram 1080 × 1080', width: 1080, height: 1080 },
  { label: 'Story 1080 × 1920', width: 1080, height: 1920 },
  { label: 'YouTube thumb 1280 × 720', width: 1280, height: 720 },
  { label: 'HD 1920 × 1080', width: 1920, height: 1080 },
]

const MAX_DIMENSION = 10000
const DIMENSION_PATTERN = /^\d{1,5}$/

function parseDimension(value: string): number {
  return DIMENSION_PATTERN.test(value.trim()) ? Number.parseInt(value, 10) : Number.NaN
}

function scaledSize(width: number, height: number, percent: number): { width: number; height: number } {
  return { width: Math.max(1, Math.round((width * percent) / 100)), height: Math.max(1, Math.round((height * percent) / 100)) }
}

export default function ImageResizerPage() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [natural, setNatural] = useState({ width: 0, height: 0 })
  const [scale, setScale] = useState<Scale>('100')
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  const [locked, setLocked] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const previewUrlRef = useRef('')
  const requestTokenRef = useRef(0)

  useEffect(
    () => () => {
      if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
    },
    [],
  )

  async function handleSelect(incoming: File[]) {
    const picked = incoming[0]
    if (picked === undefined) return
    const token = requestTokenRef.current + 1
    requestTokenRef.current = token
    setError('')
    try {
      const image = await loadImage(picked)
      if (requestTokenRef.current !== token) return
      const url = URL.createObjectURL(picked)
      if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = url
      setFile(picked)
      setPreviewUrl(url)
      setNatural({ width: image.naturalWidth, height: image.naturalHeight })
      setWidth(String(image.naturalWidth))
      setHeight(String(image.naturalHeight))
      setScale('100')
      setLocked(true)
    } catch (decodeError) {
      if (requestTokenRef.current !== token) return
      setFile(null)
      setPreviewUrl('')
      setNatural({ width: 0, height: 0 })
      setWidth('')
      setHeight('')
      setError(decodeError instanceof Error ? decodeError.message : 'Could not decode this image.')
    }
  }

  function reset() {
    requestTokenRef.current += 1
    if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = ''
    setFile(null)
    setPreviewUrl('')
    setNatural({ width: 0, height: 0 })
    setScale('100')
    setWidth('')
    setHeight('')
    setLocked(true)
    setBusy(false)
    setError('')
  }

  function handleWidthChange(value: string) {
    setWidth(value)
    if (!locked || natural.width === 0) return
    const parsed = parseDimension(value)
    if (Number.isFinite(parsed) && parsed >= 1) {
      setHeight(String(Math.max(1, Math.round((parsed * natural.height) / natural.width))))
    }
  }

  function handleHeightChange(value: string) {
    setHeight(value)
    if (!locked || natural.height === 0) return
    const parsed = parseDimension(value)
    if (Number.isFinite(parsed) && parsed >= 1) {
      setWidth(String(Math.max(1, Math.round((parsed * natural.width) / natural.height))))
    }
  }

  function applyPreset(preset: (typeof PRESETS)[number]) {
    setScale('custom')
    setLocked(false)
    setWidth(String(preset.width))
    setHeight(String(preset.height))
  }

  const parsedWidth = parseDimension(width)
  const parsedHeight = parseDimension(height)
  const customValid =
    Number.isFinite(parsedWidth) &&
    parsedWidth >= 1 &&
    parsedWidth <= MAX_DIMENSION &&
    Number.isFinite(parsedHeight) &&
    parsedHeight >= 1 &&
    parsedHeight <= MAX_DIMENSION
  const percent = scale === 'custom' ? null : Number.parseInt(scale, 10)
  const target = percent !== null ? scaledSize(natural.width, natural.height, percent) : { width: parsedWidth, height: parsedHeight }
  const dimsValid = percent !== null ? natural.width > 0 : customValid
  const ready = file !== null && dimsValid && !busy

  async function resizeAndDownload() {
    if (file === null || !dimsValid || busy) return
    const token = requestTokenRef.current
    setBusy(true)
    try {
      const image = await loadImage(file)
      if (requestTokenRef.current !== token) return
      const canvas = drawToCanvas(image, target.width, target.height)
      const keepJpeg = file.type === 'image/jpeg'
      const blob = keepJpeg ? await canvasToBlob(canvas, 'image/jpeg', 0.92) : await canvasToBlob(canvas, 'image/png')
      if (requestTokenRef.current !== token) return
      downloadBlob(blob, `${baseName(file.name)}-resized.${keepJpeg ? 'jpg' : 'png'}`)
    } catch (resizeError) {
      if (requestTokenRef.current === token) setError(resizeError instanceof Error ? resizeError.message : 'Resize failed.')
    } finally {
      if (requestTokenRef.current === token) setBusy(false)
    }
  }

  return (
    <ToolLayout slug="image-resizer" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept="image/*" title="Drop an image here" hint="JPG, PNG, WebP and more" onSelect={(files) => void handleSelect(files)} />

        {error !== '' ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-danger">
            {error}
          </p>
        ) : null}

        {file !== null && previewUrl !== '' ? (
          <>
            <div className="mt-4 flex justify-center rounded-[12px] border border-line bg-soft p-4">
              <img src={previewUrl} alt={file.name} className="max-h-[320px] w-auto max-w-full rounded-[8px]" />
            </div>
            <p className="mt-2 text-xs text-muted">
              {file.name} · {formatBytes(file.size)} · {natural.width} × {natural.height} px
            </p>

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <SegmentedControl label="Scale" value={scale} onChange={setScale} options={SCALE_OPTIONS} />
              {scale === 'custom' ? (
                <div className="flex items-end gap-3">
                  <div className="w-32">
                    <TextField label="Width (px)" value={width} onChange={handleWidthChange} />
                  </div>
                  <div className="w-32">
                    <TextField label="Height (px)" value={height} onChange={handleHeightChange} />
                  </div>
                  <button
                    type="button"
                    aria-pressed={locked}
                    aria-label={locked ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
                    title={locked ? 'Unlock aspect ratio' : 'Lock aspect ratio'}
                    onClick={() => setLocked((value) => !value)}
                    className={`grid size-11 shrink-0 place-items-center rounded-[10px] border border-line bg-surface transition-colors hover:border-accent ${
                      locked ? 'text-accent' : 'text-muted hover:text-accent'
                    }`}
                  >
                    {locked ? <Lock size={16} aria-hidden="true" /> : <LockOpen size={16} aria-hidden="true" />}
                  </button>
                </div>
              ) : null}
            </div>
            {scale === 'custom' && !customValid ? (
              <p className="mt-2 text-xs text-danger">Enter whole pixel values between 1 and {MAX_DIMENSION}.</p>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="min-h-9 rounded-[10px] border border-line bg-surface px-3 text-sm font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => void resizeAndDownload()} disabled={!ready} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <ArrowDownToLine size={16} aria-hidden="true" />}
                {busy ? 'Resizing…' : 'Resize & download'}
              </button>
              <button type="button" onClick={reset} disabled={busy || file === null} className={secondaryButton}>
                <RefreshCw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
            <p className="mt-2 text-xs text-muted">
              JPG input stays JPG, every other image downloads as PNG — resizing happens on your device.
            </p>

            {dimsValid ? (
              <div data-result className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
                <span className="text-muted">
                  {natural.width} × {natural.height} px
                </span>
                <span className="text-muted"> → </span>
                <span className="font-semibold text-ink">
                  {target.width} × {target.height} px
                </span>
                {percent !== null ? <span className="text-muted"> · {percent}%</span> : null}
              </div>
            ) : null}
          </>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
