import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import { secondaryButton } from '../../components/Layout'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type Direction = 'add' | 'subtract'
type Unit = 'days' | 'weeks' | 'months' | 'years'

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null
}

function isoDate(date: Date): string {
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function longDate(date: Date): string {
  return `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}

function utcKey(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
}

/** Calendar-based addition; a day that falls past a shorter target month clamps to its last day. */
function addMonthsClamped(date: Date, months: number): Date {
  const targetMonth = date.getMonth() + months
  const lastDay = new Date(date.getFullYear(), targetMonth + 1, 0).getDate()
  return new Date(date.getFullYear(), targetMonth, Math.min(date.getDate(), lastDay))
}

function addUnit(date: Date, unit: Unit, delta: number): Date {
  if (unit === 'days') return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta)
  if (unit === 'weeks') return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta * 7)
  if (unit === 'months') return addMonthsClamped(date, delta)
  return addMonthsClamped(date, delta * 12)
}

interface AddOutcome {
  result: Date
  start: Date
  totalDays: number
  clamped: boolean
}

export default function DateAddCalculatorPage() {
  const [start, setStart] = useState('')
  const [direction, setDirection] = useState<Direction>('add')
  const [unit, setUnit] = useState<Unit>('days')
  const [amount, setAmount] = useState('')

  function reset(): void {
    setStart('')
    setDirection('add')
    setUnit('days')
    setAmount('')
  }

  const outcome = useMemo((): AddOutcome | string | null => {
    if (start.trim() === '' || amount.trim() === '') return null
    const startDate = parseIsoDate(start)
    if (!startDate) return null
    const parsedAmount = Number(amount.replace(',', '.'))
    if (!Number.isFinite(parsedAmount)) return null
    if (parsedAmount <= 0) return 'Enter an amount above zero.'
    const delta = direction === 'add' ? parsedAmount : -parsedAmount
    const result = addUnit(startDate, unit, delta)
    return {
      result,
      start: startDate,
      totalDays: Math.round((utcKey(result) - utcKey(startDate)) / 86_400_000),
      clamped: result.getDate() < startDate.getDate(),
    }
  }, [amount, direction, start, unit])

  return (
    <ToolLayout slug="date-add-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Start date" value={start} onChange={setStart} placeholder="2026-01-15" hint="Format YYYY-MM-DD." />
          <SegmentedControl
            label="Direction"
            value={direction}
            onChange={setDirection}
            options={[
              { value: 'add', label: 'Add' },
              { value: 'subtract', label: 'Subtract' },
            ]}
          />
          <TextField
            label="Amount"
            value={amount}
            onChange={setAmount}
            placeholder="3"
            hint={`Number of ${unit} to ${direction === 'add' ? 'add' : 'subtract'}.`}
          />
          <SegmentedControl
            label="Unit"
            value={unit}
            onChange={setUnit}
            options={[
              { value: 'days', label: 'Days' },
              { value: 'weeks', label: 'Weeks' },
              { value: 'months', label: 'Months' },
              { value: 'years', label: 'Years' },
            ]}
          />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {outcome === null ? (
            <p className="text-sm text-muted">
              Enter a start date and an amount to land on the new date — computed instantly, locally in your browser.
            </p>
          ) : typeof outcome === 'string' ? (
            <p className="text-sm font-semibold text-danger">{outcome}</p>
          ) : (
            <div>
              <p className="text-xl font-extrabold tracking-tight text-ink">{longDate(outcome.result)}</p>
              <div className="mt-1 font-mono text-sm leading-relaxed text-ink">
                <p>ISO date: {isoDate(outcome.result)}</p>
                <p>
                  Days from start date: {outcome.totalDays > 0 ? '+' : ''}
                  {outcome.totalDays.toLocaleString('en-US')}
                </p>
                <p>Start date: {longDate(outcome.start)}</p>
              </div>
              <p className="mt-2 text-xs text-muted">
                {outcome.clamped
                  ? 'Day clamped to the end of a shorter month (for example, Jan 31 + 1 month lands on Feb 28).'
                  : 'Local calendar arithmetic — leap years and DST shifts handled exactly.'}
              </p>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={reset} className={secondaryButton}>
            Reset
          </button>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
