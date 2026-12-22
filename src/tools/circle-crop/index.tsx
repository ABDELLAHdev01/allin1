import { useEffect, useRef, useState } from 'react'
import { Download, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { canvasToBlob, loadImage } from '../../lib/imageTools'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type BackgroundChoice = 'transparent' | 'white' | 'black'

type Phase = 'empty' | 'loading' | 'ready' | 'exporting' | 'saved' | 'error'

interface SourceImage {
  name: string
  image: HTMLImageElement
  width: number
  height: number
}

const BACKGROUND_OPTIONS: { value: BackgroundChoice; label: string }[] = [
  { value: 'transparent', label: 'Transparent PNG' },
  { value: 'white', label: 'White' },
  { value: 'black', label: 'Black' },
]

function backgroundFill(choice: BackgroundChoice): string | undefined {
  if (choice === 'white') return '#ffffff'
  if (choice === 'black') return '#000000'
  return undefined
}

function drawCirclePreview(
  canvas: HTMLCanvasElement,
  source: SourceImage,
  zoomPercent: number,
  fill: string | undefined,
): void {
  const scale = zoomPercent / 100
  const side = Math.max(1, Math.round(Math.min(source.width, source.height) * scale))
  canvas.width = side
  canvas.height = side
  const context = canvas.getContext('2d')
  if (context === null) return
  context.clearRect(0, 0, side, side)
  if (fill !== undefined) {
    context.fillStyle = fill
    context.fillRect(0, 0, side, side)
  }
  context.save()
  context.beginPath()
  context.arc(side / 2, side / 2, side / 2, 0, Math.PI * 2)
  context.clip()
  const drawWidth = source.width * scale
  const drawHeight = source.height * scale
  context.drawImage(
    source.image,
    (side - drawWidth) / 2,
    (side - drawHeight) / 2,
    drawWidth,
    drawHeight,
  )
  context.restore()
}

export default function CircleCropPage() {
  const [source, setSource] = useState<SourceImage | null>(null)
  const [phase, setPhase] = useState<Phase>('empty')
  const [zoom, setZoom] = useState(100)
  const [background, setBackground] = useState<BackgroundChoice>('transparent')
  const [errorMessage, setErrorMessage] = useState('')
  const [savedLine, setSavedLine] = useState('')
  const [busy, setBusy] = useState(false)
  const loadToken = useRef(0)
  const previewRef = useRef<HTMLCanvasElement | null>(null)

  const outputSide = source === null ? 0 : Math.max(1, Math.round((Math.min(source.width, source.height) * zoom) / 100))
  const fill = backgroundFill(background)

  useEffect(() => {
    const canvas = previewRef.current
    if (source === null || canvas === null) return
    drawCirclePreview(canvas, source, zoom, fill)
    setPhase((current) => (current === 'saved' || current === 'error' ? 'ready' : current))
  }, [source, zoom, outputSide, fill])

  async function loadFile(files: File[]): Promise<void> {
    const file = files[0]
    if (file === undefined) return
    const token = loadToken.current + 1
    loadToken.current = token
    setPhase('loading')
    try {
      const image = await loadImage(file)
      if (loadToken.current !== token) return
      setSource({ name: file.name, image, width: image.naturalWidth, height: image.naturalHeight })
      setPhase('ready')
    } catch (error) {
      if (loadToken.current !== token) return
      setErrorMessage(error instanceof Error ? error.message : 'That image could not be loaded.')
      setPhase('error')
    }
  }

  function reset(): void {
    loadToken.current += 1
    setSource(null)
    setPhase('empty')
    setZoom(100)
    setBackground('transparent')
    setErrorMessage('')
    setSavedLine('')
    setBusy(false)
  }

  async function downloadPng(): Promise<void> {
    const canvas = previewRef.current
    if (source === null || busy || canvas === null) return
    setBusy(true)
    setPhase('exporting')
    try {
      const blob = await canvasToBlob(canvas, 'image/png')
      downloadBlob(blob, `${baseName(source.name)}-circle.png`)
      setSavedLine(`Saved — ${canvas.width}×${canvas.height}px PNG · ${formatBytes(blob.size)}`)
      setPhase('saved')
    } catch {
      setErrorMessage('The PNG export failed in this browser — try a smaller image.')
      setPhase('error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="circle-crop" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          title="Drop an image here"
          hint="JPG, PNG, WebP and more"
          onSelect={(files) => void loadFile(files)}
        />

        {source !== null ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Zoom</span>
                <span className="text-accent">{zoom}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={200}
                step={1}
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
                className="mt-2 w-full accent-accent"
                aria-label="Zoom"
              />
            </div>
            <SegmentedControl
              label="Background"
              value={background}
              onChange={setBackground}
              options={BACKGROUND_OPTIONS}
            />
          </div>
        ) : null}

        {source !== null ? (
          <div className="mt-5 flex justify-center rounded-[12px] bg-soft p-3">
            <canvas
              ref={previewRef}
              role="img"
              aria-label="Live circular crop preview"
              className="h-auto max-h-[420px] w-auto max-w-full"
            />
          </div>
        ) : null}

        <div data-result aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
          {phase === 'empty' ? (
            <span className="text-muted">
              Drop an image above to crop it into a circle — transparent corners, saved as PNG, all inside your browser.
            </span>
          ) : phase === 'loading' || phase === 'exporting' ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" />
              {phase === 'loading' ? 'Loading image…' : 'Exporting PNG…'}
            </span>
          ) : phase === 'error' ? (
            <span role="alert" className="text-danger">
              {errorMessage}
            </span>
          ) : phase === 'saved' ? (
            <span className="font-semibold text-[var(--green)]">{savedLine}</span>
          ) : (
            <span className="text-muted">
              Ready — output {outputSide}×{outputSide}px PNG · press Download PNG to save.
            </span>
          )}
        </div>

        {source !== null ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => void downloadPng()} disabled={busy} className={primaryButton}>
              {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
              Download PNG
            </button>
            <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
              <RotateCcw size={15} aria-hidden="true" />
              Reset
            </button>
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
