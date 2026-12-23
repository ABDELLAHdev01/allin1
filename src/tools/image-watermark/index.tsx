import { useEffect, useRef, useState } from 'react'
import { Loader2, RotateCcw, Stamp } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { canvasToBlob, loadImage } from '../../lib/imageTools'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type WatermarkPosition = 'center' | 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'tiled'
type OpacityChoice = 'subtle' | 'medium' | 'strong'
type OutputFormat = 'png' | 'jpeg'
type Phase = 'empty' | 'loading' | 'ready' | 'exporting' | 'saved' | 'error'

interface SourceImage {
  name: string
  image: HTMLImageElement
  width: number
  height: number
  size: number
}

const POSITION_OPTIONS: Array<{ value: WatermarkPosition; label: string }> = [
  { value: 'center', label: 'Center' },
  { value: 'bottom-right', label: 'Bottom right' },
  { value: 'bottom-left', label: 'Bottom left' },
  { value: 'top-right', label: 'Top right' },
  { value: 'top-left', label: 'Top left' },
  { value: 'tiled', label: 'Tiled' },
]

const OPACITY_OPTIONS: Array<{ value: OpacityChoice; label: string }> = [
  { value: 'subtle', label: '20%' },
  { value: 'medium', label: '40%' },
  { value: 'strong', label: '60%' },
]

const OPACITIES: Record<OpacityChoice, number> = { subtle: 0.2, medium: 0.4, strong: 0.6 }

const OUTPUT_OPTIONS: Array<{ value: OutputFormat; label: string }> = [
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPEG' },
]

function fontFor(size: number): string {
  return `600 ${size}px sans-serif`
}

/** Stamps the text once per position, or rotated 45° in a grid that covers the whole image. */
function drawWatermarkText(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string,
  position: WatermarkPosition,
  alpha: number,
): void {
  const fontSize = Math.max(14, Math.round(Math.min(width, height) * 0.06))
  context.save()
  context.font = fontFor(fontSize)
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.globalAlpha = alpha
  context.fillStyle = '#ffffff'
  context.strokeStyle = 'rgba(0, 0, 0, 0.4)'
  context.lineWidth = Math.max(1, Math.round(fontSize / 16))
  context.lineJoin = 'round'
  const textWidth = context.measureText(text).width
  const stamp = (x: number, y: number): void => {
    context.strokeText(text, x, y)
    context.fillText(text, x, y)
  }
  if (position === 'tiled') {
    const stepX = Math.max(textWidth + fontSize, fontSize * 4)
    const stepY = fontSize * 3
    const reach = Math.hypot(width, height) / 2 + Math.max(stepX, stepY)
    context.translate(width / 2, height / 2)
    context.rotate(-Math.PI / 4)
    for (let y = -reach; y <= reach; y += stepY) {
      for (let x = -reach; x <= reach; x += stepX) stamp(x, y)
    }
  } else {
    const margin = Math.round(fontSize * 0.75)
    const x = position === 'center' ? width / 2 : position.endsWith('left') ? margin + textWidth / 2 : width - margin - textWidth / 2
    const y = position === 'center' ? height / 2 : position.startsWith('top') ? margin + fontSize / 2 : height - margin - fontSize / 2
    stamp(x, y)
  }
  context.restore()
}

