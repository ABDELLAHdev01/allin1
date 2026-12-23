import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type Direction = 'numberToRoman' | 'romanToNumber'

const DIRECTION_OPTIONS: { value: Direction; label: string }[] = [
  { value: 'numberToRoman', label: 'Number to Roman' },
  { value: 'romanToNumber', label: 'Roman to Number' },
]

/** Strict subtractive-notation check: no V L D repeats, no more than three I X C M in a row. */
const ROMAN_PATTERN = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/

const ROMAN_VALUES: [string, number][] = [
  ['M', 1000], ['CM', 900], ['D', 500], ['CD', 400], ['C', 100],
  ['XC', 90], ['L', 50], ['XL', 40], ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1],
]

function numberToRoman(raw: string): string | null {
  const trimmed = raw.trim().replace(/,/g, '')
  if (trimmed === '' || !/^-?\d+$/.test(trimmed)) return null
  const value = Number(trimmed)
  if (!Number.isSafeInteger(value) || value < 1 || value > 3999) return null
  let remaining = value
  let result = ''
  for (const [numeral, numeric] of ROMAN_VALUES) {
    while (remaining >= numeric) {
      remaining -= numeric
      result += numeral
    }
  }
  return result
}

function romanToNumber(raw: string): number | null {
  const normalized = raw.trim().toUpperCase()
  if (normalized === '' || !ROMAN_PATTERN.test(normalized)) return null
  let total = 0
  let rest = normalized
  for (const [numeral, value] of ROMAN_VALUES) {
    while (rest.startsWith(numeral)) {
      rest = rest.slice(numeral.length)
      total += value
    }
  }
  return total
}

interface Conversion {
  status: 'idle' | 'invalid' | 'ok'
  summary: string
  output: string
}

export default function RomanNumeralConverterPage() {
  const [input, setInput] = useState('')
  const [direction, setDirection] = useState<Direction>('numberToRoman')

  const result = useMemo<Conversion>(() => {
    const trimmed = input.trim()
    if (trimmed === '') return { status: 'idle', summary: 'Type a value to convert — calculated locally in your browser.', output: '' }
    if (direction === 'numberToRoman') {
      const roman = numberToRoman(trimmed)
      if (roman === null) {
        return {
          status: 'invalid',
          output: '',
          summary: `"${trimmed}" is not a whole number between 1 and 3,999 — Roman numerals have no zero and no numbers above 3,999 in standard notation.`,
        }
      }
      return { status: 'ok', summary: `${trimmed} = ${roman}`, output: roman }
    }
    const number = romanToNumber(trimmed)
    if (number === null) {
      return {
        status: 'invalid',
        output: '',
        summary: `"${trimmed}" is not a valid Roman numeral — use I, V, X, L, C, D, M with subtractive notation (e.g. IV, IX, XL, XC, CD, CM).`,
      }
    }
    return { status: 'ok', summary: `${trimmed.toUpperCase()} = ${number.toLocaleString()}`, output: String(number) }
  }, [input, direction])
  const outputLabel = direction === 'numberToRoman' ? 'Roman numeral' : 'Number'

  return (
    <ToolLayout slug="roman-numeral-converter" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <SegmentedControl label="Direction" value={direction} onChange={setDirection} options={DIRECTION_OPTIONS} />

        <div className="mt-4">
          {direction === 'numberToRoman' ? (
            <TextField label="Number" value={input} onChange={setInput} placeholder="e.g. 2024" hint="Whole numbers from 1 to 3,999." />
          ) : (
            <TextField label="Roman numeral" value={input} onChange={setInput} placeholder="e.g. MMXXIV" hint="I, V, X, L, C, D, M — subtractive notation supported." />
          )}
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold">{outputLabel}</span>
          </div>
          <textarea
            readOnly
            data-text-output=""
            aria-label={outputLabel}
            value={result.output}
            rows={2}
            spellCheck={false}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
          />
        </div>

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {result.status === 'invalid' ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              {result.summary}
            </p>
          ) : (
            <p className={`break-words text-sm ${result.status === 'ok' ? 'font-semibold text-ink' : 'text-muted'}`}>
              {result.summary}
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
