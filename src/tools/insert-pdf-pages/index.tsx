import { useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type Phase = 'idle' | 'busy' | 'error' | 'success'

type Position = 'start' | 'after' | 'end'

interface SourcePdf {
  file: File
  pages: number
}

const ACCEPT = 'application/pdf'
const INVALID_PDF = 'That PDF is encrypted, password-protected or corrupt — try another file.'
const NO_PDFS = 'Drop the base PDF and the PDF to insert above — both are needed.'
const POSITION_OPTIONS: { value: Position; label: string }[] = [
  { value: 'start', label: 'Start' },
  { value: 'after', label: 'After page…' },
  { value: 'end', label: 'End' },
]

/** Shared pdf-lib load pattern; callers own the try/catch and the token guard. */
async function loadPdf(file: File): Promise<PDFDocument> {
  return PDFDocument.load(await file.arrayBuffer())
}

function pagesLabel(count: number): string {
  return `${count} ${count === 1 ? 'page' : 'pages'}`
}

export default function InsertPdfPagesTool() {
  const [base, setBase] = useState<SourcePdf | null>(null)
  const [insert, setInsert] = useState<SourcePdf | null>(null)
  const [position, setPosition] = useState<Position>('end')
  const [afterText, setAfterText] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [notice, setNotice] = useState('')
  const baseToken = useRef<number>(0)
  const insertToken = useRef<number>(0)
  const runToken = useRef<number>(0)

  const busy = phase === 'busy'
  const afterHint =
    base === null
      ? 'Pick the base PDF first to see the valid range.'
      : base.pages < 2
        ? 'The base PDF has a single page — use Start or End instead.'
        : `Between 1 and ${base.pages - 1}.`

  function showError(text: string): void {
    setNotice(text)
    setPhase('error')
  }

  function selectBase(incoming: File[]): void {
    const file = incoming[0]
    if (file === undefined) return
    baseToken.current += 1
    const token = baseToken.current
    setBase(null)
    setNotice('Reading base PDF…')
    setPhase('busy')
    void (async () => {
      try {
        const doc = await loadPdf(file)
        if (baseToken.current !== token) return
        setBase({ file, pages: doc.getPageCount() })
        setPhase('idle')
        setNotice('')
      } catch {
        if (baseToken.current !== token) return
        setNotice(INVALID_PDF)
        setPhase('error')
      }
    })()
  }

  function selectInsert(incoming: File[]): void {
    const file = incoming[0]
    if (file === undefined) return
    insertToken.current += 1
    const token = insertToken.current
    setInsert(null)
    setNotice('Reading the PDF to insert…')
    setPhase('busy')
    void (async () => {
      try {
        const doc = await loadPdf(file)
        if (insertToken.current !== token) return
        setInsert({ file, pages: doc.getPageCount() })
        setPhase('idle')
        setNotice('')
      } catch {
        if (insertToken.current !== token) return
        setNotice(INVALID_PDF)
        setPhase('error')
      }
    })()
  }

  function resetTool(): void {
    baseToken.current += 1
    insertToken.current += 1
    runToken.current += 1
    setBase(null)
    setInsert(null)
    setPosition('end')
    setAfterText('')
    setNotice('')
    setPhase('idle')
  }

  async function insertAndDownload(): Promise<void> {
    if (busy) return
    if (base === null || insert === null) {
      showError(NO_PDFS)
      return
    }
    let insertAt: number
    if (position === 'after') {
      const value = Number(afterText.trim())
      if (!Number.isInteger(value) || value < 1 || value > base.pages - 1) {
        showError(`Insert position is outside the base PDF — choose a page between 1 and ${base.pages - 1} or use Start/End.`)
        return
      }
      insertAt = value
    } else if (position === 'end') {
      insertAt = base.pages
    } else {
      insertAt = 0
    }
    runToken.current += 1
    const token = runToken.current
    setNotice('Inserting pages…')
    setPhase('busy')
    try {
      const targetDoc = await loadPdf(base.file)
      const sourceDoc = await loadPdf(insert.file)
      if (runToken.current !== token) return
      const copied = await targetDoc.copyPages(sourceDoc, sourceDoc.getPageIndices())
      let slot = insertAt
      for (const page of copied) {
        targetDoc.insertPage(slot, page)
        slot += 1
      }
      const bytes = await targetDoc.save()
      if (runToken.current !== token) return
      const blob = new Blob([bytes.slice()], { type: 'application/pdf' })
      downloadBlob(blob, `${baseName(base.file.name)}-inserted.pdf`)
      setNotice(`Pages inserted — ${targetDoc.getPageCount()} pages · ${formatBytes(blob.size)}`)
      setPhase('success')
    } catch {
      if (runToken.current !== token) return
      showError(INVALID_PDF)
    }
  }

  return (
    <ToolLayout slug="insert-pdf-pages" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-5 lg:grid-cols-2">
          <section>
            <p className="mb-1.5 text-sm font-semibold">1 · Base PDF</p>
            <Dropzone accept={ACCEPT} title="Drop the base PDF here" hint="Every original page is kept" onSelect={selectBase} />
            {base === null ? (
              <p className="mt-2 text-xs text-muted">The document that receives the new pages — nothing is uploaded.</p>
            ) : (
              <p className="mt-2 text-xs text-muted">
                {base.file.name} · {formatBytes(base.file.size)} · {pagesLabel(base.pages)}
              </p>
            )}
          </section>
          <section>
            <p className="mb-1.5 text-sm font-semibold">2 · PDF to insert</p>
            <Dropzone accept={ACCEPT} title="Drop the PDF to insert here" hint="All of its pages are copied over" onSelect={selectInsert} />
            {insert === null ? (
              <p className="mt-2 text-xs text-muted">Its pages are placed at the position chosen below.</p>
            ) : (
              <p className="mt-2 text-xs text-muted">
                {insert.file.name} · {formatBytes(insert.file.size)} · {pagesLabel(insert.pages)}
              </p>
            )}
          </section>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <SegmentedControl label="Position" value={position} options={POSITION_OPTIONS} onChange={setPosition} />
          {position === 'after' ? (
            <TextField
              label="Insert after page"
              value={afterText}
              onChange={setAfterText}
              placeholder="e.g. 3"
              hint={afterHint}
              onEnter={insertAndDownload}
            />
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={insertAndDownload} disabled={busy || base === null || insert === null} className={primaryButton}>
            {busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : null}
            {busy ? 'Inserting…' : 'Insert & Download'}
          </button>
          <button type="button" onClick={resetTool} disabled={busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" className="mt-4">
          {phase === 'idle' ? (
            <p className="text-sm text-muted">
              Pick both PDFs, choose the insert position, then press Insert &amp; Download — pages are combined locally in your browser.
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
