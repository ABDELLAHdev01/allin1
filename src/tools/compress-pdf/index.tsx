import { useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { FileText, Loader2, Minimize2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

const ACCEPT = 'application/pdf,.pdf'

interface CompressResult {
  originalSize: number
  newSize: number
  pct: number
  saved: boolean
  name: string
}

/** Runs one metadata-clearing setter; a throwing setter must never abort the compression run. */
function tryClearMetadata(clear: () => void): void {
  try {
    clear()
  } catch {
    // Metadata is best-effort; a field that cannot be cleared is left as is.
  }
}

export default function CompressPdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [reading, setReading] = useState(false)
  const [removeMetadata, setRemoveMetadata] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<CompressResult | null>(null)
  const inspectToken = useRef(0)

  function clearOutcomes() {
    setError(null)
    setResult(null)
  }

  function handleSelect(incoming: File[]) {
    const chosen = incoming[0]
    if (chosen === undefined) return
    const token = inspectToken.current + 1
    inspectToken.current = token
    clearOutcomes()
    setFile(chosen)
    setPageCount(0)
    setReading(true)
    void inspect(chosen, token)
  }

  /** Reads the page count up front; encrypted or broken files surface here. */
  async function inspect(chosen: File, token: number): Promise<void> {
    try {
      const doc = await PDFDocument.load(await chosen.arrayBuffer())
      if (inspectToken.current !== token) return
      setPageCount(doc.getPageCount())
    } catch {
      if (inspectToken.current !== token) return
      setFile(null)
      setError('That PDF is encrypted, password-protected or corrupt — try another file.')
    } finally {
      if (inspectToken.current === token) setReading(false)
    }
  }

  async function run() {
    if (reading || busy) return
    clearOutcomes()
    if (file === null) {
      setError('Nothing to compress yet — drop a PDF above first; the request is invalid without a file.')
      return
    }
    if (pageCount < 1) return
    setBusy(true)
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer())
      if (removeMetadata) {
        tryClearMetadata(() => doc.setTitle(''))
        tryClearMetadata(() => doc.setAuthor(''))
        tryClearMetadata(() => doc.setSubject(''))
        tryClearMetadata(() => doc.setKeywords([]))
        tryClearMetadata(() => doc.setProducer(''))
        tryClearMetadata(() => doc.setCreator(''))
      }
      const bytes = await doc.save({ useObjectStreams: true })
      const name = `${baseName(file.name)}-compressed.pdf`
      downloadBlob(new Blob([bytes.slice()]), name)
      const saved = bytes.length < file.size
      const pct = saved ? Math.round(((file.size - bytes.length) / file.size) * 100) : 0
      setResult({ originalSize: file.size, newSize: bytes.length, pct, saved, name })
    } catch {
      setError('Compression failed — the PDF may be encrypted, password-protected or corrupt.')
    } finally {
      setBusy(false)
    }
  }

  function reset() {
    if (reading || busy) return
    inspectToken.current += 1
    setFile(null)
    setPageCount(0)
    setReading(false)
    setRemoveMetadata(true)
    clearOutcomes()
  }

  return (
    <ToolLayout slug="compress-pdf" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop a PDF here" hint="Compress locally — nothing is uploaded" onSelect={handleSelect} />

        {file !== null ? (
          <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
              {reading ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <FileText size={16} strokeWidth={1.7} aria-hidden="true" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{file.name}</span>
              <span className="mt-0.5 block text-xs text-muted">
                {formatBytes(file.size)}
                {reading ? <> · Reading pages…</> : <> · {pageCount} {pageCount === 1 ? 'page' : 'pages'}</>}
              </span>
            </span>
          </div>
        ) : (
          <div className="mt-4 rounded-[12px] border border-line bg-soft p-8 text-center">
            <p className="text-sm font-semibold">No PDF loaded yet</p>
            <p className="mt-1 text-xs text-muted">Drop a PDF above to see its page count and compress it.</p>
          </div>
        )}

        <div className="mt-4">
          <label
            className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[10px] border border-line bg-surface px-3 text-sm font-semibold transition-colors hover:border-accent ${
              removeMetadata ? 'text-accent' : 'text-muted hover:text-accent'
            }`}
          >
            <input
              type="checkbox"
              checked={removeMetadata}
              onChange={(event) => {
                setRemoveMetadata(event.target.checked)
                clearOutcomes()
              }}
              className="size-4 accent-[#454bd6]"
            />
            Remove metadata (title, author, dates)
          </label>
          <p className="mt-2 text-xs text-muted">Works best on text-based PDFs — scanned or image-heavy documents may not shrink.</p>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void run()} disabled={reading || busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Minimize2 size={15} aria-hidden="true" />}
            {busy ? 'Compressing…' : 'Compress PDF'}
          </button>
          <button type="button" onClick={reset} disabled={reading || busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">Processed locally in your browser — the PDF never leaves your device.</p>

        {error !== null ? (
          <div data-result role="alert" className="mt-3 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {error}
          </div>
        ) : null}
        {error === null && result !== null ? (
          <div data-result role="status" className="mt-3 rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
            {result.saved
              ? `Compressed ${formatBytes(result.originalSize)} → ${formatBytes(result.newSize)} (${result.pct}% smaller) · ${result.name}`
              : `No savings — ${formatBytes(result.newSize)} · already optimized or image-heavy · ${result.name}`}
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
