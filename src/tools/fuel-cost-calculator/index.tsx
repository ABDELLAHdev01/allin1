import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import { secondaryButton } from '../../components/Layout'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type DistanceUnit = 'km' | 'mi'
type EfficiencyUnit = 'l100' | 'mpg'

const KM_PER_MILE = 1.609344
const LITERS_PER_GALLON = 3.785411784

function money(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function parseNonNegative(raw: string): number | null {
  const value = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || !Number.isFinite(value) || value < 0) return null
  return value
}

export default function FuelCostCalculatorPage() {
  const [distance, setDistance] = useState('')
  const [distanceUnit, setDistanceUnit] = useState<DistanceUnit>('km')
  const [efficiency, setEfficiency] = useState('')
  const [efficiencyUnit, setEfficiencyUnit] = useState<EfficiencyUnit>('l100')
  const [price, setPrice] = useState('')

  function reset(): void {
    setDistance('')
    setDistanceUnit('km')
    setEfficiency('')
    setEfficiencyUnit('l100')
    setPrice('')
  }

  const lines = useMemo((): string[] | string | null => {
    const distanceValue = parseNonNegative(distance)
    const efficiencyValue = parseNonNegative(efficiency)
    const priceValue = parseNonNegative(price)
    if (distanceValue === null || efficiencyValue === null || priceValue === null) return null
    if (distanceValue <= 0) return 'Enter a distance above zero.'
    if (efficiencyValue <= 0) return 'Enter an efficiency above zero.'
    const distanceKm = distanceUnit === 'km' ? distanceValue : distanceValue * KM_PER_MILE
    const litersPer100Km =
      efficiencyUnit === 'l100' ? efficiencyValue : (100 * LITERS_PER_GALLON) / (efficiencyValue * KM_PER_MILE)
    const liters = (distanceKm * litersPer100Km) / 100
    const pricePerLiter = efficiencyUnit === 'l100' ? priceValue : priceValue / LITERS_PER_GALLON
    return [
      `Fuel needed: ${efficiencyUnit === 'l100' ? `${money(liters)} L` : `${money(liters / LITERS_PER_GALLON)} gal`}`,
      `Total cost: $${money(liters * pricePerLiter)}`,
    ]
  }, [distance, distanceUnit, efficiency, efficiencyUnit, price])

  const metric = efficiencyUnit === 'l100'

  return (
    <ToolLayout slug="fuel-cost-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Distance" value={distance} onChange={setDistance} placeholder="500" />
          <SegmentedControl
            label="Distance unit"
            value={distanceUnit}
            onChange={setDistanceUnit}
            options={[
              { value: 'km', label: 'km' },
              { value: 'mi', label: 'mi' },
            ]}
          />
          <TextField
            label="Efficiency"
            value={efficiency}
            onChange={setEfficiency}
            placeholder={metric ? '7.5' : '30'}
            hint={metric ? 'Liters per 100 km.' : 'Miles per gallon (US).'}
          />
          <SegmentedControl
            label="Efficiency unit"
            value={efficiencyUnit}
            onChange={setEfficiencyUnit}
            options={[
              { value: 'l100', label: 'L/100km' },
              { value: 'mpg', label: 'MPG' },
            ]}
          />
          <TextField
            label={`Fuel price (per ${metric ? 'liter' : 'gallon'})`}
            value={price}
            onChange={setPrice}
            placeholder={metric ? '1.75' : '3.50'}
            hint={metric ? 'Per liter.' : 'Per gallon (US).'}
          />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {lines === null ? (
            <p className="text-sm text-muted">
              Enter a distance, efficiency and fuel price to see the trip cost — computed instantly, locally in your browser.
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
