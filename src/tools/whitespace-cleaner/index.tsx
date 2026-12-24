import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type OptionKey = 'collapse' | 'trim' | 'empty' | 'normalize'

type OptionState = Record<OptionKey, boolean>

const OPTION_ROWS: { key: OptionKey; label: string }[] = [
  { key: 'collapse', label: 'Collapse spaces and tabs' },
  { key: 'trim', label: 'Trim line ends' },
  { key: 'empty', label: 'Remove empty lines' },
  { key: 'normalize', label: 'Normalize newlines' },
]

const DEFAULT_OPTIONS: OptionState = { collapse: false, trim: false, empty: false, normalize: false }

function detectLineBreak(text: string): string {
  if (text.includes('\r\n')) return '\r\n'
  if (text.includes('\r')) return '\r'
  return '\n'
}

function cleanText(text: string, options: OptionState): string {
  let lines = text.split(/\r\n|\r|\n/)
  if (options.trim) lines = lines.map((line) => line.trim())
  if (options.collapse) lines = lines.map((line) => line.replace(/[ \t]{2,}/g, ' '))
  if (options.empty) lines = lines.filter((line) => line.trim() !== '')
  return lines.join(options.normalize ? '\n' : detectLineBreak(text))
}

export default function WhitespaceCleanerPage() {
  const [text, setText] = useState('')
  const [options, setOptions] = useState<OptionState>(DEFAULT_OPTIONS)

  const cleaned = useMemo(() => cleanText(text, options), [text, options])
  const lineCount = cleaned === '' ? 0 : cleaned.split(/\r\n|\r|\n/).length

  function toggle(key: OptionKey) {
    setOptions((previous) => ({ ...previous, [key]: !previous[key] }))
  }

  return (
    <ToolLayout slug="whitespace-cleaner" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder="Paste text with messy spacing…"
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          {OPTION_ROWS.map((row) => (
            <label key={row.key} className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={options[row.key]}
                onChange={() => toggle(row.key)}
                className="size-4 accent-[#454bd6]"
              />
              {row.label}
            </label>
          ))}
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Cleaned text</span>
          <textarea
            readOnly
            data-text-output
            aria-label="Cleaned text"
            value={cleaned}
            rows={8}
            spellCheck={false}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
          />
        </label>

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {text === '' ? (
            <p className="text-sm text-muted">Everything runs locally in your browser — your text never leaves your device.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">Done — {lineCount} {lineCount === 1 ? 'line' : 'lines'} in the cleaned output.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
