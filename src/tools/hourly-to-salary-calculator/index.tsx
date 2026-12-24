import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import { secondaryButton } from '../../components/Layout'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

function money(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function parseNonNegative(raw: string): number | null {
  const value = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || !Number.isFinite(value) || value < 0) return null
  return value
}

export default function HourlyToSalaryCalculatorPage() {
  const [rate, setRate] = useState('')
  const [hours, setHours] = useState('')
  const [weeks, setWeeks] = useState('')

  function reset(): void {
    setRate('')
    setHours('')
    setWeeks('')
  }

  const lines = useMemo((): string[] | null => {
    const hourly = parseNonNegative(rate)
    const hoursPerWeek = parseNonNegative(hours)
    const weeksPerYear = parseNonNegative(weeks)
    if (hourly === null || hoursPerWeek === null || weeksPerYear === null) return null
    const annual = hourly * hoursPerWeek * weeksPerYear
    return [
      `Annual gross pay: $${money(annual)}`,
      `Monthly gross pay: $${money(annual / 12)}`,
      `Weekly gross pay: $${money(hourly * hoursPerWeek)}`,
      `Hours per year: ${(hoursPerWeek * weeksPerYear).toLocaleString('en-US')}`,
    ]
  }, [hours, rate, weeks])

  return (
    <ToolLayout slug="hourly-to-salary-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField label="Hourly rate" value={rate} onChange={setRate} placeholder="25" />
          <TextField label="Hours per week" value={hours} onChange={setHours} placeholder="40" />
          <TextField label="Weeks per year" value={weeks} onChange={setWeeks} placeholder="52" hint="Use 52 for a full year." />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {lines === null ? (
            <p className="text-sm text-muted">
              Enter your hourly rate and schedule to see the yearly picture — computed instantly, locally in your browser.
            </p>
          ) : (
            <div className="font-mono text-sm leading-relaxed text-ink">
              {lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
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
