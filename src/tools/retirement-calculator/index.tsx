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

export default function RetirementCalculatorPage() {
  const [age, setAge] = useState('')
  const [retirementAge, setRetirementAge] = useState('')
  const [savings, setSavings] = useState('')
  const [contribution, setContribution] = useState('')
  const [rate, setRate] = useState('')

  function reset(): void {
    setAge('')
    setRetirementAge('')
    setSavings('')
    setContribution('')
    setRate('')
  }

  const lines = useMemo((): string[] | string | null => {
    const currentAge = parseNonNegative(age)
    const targetAge = parseNonNegative(retirementAge)
    const saved = parseNonNegative(savings)
    const monthly = parseNonNegative(contribution)
    const ratePercent = parseNonNegative(rate)
    if (currentAge === null || targetAge === null || saved === null || monthly === null || ratePercent === null) return null
    if (targetAge <= currentAge) return 'Retirement age must be above the current age.'
    const years = targetAge - currentAge
    if (years > 100) return 'Retirement must be within 100 years of the current age.'
    const months = Math.round(years * 12)
    const monthlyRate = ratePercent / 100 / 12
    let balance = saved
    for (let month = 0; month < months; month += 1) {
      balance = balance * (1 + monthlyRate) + monthly
    }
    const contributions = saved + monthly * months
    return [
      `Projected pot at age ${targetAge}: $${money(balance)}`,
      `Monthly income at 4% withdrawal: $${money((balance * 0.04) / 12)}`,
      `Total contributions: $${money(contributions)}`,
      `Investment growth: $${money(balance - contributions)}`,
    ]
  }, [age, contribution, rate, retirementAge, savings])

  return (
    <ToolLayout slug="retirement-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Current age" value={age} onChange={setAge} placeholder="30" />
          <TextField label="Retirement age" value={retirementAge} onChange={setRetirementAge} placeholder="65" />
          <TextField label="Current savings" value={savings} onChange={setSavings} placeholder="50000" />
          <TextField label="Monthly contribution" value={contribution} onChange={setContribution} placeholder="500" />
          <TextField label="Expected annual return (%)" value={rate} onChange={setRate} placeholder="6" hint="Nominal return, compounded monthly." />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {lines === null ? (
            <p className="text-sm text-muted">
              Enter your ages, savings and contributions to project the retirement pot — computed instantly, locally in your browser.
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
