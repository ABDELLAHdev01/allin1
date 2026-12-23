import { useRef, useState } from 'react'
import { AudioLines, Gauge, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { decodeAudioFile, encodeWav, formatDuration } from '../audio-converter/encode'

/** Wildcard MIME fails Dropzone's prefix check on MIME-less drops, so common extensions are listed too. */
const ACCEPT = 'audio/*,.mp3,.wav,.ogg,.oga,.opus,.flac,.m4a,.aac,.mp4,.m4v,.mov,.webm'

const SPEEDS = ['0.5', '0.75', '1.25', '1.5', '2'] as const
type SpeedKey = (typeof SPEEDS)[number]

interface SpeedResult {
  name: string
  size: number
  sourceSeconds: number
  outputSeconds: number
  speedKey: SpeedKey
}

export default function AudioSpeedChangerPage() {
  const [file, setFile] = useState<File | null>(null)
  const [duration, setDuration] = useState<number | null>(null)
  const [speedKey, setSpeedKey] = useState<SpeedKey>('1.5')
  const speed = Number(speedKey)
  const [decoding, setDecoding] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<SpeedResult | null>(null)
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
    setError(null)
    setResult(null)
  }

  async function changeSpeed(): Promise<void> {
    const buffer = bufferRef.current
    if (busy || decoding || buffer === null || duration === null || file === null) return
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const frames = Math.max(1, Math.ceil(buffer.length / speed))
      const context = new OfflineAudioContext(buffer.numberOfChannels, frames, buffer.sampleRate)
      const source = context.createBufferSource()
      source.buffer = buffer
      source.playbackRate.value = speed
      source.connect(context.destination)
      source.start()
      const rendered = await context.startRendering()
      const blob = encodeWav(rendered)
      const name = `${baseName(file.name)}-${speedKey}x.wav`
      downloadBlob(blob, name)
      setResult({ name, size: blob.size, sourceSeconds: duration, outputSeconds: rendered.duration, speedKey })
    } catch {
      setError('Speed change failed — the audio could not be re-rendered or encoded to WAV.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="audio-speed-changer" sidebar={<AdSlot variant="sidebar" />}>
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

        <div className="mt-4">
          <SegmentedControl<SpeedKey>
            label="Speed"
            value={speedKey}
            options={SPEEDS.map((value) => ({ value, label: `${value}x` }))}
            onChange={setSpeedKey}
          />
          <p className="mt-2 text-xs text-muted">
            Pitch shifts with the rate — this changes tempo and pitch together, like speeding up a tape.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void changeSpeed()} disabled={decoding || busy || duration === null} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Gauge size={15} aria-hidden="true" />}
            {busy ? 'Rendering…' : 'Change speed & download'}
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
              Done — {result.speedKey}x · source {formatDuration(result.sourceSeconds)} → output {formatDuration(result.outputSeconds)} ·{' '}
              {formatBytes(result.size)} · {result.name}
            </p>
          ) : decoding ? (
            <p role="status" className="text-xs text-muted">
              Decoding audio…
            </p>
          ) : (
            <p className="text-xs text-muted">
              Drop an audio file to begin — resampling and WAV encoding run entirely in your browser, so your audio never leaves your device.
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
