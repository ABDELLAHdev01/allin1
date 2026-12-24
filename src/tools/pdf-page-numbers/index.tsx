import { useRef, useState } from 'react'
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import { FileText, ListOrdered, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

const ACCEPT = 'application/pdf,.pdf'

type NumberPosition = 'bottom-left' | 'bottom-center' | 'bottom-right' | 'top-right'

const POSITION_OPTIONS: Array<{ value: NumberPosition; label: string }> = [
  { value: 'bottom-left', label: 'Bottom left' },
  { value: 'bottom-center', label: 'Bottom center' },
  { value: 'bottom-right', label: 'Bottom right' },
  { value: 'top-right', label: 'Top right' },
]

interface NumbersResult {
  pages: number
  name: string
}

/** Whole number or null; the field is free text so anything non-numeric is rejected. */
function parseStart(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null
  const value = Number(raw)
  return Number.isSafeInteger(value) ? value : null
}

export default function PdfPageNumbersPage() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [reading, setReading] = useState(false)
  const [labelFormat, setLabelFormat] = useState('Page {n} of {total}')
  const [start, setStart] = useState('1')
  const [skipFirstPage, setSkipFirstPage] = useState(false)
  const [position, setPosition] = useState<NumberPosition>('bottom-left')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<NumbersResult | null>(null)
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
      setError('Nothing to number yet — drop a PDF above first; the request is invalid without a file.')
      return
    }
    if (pageCount < 1) return
    const startAt = parseStart(start)
    if (startAt === null) {
      setError('Start at looks invalid — enter a whole number like 1 or 3.')
      return
    }
    const skipping = skipFirstPage
    const numbered = pageCount - (skipping ? 1 : 0)
    if (numbered < 1) {
      setError('Nothing to number — skipping the first page would leave no pages; untick the cover option or use a longer PDF.')
      return
    }
    const lastRendered = numbered - 1 + startAt
    const firstLabel = labelFormat.replace('{n}', String(startAt)).replace('{total}', String(lastRendered))
    if (firstLabel.trim() === '') {
      setError('Enter the label format first — the request is invalid without text.')
      return
    }
    setBusy(true)
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer())
      const font = await doc.embedFont(StandardFonts.Helvetica)
      const docPages = doc.getPages()
      for (let index = skipping ? 1 : 0; index < docPages.length; index += 1) {
        const rendered = index - (skipping ? 1 : 0) + startAt
        const label = labelFormat.replace('{n}', String(rendered)).replace('{total}', String(lastRendered))
        const page = docPages[index]
        const { width, height } = page.getSize()
        const tw = font.widthOfTextAtSize(label, 11)
        if (position === 'bottom-left') {
          page.drawText(label, { x: 24, y: 24, size: 11, font, color: rgb(0.35, 0.35, 0.35) })
        } else if (position === 'bottom-center') {
          page.drawText(label, { x: (width - tw) / 2, y: 24, size: 11, font, color: rgb(0.35, 0.35, 0.35) })
        } else if (position === 'bottom-right') {
          page.drawText(label, { x: width - tw - 24, y: 24, size: 11, font, color: rgb(0.35, 0.35, 0.35) })
        } else {
          page.drawText(label, { x: width - tw - 24, y: height - 34, size: 11, font, color: rgb(0.35, 0.35, 0.35) })
        }
      }
      const bytes = await doc.save()
      const name = `${baseName(file.name)}-numbered.pdf`
      downloadBlob(new Blob([bytes.slice()]), name)
      setResult({ pages: numbered, name })
    } catch {
      setError('Numbering failed — the PDF may be encrypted, password-protected or corrupt.')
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
    setLabelFormat('Page {n} of {total}')
    setStart('1')
    setSkipFirstPage(false)
    setPosition('bottom-left')
    clearOutcomes()
  }

  return (
    <ToolLayout slug="pdf-page-numbers" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop a PDF here" hint="Number pages locally — nothing is uploaded" onSelect={handleSelect} />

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
            <p className="mt-1 text-xs text-muted">Drop a PDF above to see its page count and number its pages.</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-80">
            <TextField
              label="Label format"
              value={labelFormat}
              onChange={(value) => {
                setLabelFormat(value)
                clearOutcomes()
              }}
              placeholder="Page {n} of {total}"
              hint="Use {n} for the page number and {total} for the last page."
              onEnter={() => void run()}
            />
          </div>
          <div className="w-full sm:w-32">
            <TextField
              label="Start at"
              value={start}
              onChange={(value) => {
                setStart(value)
                clearOutcomes()
              }}
              placeholder="1"
              onEnter={() => void run()}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label
            className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[10px] border border-line bg-surface px-3 text-sm font-semibold transition-colors hover:border-accent ${
              skipFirstPage ? 'text-accent' : 'text-muted hover:text-accent'
            }`}
          >
            <input
              type="checkbox"
              checked={skipFirstPage}
              onChange={(event) => {
                setSkipFirstPage(event.target.checked)
                clearOutcomes()
              }}
              className="size-4 accent-[#454bd6]"
            />
            Skip the first page (cover)
          </label>
          <div className="w-full sm:w-96">
            <SegmentedControl
              label="Position"
              value={position}
              onChange={(value) => {
                setPosition(value)
                clearOutcomes()
              }}
              options={POSITION_OPTIONS}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void run()} disabled={reading || busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <ListOrdered size={15} aria-hidden="true" />}
            {busy ? 'Numbering…' : 'Add page numbers'}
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
            Numbered {result.pages} {result.pages === 1 ? 'page' : 'pages'} · {result.name}
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
