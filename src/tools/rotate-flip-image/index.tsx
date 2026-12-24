import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { ArrowDownToLine, FlipHorizontal2, FlipVertical2, Loader2, RefreshCw, RotateCw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { canvasToBlob, loadImage } from '../../lib/imageTools'

type Rotation = '0' | '90' | '180' | '270'

const ROTATION_OPTIONS: { value: Rotation; label: string }[] = [
  { value: '0', label: '0°' },
  { value: '90', label: '90°' },
  { value: '180', label: '180°' },
  { value: '270', label: '270°' },
]

const PREVIEW_MAX_WIDTH = 640
const PREVIEW_MAX_HEIGHT = 400

function outputSize(width: number, height: number, rotation: Rotation): { width: number; height: number } {
  const swapped = rotation === '90' || rotation === '270'
  return { width: swapped ? height : width, height: swapped ? width : height }
}

/** Resizes the canvas and paints the rotated + flipped image, scaled to fit the given bounds. */
function paintTransformed(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  rotation: Rotation,
  flipHorizontal: boolean,
  flipVertical: boolean,
  maxWidth: number,
  maxHeight: number,
): void {
  const out = outputSize(image.naturalWidth, image.naturalHeight, rotation)
  const scale = Math.min(1, maxWidth / out.width, maxHeight / out.height)
  canvas.width = Math.max(1, Math.round(out.width * scale))
  canvas.height = Math.max(1, Math.round(out.height * scale))
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas export failed.')
  const angle = (Number.parseInt(rotation, 10) * Math.PI) / 180
  context.save()
  context.translate(canvas.width / 2, canvas.height / 2)
  context.rotate(angle)
  context.scale(flipHorizontal ? -scale : scale, flipVertical ? -scale : scale)
  context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2)
  context.restore()
}

export default function RotateFlipImagePage() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [natural, setNatural] = useState({ width: 0, height: 0 })
  const [rotation, setRotation] = useState<Rotation>('0')
  const [flipHorizontal, setFlipHorizontal] = useState(false)
  const [flipVertical, setFlipVertical] = useState(false)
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
        setNatural({ width: image.naturalWidth, height: image.naturalHeight })
        setRotation('0')
        setFlipHorizontal(false)
        setFlipVertical(false)
      } catch (loadError) {
        if (requestTokenRef.current !== token) return
        if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = ''
        imageRef.current = null
        setFile(null)
        setPreviewUrl('')
        setNatural({ width: 0, height: 0 })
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
    setRotation('0')
    setFlipHorizontal(false)
    setFlipVertical(false)
    setBusy(false)
    setError('')
  }

  const naturalReady = natural.width > 0 && natural.height > 0
  const transformed = naturalReady ? outputSize(natural.width, natural.height, rotation) : { width: 0, height: 0 }
  const flipActive = flipHorizontal || flipVertical

  useEffect(() => {
    const image = imageRef.current
    const canvas = previewCanvasRef.current
    if (image === null || canvas === null || !naturalReady) return
    try {
      paintTransformed(canvas, image, rotation, flipHorizontal, flipVertical, PREVIEW_MAX_WIDTH, PREVIEW_MAX_HEIGHT)
    } catch {
      // Preview canvas unavailable; the download path surfaces the error.
    }
  }, [naturalReady, rotation, flipHorizontal, flipVertical])

  function downloadSuffix(): string {
    if (rotation !== '0' && flipActive) return '-rotated-flipped'
    if (rotation !== '0') return '-rotated'
    if (flipActive) return '-flipped'
    return ''
  }

  async function downloadImage() {
    const image = imageRef.current
    if (file === null || image === null || busy) return
    const token = requestTokenRef.current
    setBusy(true)
    try {
      const canvas = document.createElement('canvas')
      paintTransformed(canvas, image, rotation, flipHorizontal, flipVertical, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY)
      const blob = await canvasToBlob(canvas, 'image/png')
      if (requestTokenRef.current !== token) return
      downloadBlob(blob, `${baseName(file.name)}${downloadSuffix()}.png`)
    } catch (downloadError) {
      if (requestTokenRef.current === token) {
        setError(downloadError instanceof Error ? downloadError.message : 'Export failed.')
      }
    } finally {
      if (requestTokenRef.current === token) setBusy(false)
    }
  }

  return (
    <ToolLayout slug="rotate-flip-image" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          aria-label="Choose an image to rotate or flip"
          onChange={handleChange}
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            aria-label="Choose an image to rotate or flip"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-line bg-soft px-4 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
          >
            <RotateCw size={16} aria-hidden="true" /> Choose an image
          </button>
          <span className="text-xs text-muted">JPG, PNG, WebP and more — transformed on your device</span>
        </div>

        {file !== null && previewUrl !== '' ? (
          <>
            <div className="mt-4 flex flex-col items-center rounded-[12px] border border-line bg-soft p-4">
              <canvas
                ref={previewCanvasRef}
                role="img"
                aria-label="Live transformed preview"
                className="max-w-full rounded-[8px] border border-line bg-surface"
              />
              <p className="mt-2 text-xs text-muted">
                {file.name} · {formatBytes(file.size)} · {natural.width} × {natural.height} px
              </p>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <SegmentedControl label="Rotation" value={rotation} onChange={setRotation} options={ROTATION_OPTIONS} />
              <div>
                <p className="mb-1.5 text-sm font-semibold">Flip</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={flipHorizontal}
                    aria-label="Flip horizontal"
                    onClick={() => setFlipHorizontal((value) => !value)}
                    className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-3 text-sm font-semibold transition-colors hover:border-accent ${
                      flipHorizontal ? 'text-accent' : 'text-muted hover:text-accent'
                    }`}
                  >
                    <FlipHorizontal2 size={15} aria-hidden="true" /> Flip horizontal
                  </button>
                  <button
                    type="button"
                    aria-pressed={flipVertical}
                    aria-label="Flip vertical"
                    onClick={() => setFlipVertical((value) => !value)}
                    className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-3 text-sm font-semibold transition-colors hover:border-accent ${
                      flipVertical ? 'text-accent' : 'text-muted hover:text-accent'
                    }`}
                  >
                    <FlipVertical2 size={15} aria-hidden="true" /> Flip vertical
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => void downloadImage()} disabled={busy} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <ArrowDownToLine size={16} aria-hidden="true" />}
                {busy ? 'Preparing…' : 'Download PNG'}
              </button>
              <button type="button" onClick={reset} className={secondaryButton}>
                <RefreshCw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
            <p className="mt-2 text-xs text-muted">
              The result downloads as PNG — nothing is uploaded, everything runs in your browser.
            </p>
          </>
        ) : null}

        {file !== null || error !== '' ? (
          <div data-result aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
            {error !== '' ? (
              <p role="alert" className="font-semibold text-danger">
                {error}
              </p>
            ) : (
              <p>
                <span className="text-muted">Ready — </span>
                <span className="font-semibold text-ink">
                  {transformed.width} × {transformed.height} px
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
