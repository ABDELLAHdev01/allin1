import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

function CopyButton({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current)
  }, [])

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      if (timer.current !== null) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard blocked — the text stays selectable in the textarea.
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => void copy()}
      className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-line bg-surface px-2 text-muted transition-colors hover:border-accent hover:text-accent"
    >
      {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
    </button>
  )
}

type Separator = 'newline' | 'space' | 'comma'

const SEPARATOR_OPTIONS: { value: Separator; label: string }[] = [
  { value: 'newline', label: 'Newline' },
  { value: 'space', label: 'Space' },
  { value: 'comma', label: 'Comma' },
]

const SEPARATOR_GLYPHS: Record<Separator, string> = { newline: '\n', space: ' ', comma: ',' }
const SEPARATOR_NAMES: Record<Separator, string> = { newline: 'newline', space: 'space', comma: 'comma' }

const MAX_REPEATS = 10_000

export default function TextRepeaterPage() {
  const [text, setText] = useState('')
  const [count, setCount] = useState('5')
  const [separator, setSeparator] = useState<Separator>('newline')

  const repeated = useMemo(() => {
    if (text === '') return ''
    const parsed = Number(count)
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_REPEATS) return ''
    return Array.from({ length: parsed }, () => text).join(SEPARATOR_GLYPHS[separator])
  }, [text, count, separator])

  const parsedCount = Number(count)
  const countValid = Number.isInteger(parsedCount) && parsedCount >= 1 && parsedCount <= MAX_REPEATS

  return (
    <ToolLayout slug="text-repeater" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <TextField label="Text to repeat" value={text} onChange={setText} placeholder="A word, a line, a sentence…" />

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            label="Repeat count"
            value={count}
            onChange={setCount}
            hint={`Whole number between 1 and ${MAX_REPEATS.toLocaleString('en-US')}.`}
          />
          <div className="sm:pt-6">
            <SegmentedControl label="Separator" value={separator} onChange={setSeparator} options={SEPARATOR_OPTIONS} />
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold">Repeated text</span>
            <CopyButton label="Copy repeated text" value={repeated} />
          </div>
          <textarea
            readOnly
            data-text-output
            aria-label="Repeated text"
            value={repeated}
            rows={8}
            spellCheck={false}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
          />
        </div>

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {text === '' ? (
            <p className="text-sm text-muted">Everything runs locally in your browser — your text never leaves your device.</p>
          ) : !countValid ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              Enter a whole repeat count between 1 and {MAX_REPEATS.toLocaleString('en-US')}.
            </p>
          ) : (
            <p className="text-sm font-semibold text-ink">
              Repeated {parsedCount.toLocaleString('en-US')} times with a {SEPARATOR_NAMES[separator]} separator.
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
