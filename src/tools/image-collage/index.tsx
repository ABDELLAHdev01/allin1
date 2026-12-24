import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, LayoutGrid, Loader2, RotateCcw, X } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { canvasToBlob, loadImage } from '../../lib/imageTools'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type Phase = 'idle' | 'busy' | 'ready' | 'error'
type LayoutChoice = '2x1' | '2x2' | '3x2'

interface QueuedImage {
  id: number
  name: string
  image: HTMLImageElement
  width: number
  height: number
  url: string
}

interface CollageOutcome {
  name: string
  blob: Blob
  width: number
  height: number
}

const LAYOUT_OPTIONS: { value: LayoutChoice; label: string }[] = [
  { value: '2x1', label: '2 × 1' },
  { value: '2x2', label: '2 × 2' },
  { value: '3x2', label: '3 × 2' },
]

const LAYOUTS: Record<LayoutChoice, { cols: number; rows: number }> = {
  '2x1': { cols: 2, rows: 1 },
  '2x2': { cols: 2, rows: 2 },
  '3x2': { cols: 3, rows: 2 },
}

const TILE_SIZE = 512
const MAX_IMAGES = 8

/** Cover-crops into the tile: scales until both sides cover, then keeps only the centered square. */
function drawCoverTile(context: CanvasRenderingContext2D, image: QueuedImage, col: number, row: number): void {
  const scale = Math.max(TILE_SIZE / image.width, TILE_SIZE / image.height)
  const cropWidth = TILE_SIZE / scale
  const cropHeight = TILE_SIZE / scale
  const sourceX = (image.width - cropWidth) / 2
  const sourceY = (image.height - cropHeight) / 2
  context.drawImage(
    image.image,
    sourceX,
    sourceY,
    cropWidth,
    cropHeight,
    col * TILE_SIZE,
    row * TILE_SIZE,
    TILE_SIZE,
    TILE_SIZE,
  )
}

function paintCollage(canvas: HTMLCanvasElement, images: QueuedImage[], cols: number, rows: number): void {
  canvas.width = cols * TILE_SIZE
  canvas.height = rows * TILE_SIZE
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas 2D context unavailable.')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  const count = Math.min(images.length, cols * rows)
  for (let index = 0; index < count; index += 1) {
    const image = images[index]
    if (image === undefined) continue
    drawCoverTile(context, image, index % cols, Math.floor(index / cols))
  }
}

