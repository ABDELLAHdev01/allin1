import { useEffect, useRef, useState } from 'react'
import { Download, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { canvasToBlob, drawToCanvas, loadImage } from '../../lib/imageTools'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type Phase = 'empty' | 'loading' | 'ready' | 'exporting' | 'saved' | 'error'
type BlockChoice = '4' | '8' | '16' | '32'

interface SourceImage {
  name: string
  image: HTMLImageElement
  width: number
  height: number
  size: number
}

const BLOCK_OPTIONS: { value: BlockChoice; label: string }[] = [
  { value: '4', label: '4 px' },
  { value: '8', label: '8 px' },
  { value: '16', label: '16 px' },
  { value: '32', label: '32 px' },
]

/** Draws small, then scales back up with smoothing off so every block stays a hard-edged square. */
function renderPixelated(canvas: HTMLCanvasElement, image: HTMLImageElement, blockSize: number): void {
  const smallWidth = Math.max(1, Math.round(image.naturalWidth / blockSize))
  const smallHeight = Math.max(1, Math.round(image.naturalHeight / blockSize))
  const small = drawToCanvas(image, smallWidth, smallHeight)
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas 2D context unavailable.')
  context.imageSmoothingEnabled = false
  context.drawImage(small, 0, 0, small.width, small.height, 0, 0, canvas.width, canvas.height)
}

export default function ImagePixelatePage() {
  const [source, setSource] = useState<SourceImage | null>(null)
  const [blockChoice, setBlockChoice] = useState<BlockChoice>('8')
  const [phase, setPhase] = useState<Phase>('empty')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const loadToken = useRef(0)
  const previewRef = useRef<HTMLCanvasElement | null>(null)

  const block = Number(blockChoice)

  useEffect(() => {
    const canvas = previewRef.current
    if (source === null || canvas === null) return
    try {
      renderPixelated(canvas, source.image, block)
      setPhase((current) => (current === 'saved' || current === 'error' ? 'ready' : current))
    } catch {
      setNotice('This image could not be rendered for preview.')
      setPhase('error')
    }
  }, [source, block])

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

  async function downloadPixelated(): Promise<void> {
    const canvas = previewRef.current
    if (busy) return
    if (source === null || canvas === null) {
      setNotice('Drop an image above first — there is nothing to pixelate yet.')
      setPhase('error')
      return
    }
    setBusy(true)
    setNotice('Pixelating…')
    setPhase('exporting')
    try {
      renderPixelated(canvas, source.image, block)
      const blob = await canvasToBlob(canvas, 'image/png')
      const name = `${baseName(source.name)}-pixelated-${block}px.png`
      downloadBlob(blob, name)
      setNotice(`Saved — ${name} · ${formatBytes(blob.size)}`)
      setPhase('saved')
    } catch {
      setNotice('Export failed in this browser — try a smaller image.')
      setPhase('error')
    } finally {
      setBusy(false)
    }
  }

  function reset(): void {
    if (busy) return
    loadToken.current += 1
    setSource(null)
    setBlockChoice('8')
    setNotice('')
    setPhase('empty')
    setBusy(false)
  }

  function handleDropzoneError(message: string): void {
    if (busy) return
    setNotice(message)
    setPhase('error')
  }

  return (
    <ToolLayout slug="image-pixelate" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          title="Drop an image here"
          hint="JPG, PNG, WebP and more"
          onSelect={(files) => void loadFile(files)}
          onError={handleDropzoneError}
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
                aria-label="Pixelated preview"
                className="h-auto max-h-[420px] w-auto max-w-full"
              />
            </div>

            <div className="mt-4 w-full sm:w-72">
              <SegmentedControl
                label="Pixel size"
                value={blockChoice}
                onChange={setBlockChoice}
                options={BLOCK_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
              />
            </div>
            <p className="mt-2 text-xs text-muted">Each block becomes one hard-edged square of the shown size.</p>

            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => void downloadPixelated()} disabled={busy} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={15} aria-hidden="true" />}
                {busy ? 'Saving PNG…' : 'Download PNG'}
              </button>
              <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
                <RotateCcw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
          </>
        ) : null}

        <div data-result="" aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
          {phase === 'error' ? (
            <span role="alert" className="text-danger">
              {notice}
            </span>
          ) : phase === 'empty' || phase === 'loading' ? (
            <span className="inline-flex items-center gap-2 text-muted">
              {phase === 'loading' ? (
                <>
                  <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" /> Loading image…
                </>
              ) : (
                'Processed entirely in your browser — your images never leave your device.'
              )}
            </span>
          ) : phase === 'exporting' ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" /> Pixelating image…
            </span>
          ) : phase === 'saved' ? (
            <span className="font-semibold text-[var(--green)]">{notice}</span>
          ) : source !== null ? (
            <span className="text-muted">
              Ready — {source.width} × {source.height}px output at {block}px blocks. Press Download PNG to save it.
            </span>
          ) : (
            <span className="text-muted">
              Processed entirely in your browser — your images never leave your device.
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
