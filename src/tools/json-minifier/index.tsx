import { useMemo, useState } from 'react'
import { Check, Copy, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'
import { formatBytes } from '../../lib/files'

const inputTextarea =
  'w-full resize-y rounded-[10px] border border-line bg-soft p-3 font-mono text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent'
const outputTextarea =
  'w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none'

interface MinifyFailure {
  kind: 'error'
  message: string
  line?: number
  column?: number
}

type MinifyState = { kind: 'idle' } | { kind: 'ok'; minified: string } | MinifyFailure

/** Turns a SyntaxError into a friendly failure, deriving line/column from the byte offset in the message. */
function describeError(text: string, error: SyntaxError): MinifyFailure {
  const message = error.message
  const positionMatch = /position\s+(\d+)/i.exec(message)
  if (positionMatch !== null) {
    const position = Number(positionMatch[1])
    const before = text.slice(0, position)
    const line = (before.match(/\n/g) ?? []).length + 1
    const lastBreak = before.lastIndexOf('\n')
    return { kind: 'error', message, line, column: position - lastBreak }
  }
  return { kind: 'error', message }
}

export default function JsonMinifierPage() {
  const [json, setJson] = useState('')
  const [copied, setCopied] = useState(false)

  const state = useMemo<MinifyState>(() => {
    if (json.trim() === '') return { kind: 'idle' }
    try {
      const value: unknown = JSON.parse(json)
      return { kind: 'ok', minified: JSON.stringify(value) }
    } catch (error) {
      return error instanceof SyntaxError ? describeError(json, error) : { kind: 'error', message: 'Invalid JSON.' }
    }
  }, [json])

  const minified = state.kind === 'ok' ? state.minified : ''
  const originalBytes = new TextEncoder().encode(json).length
  const minifiedBytes = new TextEncoder().encode(minified).length

  async function copyOutput(): Promise<void> {
    if (minified === '') return
    try {
      await navigator.clipboard.writeText(minified)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <ToolLayout slug="json-minifier" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">JSON input</span>
          <textarea
            aria-label="JSON input"
            value={json}
            onChange={(event) => {
              setJson(event.target.value)
              setCopied(false)
            }}
            rows={8}
            spellCheck={false}
            placeholder={'{\n  "paste": "your JSON here"\n}'}
            className={inputTextarea}
          />
        </label>

        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setJson('')}
            disabled={json === ''}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Minified JSON</span>
          <textarea
            readOnly
            data-text-output
            aria-label="Minified JSON"
            value={minified}
            rows={6}
            spellCheck={false}
            className={outputTextarea}
          />
        </label>

        <div className="mt-2 flex justify-end">
          <button type="button" onClick={() => void copyOutput()} disabled={minified === ''} className={secondaryButton}>
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {state.kind === 'idle' ? (
            <p className="text-sm text-muted">Parsed locally in your browser — your JSON never leaves the page.</p>
          ) : state.kind === 'ok' ? (
            <p className="text-sm font-semibold text-ink">
              {formatBytes(originalBytes)} → {formatBytes(minifiedBytes)} ·{' '}
              {minifiedBytes < originalBytes
                ? `saved ${formatBytes(originalBytes - minifiedBytes)}`
                : 'already as small as valid JSON gets'}
            </p>
          ) : (
            <p role="alert" className="text-sm font-semibold text-danger">
              {state.line !== undefined ? (
                <>
                  Line {state.line}, column {state.column ?? 1} —{' '}
                </>
              ) : null}
              {state.message}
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
