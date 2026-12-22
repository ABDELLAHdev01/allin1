import { useRef, useState } from 'react'
import { degrees, PDFDocument } from 'pdf-lib'
import { FileText, Loader2, RotateCcw, RotateCcwSquare } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type Rotation = '90' | '180' | '270'

const ACCEPT = 'application/pdf,.pdf'

const ROTATION_OPTIONS: Array<{ value: Rotation; label: string }> = [
  { value: '90', label: '90°' },
  { value: '180', label: '180°' },
  { value: '270', label: '270°' },
]

const ANGLES: Record<Rotation, number> = { '90': 90, '180': 180, '270': 270 }

interface RotateResult {
  pages: number
  angle: number
  name: string
}

/** Unique 0-based indices for the selected pages; empty input means every page. Null when anything is malformed or out of bounds. */
function parsePageIndices(raw: string, pageCount: number): number[] | null {
  const text = raw.trim()
  if (text === '') {
    const all: number[] = []
    for (let page = 0; page < pageCount; page += 1) all.push(page)
    return all
  }
  const picked = new Set<number>()
  for (const piece of text.split(',')) {
    const part = piece.replace(/\s+/g, '')
    if (part === '') continue
    const dash = part.indexOf('-')
    if (dash === -1) {
      const page = parsePage(part)
      if (page === null || page < 1 || page > pageCount) return null
      picked.add(page - 1)
    } else {
      const rawStart = part.slice(0, dash)
      const rawEnd = part.slice(dash + 1)
      if (rawEnd.includes('-') || (rawStart === '' && rawEnd === '')) return null
      const start = rawStart === '' ? 1 : parsePage(rawStart)
      const end = rawEnd === '' ? pageCount : parsePage(rawEnd)
      if (start === null || end === null) return null
      const from = start - 1
      const to = end - 1
      if (from < 0 || to < from || to > pageCount - 1) return null
      for (let page = from; page <= to; page += 1) picked.add(page)
    }
  }
  return picked.size > 0 ? [...picked].sort((a, b) => a - b) : null
}

function parsePage(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null
  const value = Number(raw)
  return Number.isSafeInteger(value) ? value : null
}

export default function RotatePdfPage() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [reading, setReading] = useState(false)
  const [pages, setPages] = useState('')
  const [rotation, setRotation] = useState<Rotation>('90')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<RotateResult | null>(null)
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
      setError('Nothing to rotate yet — drop a PDF above first; the request is invalid without a file.')
      return
    }
    if (pageCount < 1) return
    const indices = parsePageIndices(pages, pageCount)
    if (indices === null) {
      setError(`Ranges look invalid — use forms like 1-3, 5 or 8- within 1 to ${pageCount}.`)
      return
    }
    const angle = ANGLES[rotation]
    setBusy(true)
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer())
      const docPages = doc.getPages()
      for (const index of indices) {
        const page = docPages[index]
        const current = page.getRotation().angle
        page.setRotation(degrees((current + angle) % 360))
      }
      const bytes = await doc.save()
      const name = `${baseName(file.name)}-rotated.pdf`
      downloadBlob(new Blob([bytes.slice()]), name)
      setResult({ pages: indices.length, angle, name })
    } catch {
      setError('Rotation failed — the PDF may be encrypted, password-protected or corrupt.')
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
    setPages('')
    setRotation('90')
    clearOutcomes()
  }

  return (
    <ToolLayout slug="rotate-pdf" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop a PDF here" hint="Rotate locally — nothing is uploaded" onSelect={handleSelect} />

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
            <p className="mt-1 text-xs text-muted">Drop a PDF above to see its page count and rotate it.</p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-72">
            <TextField
              label="Pages to rotate"
              value={pages}
              onChange={(value) => {
                setPages(value)
                clearOutcomes()
              }}
              placeholder="1-3, 5, 8-"
              hint="Empty means every page. Open ranges like 8- run to the end."
              onEnter={() => void run()}
            />
          </div>
          <div className="w-full sm:w-80">
            <SegmentedControl
              label="Rotation"
              value={rotation}
              onChange={(value) => {
                setRotation(value)
                clearOutcomes()
              }}
              options={ROTATION_OPTIONS}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void run()} disabled={reading || busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <RotateCcwSquare size={15} aria-hidden="true" />}
            {busy ? 'Rotating…' : 'Rotate PDF'}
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
          <div data-result role="status" className="mt-3 rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
            Rotated {result.pages} {result.pages === 1 ? 'page' : 'pages'} by {result.angle} degrees · {result.name}
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
