import { useEffect, useRef, useState } from 'react'
import { CalendarClock, Check, Clock, Copy, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

type Unit = 'seconds' | 'milliseconds' | 'microseconds'

type TimestampParse =
  | { kind: 'empty' }
  | { kind: 'invalid'; message: string }
  | { kind: 'ok'; unit: Unit; ms: number }

const iconButton =
  'inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-line bg-surface text-ink transition-colors hover:border-accent hover:text-accent'

function detectUnit(digitCount: number): Unit | null {
  if (digitCount <= 10) return 'seconds'
  if (digitCount <= 13) return 'milliseconds'
  if (digitCount <= 16) return 'microseconds'
  return null
}

function parseTimestamp(raw: string): TimestampParse {
  const trimmed = raw.trim()
  if (trimmed === '') return { kind: 'empty' }
  if (!/^\d+$/.test(trimmed)) {
    return { kind: 'invalid', message: 'Enter digits only — a Unix timestamp has no letters, signs, or spaces.' }
  }
  const unit = detectUnit(trimmed.length)
  if (unit === null) {
    return { kind: 'invalid', message: 'Too many digits — a Unix timestamp has at most 16 digits (microseconds).' }
  }
  const value = Number(trimmed)
  const ms = unit === 'seconds' ? value * 1000 : unit === 'milliseconds' ? value : Math.round(value / 1000)
  if (Number.isNaN(new Date(ms).getTime())) {
    return { kind: 'invalid', message: 'This timestamp is out of range for a date.' }
  }
  return { kind: 'ok', unit, ms }
}

/** Months are 30 days and years 365 days by convention for quick relative estimates. */
function relativeTime(targetMs: number, nowMs: number): string {
  const diff = targetMs - nowMs
  const abs = Math.abs(diff)
  if (abs < 1000) return 'just now'
  const units: { limit: number; name: string }[] = [
    { limit: 365 * 24 * 60 * 60 * 1000, name: 'year' },
    { limit: 30 * 24 * 60 * 60 * 1000, name: 'month' },
    { limit: 7 * 24 * 60 * 60 * 1000, name: 'week' },
    { limit: 24 * 60 * 60 * 1000, name: 'day' },
    { limit: 60 * 60 * 1000, name: 'hour' },
    { limit: 60 * 1000, name: 'minute' },
    { limit: 1000, name: 'second' },
  ]
  for (const unit of units) {
    if (abs >= unit.limit) {
      const amount = Math.floor(abs / unit.limit)
      const suffix = diff < 0 ? 'ago' : 'from now'
      return `${amount} ${unit.name}${amount === 1 ? '' : 's'} ${suffix}`
    }
  }
  return 'just now'
}

function toDateTimeLocalValue(date: Date): string {
  const pad = (value: number): string => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function parseDateTimeLocal(value: string): Date | null {
  if (value === '') return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function describeUnit(unit: Unit): string {
  if (unit === 'seconds') return 'Detected unit: seconds (1–10 digits)'
  if (unit === 'milliseconds') return 'Detected unit: milliseconds (11–13 digits)'
  return 'Detected unit: microseconds (14–16 digits)'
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

interface OutputCardProps {
  label: string
  value: string
  copyLabel: string
  copied: boolean
  onCopy: () => void
}

function OutputCard({ label, value, copyLabel, copied, onCopy }: OutputCardProps) {
  return (
    <div className="rounded-[10px] border border-line bg-soft p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-muted">{label}</span>
        <button type="button" aria-label={copyLabel} onClick={onCopy} className={iconButton}>
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
        </button>
      </div>
      <p className="mt-1.5 break-words font-mono text-sm text-ink">{value}</p>
    </div>
  )
}

export default function TimestampConverterPage() {
  const [timestampInput, setTimestampInput] = useState('')
  const [dateTime, setDateTime] = useState('')
  const { copiedKey, copy } = useCopiedKey()

  const parsed = parseTimestamp(timestampInput)
  const now = Date.now()

  const localTime = parsed.kind === 'ok' ? new Date(parsed.ms).toLocaleString() : null
  const utcTime = parsed.kind === 'ok' ? new Date(parsed.ms).toISOString() : null
  const relative = parsed.kind === 'ok' ? relativeTime(parsed.ms, now) : null
  const unitHint = parsed.kind === 'ok' ? describeUnit(parsed.unit) : null

  const pickedDate = parseDateTimeLocal(dateTime)
  const unixSeconds = pickedDate !== null ? String(Math.floor(pickedDate.getTime() / 1000)) : null
  const unixMilliseconds = pickedDate !== null ? String(pickedDate.getTime()) : null

  const summary =
    utcTime !== null
      ? `${timestampInput} → ${utcTime}`
      : unixSeconds !== null
        ? `${dateTime} → ${unixSeconds}`
        : null

  return (
    <ToolLayout slug="timestamp-converter" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              setTimestampInput('')
              setDateTime('')
            }}
            disabled={timestampInput === '' && dateTime === ''}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        <section aria-labelledby="timestamp-to-date-heading" className="mt-2 rounded-[12px] border border-line bg-soft p-4">
          <h2 id="timestamp-to-date-heading" className="text-sm font-bold text-ink">
            Unix timestamp → date
          </h2>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <div className="min-w-[240px] flex-1">
              <TextField
                label="Unix timestamp"
                value={timestampInput}
                onChange={setTimestampInput}
                placeholder="e.g. 1737561600000"
              />
            </div>
            <button type="button" onClick={() => setTimestampInput(String(Date.now()))} className={secondaryButton}>
              <Clock size={15} aria-hidden="true" /> Use current time
            </button>
          </div>

          {parsed.kind === 'invalid' ? (
            <p role="alert" className="mt-3 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {parsed.message}
            </p>
          ) : null}

          {parsed.kind === 'empty' ? (
            <p className="mt-3 text-sm text-muted">Enter a Unix timestamp to see its date, UTC form, and relative time.</p>
          ) : null}

          {localTime !== null && utcTime !== null && relative !== null ? (
            <>
              {unitHint !== null ? <p className="mt-3 text-xs text-muted">{unitHint}.</p> : null}
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <OutputCard
                  label="Local time"
                  value={localTime}
                  copyLabel="Copy local time"
                  copied={copiedKey === 'local'}
                  onCopy={() => void copy('local', localTime)}
                />
                <OutputCard
                  label="UTC (ISO 8601)"
                  value={utcTime}
                  copyLabel="Copy UTC time"
                  copied={copiedKey === 'utc'}
                  onCopy={() => void copy('utc', utcTime)}
                />
                <OutputCard
                  label="Relative"
                  value={relative}
                  copyLabel="Copy relative time"
                  copied={copiedKey === 'relative'}
                  onCopy={() => void copy('relative', relative)}
                />
              </div>
            </>
          ) : null}
        </section>

        <section aria-labelledby="date-to-timestamp-heading" className="mt-4 rounded-[12px] border border-line bg-soft p-4">
          <h2 id="date-to-timestamp-heading" className="text-sm font-bold text-ink">
            Date and time → Unix timestamp
          </h2>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <label className="block min-w-[240px] flex-1">
              <span className="mb-1.5 block text-sm font-semibold">Date and time</span>
              <input
                type="datetime-local"
                aria-label="Date and time"
                value={dateTime}
                onChange={(event) => setDateTime(event.target.value)}
                className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent"
              />
            </label>
            <button type="button" onClick={() => setDateTime(toDateTimeLocalValue(new Date()))} className={secondaryButton}>
              <CalendarClock size={15} aria-hidden="true" /> Now
            </button>
          </div>

          {pickedDate === null && dateTime !== '' ? (
            <p role="alert" className="mt-3 text-sm font-semibold text-danger">
              Enter a valid date and time.
            </p>
          ) : null}

          {pickedDate === null && dateTime === '' ? (
            <p className="mt-3 text-sm text-muted">Pick a date and time to get its Unix timestamp.</p>
          ) : null}

          {unixSeconds !== null && unixMilliseconds !== null ? (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <OutputCard
                label="Unix (seconds)"
                value={unixSeconds}
                copyLabel="Copy Unix seconds"
                copied={copiedKey === 'unix-seconds'}
                onCopy={() => void copy('unix-seconds', unixSeconds)}
              />
              <OutputCard
                label="Unix (milliseconds)"
                value={unixMilliseconds}
                copyLabel="Copy Unix milliseconds"
                copied={copiedKey === 'unix-milliseconds'}
                onCopy={() => void copy('unix-milliseconds', unixMilliseconds)}
              />
            </div>
          ) : null}
        </section>

        <div data-result aria-live="polite" className="mt-5 rounded-[10px] border border-line bg-soft p-4">
          {summary === null ? (
            <p className="text-sm text-muted">Enter a timestamp or a date to convert.</p>
          ) : (
            <p className="break-words font-mono text-sm text-ink">{summary}</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
