import { useState } from 'react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

const BASES = [2, 8, 10, 16] as const
type Base = (typeof BASES)[number]

const BASE_PATTERNS: Record<Base, RegExp> = {
  2: /^[01]+$/,
  8: /^[0-7]+$/,
  10: /^[0-9]+$/,
  16: /^[0-9a-fA-F]+$/,
}

const BASE_DIGITS: Record<Base, string> = {
  2: '0 or 1',
  8: '0–7',
  10: '0–9',
  16: '0–9 and A–F',
}

type BaseParse =
  | { kind: 'empty' }
  | { kind: 'invalid'; message: string }
  | { kind: 'ok'; trimmed: string; parsed: number }

function parseBaseValue(raw: string, from: Base): BaseParse {
  const trimmed = raw.trim()
  if (trimmed === '') return { kind: 'empty' }
  if (!BASE_PATTERNS[from].test(trimmed)) {
    return { kind: 'invalid', message: `"${trimmed}" is not a valid base-${from} value — allowed digits: ${BASE_DIGITS[from]}.` }
  }
  const parsed = parseInt(trimmed, from)
  if (Number.isNaN(parsed)) {
    return { kind: 'invalid', message: `"${trimmed}" could not be parsed as base ${from}.` }
  }
  return { kind: 'ok', trimmed, parsed }
}

interface BaseSelectProps {
  label: string
  value: Base
  onChange: (base: Base) => void
}

function BaseSelect({ label, value, onChange }: BaseSelectProps) {
  return (
    <label className="block min-w-[140px] flex-1">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(Number(event.target.value) as Base)}
        className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent"
      >
        {BASES.map((base) => (
          <option key={base} value={base}>
            {base}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function BaseConverterPage() {
  const [value, setValue] = useState('')
  const [from, setFrom] = useState<Base>(10)
  const [to, setTo] = useState<Base>(16)

  const parsed = parseBaseValue(value, from)

  const summary =
    parsed.kind === 'ok'
      ? `${from > 10 ? parsed.trimmed.toUpperCase() : parsed.trimmed} base ${from} = ${parsed.parsed
          .toString(to)
          .toUpperCase()} base ${to}`
      : null

  return (
    <ToolLayout slug="base-converter" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[240px] flex-[2]">
            <TextField label="Value" value={value} onChange={setValue} placeholder="e.g. 255" />
          </div>
          <BaseSelect label="From base" value={from} onChange={setFrom} />
          <BaseSelect label="To base" value={to} onChange={setTo} />
        </div>

        <p className="mt-3 text-xs text-muted">Supports binary (2), octal (8), decimal (10) and hexadecimal (16).</p>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {parsed.kind === 'invalid' ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              {parsed.message}
            </p>
          ) : summary === null ? (
            <p className="text-sm text-muted">Type a value to convert — calculated locally in your browser.</p>
          ) : (
            <p className="break-words font-mono text-sm font-semibold text-ink">{summary}</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
