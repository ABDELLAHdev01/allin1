import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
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

export default function CompoundInterestCalculatorPage() {
  const [principal, setPrincipal] = useState('10000')
  const [contribution, setContribution] = useState('100')
  const [rate, setRate] = useState('5')
  const [years, setYears] = useState('10')

  const lines = useMemo(() => {
    const initial = parseNonNegative(principal)
    const monthly = parseNonNegative(contribution)
    const ratePercent = parseNonNegative(rate)
    const term = parseNonNegative(years)
    if (initial === null || monthly === null || ratePercent === null || term === null) return null
    const months = Math.round(term * 12)
    if (months > 12_000) return null
    const monthlyRate = ratePercent / 100 / 12
    let balance = initial
    for (let month = 0; month < months; month += 1) {
      balance = balance * (1 + monthlyRate) + monthly
    }
    const contributions = initial + monthly * months
    return [
      `Future value: $${money(balance)}`,
      `Total contributions: $${money(contributions)}`,
      `Interest earned: $${money(balance - contributions)}`,
    ]
  }, [contribution, principal, rate, years])

  return (
    <ToolLayout slug="compound-interest-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Principal" value={principal} onChange={setPrincipal} placeholder="10000" />
          <TextField label="Monthly contribution" value={contribution} onChange={setContribution} placeholder="100" />
          <TextField label="Annual rate (%)" value={rate} onChange={setRate} placeholder="5" />
          <TextField label="Years" value={years} onChange={setYears} placeholder="10" />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {lines === null ? (
            <p className="text-sm text-muted">Enter a principal to project growth — computed locally in your browser.</p>
          ) : (
            <div className="font-mono text-sm leading-relaxed text-ink">
              {lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  )
}
