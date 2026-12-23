import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

type Direction = 'toMorse' | 'toText'

const DIRECTION_OPTIONS: { value: Direction; label: string }[] = [
  { value: 'toMorse', label: 'Text to Morse' },
  { value: 'toText', label: 'Morse to Text' },
]

/** International Morse code: letters, digits and supported punctuation. */
const MORSE_TABLE: Record<string, string> = {
  a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---',
  k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-',
  u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--', '/': '-..-.',
  '(': '-.--.', ')': '-.--.-', '&': '.-...', ':': '---...', ';': '-.-.-.', '=': '-...-',
  '+': '.-.-.', '-': '-....-', '_': '..--.-', '"': '.-..-.', '$': '...-..-', '@': '.--.-.',
}

const MORSE_TO_TEXT: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_TABLE).map(([character, code]) => [code, character]),
)

interface MorseResult {
  output: string
  skipped: string[]
}

function textToMorse(text: string): MorseResult {
  const skipped: string[] = []
  const words = text
    .split(/\s+/)
    .filter((word) => word !== '')
  const encodedWords = words.map((word) =>
    [...word]
      .map((character) => {
        const code = MORSE_TABLE[character.toLowerCase()]
        if (code === undefined) {
          skipped.push(character)
          return null
        }
        return code
      })
      .filter((code): code is string => code !== null)
      .join(' '),
  )
  return { output: encodedWords.filter((word) => word !== '').join(' / '), skipped }
}

function morseToText(input: string): MorseResult {
  const skipped: string[] = []
  const decodedWords = input
    .split('/')
    .map((word) =>
      word
        .split(/\s+/)
        .filter((symbol) => symbol !== '')
        .map((symbol) => {
          const character = MORSE_TO_TEXT[symbol]
          if (character === undefined) {
            skipped.push(symbol)
            return ''
          }
          return character
        })
        .join(''),
    )
    .filter((word) => word !== '')
  return { output: decodedWords.join(' '), skipped }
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

export default function MorseCodeTranslatorPage() {
  const [input, setInput] = useState('')
  const [direction, setDirection] = useState<Direction>('toMorse')

  const { output, skipped } = useMemo(
    () => (direction === 'toMorse' ? textToMorse(input) : morseToText(input)),
    [input, direction],
  )
  const hasInput = input.trim() !== ''

  function swap() {
    if (output !== '') {
      setDirection((current) => (current === 'toMorse' ? 'toText' : 'toMorse'))
      setInput(output)
    }
  }

  return (
    <ToolLayout slug="morse-code-translator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <SegmentedControl label="Direction" value={direction} onChange={setDirection} options={DIRECTION_OPTIONS} />

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">{direction === 'toMorse' ? 'Your text' : 'Morse code'}</span>
          <textarea
            aria-label={direction === 'toMorse' ? 'Your text' : 'Morse code input'}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={6}
            spellCheck={false}
            placeholder={direction === 'toMorse' ? 'Type your text here…' : 'Paste Morse code, e.g. .... .. / - .... . .-. .'}
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 font-mono text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>
            {direction === 'toMorse'
              ? 'Letters separated by spaces, words by " / ". Supports A–Z, 0–9 and common punctuation.'
              : 'Use "." and "-" for dots and dashes; separate letters with spaces and words with "/". Line breaks also split words.'}
          </span>
          <span className="flex items-center gap-2">
            <button type="button" onClick={swap} disabled={output === ''} className={secondaryButton}>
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
            <span className="text-sm font-semibold">{direction === 'toMorse' ? 'Morse code' : 'Decoded text'}</span>
            <CopyButton label="Copy result" value={output} />
          </div>
          <textarea
            readOnly
            data-text-output=""
            aria-label={direction === 'toMorse' ? 'Morse code output' : 'Decoded text output'}
            value={output}
            rows={6}
            spellCheck={false}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
          />
        </div>

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {!hasInput ? (
            <p className="text-sm text-muted">Everything runs locally in your browser — your text never leaves your device.</p>
          ) : skipped.length > 0 ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              Skipped {skipped.length === 1 ? '1 unsupported character' : `${skipped.length} unsupported characters`}: {skipped.map((item) => `"${item}"`).join(', ')} — not in the Morse table.
            </p>
          ) : (
            <p className="text-sm font-semibold text-ink">Ready — translated live, nothing leaves your device.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
