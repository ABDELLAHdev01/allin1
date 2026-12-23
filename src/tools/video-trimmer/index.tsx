import { useRef, useState } from 'react'
import { Film, Loader2, RotateCcw, Scissors } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { describeVideoError, readVideoDuration, recordVideoToWebm } from '../video-compressor/recorder'

interface TrimResult {
  name: string
  size: number
}

function formatSeconds(seconds: number): string {
  if (seconds >= 60) {
    const minutes = Math.floor(seconds / 60)
    return `${minutes}m ${(seconds - minutes * 60).toFixed(1)}s`
  }
  return `${seconds.toFixed(1)} s`
}

function oneDecimal(seconds: number): string {
  return String(Math.round(seconds * 10) / 10)
}

export default function VideoTrimmerPage() {
  const [file, setFile] = useState<File | null>(null)
  const [start, setStart] = useState('0')
  const [end, setEnd] = useState('')
  const [duration, setDuration] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<TrimResult | null>(null)
  const loadToken = useRef(0)

  const durationKnown = duration !== null && Number.isFinite(duration)

  function handleSelect(files: File[]): void {
    const chosen = files[0]
    if (chosen === undefined) return
    const token = loadToken.current + 1
    loadToken.current = token
    setError(null)
    setResult(null)
    setDuration(null)
    setStart('0')
    setEnd('')
    setFile(chosen)
    void detectDuration(chosen, token)
  }

  async function detectDuration(target: File, token: number): Promise<void> {
    try {
      const seconds = await readVideoDuration(target)
      if (loadToken.current !== token) return
      setDuration(seconds)
      if (Number.isFinite(seconds)) setEnd(oneDecimal(seconds))
    } catch {
      if (loadToken.current === token) setDuration(Number.NaN)
    }
  }

  function reset(): void {
    if (busy) return
    loadToken.current += 1
    setFile(null)
    setStart('0')
    setEnd('')
    setDuration(null)
    setError(null)
    setResult(null)
    setProgress(null)
  }

  async function run(): Promise<void> {
    if (busy || file === null || !durationKnown) return
    const startValue = Number.parseFloat(start)
    const endValue = Number.parseFloat(end)
    if (!Number.isFinite(startValue) || !Number.isFinite(endValue) || startValue < 0 || endValue <= startValue || endValue > duration + 0.25) {
      setError('Set a start time before the end time — both inside the video duration.')
      return
    }
    setError(null)
    setResult(null)
    setBusy(true)
    try {
      const { blob } = await recordVideoToWebm({
        file,
        startAt: Math.max(0, startValue),
        endAt: Math.min(endValue, duration),
        onProgress: (fraction) => setProgress(Math.min(99, Math.max(1, Math.round(fraction * 100)))),
      })
      const name = `${baseName(file.name)}-trimmed.webm`
      downloadBlob(blob, name)
      setResult({ name, size: blob.size })
    } catch (error) {
      setError(describeVideoError(error))
    } finally {
      setBusy(false)
      setProgress(null)
    }
  }

  return (
    <ToolLayout slug="video-trimmer" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="video/*"
          title="Drop a video here"
          hint="MP4, WebM or MOV · trimmed locally in your browser"
          onSelect={handleSelect}
        />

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

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Start (seconds)</span>
            <input
              type="number"
              min={0}
              step={0.1}
              aria-label="Start time in seconds"
              value={start}
              onChange={(event) => setStart(event.target.value)}
              disabled={busy}
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent disabled:opacity-50"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">End (seconds)</span>
            <input
              type="number"
              min={0}
              step={0.1}
              aria-label="End time in seconds"
              value={end}
              onChange={(event) => setEnd(event.target.value)}
              disabled={busy}
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent disabled:opacity-50"
            />
          </label>
        </div>
        <p className="mt-2 text-xs text-muted">
          {file === null
            ? 'Load a video to detect its duration.'
            : duration === null
              ? 'Reading duration…'
              : durationKnown
                ? `Detected duration: ${formatSeconds(duration)} — pick a start and end inside it.`
                : 'Duration could not be read — this file may not be trimmable.'}
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void run()}
            disabled={busy || file === null || !durationKnown}
            className={primaryButton}
          >
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Scissors size={15} aria-hidden="true" />}
            {busy ? 'Recording…' : 'Trim & download'}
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
          ) : busy ? (
            <p role="status" className="text-xs font-semibold text-muted">
              Recording… {progress ?? 0}%
            </p>
          ) : result !== null ? (
            <p role="status" className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
              Trimmed — {result.name} · {formatBytes(result.size)}
            </p>
          ) : (
            <p className="text-xs text-muted">Trimming runs entirely in your browser — your video is never uploaded.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
