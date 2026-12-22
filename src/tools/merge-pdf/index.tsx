import { useEffect, useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { ChevronDown, ChevronUp, Layers, Loader2, Trash2, X } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { downloadBlob, formatBytes } from '../../lib/files'

interface QueuedPdf {
  id: number
  file: File
  status: 'reading' | 'ready' | 'failed'
  pages: number
  error?: string
}

const ACCEPT = 'application/pdf,.pdf'

async function inspectPdf(file: File): Promise<number> {
  const bytes = await file.arrayBuffer()
  const doc = await PDFDocument.load(bytes)
  return doc.getPageCount()
}

export default function MergePdfPage() {
  const [files, setFiles] = useState<QueuedPdf[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [summary, setSummary] = useState<string | null>(null)
  const nextId = useRef(1)
  const filesRef = useRef<QueuedPdf[]>([])
  filesRef.current = files

  const ready = files.filter((item) => item.status === 'ready')
  const totalPages = ready.reduce((sum, item) => sum + item.pages, 0)

  useEffect(
    () => () => {
      void filesRef.current
    },
    [],
  )

  function addFiles(incoming: File[]) {
    const created: QueuedPdf[] = incoming.map((file) => {
      const id = nextId.current
      nextId.current += 1
      return { id, file, status: 'reading', pages: 0 }
    })
    setFiles((current) => [...current, ...created])
    setError(null)
    setSummary(null)
    for (const item of created) {
      void inspectPdf(item.file)
        .then((pages) => {
          setFiles((current) => current.map((entry) => (entry.id === item.id ? { ...entry, status: 'ready', pages } : entry)))
        })
        .catch(() => {
          setFiles((current) =>
            current.map((entry) =>
              entry.id === item.id ? { ...entry, status: 'failed', error: 'Encrypted, password-protected or corrupt PDF.' } : entry,
            ),
          )
        })
    }
  }

  function removeFile(id: number) {
    setFiles((current) => current.filter((item) => item.id !== id))
    setSummary(null)
  }

  function clearAll() {
    setFiles([])
    setError(null)
    setSummary(null)
  }

  function moveFile(id: number, direction: -1 | 1) {
    setFiles((current) => {
      const index = current.findIndex((item) => item.id === id)
      const target = index + direction
      if (index < 0 || target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
    setSummary(null)
  }

  async function mergeAndDownload() {
    const queue = ready
    if (busy || queue.length < 2) return
    setBusy(true)
    setError(null)
    setSummary(null)
    try {
      const merged = await PDFDocument.create()
      for (const item of queue) {
        const source = await PDFDocument.load(await item.file.arrayBuffer())
        const pages = await merged.copyPages(source, source.getPageIndices())
        for (const page of pages) merged.addPage(page)
      }
      const bytes = await merged.save()
      downloadBlob(new Blob([bytes.slice()]), 'allin1place-merged.pdf')
      const pages = queue.reduce((sum, item) => sum + item.pages, 0)
      setSummary(`Merged ${queue.length} ${queue.length === 1 ? 'file' : 'files'} — ${pages} pages. Download started.`)
    } catch {
      setError('Merge failed — one of the files may be encrypted, password-protected or corrupt. Remove it and try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="merge-pdf" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} multiple title="Drop PDFs here" hint="Merged in the order shown below" onSelect={addFiles} />

        {files.length > 0 ? (
          <>
            <p className="mt-3 text-xs text-muted">
              {ready.length} of {files.length} {files.length === 1 ? 'file' : 'files'} ready · {totalPages}{' '}
              {totalPages === 1 ? 'page' : 'pages'} total
            </p>
            <ul className="mt-2 space-y-2">
              {files.map((item, index) => (
                <li key={item.id} className="flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
                    {item.status === 'reading' ? (
                      <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Layers size={16} strokeWidth={1.7} aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{item.file.name}</span>
                    <span className="mt-0.5 block text-xs text-muted">
                      {formatBytes(item.file.size)}
                      {item.status === 'ready' ? <> · {item.pages} {item.pages === 1 ? 'page' : 'pages'}</> : null}
                      {item.error !== undefined ? <span className="text-danger"> · {item.error}</span> : null}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => moveFile(item.id, -1)}
                    disabled={index === 0}
                    aria-label={`Move ${item.file.name} up`}
                    className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronUp size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveFile(item.id, 1)}
                    disabled={index === files.length - 1}
                    aria-label={`Move ${item.file.name} down`}
                    className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronDown size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFile(item.id)}
                    aria-label={`Remove ${item.file.name}`}
                    className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-danger hover:text-danger"
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={mergeAndDownload} disabled={busy || ready.length < 2} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
                {busy ? 'Merging…' : 'Merge & Download'}
              </button>
              <button
                type="button"
                onClick={clearAll}
                disabled={busy}
                className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
              >
                <Trash2 size={15} aria-hidden="true" /> Clear all
              </button>
            </div>
          </>
        ) : null}

        {error !== null ? (
          <p role="alert" className="mt-3 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}
        {summary !== null ? (
          <p className="mt-3 rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
            {summary}
          </p>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
