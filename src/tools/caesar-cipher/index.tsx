import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy, Minus, Plus, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

type Mode = 'encode' | 'decode'

const MODE_OPTIONS: { value: Mode; label: string }[] = [
  { value: 'encode', label: 'Encode' },
  { value: 'decode', label: 'Decode' },
]

const MAX_SHIFT = 25

/** Shifts letters by the signed offset, preserving case; everything else passes through. */
function shiftText(text: string, offset: number): string {
  const normalized = ((offset % 26) + 26) % 26
  let result = ''
  for (const character of text) {
    const code = character.charCodeAt(0)
    if (code >= 65 && code <= 90) {
      result += String.fromCharCode(((code - 65 + normalized) % 26) + 65)
    } else if (code >= 97 && code <= 122) {
      result += String.fromCharCode(((code - 97 + normalized) % 26) + 97)
    } else {
      result += character
    }
  }
  return result
}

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

export default function CaesarCipherPage() {
  const [text, setText] = useState('')
  const [mode, setMode] = useState<Mode>('encode')
  const [shift, setShift] = useState(3)
  const [showAllShifts, setShowAllShifts] = useState(false)

  const offset = mode === 'encode' ? shift : -shift
  const output = useMemo(() => shiftText(text, offset), [text, offset])
  const allShifts = useMemo(
    () => Array.from({ length: MAX_SHIFT + 1 }, (_, index) => ({ shift: index, result: shiftText(text, mode === 'encode' ? index : -index) })),
    [text, mode],
  )
  const hasText = text.trim() !== ''

  return (
    <ToolLayout slug="caesar-cipher" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={5}
            spellCheck={false}
            placeholder="Type the text to shift…"
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setText('')}
            disabled={!hasText}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear text
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <SegmentedControl label="Mode" value={mode} onChange={setMode} options={MODE_OPTIONS} />
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">Shift</span>
            <button
              type="button"
              aria-label="Decrease shift"
              onClick={() => setShift((current) => Math.max(0, current - 1))}
              disabled={shift === 0}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <span aria-live="polite" className="grid h-11 w-12 place-items-center rounded-[10px] border border-line bg-soft font-mono text-sm font-semibold tabular-nums">
              {shift}
            </span>
            <button
              type="button"
              aria-label="Increase shift"
              onClick={() => setShift((current) => Math.min(MAX_SHIFT, current + 1))}
              disabled={shift === MAX_SHIFT}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold">{mode === 'encode' ? 'Encoded text' : 'Decoded text'}</span>
            <CopyButton label="Copy result" value={output} />
          </div>
          <textarea
            readOnly
            data-text-output=""
            aria-label={mode === 'encode' ? 'Encoded text' : 'Decoded text'}
            value={output}
            rows={5}
            spellCheck={false}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
          />
        </div>

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {!hasText ? (
            <p className="text-sm text-muted">Everything runs locally in your browser — your text never leaves your device.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">
              Ready — {mode === 'encode' ? 'encoded' : 'decoded'} with shift {shift} of 25 · A–Z and a–z shifted, case preserved, other characters untouched.
            </p>
          )}
        </div>

        <div className="mt-5">
          <button type="button" onClick={() => setShowAllShifts((current) => !current)} className={secondaryButton}>
            {showAllShifts ? 'Hide all 25 shifts' : 'Show all 25 shifts'}
          </button>
          {showAllShifts ? (
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {allShifts.map((entry) => (
                <div key={entry.shift} className="rounded-[10px] border border-line bg-soft p-3">
                  <p className="text-xs font-bold text-muted">
                    Shift {entry.shift}
                    {entry.shift === shift ? ' · selected' : ''}
                  </p>
                  <p className="mt-1 break-words font-mono text-sm text-ink">{entry.result === '' ? '—' : entry.result}</p>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
