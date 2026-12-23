import { useRef, useState } from 'react'
import { AudioLines, Loader2, RotateCcw, Volume2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { decodeAudioFile, encodeWav, formatDuration } from '../audio-converter/encode'

/** Wildcard MIME fails Dropzone's prefix check on MIME-less drops, so common extensions are listed too. */
const ACCEPT = 'audio/*,.mp3,.wav,.ogg,.oga,.opus,.flac,.m4a,.aac,.mp4,.m4v,.mov,.webm'

interface FadeResult {
  name: string
  size: number
  sourceSeconds: number
  outputSeconds: number
  fadeIn: number
  fadeOut: number
}

/** Text input for non-negative seconds: digits and at most one dot. */
function secondsText(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, '')
  const dot = cleaned.indexOf('.')
  return dot === -1 ? cleaned : cleaned.slice(0, dot + 1) + cleaned.slice(dot + 1).replace(/\./g, '')
}

function parseSeconds(raw: string): number {
  const parsed = Number.parseFloat(raw)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0
}

export default function AudioFadePage() {
  const [file, setFile] = useState<File | null>(null)
  const [duration, setDuration] = useState<number | null>(null)
  const [fadeInText, setFadeInText] = useState('2')
  const [fadeOutText, setFadeOutText] = useState('2')
  const [decoding, setDecoding] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<FadeResult | null>(null)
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
    setFadeInText('2')
    setFadeOutText('2')
    setError(null)
    setResult(null)
  }

  async function applyFades(): Promise<void> {
    const buffer = bufferRef.current
    if (busy || decoding || buffer === null || duration === null || file === null) return
    setError(null)
    setResult(null)
    const fadeIn = parseSeconds(fadeInText)
    const fadeOut = parseSeconds(fadeOutText)
    if (fadeIn === 0 && fadeOut === 0) {
      setError('Set a fade-in, a fade-out, or both.')
      return
    }
    if (fadeIn + fadeOut > duration) {
      setError(`Fades of ${fadeIn}s + ${fadeOut}s do not fit inside ${formatDuration(duration)} — shorten them.`)
      return
    }
    setBusy(true)
    try {
      const context = new OfflineAudioContext(buffer.numberOfChannels, buffer.length, buffer.sampleRate)
      const source = context.createBufferSource()
      source.buffer = buffer
      const gain = context.createGain()
      const end = buffer.duration
      if (fadeIn > 0) {
        gain.gain.setValueAtTime(0, 0)
        gain.gain.linearRampToValueAtTime(1, fadeIn)
      }
      if (fadeOut > 0) {
        gain.gain.setValueAtTime(1, Math.max(fadeIn, end - fadeOut))
        gain.gain.linearRampToValueAtTime(0, end)
      }
      source.connect(gain)
      gain.connect(context.destination)
      source.start()
      const rendered = await context.startRendering()
      const blob = encodeWav(rendered)
      const name = `${baseName(file.name)}-faded.wav`
      downloadBlob(blob, name)
      setResult({ name, size: blob.size, sourceSeconds: duration, outputSeconds: rendered.duration, fadeIn, fadeOut })
    } catch {
      setError('Fading failed — the audio could not be rendered or encoded to WAV.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="audio-fade" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop an audio file here" hint="MP3 · WAV · M4A · MP4 · MOV · WEBM — decoded locally" onSelect={handleSelect} />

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
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Fade-in (seconds)</span>
            <input
              type="text"
              inputMode="decimal"
              value={fadeInText}
              onChange={(event) => setFadeInText(secondsText(event.target.value))}
              disabled={duration === null}
              aria-label="Fade-in length in seconds"
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent disabled:opacity-50"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Fade-out (seconds)</span>
            <input
              type="text"
              inputMode="decimal"
              value={fadeOutText}
              onChange={(event) => setFadeOutText(secondsText(event.target.value))}
              disabled={duration === null}
              aria-label="Fade-out length in seconds"
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent disabled:opacity-50"
            />
          </label>
        </div>
        <p className="mt-2 text-xs text-muted">
          {duration !== null ? (
            <>
              Source duration: <span className="font-semibold text-ink">{formatDuration(duration)}</span> · output stays{' '}
              {formatDuration(duration)} — fades only change volume, not length.
            </>
          ) : (
            'Duration appears once the file is decoded.'
          )}
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void applyFades()} disabled={decoding || busy || duration === null} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
            {busy ? 'Applying fades…' : 'Apply fades & download'}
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
              Faded — {result.fadeIn}s in · {result.fadeOut}s out · duration {formatDuration(result.outputSeconds)} ·{' '}
              {formatBytes(result.size)} · {result.name}
            </p>
          ) : decoding ? (
            <p role="status" className="text-xs text-muted">
              Decoding audio…
            </p>
          ) : (
            <p className="text-xs text-muted">
              Drop an audio file to begin — fades are applied locally in your browser, so your audio never leaves your device.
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