export default function ImageCollagePage() {
  const [files, setFiles] = useState<QueuedImage[]>([])
  const [layoutChoice, setLayoutChoice] = useState<LayoutChoice>('2x2')
  const [phase, setPhase] = useState<Phase>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [outcome, setOutcome] = useState<CollageOutcome | null>(null)
  const nextId = useRef(1)
  const loadToken = useRef(0)
  const previewRef = useRef<HTMLCanvasElement | null>(null)
  const filesRef = useRef<QueuedImage[]>([])
  filesRef.current = files

  const busy = phase === 'busy'
  const layout = LAYOUTS[layoutChoice]
  const cellCount = layout.cols * layout.rows

  useEffect(
    () => () => {
      for (const item of filesRef.current) URL.revokeObjectURL(item.url)
    },
    [],
  )

  useEffect(() => {
    const canvas = previewRef.current
    if (canvas === null || files.length < 2) return
    try {
      paintCollage(canvas, files, layout.cols, layout.rows)
      setPhase((current) => (current === 'error' ? 'idle' : current))
    } catch {
      setErrorMessage('The collage preview could not be rendered in this browser.')
      setPhase('error')
    }
  }, [files, layout, layoutChoice, cellCount])

  async function addFiles(incoming: File[]): Promise<void> {
    if (busy || incoming.length === 0) return
    if (filesRef.current.length + incoming.length > MAX_IMAGES) {
      setErrorMessage(`Collages hold up to ${MAX_IMAGES} images — remove one to add another.`)
      setPhase('error')
      return
    }
    const token = loadToken.current + 1
    loadToken.current = token
    setErrorMessage('')
    const created: QueuedImage[] = []
    for (const file of incoming) {
      try {
        const image = await loadImage(file)
        if (loadToken.current !== token) return
        created.push({
          id: nextId.current,
          name: file.name,
          image,
          width: image.naturalWidth,
          height: image.naturalHeight,
          url: URL.createObjectURL(file),
        })
        nextId.current += 1
      } catch {
        if (loadToken.current !== token) return
        setErrorMessage(`Could not decode ${file.name} — it was skipped.`)
        setPhase('error')
      }
    }
    if (created.length > 0) {
      setFiles((current) => [...current, ...created])
      setPhase('idle')
    }
  }

  function removeImage(id: number): void {
    if (busy) return
    setFiles((current) => {
      const target = current.find((item) => item.id === id)
      if (target !== undefined) URL.revokeObjectURL(target.url)
      return current.filter((item) => item.id !== id)
    })
    setOutcome(null)
  }

  function moveFile(id: number, move: -1 | 1): void {
    if (busy) return
    setFiles((current) => {
      const index = current.findIndex((item) => item.id === id)
      const target = index + move
      if (index < 0 || target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  async function buildCollage(): Promise<void> {
    if (busy || filesRef.current.length < 2) return
    setPhase('busy')
    setErrorMessage('')
    try {
      const canvas = document.createElement('canvas')
      paintCollage(canvas, filesRef.current, layout.cols, layout.rows)
      const blob = await canvasToBlob(canvas, 'image/png')
      const first = filesRef.current[0]
      const name = `${baseName(first === undefined ? 'collage' : first.name)}-collage.png`
      downloadBlob(blob, name)
      setOutcome({ name, blob, width: canvas.width, height: canvas.height })
      setPhase('ready')
    } catch {
      setErrorMessage('Collage failed in this browser — try fewer or smaller images.')
      setPhase('error')
    }
  }

  function reset(): void {
    if (busy) return
    loadToken.current += 1
    for (const item of filesRef.current) URL.revokeObjectURL(item.url)
    setFiles([])
    setLayoutChoice('2x2')
    setOutcome(null)
    setErrorMessage('')
    setPhase('idle')
  }

  function handleDropzoneError(message: string): void {
    if (busy) return
    setErrorMessage(message)
    setPhase('error')
  }

  return (
    <ToolLayout slug="image-collage" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          multiple
          title="Drop 2 to 8 images here"
          hint="Grid tiles are fixed 512px squares"
          onSelect={(files) => void addFiles(files)}
          onError={handleDropzoneError}
        />

        {files.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {files.map((item, index) => (
              <li key={item.id} className="flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
                <img src={item.url} alt="" className="size-10 shrink-0 rounded-[8px] border border-line object-cover" loading="lazy" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{item.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {item.width} × {item.height}px
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => moveFile(item.id, -1)}
                  disabled={busy || index === 0}
                  aria-label={`Move ${item.name} up`}
                  className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronUp size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => moveFile(item.id, 1)}
                  disabled={busy || index === files.length - 1}
                  aria-label={`Move ${item.name} down`}
                  className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronDown size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => removeImage(item.id)}
                  disabled={busy}
                  aria-label={`Remove ${item.name}`}
                  className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-danger hover:text-danger disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 w-full sm:w-80">
          <SegmentedControl
            label="Grid layout"
            value={layoutChoice}
            onChange={setLayoutChoice}
            options={LAYOUT_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
          />
        </div>
        <p className="mt-2 text-xs text-muted">
          Each tile is a {TILE_SIZE}px square — images are center-cropped to cover it. Empty tiles stay white.
        </p>

        {files.length >= 2 ? (
          <div className="mt-4 flex justify-center rounded-[12px] bg-soft p-3">
            <canvas
              ref={previewRef}
              role="img"
              aria-label="Collage preview"
              className="h-auto max-h-[420px] w-auto max-w-full"
            />
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void buildCollage()} disabled={busy || files.length < 2} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <LayoutGrid size={15} aria-hidden="true" />}
            {busy ? 'Creating collage…' : 'Create collage'}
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
              Creating collage…
            </span>
          ) : phase === 'ready' && outcome !== null ? (
            <span className="font-semibold text-[var(--green)]">
              Saved — {outcome.name} · {outcome.width} × {outcome.height}px · {formatBytes(outcome.blob.size)}
            </span>
          ) : files.length >= 2 ? (
            <span className="text-muted">
              {layout.cols * TILE_SIZE} × {layout.rows * TILE_SIZE}px canvas
              {files.length > cellCount ? ` — showing the first ${cellCount} of ${files.length} images` : ''} — press Create collage to download.
            </span>
          ) : files.length === 1 ? (
            <span className="text-muted">Add one more image — collages need at least two.</span>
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
