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

function monthsLabel(months: number): string {
  const years = Math.floor(months / 12)
  const rest = months % 12
  if (years === 0) return `${months} month${months === 1 ? '' : 's'}`
  const yearPart = `${years} year${years === 1 ? '' : 's'}`
  const monthPart = `${rest} month${rest === 1 ? '' : 's'}`
  return rest === 0 ? `${yearPart} (${months} months)` : `${yearPart} ${monthPart} (${months} months)`
}

// Hard stop so a goal that is never reached ends the loop deterministically.
const MAX_MONTHS = 1200

export default function SavingsGoalCalculatorPage() {
  const [goal, setGoal] = useState('')
  const [savings, setSavings] = useState('')
  const [contribution, setContribution] = useState('')
  const [rate, setRate] = useState('')

  function reset(): void {
    setGoal('')
    setSavings('')
    setContribution('')
    setRate('')
  }

  const lines = useMemo((): string[] | string | null => {
    const target = parseNonNegative(goal)
    const start = parseNonNegative(savings)
    const monthly = parseNonNegative(contribution)
    const ratePercent = parseNonNegative(rate)
    if (target === null || start === null || monthly === null || ratePercent === null) return null
    if (target <= 0) return 'Enter a goal amount above zero.'
    if (start >= target) return ['Goal reached — current savings already meet or exceed the target.']
    const monthlyRate = ratePercent / 100 / 12
    let balance = start
    let months = 0
    while (balance < target && months < MAX_MONTHS) {
      balance = balance * (1 + monthlyRate) + monthly
      months += 1
    }
    if (balance < target) return 'The goal is not reached within 100 years — raise the contribution or the rate.'
    const contributed = start + monthly * months
    const date = new Date()
    date.setMonth(date.getMonth() + months)
    return [
      `Time to goal: ${monthsLabel(months)}`,
      `Projected date: ${date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`,
      `Interest earned: $${money(balance - contributed)}`,
      `Total contributions: $${money(contributed)}`,
    ]
  }, [contribution, goal, rate, savings])

  return (
    <ToolLayout slug="savings-goal-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Goal amount" value={goal} onChange={setGoal} placeholder="25000" />
          <TextField label="Current savings" value={savings} onChange={setSavings} placeholder="5000" />
          <TextField label="Monthly contribution" value={contribution} onChange={setContribution} placeholder="250" />
          <TextField label="Annual rate (%)" value={rate} onChange={setRate} placeholder="4" hint="Nominal yearly rate, compounded monthly." />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {lines === null ? (
            <p className="text-sm text-muted">
              Enter your goal and savings to see the projected finish date — computed instantly, locally in your browser.
            </p>
          ) : typeof lines === 'string' ? (
            <p className="text-sm font-semibold text-danger">{lines}</p>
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
