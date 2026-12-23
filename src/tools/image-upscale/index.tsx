import { useEffect, useRef, useState } from 'react'
import { FileImage, ImageUpscale, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { canvasToBlob, loadImage } from '../../lib/imageTools'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type Phase = 'idle' | 'busy' | 'ready' | 'error'
type ScaleChoice = '2' | '3' | '4'
type OutputFormat = 'png' | 'jpeg'

interface SourceImage {
  name: string
  image: HTMLImageElement
  width: number
  height: number
  size: number
  previewUrl: string
}

interface UpscaleOutcome {
  name: string
  blob: Blob
  width: number
  height: number
}

const SCALE_OPTIONS: { value: ScaleChoice; label: string }[] = [
  { value: '2', label: '2×' },
  { value: '3', label: '3×' },
  { value: '4', label: '4×' },
]

const OUTPUT_OPTIONS: { value: OutputFormat; label: string }[] = [
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPEG' },
]

const MAX_OUTPUT_SIDE = 8192

function drawSmoothed(
  source: CanvasImageSource,
  width: number,
  height: number,
  background: string | null,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas 2D context unavailable.')
  if (background !== null) {
    context.fillStyle = background
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, 0, 0, canvas.width, canvas.height)
  return canvas
}

/** Upscales in doubling steps so no single bilinear pass exceeds 2× — noticeably sharper than one big stretch. */
function renderUpscaled(image: HTMLImageElement, scale: number, background: string | null): HTMLCanvasElement {
  const targetWidth = Math.max(1, Math.round(image.naturalWidth * scale))
  const targetHeight = Math.max(1, Math.round(image.naturalHeight * scale))
  if (Math.max(targetWidth, targetHeight) > MAX_OUTPUT_SIDE) {
    throw new Error(
      `Output would exceed ${MAX_OUTPUT_SIDE}px on a side — the browser canvas cannot go bigger. Use a smaller image or a lower scale.`,
    )
  }
  let current: CanvasImageSource = image
  let currentWidth = image.naturalWidth
  let currentHeight = image.naturalHeight
  while (currentWidth * 2 < targetWidth) {
    current = drawSmoothed(current, currentWidth * 2, currentHeight * 2, null)
    currentWidth *= 2
    currentHeight *= 2
  }
  return drawSmoothed(current, targetWidth, targetHeight, background)
}

export default function ImageUpscalePage() {
  const [source, setSource] = useState<SourceImage | null>(null)
  const [scale, setScale] = useState<ScaleChoice>('2')
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('png')
  const [phase, setPhase] = useState<Phase>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [outcome, setOutcome] = useState<UpscaleOutcome | null>(null)
  const loadToken = useRef(0)
  const previewUrlRef = useRef<string | null>(null)

  const busy = phase === 'busy'
  const isJpeg = outputFormat === 'jpeg'
  const targetWidth = source !== null ? Math.round(source.width * Number(scale)) : 0
  const targetHeight = source !== null ? Math.round(source.height * Number(scale)) : 0

  useEffect(
    () => () => {
      if (previewUrlRef.current !== null) URL.revokeObjectURL(previewUrlRef.current)
    },
    [],
  )

  async function loadFile(files: File[]): Promise<void> {
    const file = files[0]
    if (file === undefined || busy) return
    const token = loadToken.current + 1
    loadToken.current = token
    if (previewUrlRef.current !== null) URL.revokeObjectURL(previewUrlRef.current)
    const previewUrl = URL.createObjectURL(file)
    previewUrlRef.current = previewUrl
    setOutcome(null)
    setErrorMessage('')
    try {
      const image = await loadImage(file)
      if (loadToken.current !== token) return
      setSource({ name: file.name, image, width: image.naturalWidth, height: image.naturalHeight, size: file.size, previewUrl })
      setPhase('idle')
    } catch (error) {
      if (loadToken.current !== token) return
      URL.revokeObjectURL(previewUrl)
      previewUrlRef.current = null
      setErrorMessage(error instanceof Error ? error.message : 'That image could not be loaded.')
      setPhase('error')
    }
  }

  async function upscaleAndDownload(): Promise<void> {
    if (source === null || busy) return
    setPhase('busy')
    setErrorMessage('')
    try {
      const canvas = renderUpscaled(source.image, Number(scale), isJpeg ? '#ffffff' : null)
      const blob = await canvasToBlob(canvas, isJpeg ? 'image/jpeg' : 'image/png', isJpeg ? 0.92 : undefined)
      const name = `${baseName(source.name)}-upscaled-${scale}x.${isJpeg ? 'jpg' : 'png'}`
      downloadBlob(blob, name)
      setOutcome({ name, blob, width: canvas.width, height: canvas.height })
      setPhase('ready')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Upscaling failed in this browser — try a smaller image.')
      setPhase('error')
    }
  }

  function reset(): void {
    if (busy) return
    loadToken.current += 1
    if (previewUrlRef.current !== null) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setSource(null)
    setOutcome(null)
    setScale('2')
    setOutputFormat('png')
    setErrorMessage('')
    setPhase('idle')
  }

  function handleDropzoneError(message: string): void {
    if (busy) return
    setErrorMessage(message)
    setPhase('error')
  }

  return (
    <ToolLayout slug="image-upscale" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          title="Drop an image here"
          hint="JPG, PNG, WebP and more"
          onSelect={(files) => void loadFile(files)}
          onError={handleDropzoneError}
        />

        {source !== null ? (
          <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
              <FileImage size={16} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{source.name}</span>
              <span className="mt-0.5 block text-xs text-muted">
                {formatBytes(source.size)} · {source.width} × {source.height}px
              </span>
            </span>
          </div>
        ) : null}

        {source !== null ? (
          <div className="mt-4 flex justify-center rounded-[12px] bg-soft p-3">
            <img
              src={source.previewUrl}
              alt={`Original ${source.name} before upscaling`}
              className="h-auto max-h-[420px] w-auto max-w-full"
              loading="lazy"
            />
          </div>
        ) : null}

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SegmentedControl
            label="Scale"
            value={scale}
            onChange={setScale}
            options={SCALE_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
          />
          <SegmentedControl label="Output format" value={outputFormat} onChange={setOutputFormat} options={OUTPUT_OPTIONS} />
        </div>
        {source !== null ? (
          <p className="mt-2 text-xs text-muted">
            Target output: {targetWidth} × {targetHeight}px — scaled with high-quality smoothing in doubling steps.
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void upscaleAndDownload()} disabled={source === null || busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <ImageUpscale size={15} aria-hidden="true" />}
            {busy ? 'Upscaling…' : 'Upscale image'}
          </button>
          <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
          {phase === 'error' ? (
            <span role="alert" className="text-danger">
              {errorMessage}
            </span>
          ) : phase === 'busy' ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" />
              Upscaling image…
            </span>
          ) : phase === 'ready' && outcome !== null ? (
            <span className="font-semibold text-[var(--green)]">
              Saved — {outcome.name} · {outcome.width} × {outcome.height}px · {formatBytes(outcome.blob.size)}
            </span>
          ) : (
            <span className="text-muted">Processed entirely in your browser — your images never leave your device.</span>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
