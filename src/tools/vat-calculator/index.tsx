import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import { secondaryButton } from '../../components/Layout'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type Mode = 'add' | 'remove' | 'extract'

function money(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function parseNumber(raw: string): number | null {
  if (raw.trim() === '') return null
  const value = Number(raw.replace(',', '.'))
  return Number.isFinite(value) ? value : null
}

export default function VatCalculatorPage() {
  const [mode, setMode] = useState<Mode>('add')
  const [amount, setAmount] = useState('')
  const [rate, setRate] = useState('')

  function reset(): void {
    setMode('add')
    setAmount('')
    setRate('')
  }

  const outcome = useMemo((): { headline: string; unit: string; lines: Array<{ label: string; value: string }>; note: string } | string | null => {
    const amountValue = parseNumber(amount)
    const rateValue = parseNumber(rate)
    if (amountValue === null || rateValue === null) return null
    if (amountValue <= 0) return 'Enter an amount above zero.'
    if (rateValue < 0) return 'The VAT rate cannot be negative.'
    const factor = 1 + rateValue / 100
    let net: number
    let gross: number
    if (mode === 'add') {
      net = amountValue
      gross = amountValue * factor
    } else {
      gross = amountValue
      net = amountValue / factor
    }
    const vat = gross - net
    const headline =
      mode === 'add' ? { value: money(gross), unit: 'gross incl. VAT' } : mode === 'remove' ? { value: money(net), unit: 'net excl. VAT' } : { value: money(vat), unit: 'VAT amount' }
    const note =
      mode === 'add'
        ? 'VAT is charged on the net amount at the given rate.'
        : 'Back-calculated from the gross with gross ÷ (1 + rate), so net + VAT always equals the gross.'
    return {
      headline: headline.value,
      unit: headline.unit,
      lines: [
        { label: 'Net (excl. VAT)', value: money(net) },
        { label: 'VAT amount', value: money(vat) },
        { label: 'Gross (incl. VAT)', value: money(gross) },
      ],
      note,
    }
  }, [amount, mode, rate])

  return (
    <ToolLayout slug="vat-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Amount"
            value={amount}
            onChange={setAmount}
            placeholder="1000"
            hint={mode === 'add' ? 'Enter the net (ex-VAT) amount.' : 'Enter the gross (VAT-inclusive) amount.'}
          />
          <TextField label="VAT rate (%)" value={rate} onChange={setRate} placeholder="20" hint="Percentage, e.g. 20 for the UK standard rate." />
          <SegmentedControl
            label="Direction"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'add', label: 'Add VAT' },
              { value: 'remove', label: 'Remove VAT' },
              { value: 'extract', label: 'Extract VAT' },
            ]}
          />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {outcome === null ? (
            <p className="text-sm text-muted">
              Enter an amount and a VAT rate to split net, VAT and gross — computed instantly, locally in your browser.
            </p>
          ) : typeof outcome === 'string' ? (
            <p className="text-sm font-semibold text-danger">{outcome}</p>
          ) : (
            <div>
              <p className="text-xl font-extrabold tracking-tight text-ink">
                {outcome.headline} <span className="text-sm font-semibold text-muted">{outcome.unit}</span>
              </p>
              <dl className="mt-2 font-mono text-sm leading-relaxed text-ink">
                {outcome.lines.map((line) => (
                  <div key={line.label} className="flex items-baseline justify-between gap-4">
                    <dt>{line.label}</dt>
                    <dd className="font-semibold">{line.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-xs text-muted">{outcome.note}</p>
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
