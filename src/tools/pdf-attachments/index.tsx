import { useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { Loader2, Paperclip, RotateCcw, X } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { downloadBlob, baseName, formatBytes } from '../../lib/files'

type Phase = 'idle' | 'busy' | 'error' | 'success'

interface BasePdf {
  file: File
  pages: number
}

interface QueuedFile {
  id: number
  file: File
}

const ACCEPT = 'application/pdf,.pdf'
const INVALID_PDF = 'That PDF is encrypted, password-protected or corrupt — try another file.'
const NO_FILE = 'Nothing to attach yet — drop a PDF above first; the request is invalid without a file.'

export default function PdfAttachmentsPage() {
  const [base, setBase] = useState<BasePdf | null>(null)
  const [extras, setExtras] = useState<QueuedFile[]>([])
  const [phase, setPhase] = useState<Phase>('idle')
  const [notice, setNotice] = useState('')
  const tokenRef = useRef(0)
  const nextId = useRef(1)

  const busy = phase === 'busy'

  function showError(text: string): void {
    setNotice(text)
    setPhase('error')
  }

  function selectBase(incoming: File[]): void {
    const file = incoming[0]
    if (file === undefined) return
    tokenRef.current += 1
    const token = tokenRef.current
    setBase(null)
    setNotice('Reading PDF…')
    setPhase('busy')
    void (async () => {
      try {
        const pages = (await PDFDocument.load(await file.arrayBuffer())).getPageCount()
        if (tokenRef.current !== token) return
        setBase({ file, pages })
        setPhase('idle')
      } catch {
        if (tokenRef.current !== token) return
        setBase(null)
        showError(INVALID_PDF)
      }
    })()
  }

  function addExtras(incoming: File[]): void {
    const created = incoming.map((file) => {
      const id = nextId.current
      nextId.current += 1
      return { id, file }
    })
    setExtras((current) => [...current, ...created])
    setPhase('idle')
  }

  function removeExtra(id: number): void {
    setExtras((current) => current.filter((item) => item.id !== id))
    setPhase('idle')
  }

  async function attachAndDownload(): Promise<void> {
    if (busy) return
    if (base === null) {
      showError(NO_FILE)
      return
    }
    if (extras.length === 0) {
      showError(NO_FILE)
      return
    }
    tokenRef.current += 1
    const token = tokenRef.current
    setNotice('Attaching files…')
    setPhase('busy')
    let doc: PDFDocument
    try {
      doc = await PDFDocument.load(await base.file.arrayBuffer())
    } catch {
      if (tokenRef.current !== token) return
      showError(INVALID_PDF)
      return
    }
    try {
      for (const item of extras) {
        await doc.attach(await item.file.arrayBuffer(), item.file.name, { mimeType: item.file.type || undefined })
      }
      const bytes = await doc.save()
      if (tokenRef.current !== token) return
      const blob = new Blob([bytes.slice()], { type: 'application/pdf' })
      downloadBlob(blob, `${baseName(base.file.name)}-attached.pdf`)
      setNotice(
        `Attached ${extras.length} ${extras.length === 1 ? 'file' : 'files'} — ${formatBytes(blob.size)} · download started.`,
      )
      setPhase('success')
    } catch {
      if (tokenRef.current !== token) return
      showError('Attaching failed — remove a file and try again.')
    }
  }

  function resetTool(): void {
    tokenRef.current += 1
    setBase(null)
    setExtras([])
    setNotice('')
    setPhase('idle')
  }

  return (
    <ToolLayout slug="pdf-attachments" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop base PDF here" hint="Attachments are embedded into this file" onSelect={selectBase} />

        {base !== null ? (
          <>
            <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{base.file.name}</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {formatBytes(base.file.size)} · {base.pages} {base.pages === 1 ? 'page' : 'pages'} · base document
                </span>
              </span>
            </div>

            <div className="mt-5">
              <Dropzone
                accept=""
                multiple
                title="Drop files to attach"
                hint="Any file type — PDF, images, text, spreadsheets"
                onSelect={addExtras}
              />
            </div>

            {extras.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {extras.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
                      <Paperclip size={16} aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{item.file.name}</span>
                      <span className="mt-0.5 block text-xs text-muted">{formatBytes(item.file.size)}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeExtra(item.id)}
                      aria-label={`Remove ${item.file.name}`}
                      className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-danger hover:text-danger"
                    >
                      <X size={15} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-muted">No files attached yet.</p>
            )}
          </>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={attachAndDownload}
            disabled={busy || base === null || extras.length === 0}
            className={primaryButton}
          >
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
            {busy ? 'Attaching…' : 'Attach & download'}
          </button>
          <button type="button" onClick={resetTool} disabled={busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" className="mt-4">
          {phase === 'idle' ? (
            <p className="text-sm text-muted">
              Drop a base PDF above, add the files to attach, then press Attach &amp; download — nothing leaves your device.
            </p>
          ) : null}
          {phase === 'busy' ? (
            <p className="flex items-center gap-2 text-sm text-muted">
              <Loader2 size={15} className="animate-spin" aria-hidden="true" /> {notice}
            </p>
          ) : null}
          {phase === 'error' ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {notice}
            </p>
          ) : null}
          {phase === 'success' ? (
            <p className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
              {notice}
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
