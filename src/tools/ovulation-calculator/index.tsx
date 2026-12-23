import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

const LUTEAL_PHASE_DAYS = 14
const FERTILE_BEFORE_DAYS = 2
const FERTILE_AFTER_DAYS = 1

function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return null
  const [, month, day] = value.split('-')
  if (date.getMonth() + 1 !== Number(month) || date.getDate() !== Number(day)) return null
  return date
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function parsePositive(raw: string): number | null {
  const value = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || !Number.isFinite(value) || value <= 0) return null
  return value
}

export default function OvulationCalculatorPage() {
  const [lastPeriod, setLastPeriod] = useState('')
  const [cycleLength, setCycleLength] = useState('28')

  const result = useMemo((): string[] | string | null => {
    const periodStart = parseIsoDate(lastPeriod)
    const cycle = parsePositive(cycleLength)
    if (periodStart === null || cycle === null) return null
    if (cycle < 21 || cycle > 45) return 'Cycle length must be between 21 and 45 days.'
    const nextPeriod = addDays(periodStart, cycle)
    const ovulation = addDays(nextPeriod, -LUTEAL_PHASE_DAYS)
    const fertileStart = addDays(ovulation, -FERTILE_BEFORE_DAYS)
    const fertileEnd = addDays(ovulation, FERTILE_AFTER_DAYS)
    return [
      `Next ovulation: about ${formatDate(ovulation)}`,
      `Fertile window: ${formatDate(fertileStart)} – ${formatDate(fertileEnd)}`,
      `Next period expected: about ${formatDate(nextPeriod)}`,
    ]
  }, [lastPeriod, cycleLength])

  return (
    <ToolLayout slug="ovulation-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">First day of last period</span>
            <input
              type="date"
              aria-label="First day of last period"
              value={lastPeriod}
              onChange={(event) => setLastPeriod(event.target.value)}
              className="min-h-11 w-44 rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent"
            />
          </label>
          <TextField
            label="Cycle length (days)"
            value={cycleLength}
            onChange={setCycleLength}
            placeholder="28"
            hint="Days from the first day of one period to the first day of the next."
          />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {result === null ? (
            <p className="text-sm text-muted">Pick the first day of your last period — calculated locally in your browser.</p>
          ) : typeof result === 'string' ? (
            <p className="text-sm font-semibold text-danger">{result}</p>
          ) : (
            <div className="font-mono text-sm leading-relaxed text-ink">
              {result.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">
          Estimates only — cycles vary from month to month. General information, not medical advice or contraception guidance.
        </p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
