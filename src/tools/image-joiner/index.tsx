import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Combine, Loader2, RotateCcw, X } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { canvasToBlob, loadImage } from '../../lib/imageTools'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type Phase = 'idle' | 'busy' | 'ready' | 'error'
type DirectionChoice = 'horizontal' | 'vertical'
type GapChoice = '0' | '8' | '16' | '32'
type OutputFormat = 'png' | 'jpeg'

interface QueuedImage {
  id: number
  name: string
  image: HTMLImageElement
  width: number
  height: number
  url: string
}

interface JoinOutcome {
  name: string
  blob: Blob
  width: number
  height: number
}

const DIRECTION_OPTIONS: { value: DirectionChoice; label: string }[] = [
  { value: 'horizontal', label: 'Horizontal' },
  { value: 'vertical', label: 'Vertical' },
]

const GAP_OPTIONS: { value: GapChoice; label: string }[] = [
  { value: '0', label: '0 px' },
  { value: '8', label: '8 px' },
  { value: '16', label: '16 px' },
  { value: '32', label: '32 px' },
]

const GAP_PX: Record<GapChoice, number> = { '0': 0, '8': 8, '16': 16, '32': 32 }

const OUTPUT_OPTIONS: { value: OutputFormat; label: string }[] = [
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPEG' },
]

const MAX_OUTPUT_SIDE = 8192

/** Lays images out side by side or stacked, filling the gaps with the chosen background color. */
function renderJoined(images: QueuedImage[], direction: DirectionChoice, gap: number, background: string): HTMLCanvasElement {
  const horizontal = direction === 'horizontal'
  const totalWidth = horizontal
    ? images.reduce((sum, item) => sum + item.width, 0) + gap * Math.max(0, images.length - 1)
    : Math.max(1, ...images.map((item) => item.width))
  const totalHeight = horizontal
    ? Math.max(1, ...images.map((item) => item.height))
    : images.reduce((sum, item) => sum + item.height, 0) + gap * Math.max(0, images.length - 1)
  if (Math.max(totalWidth, totalHeight) > MAX_OUTPUT_SIDE) {
    throw new Error(
      `Combined size exceeds ${MAX_OUTPUT_SIDE}px on a side — remove an image or pick a smaller gap.`,
    )
  }
  const canvas = document.createElement('canvas')
  canvas.width = totalWidth
  canvas.height = totalHeight
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas 2D context unavailable.')
  context.fillStyle = background
  context.fillRect(0, 0, canvas.width, canvas.height)
  let offset = 0
  for (const item of images) {
    if (horizontal) {
      context.drawImage(item.image, offset, 0)
      offset += item.width + gap
    } else {
      context.drawImage(item.image, 0, offset)
      offset += item.height + gap
    }
  }
  return canvas
}

export default function ImageJoinerPage() {
  const [files, setFiles] = useState<QueuedImage[]>([])
  const [direction, setDirection] = useState<DirectionChoice>('horizontal')
  const [gapChoice, setGapChoice] = useState<GapChoice>('0')
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('png')
  const [background, setBackground] = useState('#ffffff')
  const [phase, setPhase] = useState<Phase>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [outcome, setOutcome] = useState<JoinOutcome | null>(null)
  const nextId = useRef(1)
  const loadToken = useRef(0)
  const filesRef = useRef<QueuedImage[]>([])
  filesRef.current = files

  const busy = phase === 'busy'
  const gap = GAP_PX[gapChoice]
  const totalWidth =
    direction === 'horizontal'
      ? files.reduce((sum, item) => sum + item.width, 0) + gap * Math.max(0, files.length - 1)
      : Math.max(1, ...files.map((item) => item.width))
  const totalHeight =
    direction === 'horizontal'
      ? Math.max(1, ...files.map((item) => item.height))
      : files.reduce((sum, item) => sum + item.height, 0) + gap * Math.max(0, files.length - 1)
  const combinedTooBig = Math.max(totalWidth, totalHeight) > MAX_OUTPUT_SIDE

  useEffect(
    () => () => {
      for (const item of filesRef.current) URL.revokeObjectURL(item.url)
    },
    [],
  )

  async function addFiles(incoming: File[]): Promise<void> {
    if (busy || incoming.length === 0) return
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

  function removeFile(id: number): void {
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
    setOutcome(null)
  }

  async function joinAndDownload(): Promise<void> {
    if (busy || filesRef.current.length < 2) return
    setPhase('busy')
    setErrorMessage('')
    const isJpeg = outputFormat === 'jpeg'
    try {
      const canvas = renderJoined(filesRef.current, direction, gap, background)
      const blob = await canvasToBlob(canvas, isJpeg ? 'image/jpeg' : 'image/png', isJpeg ? 0.92 : undefined)
      const first = filesRef.current[0]
      const name = `${baseName(first === undefined ? 'images' : first.name)}-joined.${isJpeg ? 'jpg' : 'png'}`
      downloadBlob(blob, name)
      setOutcome({ name, blob, width: canvas.width, height: canvas.height })
      setPhase('ready')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Joining failed in this browser — try fewer images.')
      setPhase('error')
    }
  }

  function reset(): void {
    if (busy) return
    loadToken.current += 1
    for (const item of filesRef.current) URL.revokeObjectURL(item.url)
    setFiles([])
    setDirection('horizontal')
    setGapChoice('0')
    setOutputFormat('png')
    setBackground('#ffffff')
    setErrorMessage('')
    setPhase('idle')
  }

  function handleDropzoneError(message: string): void {
    if (busy) return
    setErrorMessage(message)
    setPhase('error')
  }

  return (
    <ToolLayout slug="image-joiner" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          multiple
          title="Drop 2 or more images here"
          hint="JPG · PNG · WebP — joined in drop order"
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
                  onClick={() => removeFile(item.id)}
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

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SegmentedControl
            label="Direction"
            value={direction}
            onChange={setDirection}
            options={DIRECTION_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
          />
          <SegmentedControl
            label="Gap"
            value={gapChoice}
            onChange={setGapChoice}
            options={GAP_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
          />
        </div>
        <div className="mt-4 w-full sm:w-60">
          <SegmentedControl
            label="Output format"
            value={outputFormat}
            onChange={setOutputFormat}
            options={OUTPUT_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
          />
        </div>
        <div className="mt-4 w-full sm:w-48">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Background color</span>
            <input
              type="color"
              value={background}
              onChange={(event) => setBackground(event.target.value)}
              disabled={busy}
              aria-label="Background color"
              className="h-11 w-full cursor-pointer rounded-[10px] border border-line bg-soft p-1"
            />
          </label>
        </div>
        <p className="mt-2 text-xs text-muted">The background color fills the gaps between images and empty canvas edges.</p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void joinAndDownload()} disabled={busy || files.length < 2} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Combine size={15} aria-hidden="true" />}
            {busy ? 'Joining…' : 'Join images'}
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
              Joining images…
            </span>
          ) : phase === 'ready' && outcome !== null ? (
            <span className="font-semibold text-[var(--green)]">
              Saved — {outcome.name} · {outcome.width} × {outcome.height}px · {formatBytes(outcome.blob.size)}
            </span>
          ) : combinedTooBig ? (
            <span role="alert" className="text-danger">
              Combined size exceeds {MAX_OUTPUT_SIDE}px on a side — remove an image or pick a smaller gap.
            </span>
          ) : files.length >= 2 ? (
            <span className="text-muted">
              Total canvas: {totalWidth} × {totalHeight}px — press Join images to download.
            </span>
          ) : files.length === 1 ? (
            <span className="text-muted">Add one more image — joining runs entirely in your browser.</span>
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
