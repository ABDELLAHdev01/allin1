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

/** Naive but safe: comments are stripped and whitespace collapsed without ever editing inside strings or url() data. */
function minifyCss(css: string): string {
  const stash: string[] = []
  let out = css
    // url(...) first so quotes inside data URIs are covered too.
    .replace(/url\(\s*(['"]?)([\s\S]*?)\1\s*\)/gi, (match) => {
      stash.push(match)
      return `\u0000${stash.length - 1}\u0000`
    })
    .replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, (match) => {
      stash.push(match)
      return `\u0000${stash.length - 1}\u0000`
    })
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/ ?([{};,]) ?/g, '$1')
    .replace(/;\}/g, '}')
    .trim()
  out = out.replace(/\u0000(\d+)\u0000/g, (_, index: string) => stash[Number(index)] ?? '')
  return out
}

function byteLength(text: string): number {
  return new TextEncoder().encode(text).length
}

export default function CssMinifierPage() {
  const [css, setCss] = useState('')
  const [copied, setCopied] = useState(false)

  const minified = useMemo(() => (css.trim() === '' ? '' : minifyCss(css)), [css])
  const originalBytes = useMemo(() => byteLength(css), [css])
  const minifiedBytes = useMemo(() => byteLength(minified), [minified])
  const savedPercent = originalBytes > 0 ? Math.max(0, ((originalBytes - minifiedBytes) / originalBytes) * 100) : 0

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

  const empty = css.trim() === ''

  return (
    <ToolLayout slug="css-minifier" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">CSS input</span>
          <textarea
            aria-label="CSS input"
            value={css}
            onChange={(event) => setCss(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder={'/* paste your stylesheet */\n.card {\n  color: #171b33; /* comments go */\n}'}
            className={inputTextarea}
          />
        </label>

        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setCss('')}
            disabled={empty}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Minified CSS</span>
          <textarea
            readOnly
            data-text-output
            aria-label="Minified CSS"
            value={minified}
            rows={8}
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
          {empty ? (
            <p className="text-sm text-muted">Minified locally in your browser — your CSS never leaves the page.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">
              {formatBytes(originalBytes)} → {formatBytes(minifiedBytes)} · saved {savedPercent.toFixed(1)}% ({formatBytes(Math.max(0, originalBytes - minifiedBytes))})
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
