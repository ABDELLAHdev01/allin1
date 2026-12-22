import { useMemo, useState } from 'react'
import { Check, Download, FilePlus2, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'
import { downloadBlob } from '../../lib/files'
import { diffLines, diffToText, parsePane, type DiffRow, type PaneFormat, type ParseResult } from './diff'

const FORMAT_OPTIONS = [
  { value: 'auto' as const, label: 'Auto' },
  { value: 'json' as const, label: 'JSON' },
  { value: 'yaml' as const, label: 'YAML' },
]

const SAMPLE_A = `{
  "name": "allin1place",
  "version": "1.0.0",
  "private": true,
  "features": ["tools", "edge", "privacy"],
  "limits": { "maxUploadMb": 100, "timeoutMs": 8000 }
}`

const SAMPLE_B = `private: true
features:
  - tools
  - edge
  - privacy
limits:
  timeoutMs: 8000
  maxUploadMb: 100
name: allin1place
version: 1.0.0
`

function parseStatus(parsed: ParseResult): string {
  if (!parsed.ok) return 'Not parsed'
  if (parsed.value === undefined) return 'Empty'
  return `${parsed.format} · ${parsed.lines.length} lines`
}

function Pane({ side, text, onText, format, onFormat, parsed }: {
  side: 'A' | 'B'
  text: string
  onText: (value: string) => void
  format: PaneFormat
  onFormat: (value: PaneFormat) => void
  parsed: ParseResult
}) {
  return (
    <div>
      <div className="flex items-end justify-between gap-2">
        <div className="w-44">
          <SegmentedControl label={`Format ${side}`} value={format} onChange={onFormat} options={FORMAT_OPTIONS} />
        </div>
        <span className="pb-1.5 text-xs font-medium text-muted">{parseStatus(parsed)}</span>
      </div>
      <textarea
        value={text}
        onChange={(event) => onText(event.target.value)}
        spellCheck={false}
        aria-label={`JSON/YAML input ${side}`}
        placeholder={`Paste JSON or YAML for input ${side}…`}
        className="mt-2 min-h-[180px] w-full resize-y rounded-[12px] border border-line bg-soft p-4 font-mono text-sm leading-relaxed outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
      />
      {!parsed.ok ? (
        <p role="alert" className="mt-2 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 font-mono text-xs text-danger">
          {parsed.message}
        </p>
      ) : null}
    </div>
  )
}

export default function JsonYamlDiffPage() {
  const [textA, setTextA] = useState('')
  const [textB, setTextB] = useState('')
  const [formatA, setFormatA] = useState<PaneFormat>('auto')
  const [formatB, setFormatB] = useState<PaneFormat>('auto')

  const parsedA = useMemo(() => parsePane(textA, formatA), [textA, formatA])
  const parsedB = useMemo(() => parsePane(textB, formatB), [textB, formatB])

  const diff = useMemo<{ kind: 'rows'; rows: DiffRow[] } | { kind: 'too-large' } | null>(() => {
    if (!parsedA.ok || !parsedB.ok) return null
    try {
      return { kind: 'rows', rows: diffLines(parsedA.lines, parsedB.lines) }
    } catch {
      return { kind: 'too-large' }
    }
  }, [parsedA, parsedB])

  const bothEmpty = textA.trim() === '' && textB.trim() === ''
  const rows = diff?.kind === 'rows' ? diff.rows : null
  const added = rows !== null ? rows.filter((row) => row.op === 'add').length : 0
  const removed = rows !== null ? rows.filter((row) => row.op === 'remove').length : 0
  const identical = rows !== null && !bothEmpty && added === 0 && removed === 0

  function loadSample() {
    setTextA(SAMPLE_A)
    setTextB(SAMPLE_B)
    setFormatA('auto')
    setFormatB('auto')
  }

  function clear() {
    setTextA('')
    setTextB('')
  }

  function exportDiff() {
    if (rows === null || added + removed === 0) return
    downloadBlob(new Blob([diffToText(rows)], { type: 'text/plain;charset=utf-8' }), 'allin1place-diff.txt')
  }

  return (
    <ToolLayout slug="json-yaml-diff" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <button type="button" onClick={loadSample} className={secondaryButton}>
            <FilePlus2 size={15} aria-hidden="true" /> Load sample
          </button>
          <button
            type="button"
            onClick={exportDiff}
            disabled={rows === null || added + removed === 0}
            className={secondaryButton}
          >
            <Download size={15} aria-hidden="true" /> Export diff
          </button>
          <button
            type="button"
            onClick={clear}
            disabled={bothEmpty}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Pane side="A" text={textA} onText={setTextA} format={formatA} onFormat={setFormatA} parsed={parsedA} />
          <Pane side="B" text={textB} onText={setTextB} format={formatB} onFormat={setFormatB} parsed={parsedB} />
        </div>

        {bothEmpty ? (
          <p className="mt-4 rounded-[10px] border border-line bg-soft px-3 py-3 text-sm text-muted">
            Paste JSON or YAML on both sides to compare. Key order and formatting are normalized automatically.
          </p>
        ) : diff?.kind === 'too-large' ? (
          <p role="alert" className="mt-4 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            The diff is too large to render — shorten the inputs.
          </p>
        ) : identical ? (
          <p className="mt-4 flex items-center gap-2 rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
            <Check size={15} aria-hidden="true" />
            No differences — the inputs are semantically identical after normalization.
          </p>
        ) : rows !== null ? (
          <>
            <p className="mt-4 text-sm font-semibold text-ink">
              {added} added · {removed} removed · {rows.length - added - removed} unchanged
            </p>
            <div role="region" aria-label="Diff result" className="mt-2 overflow-hidden rounded-[12px] border border-line bg-surface">
              {rows.map((row, index) => (
                <div
                  key={index}
                  data-op={row.op}
                  className={`flex gap-2 whitespace-pre-wrap break-words px-3 py-0.5 font-mono text-xs leading-relaxed ${
                    row.op === 'add'
                      ? 'bg-[var(--green-bg)] text-[var(--green)]'
                      : row.op === 'remove'
                        ? 'bg-[var(--danger-bg)] text-danger'
                        : 'text-muted'
                  }`}
                >
                  <span aria-hidden="true" className="select-none">{row.op === 'add' ? '+' : row.op === 'remove' ? '−' : ' '}</span>
                  <span>{row.text}</span>
                </div>
              ))}
            </div>
          </>
        ) : null}

        <div className="mt-2 text-xs text-muted">Processed locally · Key order and whitespace are normalized before comparing.</div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
