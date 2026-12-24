import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { FileText, Hash, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { formatBytes } from '../../lib/files'

const ACCEPT = 'application/pdf,.pdf'

interface PageRow {
  page: number
  widthPt: number
  heightPt: number
}

interface SizeGroup {
  label: string
  count: number
}

interface CountReport {
  fileName: string
  rows: PageRow[]
  groups: SizeGroup[]
}

const INVALID_PDF = 'That PDF is encrypted, password-protected or corrupt — try another file.'

/** Buckets pages by identical dimensions so large documents still read at a glance. */
function groupSizes(rows: PageRow[]): SizeGroup[] {
  const tally = new Map<string, number>()
  for (const row of rows) {
    const key = `${row.widthPt.toFixed(2)} × ${row.heightPt.toFixed(2)}`
    tally.set(key, (tally.get(key) ?? 0) + 1)
  }
  return [...tally.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, count]) => ({ label, count }))
}

export default function PdfPageCountPage() {
  const [file, setFile] = useState<File | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<CountReport | null>(null)

  function clearOutcomes(): void {
    setError(null)
    setReport(null)
  }

  function handleSelect(incoming: File[]): void {
    const chosen = incoming[0]
    if (chosen === undefined) return
    clearOutcomes()
    setFile(chosen)
  }

  async function analyze(): Promise<void> {
    if (analyzing || file === null) return
    clearOutcomes()
    setAnalyzing(true)
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true })
      const rows: PageRow[] = doc.getPages().map((page, index) => {
        const { width, height } = page.getSize()
        return { page: index + 1, widthPt: width, heightPt: height }
      })
      if (rows.length === 0) {
        setError('That PDF has no pages to count.')
        setFile(null)
        return
      }
      setReport({ fileName: file.name, rows, groups: groupSizes(rows) })
    } catch {
      setError(INVALID_PDF)
      setFile(null)
    } finally {
      setAnalyzing(false)
    }
  }

  function reset(): void {
    if (analyzing) return
    setFile(null)
    clearOutcomes()
  }

  return (
    <ToolLayout slug="pdf-page-count" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept={ACCEPT}
          title="Drop a PDF here"
          hint="Counted locally — nothing is uploaded"
          onSelect={handleSelect}
        />

        {file !== null ? (
          <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
              <FileText size={16} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{file.name}</span>
              <span className="mt-0.5 block text-xs text-muted">{formatBytes(file.size)}</span>
            </span>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void analyze()} disabled={file === null || analyzing} className={primaryButton}>
            {analyzing ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Hash size={15} aria-hidden="true" />}
            {analyzing ? 'Counting…' : 'Count pages'}
          </button>
          <button type="button" onClick={reset} disabled={analyzing} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" aria-live="polite" className="mt-4">
          {error !== null ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : report !== null ? (
            <div className="space-y-2">
              <p className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
                {report.rows.length} {report.rows.length === 1 ? 'page' : 'pages'} in {report.fileName} ·{' '}
                {report.groups.length === 1 ? 'one page size' : `${report.groups.length} distinct page sizes`}
              </p>
              <ul className="flex flex-wrap gap-2">
                {report.groups.map((group) => (
                  <li key={group.label} className="rounded-[8px] border border-line bg-soft px-2.5 py-1 text-xs font-semibold text-ink">
                    {group.count} × {group.label} pt
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm text-muted">
              Drop a PDF above and press Count — the page count and per-page dimensions are read locally in your browser.
            </p>
          )}
        </div>

        {report !== null ? (
          <div className="mt-4 max-h-[420px] overflow-auto rounded-[12px] border border-line">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr>
                  <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                    Page
                  </th>
                  <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                    Width × height (pt)
                  </th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map((row) => (
                  <tr key={row.page} className="border-t border-line">
                    <td className="px-3 py-2 font-semibold">{row.page}</td>
                    <td className="px-3 py-2 tabular-nums">
                      {row.widthPt.toFixed(2)} × {row.heightPt.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