/** Renders the image (and optional watermark) at full resolution; background flattens alpha for JPEG. */
function renderWatermarked(
  canvas: HTMLCanvasElement,
  source: SourceImage,
  text: string,
  position: WatermarkPosition,
  alpha: number,
  background: string | null,
): void {
  canvas.width = source.width
  canvas.height = source.height
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas 2D context unavailable.')
  context.clearRect(0, 0, canvas.width, canvas.height)
  if (background !== null) {
    context.fillStyle = background
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  context.drawImage(source.image, 0, 0)
  if (text !== '') drawWatermarkText(context, source.width, source.height, text, position, alpha)
}

export default function ImageWatermarkPage() {
  const [source, setSource] = useState<SourceImage | null>(null)
  const [watermarkText, setWatermarkText] = useState('')
  const [position, setPosition] = useState<WatermarkPosition>('center')
  const [opacity, setOpacity] = useState<OpacityChoice>('medium')
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('png')
  const [phase, setPhase] = useState<Phase>('empty')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const loadToken = useRef(0)
  const previewRef = useRef<HTMLCanvasElement | null>(null)

  const isJpeg = outputFormat === 'jpeg'
  const trimmedText = watermarkText.trim()

  useEffect(() => {
    const canvas = previewRef.current
    if (source === null || canvas === null) return
    try {
      renderWatermarked(canvas, source, trimmedText, position, OPACITIES[opacity], null)
      setPhase((current) => (current === 'saved' || current === 'error' ? 'ready' : current))
    } catch {
      setNotice('This image could not be rendered for preview.')
      setPhase('error')
    }
  }, [source, trimmedText, position, opacity])

  async function loadFile(files: File[]): Promise<void> {
    const file = files[0]
    if (file === undefined) return
    const token = loadToken.current + 1
    loadToken.current = token
    setPhase('loading')
    try {
      const image = await loadImage(file)
      if (loadToken.current !== token) return
      setSource({ name: file.name, image, width: image.naturalWidth, height: image.naturalHeight, size: file.size })
      setNotice('')
      setPhase('ready')
    } catch (error) {
      if (loadToken.current !== token) return
      setNotice(error instanceof Error ? error.message : 'That image could not be loaded.')
      setPhase('error')
    }
  }

  async function applyWatermark(): Promise<void> {
    if (busy) return
    if (source === null) {
      setNotice('Drop an image above first — the request is invalid without an image.')
      setPhase('error')
      return
    }
    if (trimmedText === '') {
      setNotice('Enter the watermark text first — the request is invalid without text.')
      setPhase('error')
      return
    }
    setBusy(true)
    setNotice('Applying watermark…')
    setPhase('exporting')
    try {
      const canvas = document.createElement('canvas')
      renderWatermarked(canvas, source, trimmedText, position, OPACITIES[opacity], isJpeg ? '#ffffff' : null)
      const blob = await canvasToBlob(canvas, isJpeg ? 'image/jpeg' : 'image/png', isJpeg ? 0.92 : undefined)
      const name = `${baseName(source.name)}-watermarked.${isJpeg ? 'jpg' : 'png'}`
      downloadBlob(blob, name)
      setNotice(`Saved — ${name} · ${formatBytes(blob.size)}`)
      setPhase('saved')
    } catch {
      setNotice('Export failed in this browser — try a smaller image or PNG output.')
      setPhase('error')
    } finally {
      setBusy(false)
    }
  }

  function reset(): void {
    loadToken.current += 1
    setSource(null)
    setWatermarkText('')
    setPosition('center')
    setOpacity('medium')
    setOutputFormat('png')
    setNotice('')
    setPhase('empty')
    setBusy(false)
  }

  return (
    <ToolLayout slug="image-watermark" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          title="Drop an image here"
          hint="JPG, PNG, WebP and more"
          onSelect={(files) => void loadFile(files)}
        />

        {source !== null ? (
          <p className="mt-3 text-xs text-muted">
            {source.name} · {formatBytes(source.size)} · {source.width}×{source.height}px
          </p>
        ) : null}

        {source !== null ? (
          <>
            <div className="mt-5 flex justify-center rounded-[12px] bg-soft p-3">
              <canvas
                ref={previewRef}
                role="img"
                aria-label="Watermark preview"
                className="h-auto max-h-[420px] w-auto max-w-full"
              />
            </div>

            <div className="mt-4 w-full sm:w-80">
              <TextField
                label="Watermark text"
                value={watermarkText}
                onChange={setWatermarkText}
                placeholder="CONFIDENTIAL"
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <SegmentedControl label="Position" value={position} onChange={setPosition} options={POSITION_OPTIONS} />
              <SegmentedControl label="Opacity" value={opacity} onChange={setOpacity} options={OPACITY_OPTIONS} />
            </div>
            <div className="mt-4 w-full sm:w-60">
              <SegmentedControl label="Output format" value={outputFormat} onChange={setOutputFormat} options={OUTPUT_OPTIONS} />
            </div>
            <p className="mt-2 text-xs text-muted">Tiled repeats the text at a 45° angle across the whole image.</p>

            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => void applyWatermark()} disabled={busy} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Stamp size={15} aria-hidden="true" />}
                {phase === 'exporting' ? 'Applying watermark…' : 'Apply watermark'}
              </button>
              <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
                <RotateCcw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
          </>
        ) : null}

        <div data-result="" aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
          {phase === 'empty' || phase === 'loading' ? (
            <span className="inline-flex items-center gap-2 text-muted">
              {phase === 'loading' ? (
                <>
                  <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" /> Loading image…
                </>
              ) : (
                'Watermarks are applied locally — your image never leaves your browser.'
              )}
            </span>
          ) : phase === 'error' ? (
            <span role="alert" className="text-danger">
              {notice}
            </span>
          ) : phase === 'saved' || phase === 'exporting' ? (
            <span className={phase === 'saved' ? 'font-semibold text-[var(--green)]' : 'inline-flex items-center gap-2 text-muted'}>
              {phase === 'saved' ? (
                notice
              ) : (
                <>
                  <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" /> {notice}
                </>
              )}
            </span>
          ) : (
            <span className="text-muted">
              {trimmedText === ''
                ? 'Enter watermark text, pick a position and press Apply watermark.'
                : `Ready — press Apply watermark to save a ${isJpeg ? 'JPEG' : 'PNG'} copy.`}
            </span>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
