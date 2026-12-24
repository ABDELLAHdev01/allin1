import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

const MAX_INTEGER = 10 ** 15

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen',
  'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen',
]

const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

const SCALES = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion']

/** 0–999 in words, no scale name. */
function threeDigitsToWords(value: number): string {
  const hundreds = Math.floor(value / 100)
  const rest = value % 100
  const parts: string[] = []
  if (hundreds > 0) parts.push(`${ONES[hundreds]} hundred`)
  if (rest > 0) {
    if (rest < 20) parts.push(ONES[rest])
    else parts.push(`${TENS[Math.floor(rest / 10)]}${rest % 10 === 0 ? '' : `-${ONES[rest % 10]}`}`)
  }
  return parts.join(' ')
}

function integerToWords(value: number): string {
  if (value === 0) return 'zero'
  const groups: number[] = []
  let remaining = value
  while (remaining > 0) {
    groups.push(remaining % 1000)
    remaining = Math.floor(remaining / 1000)
  }
  const parts: string[] = []
  for (let index = groups.length - 1; index >= 0; index -= 1) {
    const group = groups[index]
    if (group === 0) continue
    const words = threeDigitsToWords(group)
    const scale = SCALES[index] ?? ''
    parts.push(scale === '' ? words : `${words} ${scale}`)
  }
  return parts.join(' ')
}

const DIGIT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

interface Parsed {
  kind: 'empty' | 'invalid' | 'ok'
  words: string
  summary: string
}

function convert(raw: string): Parsed {
  const trimmed = raw.trim().replace(/\u2212/g, '-').replace(/[,\s]/g, '')
  if (trimmed === '') return { kind: 'empty', words: '', summary: 'Type a number to see it in words — calculated locally in your browser.' }
  const match = /^(-)?(\d+)(?:\.(\d+))?$/.exec(trimmed)
  if (match === null) return { kind: 'invalid', words: '', summary: `"${trimmed}" is not a valid number — use digits with an optional minus sign and decimal point.` }
  const negative = match[1] === '-'
  const integerDigits = match[2]
  const fractionDigits = match[3]
  if (BigInt(integerDigits) > MAX_INTEGER) {
    return { kind: 'invalid', words: '', summary: `"${trimmed}" is too large — the supported range is −10^15 to 10^15.` }
  }
  const integerWords = integerToWords(Number(integerDigits))
  const sign = negative ? 'negative ' : ''
  if (fractionDigits === undefined) {
    const words = `${sign}${integerWords}`
    return { kind: 'ok', words, summary: `${trimmed} = ${words}` }
  }
  const digits = fractionDigits.split('').map((digit) => DIGIT_WORDS[Number(digit)] ?? 'zero')
  const words = `${sign}${integerWords} point ${digits.join(' ')}`
  return { kind: 'ok', words, summary: `${trimmed} = ${words}` }
}

export default function NumberToWordsPage() {
  const [value, setValue] = useState('')

  const result = useMemo(() => convert(value), [value])

  return (
    <ToolLayout slug="number-to-words" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <TextField
          label="Number"
          value={value}
          onChange={setValue}
          placeholder="e.g. -1234 or 3.14"
          hint="Integers from −10^15 to 10^15 (short scale), optional decimals after the point."
        />

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold">In words</span>
          </div>
          <textarea
            readOnly
            data-text-output=""
            aria-label="Number in words"
            value={result.words}
            rows={3}
            spellCheck={false}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
          />
        </div>

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {result.kind === 'invalid' ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              {result.summary}
            </p>
          ) : (
            <p className={`break-words text-sm ${result.kind === 'ok' ? 'font-semibold text-ink' : 'text-muted'}`}>{result.summary}</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
