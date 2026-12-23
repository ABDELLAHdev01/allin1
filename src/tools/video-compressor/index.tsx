import { useState } from 'react'
import { FileVideo, Film, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { describeVideoError, recordVideoToWebm } from './recorder'

type Preset = 'low' | 'medium' | 'high'
type AudioChoice = 'keep' | 'remove'

const PRESETS: Record<Preset, { maxDimension: number; videoBitsPerSecond: number }> = {
  low: { maxDimension: 480, videoBitsPerSecond: 600_000 },
  medium: { maxDimension: 720, videoBitsPerSecond: 1_500_000 },
  high: { maxDimension: 1080, videoBitsPerSecond: 2_500_000 },
}

const PRESET_OPTIONS: { value: Preset; label: string }[] = [
  { value: 'low', label: 'Low · 480p' },
  { value: 'medium', label: 'Medium · 720p' },
  { value: 'high', label: 'High · 1080p' },
]

const AUDIO_OPTIONS: { value: AudioChoice; label: string }[] = [
  { value: 'keep', label: 'Keep audio' },
  { value: 'remove', label: 'Remove audio' },
]

interface CompressResult {
  name: string
  originalSize: number
  compressedSize: number
}

function savedLabel(result: CompressResult): string {
  const percent = Math.round((1 - result.compressedSize / result.originalSize) * 100)
  if (percent >= 1) return `${percent}% saved`
  if (percent <= -1) return `${percent * -1}% bigger`
  return 'no size change'
}

export default function VideoCompressorPage() {
  const [file, setFile] = useState<File | null>(null)
  const [preset, setPreset] = useState<Preset>('medium')
  const [audioChoice, setAudioChoice] = useState<AudioChoice>('keep')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<CompressResult | null>(null)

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
    setProgress(null)
  }

  async function run(): Promise<void> {
    if (busy || file === null) return
    setError(null)
    setResult(null)
    setBusy(true)
    try {
      const config = PRESETS[preset]
      const { blob } = await recordVideoToWebm({
        file,
        maxDimension: config.maxDimension,
        videoBitsPerSecond: config.videoBitsPerSecond,
        keepAudio: audioChoice === 'keep',
        onProgress: (fraction) => setProgress(Math.min(99, Math.round(fraction * 100))),
      })
      const name = `${baseName(file.name)}-compressed.webm`
      downloadBlob(blob, name)
      setResult({ name, originalSize: file.size, compressedSize: blob.size })
    } catch (error) {
      setError(describeVideoError(error))
    } finally {
      setBusy(false)
      setProgress(null)
    }
  }

  return (
    <ToolLayout slug="video-compressor" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="video/*"
          title="Drop a video here"
          hint="MP4, WebM or MOV · compressed locally in your browser"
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
          <SegmentedControl
            label="Quality preset"
            value={preset}
            onChange={setPreset}
            options={PRESET_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
          />
          <SegmentedControl
            label="Audio track"
            value={audioChoice}
            onChange={setAudioChoice}
            options={AUDIO_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
          />
        </div>
        <p className="mt-2 text-xs text-muted">
          VP8/WebM output · target {Math.round(PRESETS[preset].videoBitsPerSecond / 1000)} kbps at{' '}
          {PRESET_OPTIONS.find((option) => option.value === preset)?.label ?? ''} resolution.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void run()} disabled={busy || file === null} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <FileVideo size={15} aria-hidden="true" />}
            {busy ? 'Compressing…' : 'Compress & download'}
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
              Compressed — {result.name} · {formatBytes(result.originalSize)} → {formatBytes(result.compressedSize)} ·{' '}
              {savedLabel(result)}
            </p>
          ) : (
            <p className="text-xs text-muted">Compression runs entirely in your browser — your video is never uploaded.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
