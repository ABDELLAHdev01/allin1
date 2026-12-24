import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

type Mode = 'escape' | 'unescape'

const MODE_OPTIONS: { value: Mode; label: string }[] = [
  { value: 'escape', label: 'Escape' },
  { value: 'unescape', label: 'Unescape' },
]

const inputTextarea =
  'w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent'
const outputTextarea =
  'w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none'

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** &amp; is unescaped last so input like "&amp;lt;" yields "&lt;" rather than "<". */
function unescapeHtml(text: string): string {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
}

export default function HtmlEntitiesPage() {
  const [text, setText] = useState('')
  const [mode, setMode] = useState<Mode>('escape')

  const result = mode === 'escape' ? escapeHtml(text) : unescapeHtml(text)
  const empty = text === ''
  const changed = result !== text

  return (
    <ToolLayout slug="html-entities" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            placeholder="Paste text with <, >, &, quotes or HTML entities here…"
            className={inputTextarea}
          />
        </label>

        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setText('')}
            disabled={empty}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        <div className="mt-2">
          <SegmentedControl label="Mode" value={mode} onChange={setMode} options={MODE_OPTIONS} />
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Result</span>
          <textarea readOnly data-text-output aria-label="Result" value={result} rows={4} className={outputTextarea} />
        </label>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {empty ? (
            <p className="text-sm text-muted">
              Everything runs locally in your browser — type above to escape or unescape HTML entities.
            </p>
          ) : (
            <p className="text-sm font-semibold text-ink">
              Ready — {text.length} characters in, {result.length} out, {changed ? 'converted' : 'unchanged'}, all
              locally in your browser.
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
