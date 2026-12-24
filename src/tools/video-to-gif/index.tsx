import { useEffect, useRef, useState } from 'react'
import { GIFEncoder, quantize, applyPalette } from 'gifenc'
import { ArrowDownToLine, Film, GalleryVerticalEnd, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { seekVideo, waitForNextFrame, waitForVideoMetadata } from '../../lib/video-seek'

type FpsChoice = '5' | '10' | '15'
type WidthChoice = '240' | '360' | '480'

const FPS_OPTIONS: { value: FpsChoice; label: string }[] = [
  { value: '5', label: '5 fps' },
  { value: '10', label: '10 fps' },
  { value: '15', label: '15 fps' },
]

const WIDTH_OPTIONS: { value: WidthChoice; label: string }[] = [
  { value: '240', label: '240 px' },
  { value: '360', label: '360 px' },
  { value: '480', label: '480 px' },
]

const MAX_FRAMES = 120

const UNSUPPORTED_VIDEO =
  'That video could not be processed — your browser may not support its codec. Try an MP4 (H.264) or WebM file.'

interface GifOutcome {
  blob: Blob
  name: string
  sourceSize: number
}

export default function VideoToGifPage() {
  const [file, setFile] = useState<File | null>(null)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [fps, setFps] = useState<FpsChoice>('10')
  const [width, setWidth] = useState<WidthChoice>('360')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<GifOutcome | null>(null)

  const videoRef = useRef<HTMLVideoElement>(null)
  const videoUrlRef = useRef<string | null>(null)

  useEffect(
    () => () => {
      if (videoUrlRef.current !== null) URL.revokeObjectURL(videoUrlRef.current)
    },
    [],
  )

  function handleSelect(incoming: File[]): void {
    const chosen = incoming[0]
    if (chosen === undefined || busy) return
    if (videoUrlRef.current !== null) URL.revokeObjectURL(videoUrlRef.current)
    const url = URL.createObjectURL(chosen)
    videoUrlRef.current = url
    setVideoUrl(url)
    setFile(chosen)
    setOutcome(null)
    setError(null)
  }

  function handleVideoError(): void {
    if (videoUrlRef.current === null || busy) return
    setError(UNSUPPORTED_VIDEO)
  }

  function reset(): void {
    if (busy) return
    if (videoUrlRef.current !== null) {
      URL.revokeObjectURL(videoUrlRef.current)
      videoUrlRef.current = null
    }
    setVideoUrl(null)
    setFile(null)
    setOutcome(null)
    setProgress(null)
    setError(null)
    setFps('10')
    setWidth('360')
  }

  async function convert(): Promise<void> {
    const video = videoRef.current
    if (busy || video === null || file === null) return
    setError(null)
    setOutcome(null)
    setBusy(true)
    try {
      await waitForVideoMetadata(video)
      const length = video.duration
      const sourceWidth = video.videoWidth
      const sourceHeight = video.videoHeight
      if (!Number.isFinite(length) || length <= 0 || sourceWidth === 0 || sourceHeight === 0) {
        throw new Error('video not decodable')
      }
      const framesPerSecond = Number(fps)
      const outWidth = Number(width)
      const outHeight = Math.max(1, Math.round((sourceHeight / sourceWidth) * outWidth))
      const frameTotal = Math.max(1, Math.min(MAX_FRAMES, Math.round(length * framesPerSecond)))
      setProgress({ done: 0, total: frameTotal })
      const canvas = document.createElement('canvas')
      canvas.width = outWidth
      canvas.height = outHeight
      const context = canvas.getContext('2d', { willReadFrequently: true })
      if (context === null) throw new Error('canvas unavailable')
      const delay = Math.round(1000 / framesPerSecond)
      const gif = GIFEncoder()
      for (let index = 0; index < frameTotal; index += 1) {
        // Evenly spaced midpoints across the duration; the cap keeps long clips reliable.
        const target = Math.min((length * (index + 0.5)) / frameTotal, Math.max(length - 0.001, 0))
        await seekVideo(video, target)
        await waitForNextFrame()
        context.drawImage(video, 0, 0, outWidth, outHeight)
        const rgba = context.getImageData(0, 0, outWidth, outHeight).data
        const palette = quantize(rgba, 256)
        const indexed = applyPalette(rgba, palette)
        gif.writeFrame(indexed, outWidth, outHeight, { palette, delay })
        setProgress({ done: index + 1, total: frameTotal })
      }
      gif.finish()
      const blob = new Blob([gif.bytes()], { type: 'image/gif' })
      setOutcome({ blob, name: `${baseName(file.name)}.gif`, sourceSize: file.size })
    } catch {
      setProgress(null)
      setError(UNSUPPORTED_VIDEO)
    } finally {
      setBusy(false)
    }
  }

  const percent = progress !== null && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0

  return (
    <ToolLayout slug="video-to-gif" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept="video/*" title="Drop a video here" hint="MP4, WebM, or MOV — the GIF never leaves your device" onSelect={handleSelect} />

        {file !== null ? (
          <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
              <Film size={16} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{file.name}</span>
              <span className="mt-0.5 block text-xs text-muted">{formatBytes(file.size)}</span>
            </span>
          </div>
        ) : null}

        <video
          ref={videoRef}
          src={videoUrl ?? undefined}
          muted
          playsInline
          preload="auto"
          onError={handleVideoError}
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
        />

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SegmentedControl label="Frame rate" value={fps} onChange={setFps} options={FPS_OPTIONS.map((option) => ({ ...option, disabled: busy }))} />
          <SegmentedControl label="GIF width" value={width} onChange={setWidth} options={WIDTH_OPTIONS.map((option) => ({ ...option, disabled: busy }))} />
        </div>
        <p className="mt-2 text-xs text-muted">Frames are sampled evenly across the video and capped at {MAX_FRAMES} for reliable encoding.</p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void convert()} disabled={busy || file === null} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <GalleryVerticalEnd size={15} aria-hidden="true" />}
            {busy ? `Converting… ${percent}%` : 'Convert to GIF'}
          </button>
          <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" className="mt-4">
          {error !== null ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : outcome !== null ? (
            <>
              <p role="status" className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
                GIF ready — {outcome.name} · {formatBytes(outcome.blob.size)}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
                  <GalleryVerticalEnd size={16} strokeWidth={1.7} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{outcome.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {formatBytes(outcome.sourceSize)} video → {formatBytes(outcome.blob.size)} GIF
                    {outcome.blob.size < outcome.sourceSize ? (
                      <span className="font-semibold text-[var(--green)]">
                        {' '}
                        · {Math.round((1 - outcome.blob.size / outcome.sourceSize) * 100)}% smaller
                      </span>
                    ) : null}
                    {outcome.blob.size > outcome.sourceSize ? <span className="text-danger"> · bigger than the source</span> : null}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => downloadBlob(outcome.blob, outcome.name)}
                  aria-label={`Download ${outcome.name}`}
                  className={secondaryButton}
                >
                  <ArrowDownToLine size={15} aria-hidden="true" /> Download GIF
                </button>
              </div>
            </>
          ) : busy && progress !== null ? (
            <p role="status" className="rounded-[10px] border border-line bg-soft px-3 py-2 text-sm font-semibold text-muted">
              Sampling frame {Math.min(progress.done + 1, progress.total)} of {progress.total} — encoding runs entirely in your browser.
            </p>
          ) : (
            <p className="text-xs text-muted">
              Choose a frame rate and width, then press “Convert to GIF” — the GIF is sampled, quantized, and encoded right in your browser. No uploads.
            </p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
