import { useState } from 'react'
import { ArrowDownToLine, AudioLines, Loader2, Repeat, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { decodeAudioFile, encodeMp3, encodeWav, formatDuration, sourceFormatLabel, type Mp3Bitrate } from './encode'

type OutputFormat = 'wav' | 'mp3'
type BitrateChoice = '128' | '192' | '320'

/** Wildcard MIME fails Dropzone's prefix check on MIME-less drops, so common extensions are listed too. */
const ACCEPT = 'audio/*,.mp3,.wav,.ogg,.oga,.opus,.flac,.m4a,.aac,.mp4,.m4v,.mov,.webm'
const FORMAT_OPTIONS: { value: OutputFormat; label: string }[] = [
  { value: 'wav', label: 'WAV (16-bit)' },
  { value: 'mp3', label: 'MP3' },
]
const BITRATE_OPTIONS: { value: BitrateChoice; label: string }[] = [
  { value: '128', label: '128 kbps' },
  { value: '192', label: '192 kbps' },
  { value: '320', label: '320 kbps' },
]
interface ConvertResult {
  blob: Blob
  name: string
  summary: string
}

export default function AudioConverterPage() {
  const [file, setFile] = useState<File | null>(null)
  const [format, setFormat] = useState<OutputFormat>('mp3')
  const [bitrate, setBitrate] = useState<BitrateChoice>('192')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ConvertResult | null>(null)

  function handleSelect(files: File[]): void {
    const chosen = files[0]
    if (chosen === undefined) return
    setError(null)
    setResult(null)
    setFile(chosen)
  }

  function reset(): void {
    if (busy) return
    setFile(null)
    setError(null)
    setResult(null)
  }

  async function convert(): Promise<void> {
    if (busy) return
    setError(null)
    setResult(null)
    if (file === null) {
      setError('Drop an audio file first — there is nothing to convert yet.')
      return
    }
    setBusy(true)
    try {
      const buffer = await decodeAudioFile(file)
      const kbps = Number(bitrate) as Mp3Bitrate
      const blob = format === 'wav' ? encodeWav(buffer) : await encodeMp3(buffer, kbps)
      const name = `${baseName(file.name)}.${format}`
      const target = format === 'wav' ? 'WAV 16-bit PCM' : `MP3 ${bitrate} kbps`
      const summary = `Converted — ${sourceFormatLabel(file)} · ${formatBytes(file.size)} → ${target} · ${formatBytes(blob.size)} · ${formatDuration(buffer.duration)}`
      setResult({ blob, name, summary })
    } catch {
      setError('Could not convert this file — try an audio or video format your browser can play (MP3, WAV, M4A, MP4, WEBM).')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="audio-converter" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop an audio file here" hint="MP3 · WAV · M4A · OGG · MP4 · WEBM — decoded locally" onSelect={handleSelect} />

        {file !== null ? (
          <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
              <AudioLines size={16} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{file.name}</span>
              <span className="mt-0.5 block text-xs text-muted">{formatBytes(file.size)}</span>
            </span>
          </div>
        ) : null}

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SegmentedControl label="Output format" value={format} onChange={setFormat} options={FORMAT_OPTIONS} />
          {format === 'mp3' ? <SegmentedControl label="MP3 bitrate" value={bitrate} onChange={setBitrate} options={BITRATE_OPTIONS} /> : null}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void convert()} disabled={busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Repeat size={15} aria-hidden="true" />}
            {busy ? 'Converting…' : 'Convert'}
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
          ) : result !== null ? (
            <div role="status" className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2">
              <p className="text-sm font-semibold text-[var(--green)]">{result.summary}</p>
              <button
                type="button"
                onClick={() => downloadBlob(result.blob, result.name)}
                aria-label={`Download ${result.name}`}
                className={`${secondaryButton} mt-2`}
              >
                <ArrowDownToLine size={15} aria-hidden="true" /> Download {result.name}
              </button>
            </div>
          ) : (
            <p className="text-xs text-muted">Decoded and converted in your browser — your audio never leaves your device.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
