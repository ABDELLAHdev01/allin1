import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { Download, FileText, Layers, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

const ACCEPT = 'application/pdf,.pdf'

const INVALID_PDF = 'That PDF is encrypted, password-protected or corrupt — try another file.'

interface FlattenResult {
  name: string
  fields: number
  pages: number
}

export default function FlattenPdfFormsPage() {
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [result, setResult] = useState<FlattenResult | null>(null)

  function clearOutcomes(): void {
    setError(null)
    setNotice(null)
    setResult(null)
  }

  function handleSelect(incoming: File[]): void {
    const chosen = incoming[0]
    if (chosen === undefined) return
    clearOutcomes()
    setFile(chosen)
  }

  async function flatten(): Promise<void> {
    if (busy || file === null) return
    clearOutcomes()
    let phase: 'load' | 'flatten' = 'load'
    setBusy(true)
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer())
      phase = 'flatten'
      if (doc.catalog.getAcroForm() === undefined) {
        setNotice('No form fields found — this PDF has no AcroForm to flatten.')
        return
      }
      const form = doc.getForm()
      const fields = form.getFields()
      if (fields.length === 0) {
        setNotice('No form fields found — this PDF has no fillable fields to flatten.')
        return
      }
      form.flatten()
      const bytes = await doc.save()
      const name = `${baseName(file.name)}-flattened.pdf`
      downloadBlob(new Blob([bytes.slice()]), name)
      setResult({ name, fields: fields.length, pages: doc.getPageCount() })
    } catch {
      setError(phase === 'load' ? INVALID_PDF : 'Flattening failed — the form fields could not be baked into the pages.')
    } finally {
      setBusy(false)
    }
  }

  function reset(): void {
    if (busy) return
    setFile(null)
    clearOutcomes()
  }

  return (
    <ToolLayout slug="flatten-pdf-forms" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept={ACCEPT}
          title="Drop a fillable PDF here"
          hint="Flattened locally — nothing is uploaded"
          onSelect={handleSelect}
        />

        {file !== null ? (
          <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
              <FileText size={16} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{file.name}</span>
              <span className="mt-0.5 block text-xs text-muted">{formatBytes(file.size)}</span>
            </span>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void flatten()} disabled={file === null || busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Layers size={15} aria-hidden="true" />}
            {busy ? 'Flattening…' : 'Flatten and download'}
          </button>
          <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" aria-live="polite" className="mt-4">
          {error !== null ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : notice !== null ? (
            <p className="rounded-[10px] border border-line bg-soft px-3 py-2 text-sm text-muted">{notice}</p>
          ) : result !== null ? (
            <div className="space-y-2">
              <p className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
                Flattened {result.fields} form {result.fields === 1 ? 'field' : 'fields'} across {result.pages}{' '}
                {result.pages === 1 ? 'page' : 'pages'} — {result.name}
              </p>
              <p className="flex items-center gap-2 text-xs text-muted">
                <Download size={13} aria-hidden="true" /> The flattened copy was saved to your downloads.
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted">
              Drop a PDF above and press Flatten — form fields are baked into the page locally in your browser.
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
