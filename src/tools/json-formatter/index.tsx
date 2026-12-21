import { useState } from 'react'
import { BadgeCheck, Braces, Check, Copy, Minimize2, Sparkles, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

type Indent = '2' | '4' | 'tab'

const INDENT_OPTIONS: { value: Indent; label: string }[] = [
  { value: '2', label: '2 spaces' },
  { value: '4', label: '4 spaces' },
  { value: 'tab', label: 'Tab' },
]

const SAMPLE = `{
  "tool": "json-formatter",
  "privacy": { "uploads": 0, "trackers": false },
  "features": ["format", "minify", "validate"],
  "limits": { "maxDepth": 12, "notes": null }
}`

interface Status {
  kind: 'idle' | 'valid' | 'invalid'
  message: string
  line?: number
  column?: number
}

/** Turns a SyntaxError into a friendly status, deriving line/column from a byte offset when present. */
function describeError(text: string, error: SyntaxError): Status {
  const message = error.message
  const positionMatch = /position\s+(\d+)/i.exec(message)
  if (positionMatch !== null) {
    const position = Number(positionMatch[1])
    const before = text.slice(0, position)
    const line = (before.match(/\n/g) ?? []).length + 1
    const lastBreak = before.lastIndexOf('\n')
    return { kind: 'invalid', message, line, column: position - lastBreak }
  }
  const lineColumn = /line\s+(\d+)\D+column\s+(\d+)/i.exec(message)
  if (lineColumn !== null) {
    return { kind: 'invalid', message, line: Number(lineColumn[1]), column: Number(lineColumn[2]) }
  }
  return { kind: 'invalid', message }
}

export default function JsonFormatterPage() {
  const [text, setText] = useState('')
  const [indent, setIndent] = useState<Indent>('2')
  const [status, setStatus] = useState<Status>({ kind: 'idle', message: '' })
  const [copied, setCopied] = useState(false)

  const lineCount = text === '' ? 0 : text.split('\n').length

  function run(action: 'format' | 'minify' | 'validate') {
    if (text.trim() === '') {
      setStatus({ kind: 'invalid', message: 'Nothing to process — paste some JSON first.' })
      return
    }
    try {
      const value: unknown = JSON.parse(text)
      if (action === 'validate') {
        setStatus({ kind: 'valid', message: 'Valid JSON — no syntax errors found.' })
        return
      }
      const spacing = action === 'minify' ? undefined : indent === 'tab' ? '\t' : Number(indent)
      setText(JSON.stringify(value, null, spacing))
      setStatus({
        kind: 'valid',
        message:
          action === 'minify'
            ? 'Minified — still valid JSON.'
            : `Formatted with ${indent === 'tab' ? 'tabs' : `${indent} spaces`}.`,
      })
    } catch (error) {
      setStatus(error instanceof SyntaxError ? describeError(text, error) : { kind: 'invalid', message: 'Invalid JSON.' })
    }
  }

  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setStatus({ kind: 'invalid', message: 'Copy failed — your browser blocked clipboard access.' })
    }
  }

  function clear() {
    setText('')
    setStatus({ kind: 'idle', message: '' })
  }

  return (
    <ToolLayout slug="json-formatter" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <button type="button" onClick={() => run('format')} className={primaryButton}>
            <Braces size={16} aria-hidden="true" /> Format
          </button>
          <div className="w-56">
            <SegmentedControl label="Indent" value={indent} onChange={setIndent} options={INDENT_OPTIONS.map((option) => ({ ...option }))} />
          </div>
          <button type="button" onClick={() => run('minify')} className={secondaryButton}>
            <Minimize2 size={15} aria-hidden="true" /> Minify
          </button>
          <button type="button" onClick={() => run('validate')} className={secondaryButton}>
            <BadgeCheck size={15} aria-hidden="true" /> Validate
          </button>
          <button type="button" onClick={() => void copyOutput()} className={secondaryButton}>
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => {
              setText(SAMPLE)
              setStatus({ kind: 'idle', message: '' })
            }}
            className={secondaryButton}
          >
            <Sparkles size={15} aria-hidden="true" /> Load sample
          </button>
          <button
            type="button"
            onClick={clear}
            disabled={text === ''}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        <textarea
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            if (status.kind === 'invalid') setStatus({ kind: 'idle', message: '' })
          }}
          spellCheck={false}
          aria-label="JSON input"
          placeholder='{"paste": "your JSON here"}'
          className="mt-4 min-h-[300px] w-full resize-y rounded-[12px] border border-line bg-soft p-4 font-mono text-sm leading-relaxed outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
        />

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>
            {lineCount} {lineCount === 1 ? 'line' : 'lines'} · {text.length.toLocaleString()} characters
          </span>
          <span>Processed locally — nothing leaves your browser.</span>
        </div>

        {status.kind !== 'idle' ? (
          status.kind === 'valid' ? (
            <p className="mt-3 rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
              {status.message}
            </p>
          ) : (
            <p role="alert" className="mt-3 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {status.line !== undefined ? (
                <>
                  <span className="font-bold">
                    Line {status.line}, column {status.column ?? 1}
                  </span>{' '}
                  —{' '}
                </>
              ) : null}
              {status.message}
            </p>
          )
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
