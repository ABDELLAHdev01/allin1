import { useState } from 'react'
import { Film, Loader2, RotateCcw, VolumeX } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { describeVideoError, recordVideoToWebm } from '../video-compressor/recorder'

interface MuteResult {
  name: string
  size: number
}

export default function MuteVideoPage() {
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<MuteResult | null>(null)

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
      // Video only: the recorder stream never receives an audio track.
      const { blob } = await recordVideoToWebm({
        file,
        onProgress: (fraction) => setProgress(Math.min(99, Math.round(fraction * 100))),
      })
      const name = `${baseName(file.name)}-muted.webm`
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
    <ToolLayout slug="mute-video" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="video/*"
          title="Drop a video here"
          hint="MP4, WebM or MOV · audio stripped locally"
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

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void run()} disabled={busy || file === null} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
            {busy ? 'Removing audio…' : 'Remove audio'}
          </button>
          <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">The output keeps the original resolution and picture quality as a silent WebM.</p>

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
              Audio removed — {result.name} · {formatBytes(result.size)}
            </p>
          ) : (
            <p className="text-xs text-muted">Audio is stripped locally in your browser — your video never leaves your device.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
