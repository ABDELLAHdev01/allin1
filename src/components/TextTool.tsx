import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Check, Copy, Eraser, Repeat2 } from 'lucide-react'
import AdSlot from './AdSlot'
import ToolLayout, { toolPanel } from './ToolLayout'
import { secondaryButton } from './Layout'

const inputClass =
  'min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent'

export interface TextToolStats {
  characters: number
  words: number
  lines: number
}

/**
 * Shared text-transform engine: input textarea, live transform, output panel
 * with copy/swap/clear/sample actions. The output lives in a stable
 * `[data-text-output]` hook used by E2E tests.
 */
export default function TextTool({
  slug,
  transform,
  controls,
  inputLabel = 'Your text',
  outputLabel = 'Result',
  placeholder,
  sample,
  rows = 7,
  swappable = false,
}: {
  slug: string
  /** Pure client-side transform applied live to the input. */
  transform: (input: string) => string
  /** Optional custom controls rendered above the textareas. */
  controls?: ReactNode
  inputLabel?: string
  outputLabel?: string
  placeholder?: string
  sample?: string
  rows?: number
  /** Show a "Swap" button that moves the output back into the input. */
  swappable?: boolean
}) {
  const [input, setInput] = useState('')
  const [copied, setCopied] = useState(false)

  const output = useMemo(() => transform(input), [transform, input])
  const stats = useMemo<TextToolStats>(
    () => ({
      characters: output.length,
      words: output.trim() === '' ? 0 : output.trim().split(/\s+/).length,
      lines: output === '' ? 0 : output.split('\n').length,
    }),
    [output],
  )

  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard unavailable; ignore.
    }
  }

  return (
    <ToolLayout slug={slug} sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        {controls ? <div className="mb-3 flex flex-wrap items-end gap-3">{controls}</div> : null}

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">{inputLabel}</span>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={placeholder}
            rows={rows}
            spellCheck={false}
            className={`${inputClass} resize-y font-mono leading-relaxed`}
          />
        </label>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setInput('')} disabled={input === ''} className={secondaryButton}>
            <Eraser size={15} aria-hidden="true" /> Clear
          </button>
          <button
            type="button"
            onClick={() => void copyOutput()}
            disabled={output === ''}
            className={secondaryButton}
          >
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy result'}
          </button>
          {swappable ? (
            <button type="button" onClick={() => setInput(output)} disabled={output === ''} className={secondaryButton}>
              <Repeat2 size={15} aria-hidden="true" /> Swap
            </button>
          ) : null}
          {sample !== undefined ? (
            <button type="button" onClick={() => setInput(sample)} className={secondaryButton}>
              Load sample
            </button>
          ) : null}
        </div>

        <div className="mt-4">
          <p className="mb-1.5 text-sm font-semibold">{outputLabel}</p>
          <textarea
            readOnly
            data-text-output
            aria-label={outputLabel}
            value={output}
            rows={rows}
            spellCheck={false}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-4 font-mono text-sm leading-relaxed outline-none"
          />
          <p className="mt-1.5 text-xs text-muted">
            {stats.characters} characters · {stats.words} {stats.words === 1 ? 'word' : 'words'} · {stats.lines}{' '}
            {stats.lines === 1 ? 'line' : 'lines'}
          </p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
