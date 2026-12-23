import { useRef, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'
import { FileText, Loader2, RotateCcw, Search } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { formatBytes } from '../../lib/files'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString()

const ACCEPT = 'application/pdf,.pdf'

/** How many context snippets are shown per page; the full match count is always reported. */
const SNIPPETS_PER_PAGE = 8

type MatchMode = 'insensitive' | 'sensitive'

const MATCH_OPTIONS: { value: MatchMode; label: string }[] = [
  { value: 'insensitive', label: 'Ignore case' },
  { value: 'sensitive', label: 'Case sensitive' },
]

interface SearchHit {
  term: string
  snippet: string
}

interface PageResult {
  page: number
  count: number
  hits: SearchHit[]
}

interface SearchResult {
  pages: PageResult[]
  total: number
  terms: string[]
}

interface Word {
  text: string
  start: number
  end: number
}

function parseTerms(raw: string): string[] {
  const seen = new Set<string>()
  const terms: string[] = []
  for (const piece of raw.split(',')) {
    const term = piece.trim()
    const key = term.toLowerCase()
    if (term === '' || seen.has(key)) continue
    seen.add(key)
    terms.push(term)
  }
  return terms
}

/** Word offsets for ±1-word context snippets. */
function toWords(text: string): Word[] {
  const words: Word[] = []
  for (const match of text.matchAll(/\S+/g)) {
    if (match.index === undefined) continue
    words.push({ text: match[0], start: match.index, end: match.index + match[0].length })
  }
  return words
}

function snippetFor(words: Word[], matchIndex: number): string {
  let anchor = 0
  for (let index = 0; index < words.length; index += 1) {
    if (words[index].start <= matchIndex && matchIndex < words[index].end) {
      anchor = index
      break
    }
    if (words[index].start <= matchIndex) anchor = index
  }
  const from = Math.max(0, anchor - 1)
  const to = Math.min(words.length, anchor + 2)
  const before = from > 0 ? '… ' : ''
  const after = to < words.length ? ' …' : ''
  return before + words.slice(from, to).map((word) => word.text).join(' ') + after
}

async function searchPages(file: File, terms: string[], caseInsensitive: boolean): Promise<SearchResult> {
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
  const pdf = await loadingTask.promise
  try {
    const pages: PageResult[] = []
    let total = 0
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber)
      const content = await page.getTextContent()
      let pageText = ''
      for (const item of content.items) {
        if ('str' in item) {
          pageText += item.str
          pageText += item.hasEOL ? '\n' : ' '
        }
      }
      const haystack = caseInsensitive ? pageText.toLowerCase() : pageText
      const words = toWords(pageText)
      const matches: { term: string; index: number }[] = []
      for (const term of terms) {
        const needle = caseInsensitive ? term.toLowerCase() : term
        let from = 0
        for (;;) {
          const at = haystack.indexOf(needle, from)
          if (at === -1) break
          matches.push({ term, index: at })
          from = at + needle.length
        }
      }
      if (matches.length === 0) continue
      matches.sort((a, b) => a.index - b.index)
      total += matches.length
      pages.push({
        page: pageNumber,
        count: matches.length,
        hits: matches.slice(0, SNIPPETS_PER_PAGE).map((match) => ({ term: match.term, snippet: snippetFor(words, match.index) })),
      })
    }
    return { pages, total, terms }
  } finally {
    void loadingTask.destroy().catch(() => undefined)
  }
}

export default function PdfTextSearchPage() {
  const [file, setFile] = useState<File | null>(null)
  const [pageCount, setPageCount] = useState(0)
  const [reading, setReading] = useState(false)
  const [terms, setTerms] = useState('')
  const [matchMode, setMatchMode] = useState<MatchMode>('insensitive')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<SearchResult | null>(null)
  const inspectToken = useRef(0)

  function clearOutcomes(): void {
    setError(null)
    setResult(null)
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
    if (file === null) {
      setError('Drop a PDF first — there is nothing to search yet.')
      return
    }
    if (pageCount < 1) return
    const parsed = parseTerms(terms)
    if (parsed.length === 0) {
      setError('Type at least one search term — separate multiple terms with commas.')
      return
    }
    setBusy(true)
    try {
      setResult(await searchPages(file, parsed, matchMode === 'insensitive'))
    } catch {
      setError('Search failed — the PDF may be corrupt, password-protected or unreadable.')
    } finally {
      setBusy(false)
    }
  }

  function reset(): void {
    if (reading || busy) return
    inspectToken.current += 1
    setFile(null)
    setPageCount(0)
    setReading(false)
    setTerms('')
    setMatchMode('insensitive')
    setError(null)
    setResult(null)
  }

  return (
    <ToolLayout slug="pdf-text-search" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop a PDF here" hint="Searches stay on your device" onSelect={handleSelect} />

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
            label="Search terms"
            value={terms}
            onChange={(value) => {
              setTerms(value)
              setError(null)
            }}
            placeholder="invoice, total"
            hint="Separate multiple terms with commas."
            onEnter={() => void run()}
          />
        </div>

        <div className="mt-4 max-w-sm">
          <SegmentedControl label="Matching" value={matchMode} onChange={setMatchMode} options={MATCH_OPTIONS} />
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void run()} disabled={reading || busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Search size={15} aria-hidden="true" />}
            {busy ? 'Searching…' : 'Search PDF'}
          </button>
          <button type="button" onClick={reset} disabled={reading || busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" aria-live="polite" className="mt-4">
          {error !== null ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : result !== null ? (
            <div className="space-y-3">
              <p className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
                {result.total} {result.total === 1 ? 'match' : 'matches'} for {result.terms.map((term) => `“${term}”`).join(', ')} across{' '}
                {result.pages.length} {result.pages.length === 1 ? 'page' : 'pages'}
              </p>
              {result.pages.length === 0 ? (
                <p className="rounded-[10px] border border-line bg-soft px-3 py-2 text-sm text-muted">
                  No matches found — try different terms or switch Matching to Ignore case.
                </p>
              ) : (
                <ul className="space-y-2">
                  {result.pages.map((page) => (
                    <li key={page.page} className="rounded-[10px] border border-line bg-surface p-3">
                      <p className="text-sm font-semibold text-ink">
                        Page {page.page} · {page.count} {page.count === 1 ? 'match' : 'matches'}
                      </p>
                      <ul className="mt-1.5 space-y-1">
                        {page.hits.map((hit, index) => (
                          <li key={index} className="rounded-[6px] bg-soft px-2 py-1 font-mono text-xs leading-relaxed text-ink">
                            {hit.snippet}
                          </li>
                        ))}
                        {page.count > page.hits.length ? (
                          <li className="text-xs text-muted">+ {page.count - page.hits.length} more matches on this page</li>
                        ) : null}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted">
              Searches run locally in your browser — the PDF never leaves your device or touches a server.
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
