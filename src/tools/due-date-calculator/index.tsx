import { useState } from 'react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

const GESTATION_DAYS = 280

function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return null
  const [, month, day] = value.split('-')
  if (date.getMonth() + 1 !== Number(month) || date.getDate() !== Number(day)) return null
  return date
}

function toIsoDate(date: Date): string {
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export default function DueDateCalculatorPage() {
  const [lastPeriod, setLastPeriod] = useState('2025-06-01')

  const lmp = parseIsoDate(lastPeriod)
  const dueDate = lmp !== null
    ? toIsoDate(new Date(lmp.getFullYear(), lmp.getMonth(), lmp.getDate() + GESTATION_DAYS))
    : null

  return (
    <ToolLayout slug="due-date-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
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

        <div data-result="" aria-live="polite" className="mt-5 rounded-[10px] border border-line bg-soft p-4">
          {dueDate === null ? (
            <p className="text-sm text-muted">Pick a date to estimate — calculated locally in your browser.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">Due date: {dueDate}</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
