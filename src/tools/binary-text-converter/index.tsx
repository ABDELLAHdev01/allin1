import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

type Direction = 'toBinary' | 'toText'

const DIRECTION_OPTIONS: { value: Direction; label: string }[] = [
  { value: 'toBinary', label: 'Text to binary' },
  { value: 'toText', label: 'Binary to text' },
]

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

interface BinaryResult {
  output: string
  error: string | null
}

function textToBinary(text: string): BinaryResult {
  if (text === '') return { output: '', error: null }
  const bytes = new TextEncoder().encode(text)
  const output = Array.from(bytes, (byte) => byte.toString(2).padStart(8, '0')).join(' ')
  return { output, error: null }
}

function binaryToText(input: string): BinaryResult {
  const cleaned = input.replace(/[,\n]/g, ' ').trim()
  if (cleaned === '') return { output: '', error: null }
  const compact = cleaned.replace(/\s+/g, '')
  if (!/^[01]*$/.test(compact)) {
    return { output: '', error: 'Binary input may only contain 0 and 1 — spaces, commas and line breaks are ignored.' }
  }
  if (compact.length % 8 !== 0) {
    return {
      output: '',
      error: `Binary input must come in full 8-bit bytes — got ${compact.length} bit${compact.length === 1 ? '' : 's'} (${compact.length % 8} left over).`,
    }
  }
  const bytes = new Uint8Array(compact.length / 8)
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = parseInt(compact.slice(index * 8, index * 8 + 8), 2)
  }
  const output = new TextDecoder('utf-8').decode(bytes)
  return { output, error: null }
}

export default function BinaryTextConverterPage() {
  const [input, setInput] = useState('')
  const [direction, setDirection] = useState<Direction>('toBinary')

  const result = useMemo(
    () => (direction === 'toBinary' ? textToBinary(input) : binaryToText(input)),
    [input, direction],
  )
  const hasInput = input.trim() !== ''

  function swap() {
    if (result.output !== '') {
      setDirection((current) => (current === 'toBinary' ? 'toText' : 'toBinary'))
      setInput(result.output)
    }
  }

  return (
    <ToolLayout slug="binary-text-converter" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <SegmentedControl label="Direction" value={direction} onChange={setDirection} options={DIRECTION_OPTIONS} />

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">{direction === 'toBinary' ? 'Your text' : 'Binary input'}</span>
          <textarea
            aria-label={direction === 'toBinary' ? 'Your text' : 'Binary input'}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={6}
            spellCheck={false}
            placeholder={direction === 'toBinary' ? 'Type your text here…' : 'Paste binary bytes, e.g. 01001000 01101001'}
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 font-mono text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>
            {direction === 'toBinary'
              ? 'Each character is encoded as UTF-8, one space-separated 8-bit byte per character.'
              : '8-bit bytes, space or line-break separated, decoded as UTF-8 text.'}
          </span>
          <span className="flex items-center gap-2">
            <button
              type="button"
              onClick={swap}
              disabled={!hasInput || result.output === ''}
              className={secondaryButton}
            >
              Swap direction
            </button>
            <button
              type="button"
              onClick={() => setInput('')}
              disabled={!hasInput}
              className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
            >
              <Trash2 size={15} aria-hidden="true" /> Clear
            </button>
          </span>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold">{direction === 'toBinary' ? 'Binary output' : 'Text output'}</span>
            <CopyButton label="Copy result" value={result.output} />
          </div>
          <textarea
            readOnly
            data-text-output=""
            aria-label={direction === 'toBinary' ? 'Binary output' : 'Text output'}
            value={result.output}
            rows={6}
            spellCheck={false}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed break-all text-ink outline-none"
          />
        </div>

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {!hasInput ? (
            <p className="text-sm text-muted">Everything runs locally in your browser — your text never leaves your device.</p>
          ) : result.error !== null ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              {result.error}
            </p>
          ) : (
            <p className="text-sm font-semibold text-ink">Ready — converted live, nothing leaves your device.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
