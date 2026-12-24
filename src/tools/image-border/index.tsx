import { useEffect, useRef, useState } from 'react'
import { Download, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { canvasToBlob, loadImage } from '../../lib/imageTools'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type BackgroundChoice = 'transparent' | 'white' | 'black' | 'custom'

type Phase = 'empty' | 'loading' | 'ready' | 'exporting' | 'saved' | 'error'

interface SourceImage {
  name: string
  image: HTMLImageElement
  width: number
  height: number
}

const BACKGROUND_OPTIONS: { value: BackgroundChoice; label: string }[] = [
  { value: 'transparent', label: 'Transparent' },
  { value: 'white', label: 'White' },
  { value: 'black', label: 'Black' },
  { value: 'custom', label: 'Custom' },
]

function backgroundFill(choice: BackgroundChoice, custom: string): string | undefined {
  if (choice === 'white') return '#ffffff'
  if (choice === 'black') return '#000000'
  if (choice === 'custom') return custom
  return undefined
}

/** roundRect is recent; fall back to an arcTo path for older engines. */
function traceRoundedRect(context: CanvasRenderingContext2D, width: number, height: number, radius: number): void {
  const capable = context as CanvasRenderingContext2D & {
    roundRect?: (x: number, y: number, w: number, h: number, radius: number) => void
  }
  context.beginPath()
  if (typeof capable.roundRect === 'function') {
    capable.roundRect(0, 0, width, height, radius)
    return
  }
  const capped = Math.min(radius, width / 2, height / 2)
  context.moveTo(capped, 0)
  context.arcTo(width, 0, width, height, capped)
  context.arcTo(width, height, 0, height, capped)
  context.arcTo(0, height, 0, 0, capped)
  context.arcTo(0, 0, width, 0, capped)
  context.closePath()
}

function drawBorderPreview(
  canvas: HTMLCanvasElement,
  source: SourceImage,
  borderPx: number,
  borderColor: string,
  radiusPercent: number,
  fill: string | undefined,
): void {
  const width = source.width + borderPx * 2
  const height = source.height + borderPx * 2
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (context === null) return
  context.clearRect(0, 0, width, height)
  const radius = (radiusPercent / 100) * Math.min(width, height)
  context.save()
  if (radius > 0) {
    context.beginPath()
    traceRoundedRect(context, width, height, radius)
    context.clip()
  }
  context.fillStyle = borderColor
  context.beginPath()
  context.rect(0, 0, width, height)
  context.rect(borderPx, borderPx, source.width, source.height)
  context.fill('evenodd')
  if (fill !== undefined) {
    context.fillStyle = fill
    context.fillRect(borderPx, borderPx, source.width, source.height)
  }
  context.drawImage(source.image, borderPx, borderPx)
  context.restore()
}

export default function ImageBorderPage() {
  const [source, setSource] = useState<SourceImage | null>(null)
  const [phase, setPhase] = useState<Phase>('empty')
  const [borderWidth, setBorderWidth] = useState('20')
  const [borderColor, setBorderColor] = useState('#ffffff')
  const [borderRadiusPercent, setBorderRadiusPercent] = useState(0)
  const [background, setBackground] = useState<BackgroundChoice>('transparent')
  const [customBackground, setCustomBackground] = useState('#ffffff')
  const [errorMessage, setErrorMessage] = useState('')
  const [savedLine, setSavedLine] = useState('')
  const [busy, setBusy] = useState(false)
  const loadToken = useRef(0)
  const previewRef = useRef<HTMLCanvasElement | null>(null)

  const trimmedWidth = borderWidth.trim()
  const parsedWidth = Number.parseInt(trimmedWidth, 10)
  const widthInvalid = trimmedWidth !== '' && Number.isNaN(parsedWidth)
  const borderPx = widthInvalid ? 0 : Math.min(200, Math.max(0, parsedWidth))
  const outputWidth = source === null ? 0 : source.width + borderPx * 2
  const outputHeight = source === null ? 0 : source.height + borderPx * 2
  const fill = backgroundFill(background, customBackground)

  useEffect(() => {
    const canvas = previewRef.current
    if (source === null || canvas === null) return
    drawBorderPreview(canvas, source, borderPx, borderColor, borderRadiusPercent, fill)
    setPhase((current) => (current === 'saved' || current === 'error' ? 'ready' : current))
  }, [source, borderPx, borderColor, borderRadiusPercent, background, customBackground, fill])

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
    setBorderWidth('20')
    setBorderColor('#ffffff')
    setBorderRadiusPercent(0)
    setBackground('transparent')
    setCustomBackground('#ffffff')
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
      downloadBlob(blob, `${baseName(source.name)}-border.png`)
      setSavedLine(`Saved — ${canvas.width}×${canvas.height}px · ${formatBytes(blob.size)}`)
      setPhase('saved')
    } catch {
      setErrorMessage('The PNG export failed in this browser — try a smaller image.')
      setPhase('error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="image-border" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          title="Drop an image here"
          hint="JPG, PNG, WebP and more"
          onSelect={(files) => void loadFile(files)}
        />

        {source !== null ? (
          <>
            <div className="mt-5 grid items-end gap-4 sm:grid-cols-3">
              <TextField
                label="Border width (px)"
                value={borderWidth}
                onChange={setBorderWidth}
                placeholder="20"
                hint={widthInvalid ? 'Enter a whole number from 0 to 200.' : '0–200 px, applied to all four sides.'}
              />
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Border color</span>
                <input
                  type="color"
                  value={borderColor}
                  onChange={(event) => setBorderColor(event.target.value)}
                  aria-label="Border color"
                  className="h-11 w-full cursor-pointer rounded-[10px] border border-line bg-soft p-1"
                />
              </label>
              <div>
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>Corner radius</span>
                  <span className="text-accent">{borderRadiusPercent}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={1}
                  value={borderRadiusPercent}
                  onChange={(event) => setBorderRadiusPercent(Number(event.target.value))}
                  className="mt-2 w-full accent-accent"
                  aria-label="Corner radius"
                />
              </div>
            </div>
            <div className="mt-4">
              <SegmentedControl
                label="Background"
                value={background}
                onChange={setBackground}
                options={BACKGROUND_OPTIONS}
              />
              {background === 'custom' ? (
                <div className="mt-3 flex items-center gap-3">
                  <input
                    type="color"
                    value={customBackground}
                    onChange={(event) => setCustomBackground(event.target.value)}
                    aria-label="Background color"
                    className="h-11 w-16 cursor-pointer rounded-[10px] border border-line bg-soft p-1"
                  />
                  <span className="text-xs text-muted">Fills areas behind transparent image pixels.</span>
                </div>
              ) : null}
            </div>
            <div className="mt-5 flex justify-center rounded-[12px] bg-soft p-3">
              <canvas
                ref={previewRef}
                role="img"
                aria-label="Live border preview"
                className="h-auto max-h-[420px] w-auto max-w-full"
              />
            </div>
          </>
        ) : null}

        <div data-result aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
          {phase === 'empty' ? (
            <span className="text-muted">
              Drop an image above to preview it with a border — everything runs locally in your browser.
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
              Ready — output {outputWidth}×{outputHeight}px PNG · press Download PNG to save.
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
