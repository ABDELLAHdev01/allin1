import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { FileText, Loader2, Ruler, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { formatBytes } from '../../lib/files'

const ACCEPT = 'application/pdf,.pdf'
const PT_PER_IN = 72
const TOLERANCE_PT = 1

type Orientation = 'Landscape' | 'Portrait' | 'Square'

interface PageSizeRow {
  page: number
  widthPt: number
  heightPt: number
  widthIn: number
  heightIn: number
  orientation: Orientation
  sizeName: string
}

interface PageSizeReport {
  fileName: string
  rows: PageSizeRow[]
  mostCommon: string
}

const INVALID_PDF = 'That PDF is encrypted, password-protected or corrupt — try another file.'

/** Common page sizes in points; entries are portrait-oriented. */
const COMMON_SIZES: ReadonlyArray<{ name: string; width: number; height: number }> = [
  { name: 'A3', width: 841.89, height: 1190.55 },
  { name: 'A4', width: 595.28, height: 841.89 },
  { name: 'A5', width: 419.53, height: 595.28 },
  { name: 'A6', width: 297.64, height: 419.53 },
  { name: 'B5', width: 498.9, height: 708.66 },
  { name: 'Letter', width: 612, height: 792 },
  { name: 'Legal', width: 612, height: 1008 },
  { name: 'Tabloid', width: 792, height: 1224 },
  { name: 'Executive', width: 522, height: 756 },
]

/** Matches a page against the common-size table within a 1 pt tolerance, in either orientation. */
function matchSizeName(widthPt: number, heightPt: number): string {
  for (const size of COMMON_SIZES) {
    if (Math.abs(size.width - widthPt) <= TOLERANCE_PT && Math.abs(size.height - heightPt) <= TOLERANCE_PT) return size.name
    if (Math.abs(size.height - widthPt) <= TOLERANCE_PT && Math.abs(size.width - heightPt) <= TOLERANCE_PT) {
      return `${size.name} landscape`
    }
  }
  return 'Custom'
}

function detectOrientation(widthPt: number, heightPt: number): Orientation {
  if (Math.abs(widthPt - heightPt) <= TOLERANCE_PT) return 'Square'
  return widthPt > heightPt ? 'Landscape' : 'Portrait'
}

function mostCommonSizeName(rows: PageSizeRow[]): string {
  const tally = new Map<string, number>()
  let best = 'Custom'
  let bestCount = 0
  for (const row of rows) {
    const count = (tally.get(row.sizeName) ?? 0) + 1
    tally.set(row.sizeName, count)
    if (count > bestCount) {
      best = row.sizeName
      bestCount = count
    }
  }
  return best
}

export default function PdfPageSizePage() {
  const [file, setFile] = useState<File | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [report, setReport] = useState<PageSizeReport | null>(null)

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
      const rows: PageSizeRow[] = doc.getPages().map((page, index) => {
        const { width, height } = page.getSize()
        return {
          page: index + 1,
          widthPt: width,
          heightPt: height,
          widthIn: width / PT_PER_IN,
          heightIn: height / PT_PER_IN,
          orientation: detectOrientation(width, height),
          sizeName: matchSizeName(width, height),
        }
      })
      if (rows.length === 0) {
        setError('That PDF has no pages to measure.')
        setFile(null)
        return
      }
      setReport({ fileName: file.name, rows, mostCommon: mostCommonSizeName(rows) })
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
    <ToolLayout slug="pdf-page-size" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept={ACCEPT}
          title="Drop a PDF here"
          hint="Measured locally — nothing is uploaded"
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
            {analyzing ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Ruler size={15} aria-hidden="true" />}
            {analyzing ? 'Analyzing…' : 'Analyze'}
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
            <p className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
              Analyzed {report.rows.length} {report.rows.length === 1 ? 'page' : 'pages'} · Most common size: {report.mostCommon}
            </p>
          ) : (
            <p className="text-sm text-muted">
              Drop a PDF above and press Analyze — page sizes are read locally in your browser.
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
                  <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                    Width × height (in)
                  </th>
                  <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                    Orientation
                  </th>
                  <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                    Matched size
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
                    <td className="px-3 py-2 tabular-nums">
                      {row.widthIn.toFixed(2)} × {row.heightIn.toFixed(2)}
                    </td>
                    <td className="px-3 py-2">{row.orientation}</td>
                    <td className="px-3 py-2">{row.sizeName}</td>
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
