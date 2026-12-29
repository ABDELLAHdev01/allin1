import { useMemo, useState } from 'react'
import { Check, Copy, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

const inputTextarea =
  'w-full resize-y rounded-[10px] border border-line bg-soft p-3 font-mono text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent'
const outputTextarea =
  'w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none'

type Delimiter = ',' | '\t' | '|'

const DELIMITER_OPTIONS: { value: Delimiter; label: string }[] = [
  { value: ',', label: 'Comma' },
  { value: '\t', label: 'Tab' },
  { value: '|', label: 'Pipe' },
]

type TableResult =
  | { kind: 'empty' }
  | { kind: 'table'; markdown: string; dataRows: number; columns: number }

/** RFC-4180-style split: quoted cells may contain the delimiter, newlines and ""-escaped quotes. */
function parseRows(text: string, delimiter: Delimiter): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false
  let index = 0
  while (index < text.length) {
    const char = text[index]
    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"'
          index += 2
        } else {
          inQuotes = false
          index += 1
        }
      } else {
        field += char
        index += 1
      }
      continue
    }
    if (char === '"') {
      inQuotes = true
      index += 1
    } else if (char === delimiter) {
      row.push(field)
      field = ''
      index += 1
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index += 1
      row.push(field)
      rows.push(row)
      row = []
      field = ''
      index += 1
    } else {
      field += char
      index += 1
    }
  }
  row.push(field)
  rows.push(row)
  const last = rows[rows.length - 1]
  if (rows.length > 1 && last.length === 1 && last[0] === '') rows.pop()
  return rows
}

/** Backslashes and pipes are escaped so cells cannot break table syntax; hard line breaks inside a cell collapse to spaces. */
function escapeCell(cell: string): string {
  return cell.trim().replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
}

/** Aligned pipe table: every cell is padded to the widest value in its column. */
function toMarkdownTable(rows: string[][], hasHeader: boolean): string {
  const width = Math.max(...rows.map((row) => row.length))
  const cells = rows.map((row) => Array.from({ length: width }, (_, index) => escapeCell(row[index] ?? '')))
  const widths = Array.from({ length: width }, (_, column) => Math.max(3, ...cells.map((row) => row[column].length)))
  const render = (row: string[]): string => `| ${row.map((cell, index) => cell.padEnd(widths[index])).join(' | ')} |`
  const divider = `| ${widths.map((columnWidth) => '-'.repeat(columnWidth)).join(' | ')} |`
  if (hasHeader) {
    return [render(cells[0]), divider, ...cells.slice(1).map(render)].join('\n')
  }
  const blank = Array.from({ length: width }, () => '')
  return [render(blank), divider, ...cells.map(render)].join('\n')
}

export default function MarkdownTableGeneratorPage() {
  const [input, setInput] = useState('')
  const [delimiter, setDelimiter] = useState<Delimiter>(',')
  const [hasHeader, setHasHeader] = useState(true)
  const [copied, setCopied] = useState(false)

  const state = useMemo<TableResult>(() => {
    if (input.trim() === '') return { kind: 'empty' }
    const rows = parseRows(input, delimiter).filter((row) => row.some((cell) => cell.trim() !== ''))
    if (rows.length === 0) return { kind: 'empty' }
    const columns = Math.max(...rows.map((row) => row.length))
    const dataRows = hasHeader ? rows.length - 1 : rows.length
    return { kind: 'table', markdown: toMarkdownTable(rows, hasHeader), dataRows, columns }
  }, [input, delimiter, hasHeader])

  const markdown = state.kind === 'table' ? state.markdown : ''

  async function copyOutput(): Promise<void> {
    if (markdown === '') return
    try {
      await navigator.clipboard.writeText(markdown)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <ToolLayout slug="markdown-table-generator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Rows</span>
          <textarea
            aria-label="Rows input"
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              setCopied(false)
            }}
            rows={8}
            spellCheck={false}
            placeholder={'Name,Role\n"Copilot, Assistant",pair-programmer\nAda,mentor'}
            className={inputTextarea}
          />
        </label>

        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setInput('')}
            disabled={input === ''}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        <div className="mt-2 max-w-md">
          <SegmentedControl label="Delimiter" value={delimiter} onChange={setDelimiter} options={DELIMITER_OPTIONS} />
        </div>

        <label className="mt-2 inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={hasHeader}
            onChange={(event) => {
              setHasHeader(event.target.checked)
              setCopied(false)
            }}
            className="size-4 accent-[#454bd6]"
          />
          First row is header
        </label>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Markdown table</span>
          <textarea
            readOnly
            data-text-output
            aria-label="Markdown table"
            value={markdown}
            rows={10}
            spellCheck={false}
            className={outputTextarea}
          />
        </label>

        <div className="mt-2 flex justify-end">
          <button type="button" onClick={() => void copyOutput()} disabled={markdown === ''} className={secondaryButton}>
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {state.kind === 'empty' ? (
            <p className="text-sm text-muted">Generated locally in your browser — paste rows above to build your table.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">
              {state.columns} {state.columns === 1 ? 'column' : 'columns'} · {state.dataRows}{' '}
              {state.dataRows === 1 ? 'data row' : 'data rows'} · pipes in cell content are escaped as \|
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
