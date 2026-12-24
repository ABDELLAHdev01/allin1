import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { ArrowDownToLine, Crop, Loader2, RefreshCw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { canvasToBlob, loadImage } from '../../lib/imageTools'

type Ratio = 'free' | '1:1' | '4:3' | '16:9' | '9:16'

const RATIO_OPTIONS: { value: Ratio; label: string }[] = [
  { value: 'free', label: 'Free' },
  { value: '1:1', label: '1:1' },
  { value: '4:3', label: '4:3' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
]

const RATIO_VALUES: Partial<Record<Ratio, number>> = {
  '1:1': 1,
  '4:3': 4 / 3,
  '16:9': 16 / 9,
  '9:16': 9 / 16,
}

const PREVIEW_MAX_WIDTH = 640
const PREVIEW_MAX_HEIGHT = 400

const PIXEL_PATTERN = /^\d+$/

interface CropRect {
  x: number
  y: number
  width: number
  height: number
}

function parsePixel(value: string): number {
  const trimmed = value.trim()
  return PIXEL_PATTERN.test(trimmed) ? Number.parseInt(trimmed, 10) : Number.NaN
}

function clampInt(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** Largest crop with the chosen ratio, centered inside the image bounds. */
function centeredCrop(width: number, height: number, ratio: Ratio): CropRect {
  if (ratio === 'free' || width < 1 || height < 1) return { x: 0, y: 0, width, height }
  const ratioValue = RATIO_VALUES[ratio] ?? 1
  let cropWidth = width
  let cropHeight = Math.round(cropWidth / ratioValue)
  if (cropHeight > height) {
    cropHeight = height
    cropWidth = Math.round(cropHeight * ratioValue)
  }
  cropWidth = clampInt(cropWidth, 1, width)
  cropHeight = clampInt(cropHeight, 1, height)
  return {
    x: Math.floor((width - cropWidth) / 2),
    y: Math.floor((height - cropHeight) / 2),
    width: cropWidth,
    height: cropHeight,
  }
}

function CropField({ label, value, onChange, ariaLabel }: { label: string; value: string; onChange: (value: string) => void; ariaLabel: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <input
        type="text"
        inputMode="numeric"
        value={value}
        aria-label={ariaLabel}
        onChange={(event) => onChange(event.target.value)}
        spellCheck={false}
        autoComplete="off"
        className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent"
      />
    </label>
  )
}

export default function ImageCropperPage() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [natural, setNatural] = useState({ width: 0, height: 0 })
  const [ratio, setRatio] = useState<Ratio>('free')
  const [cropX, setCropX] = useState('')
  const [cropY, setCropY] = useState('')
  const [cropW, setCropW] = useState('')
  const [cropH, setCropH] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const imageRef = useRef<HTMLImageElement | null>(null)
  const previewUrlRef = useRef('')
  const requestTokenRef = useRef(0)

  useEffect(
    () => () => {
      if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
    },
    [],
  )

  function setCropRect(rect: CropRect) {
    setCropX(String(rect.x))
    setCropY(String(rect.y))
    setCropW(String(rect.width))
    setCropH(String(rect.height))
  }

  function handleSelect(incoming: File) {
    const token = requestTokenRef.current + 1
    requestTokenRef.current = token
    setError('')
    void (async () => {
      try {
        if (!incoming.type.startsWith('image/')) throw new Error('Unsupported file type — choose an image file.')
        const image = await loadImage(incoming)
        if (requestTokenRef.current !== token) return
        const url = URL.createObjectURL(incoming)
        if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = url
        imageRef.current = image
        setFile(incoming)
        setPreviewUrl(url)
        const size = { width: image.naturalWidth, height: image.naturalHeight }
        setNatural(size)
        setCropRect(centeredCrop(size.width, size.height, ratio))
      } catch (loadError) {
        if (requestTokenRef.current !== token) return
        if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = ''
        imageRef.current = null
        setFile(null)
        setPreviewUrl('')
        setNatural({ width: 0, height: 0 })
        setCropX('')
        setCropY('')
        setCropW('')
        setCropH('')
        setError(loadError instanceof Error ? loadError.message : 'Could not decode this image.')
      }
    })()
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0]
    event.target.value = ''
    if (picked !== undefined) handleSelect(picked)
  }

  function reset() {
    requestTokenRef.current += 1
    if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = ''
    imageRef.current = null
    setFile(null)
    setPreviewUrl('')
    setNatural({ width: 0, height: 0 })
    setCropX('')
    setCropY('')
    setCropW('')
    setCropH('')
    setBusy(false)
    setError('')
  }

  function handleRatioChange(next: Ratio) {
    setRatio(next)
    if (natural.width > 0 && natural.height > 0) {
      setCropRect(centeredCrop(natural.width, natural.height, next))
    }
  }

  function handleCropXChange(value: string) {
    setCropX(value)
    const parsed = parsePixel(value)
    if (!Number.isFinite(parsed) || natural.width === 0) return
    const parsedW = parsePixel(cropW)
    const width = Number.isFinite(parsedW) ? clampInt(parsedW, 1, natural.width) : natural.width
    setCropX(String(clampInt(parsed, 0, natural.width - width)))
  }

  function handleCropYChange(value: string) {
    setCropY(value)
    const parsed = parsePixel(value)
    if (!Number.isFinite(parsed) || natural.height === 0) return
    const parsedH = parsePixel(cropH)
    const height = Number.isFinite(parsedH) ? clampInt(parsedH, 1, natural.height) : natural.height
    setCropY(String(clampInt(parsed, 0, natural.height - height)))
  }

  function handleCropWidthChange(value: string) {
    setCropW(value)
    const parsed = parsePixel(value)
    if (!Number.isFinite(parsed) || natural.width === 0) return
    const parsedX = parsePixel(cropX)
    const x = Number.isFinite(parsedX) ? clampInt(parsedX, 0, natural.width - 1) : 0
    const parsedY = parsePixel(cropY)
    const y = Number.isFinite(parsedY) ? clampInt(parsedY, 0, natural.height - 1) : 0
    const maxWidth = natural.width - x
    const maxHeight = natural.height - y
    const ratioValue = RATIO_VALUES[ratio]
    const width = clampInt(parsed, 1, maxWidth)
    const parsedH = parsePixel(cropH)
    if (ratioValue !== undefined) {
      const height = clampInt(Math.round(width / ratioValue), 1, maxHeight)
      const lockedWidth = clampInt(Math.round(height * ratioValue), 1, maxWidth)
      setCropW(String(lockedWidth))
      setCropH(String(height))
    } else {
      setCropW(String(width))
      if (Number.isFinite(parsedH)) setCropH(String(clampInt(parsedH, 1, maxHeight)))
    }
  }

  function handleCropHeightChange(value: string) {
    setCropH(value)
    const parsed = parsePixel(value)
    if (!Number.isFinite(parsed) || natural.height === 0) return
    const parsedX = parsePixel(cropX)
    const x = Number.isFinite(parsedX) ? clampInt(parsedX, 0, natural.width - 1) : 0
    const parsedY = parsePixel(cropY)
    const y = Number.isFinite(parsedY) ? clampInt(parsedY, 0, natural.height - 1) : 0
    const maxWidth = natural.width - x
    const maxHeight = natural.height - y
    const ratioValue = RATIO_VALUES[ratio]
    const height = clampInt(parsed, 1, maxHeight)
    const parsedW = parsePixel(cropW)
    if (ratioValue !== undefined) {
      const width = clampInt(Math.round(height * ratioValue), 1, maxWidth)
      const lockedHeight = clampInt(Math.round(width / ratioValue), 1, maxHeight)
      setCropH(String(lockedHeight))
      setCropW(String(width))
    } else {
      setCropH(String(height))
      if (Number.isFinite(parsedW)) setCropW(String(clampInt(parsedW, 1, maxWidth)))
    }
  }

  const parsedX = parsePixel(cropX)
  const parsedY = parsePixel(cropY)
  const parsedW = parsePixel(cropW)
  const parsedH = parsePixel(cropH)
  const cropValid =
    natural.width > 0 &&
    natural.height > 0 &&
    parsedX >= 0 &&
    parsedY >= 0 &&
    parsedW >= 1 &&
    parsedH >= 1 &&
    parsedX + parsedW <= natural.width &&
    parsedY + parsedH <= natural.height

  useEffect(() => {
    const image = imageRef.current
    const canvas = previewCanvasRef.current
    if (image === null || canvas === null || !cropValid) return
    const scale = Math.min(1, PREVIEW_MAX_WIDTH / parsedW, PREVIEW_MAX_HEIGHT / parsedH)
    const drawWidth = Math.max(1, Math.round(parsedW * scale))
    const drawHeight = Math.max(1, Math.round(parsedH * scale))
    canvas.width = drawWidth
    canvas.height = drawHeight
    const context = canvas.getContext('2d')
    if (context === null) return
    context.clearRect(0, 0, drawWidth, drawHeight)
    context.drawImage(image, parsedX, parsedY, parsedW, parsedH, 0, 0, drawWidth, drawHeight)
  }, [cropValid, parsedX, parsedY, parsedW, parsedH])

  async function downloadCrop() {
    const image = imageRef.current
    if (file === null || image === null || !cropValid || busy) return
    const token = requestTokenRef.current
    setBusy(true)
    try {
      const canvas = document.createElement('canvas')
      canvas.width = parsedW
      canvas.height = parsedH
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('Canvas export failed.')
      context.drawImage(image, parsedX, parsedY, parsedW, parsedH, 0, 0, parsedW, parsedH)
      const blob = await canvasToBlob(canvas, 'image/png')
      if (requestTokenRef.current !== token) return
      downloadBlob(blob, `${baseName(file.name)}-cropped.png`)
    } catch (downloadError) {
      if (requestTokenRef.current === token) {
        setError(downloadError instanceof Error ? downloadError.message : 'Crop export failed.')
      }
    } finally {
      if (requestTokenRef.current === token) setBusy(false)
    }
  }

  return (
    <ToolLayout slug="image-cropper" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          aria-label="Choose an image to crop"
          onChange={handleChange}
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-label="Choose an image to crop"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-line bg-soft px-4 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
          >
            <Crop size={16} aria-hidden="true" /> Choose an image
          </button>
          <span className="text-xs text-muted">JPG, PNG, WebP and more — cropped on your device</span>
        </div>

        {file !== null && previewUrl !== '' ? (
          <>
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <figure className="flex flex-col items-center rounded-[12px] border border-line bg-soft p-4">
                <img src={previewUrl} alt={file.name} className="max-h-[320px] w-auto max-w-full rounded-[8px]" />
                <figcaption className="mt-2 text-xs text-muted">
                  {file.name} · {formatBytes(file.size)} · {natural.width} × {natural.height} px
                </figcaption>
              </figure>
              <figure className="flex flex-col items-center rounded-[12px] border border-line bg-soft p-4">
                <canvas
                  ref={previewCanvasRef}
                  role="img"
                  aria-label="Live crop preview"
                  className="max-w-full rounded-[8px] border border-line bg-surface"
                />
                <figcaption className="mt-2 text-xs text-muted">Crop preview</figcaption>
              </figure>
            </div>

            <div className="mt-5">
              <SegmentedControl label="Aspect ratio" value={ratio} onChange={handleRatioChange} options={RATIO_OPTIONS} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <CropField label="X" value={cropX} onChange={handleCropXChange} ariaLabel="Crop left offset in pixels" />
              <CropField label="Y" value={cropY} onChange={handleCropYChange} ariaLabel="Crop top offset in pixels" />
              <CropField label="Width" value={cropW} onChange={handleCropWidthChange} ariaLabel="Crop width in pixels" />
              <CropField label="Height" value={cropH} onChange={handleCropHeightChange} ariaLabel="Crop height in pixels" />
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => void downloadCrop()} disabled={!cropValid || busy} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <ArrowDownToLine size={16} aria-hidden="true" />}
                {busy ? 'Cropping…' : 'Download crop'}
              </button>
              <button type="button" onClick={reset} className={secondaryButton}>
                <RefreshCw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
            <p className="mt-2 text-xs text-muted">
              The crop downloads as PNG — nothing is uploaded, everything runs in your browser.
            </p>
          </>
        ) : null}

        {file !== null || error !== '' ? (
          <div data-result aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
            {error !== '' ? (
              <p role="alert" className="font-semibold text-danger">
                {error}
              </p>
            ) : !cropValid ? (
              <p className="font-semibold text-danger">Enter whole pixel values that fit inside the image.</p>
            ) : (
              <p>
                <span className="text-muted">Crop ready — </span>
                <span className="font-semibold text-ink">
                  {parsedW} × {parsedH} px
                </span>
              </p>
            )}
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
