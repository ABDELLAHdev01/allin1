import { useRef, useState } from 'react'
import { AudioLines, Loader2, RotateCcw, Scissors } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { decodeAudioFile, encodeWav, formatDuration } from '../audio-converter/encode'

const MIN_SLICE_SECONDS = 0.01
/** Wildcard MIME fails Dropzone's prefix check on MIME-less drops, so common extensions are listed too. */
const ACCEPT = 'audio/*,.mp3,.wav,.ogg,.oga,.opus,.flac,.m4a,.aac,.mp4,.m4v,.mov,.webm'

interface TrimResult {
  name: string
  size: number
  sourceSeconds: number
  trimmedSeconds: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** Number-input text without float noise, e.g. 83.4567 → "83.46". */
function secondsInput(value: number): string {
  return Number(value.toFixed(2)).toString()
}

export default function AudioTrimmerPage() {
  const [file, setFile] = useState<File | null>(null)
  const [duration, setDuration] = useState<number | null>(null)
  const [startText, setStartText] = useState('0')
  const [endText, setEndText] = useState('')
  const [decoding, setDecoding] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<TrimResult | null>(null)
  const bufferRef = useRef<AudioBuffer | null>(null)
  const selectedRef = useRef<File | null>(null)

  function handleSelect(files: File[]): void {
    const chosen = files[0]
    if (chosen === undefined) return
    bufferRef.current = null
    selectedRef.current = chosen
    setError(null)
    setResult(null)
    setFile(chosen)
    setDuration(null)
    setDecoding(true)
    void decodeAudioFile(chosen)
      .then((buffer) => {
        if (selectedRef.current !== chosen) return
        bufferRef.current = buffer
        setDuration(buffer.duration)
        setStartText('0')
        setEndText(secondsInput(buffer.duration))
      })
      .catch(() => {
        if (selectedRef.current !== chosen) return
        bufferRef.current = null
        setDuration(null)
        setError('Could not decode this file — try an audio or video format your browser can play (MP3, WAV, M4A, MP4, MOV, WEBM).')
      })
      .finally(() => {
        if (selectedRef.current === chosen) setDecoding(false)
      })
  }

  function reset(): void {
    if (decoding || busy) return
    selectedRef.current = null
    bufferRef.current = null
    setFile(null)
    setDuration(null)
    setStartText('0')
    setEndText('')
    setError(null)
    setResult(null)
  }

  async function trim(): Promise<void> {
    const buffer = bufferRef.current
    if (busy || decoding || buffer === null || duration === null || file === null) return
    setError(null)
    setResult(null)
    const requestedStart = Number.parseFloat(startText)
    const requestedEnd = Number.parseFloat(endText)
    const start = clamp(Number.isNaN(requestedStart) ? 0 : requestedStart, 0, duration)
    const end = clamp(Number.isNaN(requestedEnd) ? duration : requestedEnd, 0, duration)
    setStartText(secondsInput(start))
    setEndText(secondsInput(end))
    if (end - start < MIN_SLICE_SECONDS) {
      setError('End must be after start — set a range of at least 0.01 seconds.')
      return
    }
    setBusy(true)
    try {
      const sampleRate = buffer.sampleRate
      const from = clamp(Math.round(start * sampleRate), 0, buffer.length)
      const to = clamp(Math.round(end * sampleRate), from + 1, buffer.length)
      const blob = encodeWav(buffer, from, to)
      const name = `${baseName(file.name)}-trim.wav`
      downloadBlob(blob, name)
      setResult({ name, size: blob.size, sourceSeconds: duration, trimmedSeconds: (to - from) / sampleRate })
    } catch {
      setError('Trimming failed — the slice could not be encoded to WAV.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="audio-trimmer" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop an audio or video file here" hint="MP3 · WAV · M4A · MP4 · MOV · WEBM — decoded locally" onSelect={handleSelect} />

        {file !== null ? (
          <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
              <AudioLines size={16} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{file.name}</span>
              <span className="mt-0.5 block text-xs text-muted">
                {formatBytes(file.size)}
                {duration !== null ? <> · {formatDuration(duration)}</> : null}
              </span>
            </span>
          </div>
        ) : null}

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="trim-start" className="mb-1.5 block text-sm font-semibold">
              Start (seconds)
            </label>
            <input
              id="trim-start"
              type="number"
              min={0}
              step={0.1}
              value={startText}
              onChange={(event) => setStartText(event.target.value)}
              disabled={duration === null}
              aria-label="Trim start in seconds"
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent disabled:opacity-50"
            />
          </div>
          <div>
            <label htmlFor="trim-end" className="mb-1.5 block text-sm font-semibold">
              End (seconds)
            </label>
            <input
              id="trim-end"
              type="number"
              min={0}
              step={0.1}
              value={endText}
              onChange={(event) => setEndText(event.target.value)}
              disabled={duration === null}
              aria-label="Trim end in seconds"
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent disabled:opacity-50"
            />
          </div>
        </div>
        <p className="mt-2 text-xs text-muted">
          {duration !== null ? (
            <>
              Detected duration: <span className="font-semibold text-ink">{formatDuration(duration)}</span> · start and end are clamped to it.
            </>
          ) : (
            'Duration appears once the file is decoded.'
          )}
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void trim()} disabled={decoding || busy || duration === null} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Scissors size={15} aria-hidden="true" />}
            {busy ? 'Trimming…' : 'Trim & download'}
          </button>
          <button type="button" onClick={reset} disabled={decoding || busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" className="mt-4">
          {error !== null ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : result !== null ? (
            <p role="status" className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
              Trimmed — source {formatDuration(result.sourceSeconds)} · output {formatDuration(result.trimmedSeconds)} · {formatBytes(result.size)} · {result.name}
            </p>
          ) : decoding ? (
            <p role="status" className="text-xs text-muted">
              Decoding audio…
            </p>
          ) : (
            <p className="text-xs text-muted">Decoded and trimmed locally in your browser — your audio never leaves your device.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
