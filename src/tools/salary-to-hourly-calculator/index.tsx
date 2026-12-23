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

export default function SalaryToHourlyCalculatorPage() {
  const [salary, setSalary] = useState('')
  const [hours, setHours] = useState('')
  const [weeks, setWeeks] = useState('')

  function reset(): void {
    setSalary('')
    setHours('')
    setWeeks('')
  }

  const lines = useMemo((): string[] | null => {
    const annual = parseNonNegative(salary)
    const hoursPerWeek = parseNonNegative(hours)
    const weeksPerYear = parseNonNegative(weeks)
    if (annual === null || hoursPerWeek === null || weeksPerYear === null || hoursPerWeek === 0 || weeksPerYear === 0) return null
    const totalHours = hoursPerWeek * weeksPerYear
    return [
      `Hourly gross pay: $${money(annual / totalHours)}`,
      `Monthly gross pay: $${money(annual / 12)}`,
      `Weekly gross pay: $${money(annual / weeksPerYear)}`,
      `Hours per year: ${totalHours.toLocaleString('en-US')}`,
    ]
  }, [hours, salary, weeks])

  return (
    <ToolLayout slug="salary-to-hourly-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField label="Annual salary" value={salary} onChange={setSalary} placeholder="52000" />
          <TextField label="Hours per week" value={hours} onChange={setHours} placeholder="40" />
          <TextField label="Weeks per year" value={weeks} onChange={setWeeks} placeholder="52" hint="Use 52 for a full year." />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {lines === null ? (
            <p className="text-sm text-muted">
              Enter your salary and schedule to see the hourly picture — computed instantly, locally in your browser.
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