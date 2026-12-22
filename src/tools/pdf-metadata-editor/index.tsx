import { useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { Loader2, RotateCcw, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import TextField from '../../components/TextField'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { downloadBlob, baseName, formatBytes } from '../../lib/files'

type Phase = 'idle' | 'busy' | 'error' | 'success'

interface Draft {
  title: string
  author: string
  subject: string
  keywords: string
}

interface CurrentMetadata {
  title: string
  author: string
  subject: string
  keywords: string
  creator: string
  producer: string
  created: string
  modified: string
}

interface SourcePdf {
  file: File
  pages: number
}

const ACCEPT = 'application/pdf,.pdf'
const INVALID_PDF = 'That PDF is encrypted, password-protected or corrupt — try another file.'
const NO_FILE = 'Nothing to apply yet — drop a PDF above first; the request is invalid without a file.'
const EMPTY_DRAFT: Draft = { title: '', author: '', subject: '', keywords: '' }

/** Reads a pdf-lib metadata getter without letting a malformed PDF value throw. */
function safeText(read: () => string | undefined): string {
  try {
    return read() ?? ''
  } catch {
    return ''
  }
}

/** Reads a pdf-lib date getter without letting a malformed PDF date throw. */
function safeDate(read: () => Date | undefined): string {
  try {
    const value = read()
    if (value === undefined) return ''
    const time = value.getTime()
    return Number.isNaN(time) ? '' : value.toLocaleString()
  } catch {
    return ''
  }
}

function readMetadata(doc: PDFDocument): CurrentMetadata {
  return {
    title: safeText(() => doc.getTitle()),
    author: safeText(() => doc.getAuthor()),
    subject: safeText(() => doc.getSubject()),
    keywords: safeText(() => doc.getKeywords()),
    creator: safeText(() => doc.getCreator()),
    producer: safeText(() => doc.getProducer()),
    created: safeDate(() => doc.getCreationDate()),
    modified: safeDate(() => doc.getModificationDate()),
  }
}

/** Comma-separated input → the text stored in the PDF Keywords property. */
function keywordsValue(raw: string): string[] {
  const list = raw
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part !== '')
  return list.length === 0 ? [] : [list.join(', ')]
}

function metadataRows(meta: CurrentMetadata): { label: string; value: string }[] {
  return [
    { label: 'Title', value: meta.title },
    { label: 'Author', value: meta.author },
    { label: 'Subject', value: meta.subject },
    { label: 'Keywords', value: meta.keywords },
    { label: 'Creator', value: meta.creator },
    { label: 'Producer', value: meta.producer },
    { label: 'Created', value: meta.created },
    { label: 'Modified', value: meta.modified },
  ]
}

export default function PdfMetadataEditorPage() {
  const [source, setSource] = useState<SourcePdf | null>(null)
  const [current, setCurrent] = useState<CurrentMetadata | null>(null)
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT)
  const [phase, setPhase] = useState<Phase>('idle')
  const [notice, setNotice] = useState('')
  const tokenRef = useRef(0)
  const docRef = useRef<PDFDocument | null>(null)

  const busy = phase === 'busy'

  function showError(text: string): void {
    setNotice(text)
    setPhase('error')
  }

  function updateDraft(key: keyof Draft, value: string): void {
    setDraft((currentDraft) => ({ ...currentDraft, [key]: value }))
  }

  function selectPdf(incoming: File[]): void {
    const file = incoming[0]
    if (file === undefined) return
    tokenRef.current += 1
    const token = tokenRef.current
    setSource(null)
    docRef.current = null
    setNotice('Reading PDF…')
    setPhase('busy')
    void (async () => {
      try {
        const doc = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false })
        if (tokenRef.current !== token) return
        const meta = readMetadata(doc)
        docRef.current = doc
        setSource({ file, pages: doc.getPageCount() })
        setCurrent(meta)
        setDraft({ title: meta.title, author: meta.author, subject: meta.subject, keywords: meta.keywords })
        setPhase('idle')
      } catch {
        if (tokenRef.current !== token) return
        docRef.current = null
        setSource(null)
        showError(INVALID_PDF)
      }
    })()
  }

  function clearDraftFields(): void {
    setDraft(EMPTY_DRAFT)
  }

  async function applyAndDownload(): Promise<void> {
    if (busy) return
    const doc = docRef.current
    if (source === null || doc === null) {
      showError(NO_FILE)
      return
    }
    tokenRef.current += 1
    const token = tokenRef.current
    setNotice('Applying metadata…')
    setPhase('busy')
    try {
      doc.setTitle(draft.title.trim())
      doc.setAuthor(draft.author.trim())
      doc.setSubject(draft.subject.trim())
      doc.setKeywords(keywordsValue(draft.keywords))
      const bytes = await doc.save()
      if (tokenRef.current !== token) return
      const blob = new Blob([bytes.slice()], { type: 'application/pdf' })
      downloadBlob(blob, `${baseName(source.file.name)}-metadata.pdf`)
      setNotice(`Metadata saved — ${formatBytes(source.file.size)} → ${formatBytes(blob.size)} · download started.`)
      setPhase('success')
    } catch {
      if (tokenRef.current !== token) return
      showError('Saving failed — the PDF could not be written. Try re-exporting it first.')
    }
  }

  function resetTool(): void {
    tokenRef.current += 1
    setSource(null)
    setCurrent(null)
    docRef.current = null
    setDraft(EMPTY_DRAFT)
    setNotice('')
    setPhase('idle')
  }

  return (
    <ToolLayout slug="pdf-metadata-editor" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop PDF here" hint="Metadata is read locally — no upload" onSelect={selectPdf} />

        {source !== null && current !== null ? (
          <>
            <div className="mt-4">
              <p className="text-sm font-semibold">{source.file.name}</p>
              <p className="mt-0.5 text-xs text-muted">
                {formatBytes(source.file.size)} · {source.pages} {source.pages === 1 ? 'page' : 'pages'} · current metadata below
              </p>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {metadataRows(current).map((row) => (
                <div key={row.label} className="min-w-0 rounded-[10px] border border-line bg-soft px-3 py-2">
                  <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-muted">{row.label}</span>
                  <span className="mt-0.5 block truncate text-sm">{row.value === '' ? '—' : row.value}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <TextField
                label="Title"
                value={draft.title}
                onChange={(value) => updateDraft('title', value)}
                placeholder="e.g. Annual report 2025"
              />
              <TextField
                label="Author"
                value={draft.author}
                onChange={(value) => updateDraft('author', value)}
                placeholder="e.g. Jane Doe"
              />
              <TextField
                label="Subject"
                value={draft.subject}
                onChange={(value) => updateDraft('subject', value)}
                placeholder="e.g. Quarterly financial summary"
              />
              <TextField
                label="Keywords"
                value={draft.keywords}
                onChange={(value) => updateDraft('keywords', value)}
                placeholder="e.g. finance, 2026, draft"
                hint="Comma-separated"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={applyAndDownload} disabled={busy} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
                {busy ? 'Applying…' : 'Apply & download'}
              </button>
              <button
                type="button"
                onClick={clearDraftFields}
                disabled={busy}
                className={secondaryButton}
              >
                <Trash2 size={15} aria-hidden="true" /> Clear all fields
              </button>
              <button type="button" onClick={resetTool} disabled={busy} className={secondaryButton}>
                <RotateCcw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
          </>
        ) : null}

        <div data-result="" className="mt-4">
          {phase === 'idle' ? (
            <p className="text-sm text-muted">
              Drop a PDF above to load its metadata — nothing changes until you press Apply &amp; download.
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
