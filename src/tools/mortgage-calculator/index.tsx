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

export default function MortgageCalculatorPage() {
  const [price, setPrice] = useState('')
  const [downPayment, setDownPayment] = useState('')
  const [rate, setRate] = useState('')
  const [years, setYears] = useState('')

  function reset(): void {
    setPrice('')
    setDownPayment('')
    setRate('')
    setYears('')
  }

  const lines = useMemo((): string[] | string | null => {
    const homePrice = parseNonNegative(price)
    const down = parseNonNegative(downPayment)
    const ratePercent = parseNonNegative(rate)
    const term = parseNonNegative(years)
    if (homePrice === null || down === null || ratePercent === null || term === null) return null
    if (homePrice <= 0) return 'Enter a home price above zero.'
    if (down > homePrice) return 'The down payment cannot exceed the home price.'
    if (term <= 0 || term > 100) return 'The term must be between 1 and 100 years.'
    const loan = homePrice - down
    const months = Math.round(term * 12)
    const monthlyRate = ratePercent / 100 / 12
    const payment = monthlyRate === 0 ? loan / months : (loan * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
    const total = payment * months
    return [
      `Monthly payment: $${money(payment)}`,
      `Loan amount: $${money(loan)}`,
      `Total interest: $${money(total - loan)}`,
      `Total paid: $${money(total)}`,
      `Number of payments: ${months}`,
    ]
  }, [downPayment, price, rate, years])

  return (
    <ToolLayout slug="mortgage-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Home price" value={price} onChange={setPrice} placeholder="400000" />
          <TextField label="Down payment" value={downPayment} onChange={setDownPayment} placeholder="80000" />
          <TextField label="Annual interest rate (%)" value={rate} onChange={setRate} placeholder="6" hint="Nominal yearly rate." />
          <TextField label="Term (years)" value={years} onChange={setYears} placeholder="30" />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {lines === null ? (
            <p className="text-sm text-muted">
              Enter the home price, down payment, rate and term to see the monthly payment — computed instantly, locally in your browser.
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
