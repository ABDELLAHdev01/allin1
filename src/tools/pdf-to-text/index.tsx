import { useRef, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import { Check, Copy, FileText, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { formatBytes } from '../../lib/files'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()

const ACCEPT = 'application/pdf,.pdf'

const outputTextarea =
  'w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none'

interface ExtractResult {
  text: string
  pages: number
}

function parsePage(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null
  const value = Number(raw)
  return Number.isSafeInteger(value) ? value : null
}

/** Empty input means every page; open ends like 8- run to the last page. Null when anything is malformed or out of bounds. */
function parsePages(raw: string, pageCount: number): number[] | null {
  const text = raw.trim()
  if (text === '') return Array.from({ length: pageCount }, (_, index) => index + 1)
  const pages: number[] = []
  for (const piece of text.split(',')) {
    const part = piece.replace(/\s+/g, '')
    if (part === '') continue
    const dash = part.indexOf('-')
    let from: number
    let to: number
    if (dash === -1) {
      const page = parsePage(part)
      if (page === null || page < 1 || page > pageCount) return null
      from = page
      to = page
    } else {
      const rawStart = part.slice(0, dash)
      const rawEnd = part.slice(dash + 1)
      if (rawEnd.includes('-') || (rawStart === '' && rawEnd === '')) return null
      const start = rawStart === '' ? 1 : parsePage(rawStart)
      const end = rawEnd === '' ? pageCount : parsePage(rawEnd)
      if (start === null || end === null) return null
      from = start
      to = end
      if (from < 1 || to < from || to > pageCount) return null
    }
    for (let page = from; page <= to; page += 1) pages.push(page)
  }
  return pages.length > 0 ? [...new Set(pages)] : null
}

async function extractPages(file: File, selected: number[]): Promise<ExtractResult> {
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
  const pdf = await loadingTask.promise
  try {
    const sections: string[] = []
    for (const pageNumber of selected) {
      const page = await pdf.getPage(pageNumber)
      const content = await page.getTextContent()
      let pageText = ''
      for (const item of content.items) {
        if ('str' in item) {
          pageText += item.str
          pageText += item.hasEOL ? '\n' : ' '
        }
      }
      sections.push(`--- Page ${pageNumber} ---\n${pageText.replace(/[ \t]+/g, ' ').trim()}`)
    }
    return { text: sections.join('\n\n'), pages: selected.length }
  } finally {
    void loadingTask.destroy().catch(() => undefined)
  }
}

export default function PdfToTextPage() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [reading, setReading] = useState(false)
  const [ranges, setRanges] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ExtractResult | null>(null)
  const [copied, setCopied] = useState(false)
  const inspectToken = useRef(0)

  function clearOutcomes(): void {
    setError(null)
    setResult(null)
    setCopied(false)
  }

  function handleSelect(incoming: File[]): void {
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
      const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(await chosen.arrayBuffer()) })
      const pdf = await loadingTask.promise
      if (inspectToken.current !== token) {
        void loadingTask.destroy().catch(() => undefined)
        return
      }
      setPageCount(pdf.numPages)
    } catch {
      if (inspectToken.current !== token) return
      setFile(null)
      setError('That PDF could not be read — it may be corrupt, damaged or password-protected.')
    } finally {
      if (inspectToken.current === token) setReading(false)
    }
  }

  async function run(): Promise<void> {
    if (reading || busy) return
    setError(null)
    setResult(null)
    setCopied(false)
    if (file === null) {
      setError('Drop a PDF first — there is nothing to extract yet.')
      return
    }
    if (pageCount < 1) return
    const selected = parsePages(ranges, pageCount)
    if (selected === null) {
      setError(`Page scope looks invalid — use forms like 1-5, 7 or 8- within 1 to ${pageCount}.`)
      return
    }
    setBusy(true)
    try {
      const extracted = await extractPages(file, selected)
      setResult(extracted)
    } catch {
      setError('Extraction failed — the PDF may be corrupt, password-protected or unreadable.')
    } finally {
      setBusy(false)
    }
  }

  async function copyText(): Promise<void> {
    if (result === null) return
    try {
      await navigator.clipboard.writeText(result.text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setError('Copy failed — your browser blocked clipboard access.')
    }
  }

  function reset(): void {
    if (reading || busy) return
    inspectToken.current += 1
    setFile(null)
    setPageCount(0)
    setReading(false)
    setRanges('')
    setError(null)
    setResult(null)
    setCopied(false)
  }

  const emptyText = result !== null && result.text.trim() === ''

  return (
    <ToolLayout slug="pdf-to-text" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop a PDF here" hint="Text stays on your device" onSelect={handleSelect} />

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
        ) : null}

        <div className="mt-4 max-w-md">
          <TextField
            label="Pages"
            value={ranges}
            onChange={(value) => {
              setRanges(value)
              setError(null)
            }}
            placeholder="All pages"
            hint="Empty means every page — or use forms like 1-5, 7 or 8-."
            onEnter={() => void run()}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void run()} disabled={reading || busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <FileText size={15} aria-hidden="true" />}
            {busy ? 'Extracting…' : 'Extract text'}
          </button>
          <button type="button" onClick={reset} disabled={reading || busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" className="mt-4">
          {error !== null ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : result !== null ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p role="status" className="text-xs font-semibold text-[var(--green)]">
                  {result.text.length.toLocaleString()} characters · {result.pages} {result.pages === 1 ? 'page' : 'pages'} extracted
                </p>
                <button type="button" onClick={() => void copyText()} disabled={result.text.length === 0} className={secondaryButton}>
                  {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              {emptyText ? (
                <p className="rounded-[10px] border border-line bg-soft px-3 py-2 text-sm text-muted">
                  No text found — this PDF may be a scan or image-only document.
                </p>
              ) : (
                <textarea
                  readOnly
                  data-text-output
                  aria-label="Extracted text"
                  value={result.text}
                  rows={12}
                  className={outputTextarea}
                />
              )}
            </div>
          ) : (
            <p className="text-xs text-muted">Text is extracted locally in your browser — it never leaves your device or touches a server.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
