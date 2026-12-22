import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

type CaseKind = 'upper' | 'lower' | 'title' | 'sentence' | 'camel' | 'pascal' | 'snake' | 'kebab' | 'constant'

const CASE_OPTIONS: { value: CaseKind; label: string }[] = [
  { value: 'upper', label: 'UPPERCASE' },
  { value: 'lower', label: 'lowercase' },
  { value: 'title', label: 'Title Case' },
  { value: 'sentence', label: 'Sentence case' },
  { value: 'camel', label: 'camelCase' },
  { value: 'pascal', label: 'PascalCase' },
  { value: 'snake', label: 'snake_case' },
  { value: 'kebab', label: 'kebab-case' },
  { value: 'constant', label: 'CONSTANT_CASE' },
]

const iconButton =
  'inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-line bg-surface text-ink transition-colors hover:border-accent hover:text-accent'

function capitalizeWord(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

function splitWords(text: string): string[] {
  return text.split(/[^a-zA-Z0-9]+/).filter((part) => part !== '')
}

/** Uppercases the first letter of every whitespace-separated word. */
function toTitleCase(text: string): string {
  return text.replace(/\S+/g, (word) => capitalizeWord(word))
}

/** Lowercases everything, then uppercases the first letter at the start and after ., ! or ?. */
function toSentenceCase(text: string): string {
  let result = ''
  let capitalizeNext = true
  for (const character of text) {
    const lower = character.toLowerCase()
    if (/[a-z]/.test(lower)) {
      result += capitalizeNext ? lower.toUpperCase() : lower
      capitalizeNext = false
    } else {
      result += lower
      if (character === '.' || character === '!' || character === '?') capitalizeNext = true
    }
  }
  return result
}

function convert(text: string, kind: CaseKind): string {
  switch (kind) {
    case 'upper':
      return text.toUpperCase()
    case 'lower':
      return text.toLowerCase()
    case 'title':
      return toTitleCase(text)
    case 'sentence':
      return toSentenceCase(text)
    case 'camel':
      return splitWords(text)
        .map((part, index) => (index === 0 ? part.toLowerCase() : capitalizeWord(part.toLowerCase())))
        .join('')
    case 'pascal':
      return splitWords(text)
        .map((part) => capitalizeWord(part.toLowerCase()))
        .join('')
    case 'snake':
      return splitWords(text)
        .map((part) => part.toLowerCase())
        .join('_')
    case 'kebab':
      return splitWords(text)
        .map((part) => part.toLowerCase())
        .join('-')
    case 'constant':
      return splitWords(text)
        .map((part) => part.toLowerCase())
        .join('_')
        .toUpperCase()
  }
}

/** Per-key "copied" flash for the icon copy buttons, mirroring the json-formatter check-swap with timer cleanup. */
function useCopiedKey(): { copiedKey: string | null; copy: (key: string, value: string) => Promise<void> } {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  async function copy(key: string, value: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      return // Clipboard unavailable (private mode/permissions); leave the icon unchanged.
    }
    setCopiedKey(key)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setCopiedKey(null), 1500)
  }

  return { copiedKey, copy }
}

export default function CaseConverterPage() {
  const [text, setText] = useState('')
  const [selected, setSelected] = useState<CaseKind>('camel')
  const { copiedKey, copy } = useCopiedKey()

  const variants = useMemo(
    () => CASE_OPTIONS.map((option) => ({ ...option, result: convert(text, option.value) })),
    [text],
  )
  const active = variants.find((variant) => variant.value === selected) ?? variants[0]
  const trimmed = text.trim()
  const words = trimmed === '' ? 0 : trimmed.split(/\s+/).length
  const characters = text.length

  return (
    <ToolLayout slug="case-converter" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            placeholder="Paste your text here…"
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>
            {words} words · {characters} characters
          </span>
          <button
            type="button"
            onClick={() => setText('')}
            disabled={text === ''}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear text
          </button>
        </div>

        <div className="mt-4">
          <SegmentedControl label="Output case" value={selected} onChange={setSelected} options={CASE_OPTIONS} />
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Converted result</span>
          <textarea
            readOnly
            data-text-output
            aria-label="Converted result"
            value={active.result}
            rows={4}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
          />
        </label>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {trimmed === '' ? (
            <p className="text-sm text-muted">Type or paste text above and every case updates live.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">
              Ready — {words} words · {characters} characters · {active.label}
            </p>
          )}
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {variants.map((variant) => (
            <div key={variant.value} className="rounded-[10px] border border-line bg-soft p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted">{variant.label}</span>
                <button
                  type="button"
                  aria-label={`Copy ${variant.label} result`}
                  onClick={() => void copy(variant.value, variant.result)}
                  className={iconButton}
                >
                  {copiedKey === variant.value ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                </button>
              </div>
              <p className="mt-1.5 break-words font-mono text-sm text-ink">{variant.result}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
