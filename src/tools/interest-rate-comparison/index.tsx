import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import Badge from '../../components/Badge'
import { secondaryButton } from '../../components/Layout'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

interface OfferInput {
  amount: string
  rate: string
  years: string
}

interface OfferQuote {
  monthly: number
  total: number
  interest: number
  payments: number
}

function money(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function parseNumber(raw: string): number | null {
  if (raw.trim() === '') return null
  const value = Number(raw.replace(',', '.'))
  return Number.isFinite(value) ? value : null
}

function quoteOffer(label: string, input: OfferInput): OfferQuote | null {
  const amount = parseNumber(input.amount)
  const rate = parseNumber(input.rate)
  const years = parseNumber(input.years)
  if (amount === null || rate === null || years === null) return null
  if (amount <= 0) throw new Error(`${label} needs a loan amount above zero.`)
  if (rate < 0) throw new Error(`The ${label} rate cannot be negative.`)
  if (years <= 0 || years > 100) throw new Error(`The ${label} term must be between 1 and 100 years.`)
  const payments = Math.round(years * 12)
  const monthlyRate = rate / 100 / 12
  const monthly =
    monthlyRate === 0 ? amount / payments : (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -payments))
  const total = monthly * payments
  return { monthly, total, interest: total - amount, payments }
}

function OfferCard({ title, quote, cheaper }: { title: string; quote: OfferQuote; cheaper: boolean }) {
  return (
    <div className={`rounded-[10px] border p-4 ${cheaper ? 'border-accent bg-tint' : 'border-line bg-surface'}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">{title}</span>
        {cheaper ? <Badge tone="green">Cheaper</Badge> : null}
      </div>
      <p className="mt-2 text-xl font-extrabold tracking-tight text-ink">
        {money(quote.monthly)} <span className="text-sm font-semibold text-muted">per month</span>
      </p>
      <div className="mt-2 font-mono text-sm leading-relaxed text-ink">
        <p>Total cost: {money(quote.total)}</p>
        <p>Total interest: {money(quote.interest)}</p>
        <p>Payments: {quote.payments}</p>
      </div>
    </div>
  )
}

export default function InterestRateComparisonPage() {
  const [offerA, setOfferA] = useState<OfferInput>({ amount: '', rate: '', years: '' })
  const [offerB, setOfferB] = useState<OfferInput>({ amount: '', rate: '', years: '' })

  function reset(): void {
    setOfferA({ amount: '', rate: '', years: '' })
    setOfferB({ amount: '', rate: '', years: '' })
  }

  const outcome = useMemo((): { headline: string; savings: number | null; a: OfferQuote; b: OfferQuote } | string | null => {
    try {
      const a = quoteOffer('Offer A', offerA)
      const b = quoteOffer('Offer B', offerB)
      if (!a || !b) return null
      if (a.total === b.total) {
        return { headline: 'Both offers cost the same', savings: null, a, b }
      }
      const aWins = a.total < b.total
      return {
        headline: aWins ? 'Offer A is cheaper' : 'Offer B is cheaper',
        savings: Math.abs(a.total - b.total),
        a,
        b,
      }
    } catch (error) {
      return error instanceof Error ? error.message : 'Check your input.'
    }
  }, [offerA, offerB])

  return (
    <ToolLayout slug="interest-rate-comparison" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Offer A</p>
            <TextField
              label="Offer A amount"
              value={offerA.amount}
              onChange={(amount) => setOfferA((current) => ({ ...current, amount }))}
              placeholder="250000"
            />
            <TextField
              label="Offer A rate (%)"
              value={offerA.rate}
              onChange={(rate) => setOfferA((current) => ({ ...current, rate }))}
              placeholder="6.5"
              hint="Nominal yearly rate."
            />
            <TextField
              label="Offer A term (years)"
              value={offerA.years}
              onChange={(years) => setOfferA((current) => ({ ...current, years }))}
              placeholder="30"
            />
          </div>
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Offer B</span>
            <TextField
              label="Offer B amount"
              value={offerB.amount}
              onChange={(amount) => setOfferB((current) => ({ ...current, amount }))}
              placeholder="250000"
            />
            <TextField
              label="Offer B rate (%)"
              value={offerB.rate}
              onChange={(rate) => setOfferB((current) => ({ ...current, rate }))}
              placeholder="6"
              hint="Nominal yearly rate."
            />
            <TextField
              label="Offer B term (years)"
              value={offerB.years}
              onChange={(years) => setOfferB((current) => ({ ...current, years }))}
              placeholder="30"
            />
          </div>
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {outcome === null ? (
            <p className="text-sm text-muted">
              Enter both loan offers to compare monthly payment and total cost — computed instantly, locally in your browser.
            </p>
          ) : typeof outcome === 'string' ? (
            <p className="text-sm font-semibold text-danger">{outcome}</p>
          ) : (
            <div>
              <p className="text-xl font-extrabold tracking-tight text-ink">
                {outcome.headline}
                {outcome.savings !== null ? (
                  <span className="text-sm font-semibold text-muted"> — saves {money(outcome.savings)} in total</span>
                ) : null}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <OfferCard title="Offer A" quote={outcome.a} cheaper={outcome.savings !== null && outcome.a.total < outcome.b.total} />
                <OfferCard title="Offer B" quote={outcome.b} cheaper={outcome.savings !== null && outcome.b.total < outcome.a.total} />
              </div>
              <p className="mt-3 text-xs text-muted">
                Equal amortized monthly payments, interest compounded monthly. Cheaper means the lower total cost over the
                full term.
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
