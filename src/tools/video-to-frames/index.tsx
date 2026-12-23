import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, Film, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { downloadBlob, formatBytes } from '../../lib/files'
import { seekVideo, waitForNextFrame, waitForVideoMetadata } from '../../lib/video-seek'

type FrameFormat = 'png' | 'jpeg'
type FrameCountChoice = '3' | '4' | '6' | '9' | '12'

const FRAME_COUNT_OPTIONS: { value: FrameCountChoice; label: string }[] = [
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '6', label: '6' },
  { value: '9', label: '9' },
  { value: '12', label: '12' },
]

const FORMAT_OPTIONS: { value: FrameFormat; label: string }[] = [
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPEG' },
]

const UNSUPPORTED_VIDEO =
  'That video could not be processed — your browser may not support its codec. Try an MP4 (H.264) or WebM file.'

interface CapturedFrame {
  blob: Blob
  name: string
  time: number
  url: string
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob === null) {
          reject(new Error('canvas could not be encoded'))
          return
        }
        resolve(blob)
      },
      type,
      type === 'image/jpeg' ? 0.92 : undefined,
    )
  })
}

function formatTimestamp(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export default function VideoToFramesPage() {
  const [file, setFile] = useState<File | null>(null)
  const [videoUrl, setVideoUrl] = useState<string | null>(null)
  const [count, setCount] = useState<FrameCountChoice>('6')
  const [format, setFormat] = useState<FrameFormat>('png')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [succeeded, setSucceeded] = useState(false)
  const [frames, setFrames] = useState<CapturedFrame[]>([])
  const [duration, setDuration] = useState<number | null>(null)

  const videoRef = useRef<HTMLVideoElement>(null)
  const videoUrlRef = useRef<string | null>(null)
  const framesRef = useRef<CapturedFrame[]>([])
  framesRef.current = frames

  function releaseAll(): void {
    if (videoUrlRef.current !== null) {
      URL.revokeObjectURL(videoUrlRef.current)
      videoUrlRef.current = null
    }
    for (const frame of framesRef.current) URL.revokeObjectURL(frame.url)
  }

  useEffect(() => () => releaseAll(), [])

  function handleSelect(incoming: File[]): void {
    const chosen = incoming[0]
    if (chosen === undefined || busy) return
    if (videoUrlRef.current !== null) URL.revokeObjectURL(videoUrlRef.current)
    for (const frame of framesRef.current) URL.revokeObjectURL(frame.url)
    const url = URL.createObjectURL(chosen)
    videoUrlRef.current = url
    setVideoUrl(url)
    setFile(chosen)
    setFrames([])
    setSucceeded(false)
    setProgress(null)
    setError(null)
  }

  function handleVideoError(): void {
    if (videoUrlRef.current === null || busy) return
    setError(UNSUPPORTED_VIDEO)
  }

  function reset(): void {
    if (busy) return
    releaseAll()
    setVideoUrl(null)
    setFile(null)
    setFrames([])
    setSucceeded(false)
    setProgress(null)
    setError(null)
    setDuration(null)
    setCount('6')
    setFormat('png')
  }

  async function extract(): Promise<void> {
    const video = videoRef.current
    if (busy || video === null || file === null) return
    setError(null)
    setSucceeded(false)
    for (const frame of framesRef.current) URL.revokeObjectURL(frame.url)
    setFrames([])
    const total = Number.parseInt(count, 10)
    setProgress({ done: 0, total })
    setBusy(true)
    const captured: CapturedFrame[] = []
    try {
      await waitForVideoMetadata(video)
      const length = video.duration
      const width = video.videoWidth
      const height = video.videoHeight
      if (!Number.isFinite(length) || length <= 0 || width === 0 || height === 0) throw new Error('video not decodable')
      setDuration(length)
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('canvas unavailable')
      const type = format === 'png' ? 'image/png' : 'image/jpeg'
      const extension = format === 'png' ? 'png' : 'jpg'
      for (let index = 0; index < total; index += 1) {
        // Evenly spaced midpoints: never land on the first black frame or an unseekable end.
        const target = Math.min((length * (index + 0.5)) / total, Math.max(length - 0.001, 0))
        await seekVideo(video, target)
        await waitForNextFrame()
        context.drawImage(video, 0, 0, width, height)
        const blob = await canvasToBlob(canvas, type)
        const frame: CapturedFrame = {
          blob,
          name: `video-to-frames-${String(index + 1).padStart(2, '0')}.${extension}`,
          time: target,
          url: URL.createObjectURL(blob),
        }
        captured.push(frame)
        setFrames([...captured])
        setProgress({ done: index + 1, total })
      }
      setSucceeded(true)
    } catch {
      for (const frame of captured) URL.revokeObjectURL(frame.url)
      setFrames([])
      setProgress(null)
      setError(UNSUPPORTED_VIDEO)
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="video-to-frames" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept="video/*" title="Drop a video here" hint="MP4, WebM, or MOV — processed locally" onSelect={handleSelect} onError={setError} />

        {file !== null ? (
          <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
              <Film size={16} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{file.name}</span>
              <span className="mt-0.5 block text-xs text-muted">
                {formatBytes(file.size)}
                {duration !== null ? <> · {formatTimestamp(duration)}</> : null}
              </span>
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
          <SegmentedControl
            label="Frames"
            value={count}
            onChange={setCount}
            options={FRAME_COUNT_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
          />
          <SegmentedControl
            label="Format"
            value={format}
            onChange={setFormat}
            options={FORMAT_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
          />
        </div>
        <p className="mt-2 text-xs text-muted">Frames are grabbed at even intervals across the full video duration.</p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void extract()} disabled={busy || file === null} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Film size={15} aria-hidden="true" />}
            {busy ? 'Extracting…' : 'Extract frames'}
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
          ) : (
            <>
              {busy && progress !== null ? (
                <p role="status" className="rounded-[10px] border border-line bg-soft px-3 py-2 text-sm font-semibold text-muted">
                  Extracting frame {Math.min(progress.done + 1, progress.total)} of {progress.total} — thumbnails appear below as they are captured.
                </p>
              ) : succeeded ? (
                <p role="status" className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
                  Extracted {frames.length} frames from {file?.name ?? 'the video'} · {formatTimestamp(duration ?? 0)} total — download any frame below.
                </p>
              ) : (
                <p className="text-xs text-muted">
                  Choose how many frames to grab, then press “Extract frames” — thumbnails appear here after a short processing pass. Everything runs
                  locally in your browser; nothing is uploaded.
                </p>
              )}
              {frames.length > 0 ? (
                <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {frames.map((frame, index) => (
                    <li key={frame.name} className="overflow-hidden rounded-[12px] border border-line bg-surface">
                      <img
                        src={frame.url}
                        alt={`Frame ${index + 1} of the video at ${formatTimestamp(frame.time)}`}
                        className="aspect-video w-full object-cover"
                        loading="lazy"
                      />
                      <div className="flex items-center justify-between gap-2 border-t border-line px-2.5 py-2">
                        <span className="min-w-0 truncate text-xs font-semibold text-muted">{formatTimestamp(frame.time)}</span>
                        <button
                          type="button"
                          onClick={() => downloadBlob(frame.blob, frame.name)}
                          aria-label={`Download ${frame.name}`}
                          className="grid size-8 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent"
                        >
                          <ArrowDownToLine size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
            </>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
