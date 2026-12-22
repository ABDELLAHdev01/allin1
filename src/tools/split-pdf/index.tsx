import { useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { FileText, Loader2, RotateCcw, Scissors } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type OutputMode = 'per-range' | 'per-page'

const ACCEPT = 'application/pdf,.pdf'

const MODE_OPTIONS: Array<{ value: OutputMode; label: string }> = [
  { value: 'per-range', label: 'One PDF per range' },
  { value: 'per-page', label: 'One PDF per page' },
]

/** Inclusive 0-based page span that becomes one output file. */
interface SplitTarget {
  from: number
  to: number
  suffix: string
}

interface SplitResult {
  files: number
  pages: number
  names: string[]
}

/** Empty input means every page; open ends like 8- run to the last page. Null when anything is malformed or out of bounds. */
function parseRanges(raw: string, pageCount: number): SplitTarget[] | null {
  const text = raw.trim()
  if (text === '') return [{ from: 0, to: pageCount - 1, suffix: spanSuffix(0, pageCount - 1) }]
  const targets: SplitTarget[] = []
  for (const piece of text.split(',')) {
    const part = piece.replace(/\s+/g, '')
    if (part === '') continue
    const dash = part.indexOf('-')
    let from: number
    let to: number
    if (dash === -1) {
      const page = parsePage(part)
      if (page === null || page < 1 || page > pageCount) return null
      from = page - 1
      to = page - 1
    } else {
      const rawStart = part.slice(0, dash)
      const rawEnd = part.slice(dash + 1)
      if (rawEnd.includes('-') || (rawStart === '' && rawEnd === '')) return null
      const start = rawStart === '' ? 1 : parsePage(rawStart)
      const end = rawEnd === '' ? pageCount : parsePage(rawEnd)
      if (start === null || end === null) return null
      from = start - 1
      to = end - 1
      if (from < 0 || to < from || to > pageCount - 1) return null
    }
    targets.push({ from, to, suffix: spanSuffix(from, to) })
  }
  return targets.length > 0 ? targets : null
}

function parsePage(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null
  const value = Number(raw)
  return Number.isSafeInteger(value) ? value : null
}

function spanSuffix(from: number, to: number): string {
  const first = from + 1
  const last = to + 1
  return first === last ? `page-${first}` : `pages-${first}-${last}`
}

/** One target per selected page for the per-page output mode. */
function expandPerPage(targets: SplitTarget[], pageCount: number): SplitTarget[] {
  const pad = String(pageCount).length
  const expanded: SplitTarget[] = []
  for (const target of targets) {
    for (let page = target.from; page <= target.to; page += 1) {
      expanded.push({ from: page, to: page, suffix: `page-${String(page + 1).padStart(pad, '0')}` })
    }
  }
  return expanded
}

/** Small gap so browsers keep accepting the rapid consecutive downloads. */
function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}

export default function SplitPdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [reading, setReading] = useState(false)
  const [ranges, setRanges] = useState('')
  const [mode, setMode] = useState<OutputMode>('per-range')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<SplitResult | null>(null)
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
      setError('Nothing to split yet — drop a PDF above first; the request is invalid without a file.')
      return
    }
    if (pageCount < 1) return
    const parsed = parseRanges(ranges, pageCount)
    if (parsed === null) {
      setError(`Ranges look invalid — use forms like 1-3, 5 or 8- within 1 to ${pageCount}.`)
      return
    }
    const targets = mode === 'per-page' ? expandPerPage(parsed, pageCount) : parsed
    setBusy(true)
    try {
      const source = await PDFDocument.load(await file.arrayBuffer())
      const stem = baseName(file.name)
      const names: string[] = []
      let pages = 0
      for (let index = 0; index < targets.length; index += 1) {
        const target = targets[index]
        const output = await PDFDocument.create()
        const indices: number[] = []
        for (let page = target.from; page <= target.to; page += 1) indices.push(page)
        const copied = await output.copyPages(source, indices)
        for (const copiedPage of copied) output.addPage(copiedPage)
        const bytes = await output.save()
        const name = `${stem}-${target.suffix}.pdf`
        downloadBlob(new Blob([bytes.slice()]), name)
        names.push(name)
        pages += indices.length
        if (index < targets.length - 1) await wait(350)
      }
      setResult({ files: targets.length, pages, names })
    } catch {
      setError('Split failed — the PDF may be encrypted, password-protected or corrupt.')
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
    setRanges('')
    clearOutcomes()
  }

  return (
    <ToolLayout slug="split-pdf" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop a PDF here" hint="Split locally — nothing is uploaded" onSelect={handleSelect} />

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
            <p className="mt-1 text-xs text-muted">Drop a PDF above to see its page count and split it.</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-72">
            <TextField
              label="Page ranges"
              value={ranges}
              onChange={(value) => {
                setRanges(value)
                clearOutcomes()
              }}
              placeholder="1-3, 5, 8-"
              hint="Empty means every page. Open ranges like 8- run to the end."
              onEnter={() => void run()}
            />
          </div>
          <div className="w-full sm:w-80">
            <SegmentedControl
              label="Output mode"
              value={mode}
              onChange={(value) => {
                setMode(value)
                clearOutcomes()
              }}
              options={MODE_OPTIONS}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void run()} disabled={reading || busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Scissors size={15} aria-hidden="true" />}
            {busy ? 'Splitting…' : 'Split PDF'}
          </button>
          <button type="button" onClick={reset} disabled={reading || busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        {error !== null ? (
          <div data-result role="alert" className="mt-3 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {error}
          </div>
        ) : null}
        {error === null && result !== null ? (
          <>
            <div data-result role="status" className="mt-3 rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
              {result.files} {result.files === 1 ? 'file' : 'files'} · {result.pages} {result.pages === 1 ? 'page' : 'pages'} total
            </div>
            <ul className="mt-2 space-y-1">
              {result.names.map((name, index) => (
                <li key={`${index}-${name}`} className="truncate text-xs text-muted">
                  {name}
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
