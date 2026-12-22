import { useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type Phase = 'idle' | 'busy' | 'error' | 'success'

interface SourcePdf {
  file: File
  pages: number
}

interface OrderCheck {
  /** Zero-based page indices ready for copyPages, or null while the input is incomplete. */
  order: number[] | null
  problems: string[]
}

const ACCEPT = 'application/pdf'
const INVALID_PDF = 'That PDF is encrypted, password-protected or corrupt — try another file.'
const EMPTY_CHECK: OrderCheck = { order: null, problems: [] }

/** Shared pdf-lib load pattern; callers own the try/catch and the token guard. */
async function loadPdf(file: File): Promise<PDFDocument> {
  return PDFDocument.load(await file.arrayBuffer())
}

/** Comma/space/newline separated page numbers → a full 1..pageCount permutation, or the problems found. */
function checkOrder(raw: string, pageCount: number): OrderCheck {
  const numbers: number[] = []
  const unknown: string[] = []
  for (const token of raw.split(/[\s,]+/)) {
    if (token === '') continue
    if (/^\d+$/.test(token)) numbers.push(Number(token))
    else unknown.push(token)
  }
  const problems: string[] = []
  for (const token of unknown) problems.push(`'${token}' is not a page number`)
  const counts = new Map<number, number>()
  for (const value of numbers) counts.set(value, (counts.get(value) ?? 0) + 1)
  for (const [value, count] of counts) {
    if (value < 1 || value > pageCount) problems.push(`Page ${value} is out of range`)
    if (count > 1) problems.push(`Duplicate page ${value}`)
  }
  for (let page = 1; page <= pageCount; page += 1) {
    if (!counts.has(page)) problems.push(`Missing page ${page}`)
  }
  const inRange = unknown.length === 0 && numbers.every((value) => value >= 1 && value <= pageCount)
  const complete = inRange && numbers.length === pageCount && counts.size === numbers.length
  return { order: complete ? numbers : null, problems }
}

function sampleOrder(pageCount: number): string {
  const parts: string[] = []
  for (let page = Math.min(pageCount, 5); page >= 1; page -= 1) parts.push(String(page))
  return parts.join(', ')
}

export default function ReorderPdfPagesTool() {
  const [source, setSource] = useState<SourcePdf | null>(null)
  const [orderText, setOrderText] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [notice, setNotice] = useState('')
  const readToken = useRef<number>(0)
  const applyToken = useRef<number>(0)

  const busy = phase === 'busy'
  const check = source === null ? EMPTY_CHECK : checkOrder(orderText, source.pages)

  function showError(text: string): void {
    setNotice(text)
    setPhase('error')
  }

  function selectPdf(incoming: File[]): void {
    const file = incoming[0]
    if (file === undefined) return
    readToken.current += 1
    const token = readToken.current
    setSource(null)
    setOrderText('')
    setNotice('Reading PDF…')
    setPhase('busy')
    void (async () => {
      try {
        const doc = await loadPdf(file)
        if (readToken.current !== token) return
        setSource({ file, pages: doc.getPageCount() })
        setPhase('idle')
        setNotice('')
      } catch {
        if (readToken.current !== token) return
        setSource(null)
        setNotice(INVALID_PDF)
        setPhase('error')
      }
    })()
  }

  function reverseOrder(): void {
    if (source === null) return
    const values: number[] = []
    for (let page = source.pages; page >= 1; page -= 1) values.push(page)
    setOrderText(values.join(', '))
  }

  function moveLastToFront(): void {
    if (source === null) return
    const values: number[] = [source.pages]
    for (let page = 1; page <= source.pages - 1; page += 1) values.push(page)
    setOrderText(values.join(', '))
  }

  function resetTool(): void {
    readToken.current += 1
    applyToken.current += 1
    setSource(null)
    setOrderText('')
    setNotice('')
    setPhase('idle')
  }

  async function applyOrder(): Promise<void> {
    if (busy || source === null) return
    const parsed = checkOrder(orderText, source.pages)
    if (parsed.order === null) {
      showError('The page order is incomplete — every page must be listed exactly once.')
      return
    }
    applyToken.current += 1
    const token = applyToken.current
    setNotice('Reordering pages…')
    setPhase('busy')
    try {
      const sourceDoc = await loadPdf(source.file)
      const targetDoc = await PDFDocument.create()
      const copied = await targetDoc.copyPages(sourceDoc, parsed.order.map((page) => page - 1))
      for (const page of copied) targetDoc.addPage(page)
      if (applyToken.current !== token) return
      const bytes = await targetDoc.save()
      if (applyToken.current !== token) return
      const blob = new Blob([bytes.slice()], { type: 'application/pdf' })
      downloadBlob(blob, `${baseName(source.file.name)}-reordered.pdf`)
      setNotice(`Reordered — ${parsed.order.length} pages · ${formatBytes(blob.size)}`)
      setPhase('success')
    } catch {
      if (applyToken.current !== token) return
      showError(INVALID_PDF)
    }
  }

  return (
    <ToolLayout slug="reorder-pdf-pages" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop the PDF to reorder here" hint="Pages are matched by number" onSelect={selectPdf} />
        {source === null ? (
          <p className="mt-2 text-xs text-muted">The PDF is parsed locally — nothing is uploaded, and the original file stays untouched.</p>
        ) : (
          <>
            <p className="mt-3 text-xs text-muted">
              {source.file.name} · {formatBytes(source.file.size)} · {source.pages} {source.pages === 1 ? 'page' : 'pages'} loaded
            </p>
            <div className="mt-4">
              <span className="mb-1.5 block text-sm font-semibold">New page order</span>
              <textarea
                aria-label="New page order"
                rows={4}
                value={orderText}
                onChange={(event) => setOrderText(event.target.value)}
                placeholder={sampleOrder(source.pages)}
                spellCheck={false}
                className="min-h-[96px] w-full resize-y rounded-[10px] border border-line bg-soft px-3 py-2 font-mono text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
              />
              <p className="mt-1 text-xs text-muted">
                List every page number exactly once — commas, spaces or newlines all work.
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button type="button" onClick={reverseOrder} disabled={busy} className={secondaryButton}>
                  Reverse order
                </button>
                <button type="button" onClick={moveLastToFront} disabled={busy} className={secondaryButton}>
                  Move last to front
                </button>
              </div>
              {orderText.trim() === '' ? (
                <p className="mt-2 text-xs text-muted">No order yet — type page numbers, or use a quick button to fill them in.</p>
              ) : check.problems.length > 0 ? (
                <ul className="mt-2 space-y-0.5 text-xs font-semibold text-danger">
                  {check.problems.slice(0, 6).map((problem) => (
                    <li key={problem}>{problem}</li>
                  ))}
                  {check.problems.length > 6 ? <li>+ {check.problems.length - 6} more</li> : null}
                </ul>
              ) : (
                <p className="mt-2 text-xs font-semibold text-[var(--green)]">
                  All {source.pages} pages listed exactly once — ready to apply.
                </p>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={applyOrder} disabled={busy || check.order === null} className={primaryButton}>
                {busy ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : null}
                {busy ? 'Applying…' : 'Apply & download'}
              </button>
              <button type="button" onClick={resetTool} disabled={busy} className={secondaryButton}>
                <RotateCcw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
          </>
        )}

        <div data-result="" className="mt-4">
          {phase === 'idle' ? (
            <p className="text-sm text-muted">
              Fill in the new page order above, then press Apply &amp; download — everything runs locally in your browser.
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
