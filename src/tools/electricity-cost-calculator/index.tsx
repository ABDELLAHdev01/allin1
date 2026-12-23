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

export default function ElectricityCostCalculatorPage() {
  const [watts, setWatts] = useState('')
  const [hours, setHours] = useState('')
  const [days, setDays] = useState('')
  const [price, setPrice] = useState('')

  function reset(): void {
    setWatts('')
    setHours('')
    setDays('')
    setPrice('')
  }

  const lines = useMemo((): string[] | null => {
    const deviceWatts = parseNonNegative(watts)
    const hoursPerDay = parseNonNegative(hours)
    const daysPerMonth = parseNonNegative(days)
    const pricePerKwh = parseNonNegative(price)
    if (deviceWatts === null || hoursPerDay === null || daysPerMonth === null || pricePerKwh === null) return null
    const kwhPerMonth = (deviceWatts * hoursPerDay * daysPerMonth) / 1000
    return [
      `Monthly cost: $${money(kwhPerMonth * pricePerKwh)}`,
      `Yearly cost: $${money(kwhPerMonth * pricePerKwh * 12)}`,
      `Energy use: ${money(kwhPerMonth)} kWh/month (${money(kwhPerMonth * 12)} kWh/year)`,
    ]
  }, [days, hours, price, watts])

  return (
    <ToolLayout slug="electricity-cost-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Device watts" value={watts} onChange={setWatts} placeholder="1500" />
          <TextField label="Hours per day" value={hours} onChange={setHours} placeholder="3" />
          <TextField label="Days per month" value={days} onChange={setDays} placeholder="30" />
          <TextField label="Price per kWh" value={price} onChange={setPrice} placeholder="0.20" hint="Your utility rate per kilowatt-hour." />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {lines === null ? (
            <p className="text-sm text-muted">
              Enter the device wattage and usage to see the running cost — computed instantly, locally in your browser.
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
