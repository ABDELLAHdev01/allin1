import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type OptionKey = 'trim' | 'empty' | 'duplicate' | 'sort'

type OptionState = Record<OptionKey, boolean>

const OPTION_ROWS: { key: OptionKey; label: string }[] = [
  { key: 'trim', label: 'Trim lines' },
  { key: 'empty', label: 'Remove empty lines' },
  { key: 'duplicate', label: 'Remove duplicate lines' },
  { key: 'sort', label: 'Sort A to Z' },
]

const DEFAULT_OPTIONS: OptionState = { trim: false, empty: false, duplicate: false, sort: false }

function cleanText(text: string, options: OptionState): string {
  let lines = text.split(/\r?\n/)
  if (options.trim) lines = lines.map((line) => line.trim())
  if (options.empty) lines = lines.filter((line) => line.trim() !== '')
  if (options.duplicate) {
    const seen = new Set<string>()
    lines = lines.filter((line) => {
      if (seen.has(line)) return false
      seen.add(line)
      return true
    })
  }
  if (options.sort) lines.sort((a, b) => a.localeCompare(b))
  return lines.join('\n')
}

export default function TextCleanerPage() {
  const [text, setText] = useState('')
  const [options, setOptions] = useState<OptionState>(DEFAULT_OPTIONS)

  const cleaned = useMemo(() => cleanText(text, options), [text, options])

  function toggle(key: OptionKey) {
    setOptions((previous) => ({ ...previous, [key]: !previous[key] }))
  }

  return (
    <ToolLayout slug="text-cleaner" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder="Paste the text you want to clean…"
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
          <p className="text-sm text-muted">Processed locally — nothing is uploaded.</p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
