import { useRef, useState } from 'react'
import { AudioLines, Loader2, RotateCcw, SlidersHorizontal } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { decodeAudioFile, encodeWav, formatDuration } from '../audio-converter/encode'

/** Wildcard MIME fails Dropzone's prefix check on MIME-less drops, so common extensions are listed too. */
const ACCEPT = 'audio/*,.mp3,.wav,.ogg,.oga,.opus,.flac,.m4a,.aac,.mp4,.m4v,.mov,.webm'

const TARGET_LINEAR = 10 ** (-1 / 20) // −1 dBFS
const MAX_BOOST_LINEAR = 10 ** (3 / 20) // +3 dB cap on quiet sources

interface NormalizeResult {
  name: string
  size: number
  peakDbfs: number
  gainDb: number
  seconds: number
}

function peakOf(buffer: AudioBuffer): number {
  let max = 0
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel)
    for (let index = 0; index < data.length; index += 1) {
      const abs = Math.abs(data[index])
      if (abs > max) max = abs
    }
  }
  return max
}

function toDb(linear: number): number {
  return 20 * Math.log10(Math.max(linear, 1e-9))
}

export default function AudioNormalizerPage() {
  const [file, setFile] = useState<File | null>(null)
  const [duration, setDuration] = useState<number | null>(null)
  const [gainDb, setGainDb] = useState<number | null>(null)
  const [peakDbfs, setPeakDbfs] = useState<number | null>(null)
  const [decoding, setDecoding] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<NormalizeResult | null>(null)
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
    setGainDb(null)
    setPeakDbfs(null)
    setDecoding(true)
    void decodeAudioFile(chosen)
      .then((buffer) => {
        if (selectedRef.current !== chosen) return
        bufferRef.current = buffer
        setDuration(buffer.duration)
        const peak = peakOf(buffer)
        if (peak <= 0) {
          setError('This file is silent — there is no peak to normalize against.')
          return
        }
        const gain = Math.min(TARGET_LINEAR / peak, MAX_BOOST_LINEAR)
        setPeakDbfs(toDb(peak))
        setGainDb(toDb(gain))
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
    setGainDb(null)
    setPeakDbfs(null)
    setError(null)
    setResult(null)
  }

  async function normalize(): Promise<void> {
    const buffer = bufferRef.current
    if (busy || decoding || buffer === null || gainDb === null || file === null) return
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const gain = 10 ** (gainDb / 20)
      const context = new OfflineAudioContext(buffer.numberOfChannels, buffer.length, buffer.sampleRate)
      const source = context.createBufferSource()
      source.buffer = buffer
      const gainNode = context.createGain()
      gainNode.gain.value = gain
      source.connect(gainNode)
      gainNode.connect(context.destination)
      source.start()
      const rendered = await context.startRendering()
      const blob = encodeWav(rendered)
      const name = `${baseName(file.name)}-normalized.wav`
      downloadBlob(blob, name)
      setResult({ name, size: blob.size, peakDbfs: toDb(peakOf(rendered)), gainDb, seconds: rendered.duration })
    } catch {
      setError('Normalization failed — the audio could not be rendered or encoded to WAV.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="audio-normalizer" sidebar={<AdSlot variant="sidebar" />}>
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

        <p className="mt-2 text-xs text-muted">
          {peakDbfs !== null && gainDb !== null ? (
            <>
              Peak <span className="font-semibold text-ink">{peakDbfs.toFixed(2)} dBFS</span> · applying{' '}
              <span className="font-semibold text-ink">
                {gainDb >= 0 ? '+' : ''}
                {gainDb.toFixed(2)} dB
              </span>{' '}
              to land the loudest sample at −1 dBFS (boost capped at +3 dB).
            </>
          ) : duration !== null ? (
            'Peak measured — ready to normalize.'
          ) : (
            'The peak level appears once the file is decoded.'
          )}
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void normalize()} disabled={decoding || busy || gainDb === null} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <SlidersHorizontal size={15} aria-hidden="true" />}
            {busy ? 'Normalizing…' : 'Normalize & download'}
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
              Normalized — peak {result.peakDbfs.toFixed(2)} dBFS → −1.00 dBFS (gain {result.gainDb >= 0 ? '+' : ''}
              {result.gainDb.toFixed(2)} dB) · {formatDuration(result.seconds)} · {formatBytes(result.size)} · {result.name}
            </p>
          ) : decoding ? (
            <p role="status" className="text-xs text-muted">
              Decoding audio…
            </p>
          ) : (
            <p className="text-xs text-muted">
              Drop an audio file to begin — peak analysis and WAV encoding run entirely in your browser, so your audio never leaves your
              device.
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
