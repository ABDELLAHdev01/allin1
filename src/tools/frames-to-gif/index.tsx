import { useEffect, useRef, useState } from 'react'
import { GIFEncoder, quantize, applyPalette } from 'gifenc'
import { ArrowDownToLine, ChevronDown, ChevronUp, Film, Loader2, RotateCcw, X } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { drawToCanvas, loadImage } from '../../lib/imageTools'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type Phase = 'idle' | 'busy' | 'ready' | 'error'
type FpsChoice = '5' | '10' | '15'

interface QueuedFrame {
  id: number
  name: string
  image: HTMLImageElement
  width: number
  height: number
  url: string
}

interface GifOutcome {
  name: string
  blob: Blob
  url: string
  width: number
  height: number
  delay: number
}

const FPS_OPTIONS: { value: FpsChoice; label: string }[] = [
  { value: '5', label: '5 fps' },
  { value: '10', label: '10 fps' },
  { value: '15', label: '15 fps' },
]

const MAX_FRAMES = 100
const MIN_DELAY_MS = 10
const MAX_DELAY_MS = 10000

/** Lets React paint between frames so the progress line updates while encoding. */
function yieldToUi(): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, 0))
}

export default function FramesToGifPage() {
  const [frames, setFrames] = useState<QueuedFrame[]>([])
  const [fpsChoice, setFpsChoice] = useState<FpsChoice>('10')
  const [durationText, setDurationText] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [outcome, setOutcome] = useState<GifOutcome | null>(null)
  const nextId = useRef(1)
  const loadToken = useRef(0)
  const gifUrlRef = useRef<string | null>(null)
  const framesRef = useRef<QueuedFrame[]>([])
  framesRef.current = frames

  const busy = phase === 'busy'
  const percent = progress !== null && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0
  const firstFrame = frames.length > 0 ? frames[0] : null

  useEffect(
    () => () => {
      for (const frame of framesRef.current) URL.revokeObjectURL(frame.url)
      if (gifUrlRef.current !== null) URL.revokeObjectURL(gifUrlRef.current)
    },
    [],
  )

  async function addFrames(incoming: File[]): Promise<void> {
    if (busy || incoming.length === 0) return
    const token = loadToken.current + 1
    loadToken.current = token
    setErrorMessage('')
    const created: QueuedFrame[] = []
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
      setFrames((current) => [...current, ...created])
      setPhase('idle')
    }
  }

  function removeFrame(id: number): void {
    if (busy) return
    setFrames((current) => {
      const target = current.find((frame) => frame.id === id)
      if (target !== undefined) URL.revokeObjectURL(target.url)
      return current.filter((frame) => frame.id !== id)
    })
    setOutcome(null)
  }

  function moveFrame(id: number, move: -1 | 1): void {
    if (busy) return
    setFrames((current) => {
      const index = current.findIndex((frame) => frame.id === id)
      const target = index + move
      if (index < 0 || target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  async function encodeAndDownload(): Promise<void> {
    const frames = framesRef.current
    const first = frames[0]
    if (busy || first === undefined) return
    const trimmed = durationText.trim()
    let delay: number
    if (trimmed === '') {
      delay = Math.round(1000 / Number(fpsChoice))
    } else if (!/^\d+$/.test(trimmed)) {
      setErrorMessage('Per-frame duration must be a whole number of milliseconds.')
      setPhase('error')
      return
    } else {
      const parsed = Number.parseInt(trimmed, 10)
      if (parsed < MIN_DELAY_MS || parsed > MAX_DELAY_MS) {
        setErrorMessage(`Per-frame duration must be between ${MIN_DELAY_MS} and ${MAX_DELAY_MS} ms.`)
        setPhase('error')
        return
      }
      delay = parsed
    }
    if (frames.length > MAX_FRAMES) {
      setErrorMessage(`GIF encoding is capped at ${MAX_FRAMES} frames — remove some frames first.`)
      setPhase('error')
      return
    }
    setPhase('busy')
    setErrorMessage('')
    setProgress({ done: 0, total: frames.length })
    setOutcome(null)
    try {
      const canvas = document.createElement('canvas')
      canvas.width = first.width
      canvas.height = first.height
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (context === null) throw new Error('Canvas 2D context unavailable.')
      const gif = GIFEncoder()
      for (let index = 0; index < frames.length; index += 1) {
        const frame = frames[index]
        if (frame === undefined) throw new Error('A frame disappeared while encoding.')
        const stretched = drawToCanvas(frame.image, canvas.width, canvas.height)
        context.drawImage(stretched, 0, 0)
        const rgba = context.getImageData(0, 0, canvas.width, canvas.height).data
        const palette = quantize(rgba, 256)
        const indexed = applyPalette(rgba, palette)
        gif.writeFrame(indexed, canvas.width, canvas.height, { palette, delay })
        setProgress({ done: index + 1, total: frames.length })
        await yieldToUi()
      }
      gif.finish()
      const blob = new Blob([gif.bytes()], { type: 'image/gif' })
      const url = URL.createObjectURL(blob)
      if (gifUrlRef.current !== null) URL.revokeObjectURL(gifUrlRef.current)
      gifUrlRef.current = url
      const name = `${baseName(first.name)}-animation.gif`
      setOutcome({ blob, name, url, width: canvas.width, height: canvas.height, delay })
      setProgress(null)
      setPhase('ready')
    } catch {
      setProgress(null)
      setErrorMessage('GIF encoding failed in this browser — try smaller frames.')
      setPhase('error')
    }
  }

  function reset(): void {
    if (busy) return
    loadToken.current += 1
    for (const frame of framesRef.current) URL.revokeObjectURL(frame.url)
    if (gifUrlRef.current !== null) {
      URL.revokeObjectURL(gifUrlRef.current)
      gifUrlRef.current = null
    }
    setFrames([])
    setFpsChoice('10')
    setDurationText('')
    setProgress(null)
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
    <ToolLayout slug="frames-to-gif" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          multiple
          title="Drop 2 or more frames here"
          hint="Each image becomes one GIF frame — order is the frame order"
          onSelect={(files) => void addFrames(files)}
          onError={handleDropzoneError}
        />

        {frames.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {frames.map((frame, index) => (
              <li key={frame.id} className="flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
                <img src={frame.url} alt="" className="size-10 shrink-0 rounded-[8px] border border-line object-cover" loading="lazy" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    Frame {index + 1} · {frame.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {frame.width} × {frame.height}px
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => moveFrame(frame.id, -1)}
                  disabled={busy || index === 0}
                  aria-label={`Move frame ${frame.name} up`}
                  className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronUp size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => moveFrame(frame.id, 1)}
                  disabled={busy || index === frames.length - 1}
                  aria-label={`Move frame ${frame.name} down`}
                  className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronDown size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => removeFrame(frame.id)}
                  disabled={busy}
                  aria-label={`Remove frame ${frame.name}`}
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
            label="Frame rate"
            value={fpsChoice}
            onChange={setFpsChoice}
            options={FPS_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
          />
          <TextField
            label="Per-frame duration (ms)"
            value={durationText}
            onChange={setDurationText}
            placeholder="e.g. 100"
            hint="Optional — overrides the frame rate when set."
          />
        </div>
        <p className="mt-2 text-xs text-muted">
          Every frame is resized to the first frame&apos;s dimensions{firstFrame !== null ? ` (${firstFrame.width} × ${firstFrame.height}px)` : ''}, and the GIF loops forever.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void encodeAndDownload()} disabled={busy || frames.length < 2} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Film size={15} aria-hidden="true" />}
            {busy ? `Encoding GIF… ${percent}%` : 'Create GIF'}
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
          ) : phase === 'busy' && progress !== null ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" />
              Encoding frame {Math.min(progress.done + 1, progress.total)} of {progress.total} — encoding runs entirely in your browser.
            </span>
          ) : outcome !== null ? (
            <>
              <span className="font-semibold text-[var(--green)]">
                GIF ready — {outcome.name} · {outcome.delay}ms per frame · {formatBytes(outcome.blob.size)}
              </span>
              <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
                <img src={outcome.url} alt={`Animated GIF assembled from ${frames.length} frames`} className="size-10 shrink-0 rounded-[8px] border border-line object-cover" />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-muted">{frames.length} frames · GIF</span>
                <button type="button" onClick={() => downloadBlob(outcome.blob, outcome.name)} aria-label={`Download ${outcome.name}`} className={secondaryButton}>
                  <ArrowDownToLine size={15} aria-hidden="true" /> Download GIF
                </button>
              </div>
            </>
          ) : frames.length >= 2 && firstFrame !== null ? (
            <span className="text-muted">
              {frames.length} frames queued · {firstFrame.width} × {firstFrame.height}px each — press Create GIF to encode.
            </span>
          ) : frames.length === 1 ? (
            <span className="text-muted">Add one more image — each image becomes one frame.</span>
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
