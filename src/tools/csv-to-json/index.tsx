import { useMemo, useState } from 'react'
import { Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

const inputTextarea =
  'w-full resize-y rounded-[10px] border border-line bg-soft p-3 font-mono text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent'
const outputTextarea =
  'w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none'

type CsvState =
  | { kind: 'empty' }
  | { kind: 'ok'; json: string; rowCount: number; ragged: boolean }

/** RFC-4180-style parser: quoted fields may contain commas, newlines and ""-escaped quotes. */
function parseCsvRows(text: string): string[][] {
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
    } else if (char === ',') {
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

function buildState(text: string, hasHeader: boolean): CsvState {
  if (text === '') return { kind: 'empty' }
  const rows = parseCsvRows(text)
  const width = rows[0].length
  const ragged = rows.some((row) => row.length !== width)
  let payload: Record<string, string>[] | string[][]
  if (hasHeader) {
    const header = rows[0]
    payload = rows.slice(1).map((row) => {
      const record: Record<string, string> = {}
      header.forEach((key, index) => {
        record[key] = row.length > index ? row[index] : ''
      })
      return record
    })
  } else {
    payload = rows
  }
  const rowCount = hasHeader ? rows.length - 1 : rows.length
  return { kind: 'ok', json: JSON.stringify(payload, null, 2), rowCount, ragged }
}

export default function CsvToJsonPage() {
  const [csv, setCsv] = useState('')
  const [hasHeader, setHasHeader] = useState(true)
  const state = useMemo(() => buildState(csv, hasHeader), [csv, hasHeader])

  return (
    <ToolLayout slug="csv-to-json" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">CSV data</span>
          <textarea
            aria-label="CSV data"
            value={csv}
            onChange={(event) => setCsv(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder={'name,role\n"Copilot, Assistant",pair-programmer'}
            className={inputTextarea}
          />
        </label>

        <label className="mt-2 inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={hasHeader}
            onChange={(event) => setHasHeader(event.target.checked)}
            className="size-4 accent-[#454bd6]"
          />
          First row is header
        </label>

        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setCsv('')}
            disabled={csv === ''}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">JSON output</span>
          <textarea
            readOnly
            data-text-output
            aria-label="JSON output"
            value={state.kind === 'ok' ? state.json : ''}
            rows={12}
            spellCheck={false}
            className={outputTextarea}
          />
        </label>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {state.kind === 'empty' ? (
            <p className="text-sm text-muted">Parsed locally in your browser — your data never leaves the page.</p>
          ) : (
            <>
              <p className="text-sm font-semibold text-ink">
                Converted {state.rowCount} {state.rowCount === 1 ? 'row' : 'rows'} to pretty-printed JSON.
              </p>
              {state.ragged ? (
                <p className="mt-1 text-sm font-semibold text-danger">
                  Warning: ragged rows detected — some rows have a different number of fields than the first row.
                </p>
              ) : null}
            </>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
