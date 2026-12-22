import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

type GeneratorKind = 'random' | 'passphrase'

interface Outcome {
  value: string
  bits: number
}

const KIND_OPTIONS = [
  { value: 'random' as const, label: 'Random' },
  { value: 'passphrase' as const, label: 'Passphrase' },
]

const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz'
const DIGITS = '0123456789'
const SYMBOLS = '!@#$%^&*-_=+?'
const AMBIGUOUS = 'Il1O0'
const MIN_RANDOM_LENGTH = 8
const MAX_RANDOM_LENGTH = 64
const MIN_WORDS = 3
const MAX_WORDS = 10

/** Embedded list of 64 common lowercase English words: 6 bits of entropy per pick. */
const WORDS = [
  'amber', 'apple', 'arrow', 'beach', 'bird', 'book', 'bridge', 'butter',
  'candle', 'castle', 'cedar', 'chair', 'circle', 'cloud', 'coast', 'coral',
  'cotton', 'dawn', 'desert', 'dragon', 'dream', 'eagle', 'earth', 'engine',
  'fence', 'field', 'fire', 'flame', 'forest', 'garden', 'glass', 'grape',
  'harbor', 'island', 'jewel', 'jungle', 'lemon', 'light', 'lion', 'meadow',
  'moon', 'morning', 'mountain', 'night', 'ocean', 'orchid', 'otter', 'paper',
  'pearl', 'planet', 'rain', 'river', 'shadow', 'silver', 'snow', 'stone',
  'storm', 'summer', 'tiger', 'valley', 'winter', 'window', 'wolf', 'zebra',
]

/** Uniform integer in [0, maxExclusive) via crypto rejection sampling (no modulo bias). */
function randomIndex(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0
  const buffer = new Uint32Array(1)
  const limit = 4294967296 - (4294967296 % maxExclusive)
  let value = 0
  do {
    crypto.getRandomValues(buffer)
    value = buffer[0]
  } while (value >= limit)
  return value % maxExclusive
}

function pickWord(): string {
  return WORDS[randomIndex(WORDS.length)]
}

function strengthLabel(bits: number): string {
  if (bits > 75) return 'strong'
  if (bits >= 50) return 'good'
  return 'weak'
}

function checkboxClass(active: boolean): string {
  return `inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-[10px] border px-3 text-sm font-medium transition-colors ${
    active ? 'border-accent bg-soft text-ink' : 'border-line bg-surface text-muted hover:border-accent'
  }`
}

function isIntInRange(raw: string, min: number, max: number): boolean {
  const parsed = Number.parseInt(raw, 10)
  return raw.trim() !== '' && Number.isInteger(parsed) && parsed >= min && parsed <= max
}

