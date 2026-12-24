import { useState } from 'react'
import { ArrowDownToLine, AudioLines, Film, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { decodeAudioFile, encodeMp3, formatDuration, sourceFormatLabel, type Mp3Bitrate } from '../audio-converter/encode'

type BitrateChoice = '128' | '192' | '320'

const ACCEPT = 'video/*,.mp4,.m4v,.mov,.webm,audio/*'
const BITRATE_OPTIONS: { value: BitrateChoice; label: string }[] = [
  { value: '128', label: '128 kbps' },
  { value: '192', label: '192 kbps' },
  { value: '320', label: '320 kbps' },
]

interface ExtractResult {
  blob: Blob
  name: string
  summary: string
}

export default function Mp4ToMp3Page() {
  const [file, setFile] = useState<File | null>(null)
  const [bitrate, setBitrate] = useState<BitrateChoice>('192')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ExtractResult | null>(null)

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

  async function extract(): Promise<void> {
    if (busy) return
    setError(null)
    setResult(null)
    if (file === null) {
      setError('Drop a video file first — there is nothing to extract yet.')
      return
    }
    setBusy(true)
    try {
      const buffer = await decodeAudioFile(file)
      const blob = await encodeMp3(buffer, Number(bitrate) as Mp3Bitrate)
      const name = `${baseName(file.name)}.mp3`
      const summary = `Extracted — ${sourceFormatLabel(file)} · ${formatBytes(file.size)} → MP3 ${bitrate} kbps · ${formatBytes(blob.size)} · ${formatDuration(buffer.duration)}`
      setResult({ blob, name, summary })
    } catch {
      setError('Could not extract audio — the browser could not decode a playable audio track from this file.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="mp4-to-mp3" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop a video file here" hint="MP4 · MOV · WEBM — nothing is uploaded" onSelect={handleSelect} />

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

        <div className="mt-4 max-w-sm">
          <SegmentedControl label="MP3 bitrate" value={bitrate} onChange={setBitrate} options={BITRATE_OPTIONS} />
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void extract()} disabled={busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <AudioLines size={15} aria-hidden="true" />}
            {busy ? 'Extracting…' : 'Extract MP3'}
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
            <p className="text-xs text-muted">Audio is decoded entirely in your browser — nothing is uploaded.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