export default function PasswordGeneratorPage() {
  const [kind, setKind] = useState<GeneratorKind>('random')
  const [length, setLength] = useState('16')
  const [upper, setUpper] = useState(true)
  const [lower, setLower] = useState(true)
  const [digits, setDigits] = useState(true)
  const [symbols, setSymbols] = useState(true)
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false)
  const [wordCount, setWordCount] = useState('4')
  const [separator, setSeparator] = useState('-')
  const [capitalize, setCapitalize] = useState(true)
  const [addNumber, setAddNumber] = useState(true)
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [copied, setCopied] = useState(false)

  const lengthInvalid = !isIntInRange(length, MIN_RANDOM_LENGTH, MAX_RANDOM_LENGTH)
  const wordCountInvalid = !isIntInRange(wordCount, MIN_WORDS, MAX_WORDS)
  const noCharset = !upper && !lower && !digits && !symbols
  const generateDisabled = kind === 'random' ? lengthInvalid || noCharset : wordCountInvalid

  function generate() {
    if (generateDisabled) return
    if (kind === 'random') {
      let pool = `${upper ? UPPERCASE : ''}${lower ? LOWERCASE : ''}${digits ? DIGITS : ''}${symbols ? SYMBOLS : ''}`
      if (excludeAmbiguous) {
        pool = Array.from(pool)
          .filter((char) => !AMBIGUOUS.includes(char))
          .join('')
      }
      const parsed = Number.parseInt(length, 10)
      const value = Array.from({ length: parsed }, () => pool[randomIndex(pool.length)]).join('')
      setOutcome({ value, bits: parsed * Math.log2(pool.length) })
    } else {
      const parsed = Number.parseInt(wordCount, 10)
      const words = Array.from({ length: parsed }, pickWord).map((word) =>
        capitalize ? word.charAt(0).toUpperCase() + word.slice(1) : word,
      )
      if (addNumber) words.push(String(randomIndex(100)))
      const bits = parsed * Math.log2(WORDS.length) + (addNumber ? Math.log2(100) : 0)
      setOutcome({ value: words.join(separator), bits })
    }
    setCopied(false)
  }

  async function copyResult() {
    if (outcome === null) return
    try {
      await navigator.clipboard.writeText(outcome.value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard blocked; ignore.
    }
  }

  return (
    <ToolLayout slug="password-generator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-52">
            <SegmentedControl label="Type" value={kind} onChange={setKind} options={KIND_OPTIONS} />
          </div>
          <button type="button" onClick={generate} disabled={generateDisabled} className={primaryButton}>
            Generate
          </button>
          <button type="button" onClick={() => void copyResult()} disabled={outcome === null} className={secondaryButton}>
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        {kind === 'random' ? (
          <div className="mt-4">
            <div className="w-40">
              <TextField
                label="Length"
                value={length}
                onChange={setLength}
                hint={`Between ${MIN_RANDOM_LENGTH} and ${MAX_RANDOM_LENGTH} characters.`}
                onEnter={generate}
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <label className={checkboxClass(upper)}>
                <input type="checkbox" checked={upper} onChange={(event) => setUpper(event.target.checked)} className="size-4 accent-[#454bd6]" />
                Uppercase
              </label>
              <label className={checkboxClass(lower)}>
                <input type="checkbox" checked={lower} onChange={(event) => setLower(event.target.checked)} className="size-4 accent-[#454bd6]" />
                Lowercase
              </label>
              <label className={checkboxClass(digits)}>
                <input type="checkbox" checked={digits} onChange={(event) => setDigits(event.target.checked)} className="size-4 accent-[#454bd6]" />
                Digits
              </label>
              <label className={checkboxClass(symbols)}>
                <input type="checkbox" checked={symbols} onChange={(event) => setSymbols(event.target.checked)} className="size-4 accent-[#454bd6]" />
                Symbols
              </label>
              <label className={checkboxClass(excludeAmbiguous)}>
                <input type="checkbox" checked={excludeAmbiguous} onChange={(event) => setExcludeAmbiguous(event.target.checked)} className="size-4 accent-[#454bd6]" />
                Exclude ambiguous (Il1O0)
              </label>
            </div>
            {noCharset ? <p className="mt-2 text-xs text-danger">Pick at least one character set.</p> : null}
            {length.trim() !== '' && lengthInvalid ? (
              <p className="mt-1 text-xs text-danger">Enter a length between 8 and 64.</p>
            ) : null}
          </div>
        ) : (
          <div className="mt-4">
            <div className="flex flex-wrap gap-3">
              <div className="w-32">
                <TextField
                  label="Word count"
                  value={wordCount}
                  onChange={setWordCount}
                  hint={`Between ${MIN_WORDS} and ${MAX_WORDS} words.`}
                  onEnter={generate}
                />
              </div>
              <div className="w-32">
                <TextField label="Separator" value={separator} onChange={setSeparator} placeholder="-" />
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <label className={checkboxClass(capitalize)}>
                <input type="checkbox" checked={capitalize} onChange={(event) => setCapitalize(event.target.checked)} className="size-4 accent-[#454bd6]" />
                Capitalize words
              </label>
              <label className={checkboxClass(addNumber)}>
                <input type="checkbox" checked={addNumber} onChange={(event) => setAddNumber(event.target.checked)} className="size-4 accent-[#454bd6]" />
                Add a number
              </label>
            </div>
            {wordCount.trim() !== '' && wordCountInvalid ? (
              <p className="mt-2 text-xs text-danger">Enter a word count between 3 and 10.</p>
            ) : null}
          </div>
        )}

        <div data-result className="mt-4">
          {outcome !== null ? (
            <>
              <p className="break-all rounded-[12px] border border-line bg-soft p-4 font-mono text-lg font-semibold leading-relaxed">
                {outcome.value}
              </p>
              <p className="mt-2 text-xs text-muted">
                Strength: {strengthLabel(outcome.bits)} · about {Math.round(outcome.bits)} bits of entropy
              </p>
            </>
          ) : (
            <div className="rounded-[12px] border border-line bg-soft p-8 text-center">
              <p className="text-sm font-semibold">No password yet</p>
              <p className="mt-1 text-xs text-muted">Choose your options and press Generate.</p>
            </div>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
