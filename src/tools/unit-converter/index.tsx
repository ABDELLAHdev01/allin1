import { useMemo, useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import SegmentedControl from '../../components/SegmentedControl'
import { primaryButton } from '../../components/Layout'
import { ArrowLeftRight } from 'lucide-react'

interface Category {
  key: string
  label: string
  units: Record<string, { name: string; factor: number }>
}

// factor = how many base units one of this unit holds
const CATEGORIES: Category[] = [
  {
    key: 'length',
    label: 'Length',
    units: {
      mm: { name: 'Millimeters', factor: 0.001 },
      cm: { name: 'Centimeters', factor: 0.01 },
      m: { name: 'Meters', factor: 1 },
      km: { name: 'Kilometers', factor: 1000 },
      in: { name: 'Inches', factor: 0.0254 },
      ft: { name: 'Feet', factor: 0.3048 },
      yd: { name: 'Yards', factor: 0.9144 },
      mi: { name: 'Miles', factor: 1609.344 },
    },
  },
  {
    key: 'mass',
    label: 'Mass',
    units: {
      mg: { name: 'Milligrams', factor: 0.000001 },
      g: { name: 'Grams', factor: 0.001 },
      kg: { name: 'Kilograms', factor: 1 },
      t: { name: 'Metric tons', factor: 1000 },
      oz: { name: 'Ounces', factor: 0.028349523125 },
      lb: { name: 'Pounds', factor: 0.45359237 },
      st: { name: 'Stones', factor: 6.35029318 },
    },
  },
  {
    key: 'volume',
    label: 'Volume',
    units: {
      ml: { name: 'Milliliters', factor: 0.001 },
      l: { name: 'Liters', factor: 1 },
      tsp: { name: 'Teaspoons (US)', factor: 0.00492892159375 },
      tbsp: { name: 'Tablespoons (US)', factor: 0.01478676478125 },
      cup: { name: 'Cups (US)', factor: 0.2365882365 },
      pt: { name: 'Pints (US)', factor: 0.473176473 },
      gal: { name: 'Gallons (US)', factor: 3.785411784 },
    },
  },
  {
    key: 'area',
    label: 'Area',
    units: {
      cm2: { name: 'Square centimeters', factor: 0.0001 },
      m2: { name: 'Square meters', factor: 1 },
      km2: { name: 'Square kilometers', factor: 1000000 },
      ft2: { name: 'Square feet', factor: 0.09290304 },
      ac: { name: 'Acres', factor: 4046.8564224 },
      ha: { name: 'Hectares', factor: 10000 },
    },
  },
  {
    key: 'speed',
    label: 'Speed',
    units: {
      kmh: { name: 'Kilometers per hour', factor: 1 },
      mph: { name: 'Miles per hour', factor: 1.609344 },
      ms: { name: 'Meters per second', factor: 3.6 },
      kn: { name: 'Knots', factor: 1.852 },
    },
  },
  {
    key: 'time',
    label: 'Time',
    units: {
      ms: { name: 'Milliseconds', factor: 0.001 },
      s: { name: 'Seconds', factor: 1 },
      min: { name: 'Minutes', factor: 60 },
      h: { name: 'Hours', factor: 3600 },
      d: { name: 'Days', factor: 86400 },
      wk: { name: 'Weeks', factor: 604800 },
    },
  },
  {
    key: 'data',
    label: 'Data',
    units: {
      b: { name: 'Bytes', factor: 1 },
      kb: { name: 'Kilobytes', factor: 1024 },
      mb: { name: 'Megabytes', factor: 1048576 },
      gb: { name: 'Gigabytes', factor: 1073741824 },
      tb: { name: 'Terabytes', factor: 1099511627776 },
    },
  },
]

function celsiusToBase(c: number): number { return c }
function baseToCelsius(base: number): number { return base }
const TEMPERATURE: { key: string; name: string; toBase: (v: number) => number; fromBase: (v: number) => number }[] = [
  { key: 'c', name: 'Celsius', toBase: celsiusToBase, fromBase: baseToCelsius },
  { key: 'f', name: 'Fahrenheit', toBase: (v) => (v - 32) / 1.8, fromBase: (v) => v * 1.8 + 32 },
  { key: 'k', name: 'Kelvin', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
]

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '—'
  const abs = Math.abs(value)
  if (abs !== 0 && (abs < 0.000001 || abs >= 100000000)) return value.toExponential(6)
  return `${+value.toPrecision(10)}`
}

export default function UnitConverterPage() {
  const [categoryKey, setCategoryKey] = useState('length')
  const [from, setFrom] = useState('m')
  const [to, setTo] = useState('ft')
  const [amount, setAmount] = useState('')

  const category = CATEGORIES.find((c) => c.key === categoryKey) ?? CATEGORIES[0]
  const isTemperature = categoryKey === 'temperature'
  const tempUnits = isTemperature ? TEMPERATURE : null
  const tempFrom = tempUnits?.find((u) => u.key === from) ?? null
  const tempTo = tempUnits?.find((u) => u.key === to) ?? null

  const result = useMemo(() => {
    const value = Number(amount.replace(',', '.'))
    if (amount.trim() === '' || !Number.isFinite(value)) return null
    if (isTemperature && tempFrom && tempTo) {
      return `${formatNumber(tempTo.fromBase(tempFrom.toBase(value)))}`
    }
    const fromUnit = category.units[from]
    const toUnit = category.units[to]
    if (!fromUnit || !toUnit) return null
    return formatNumber((value * fromUnit.factor) / toUnit.factor)
  }, [amount, category, from, to, isTemperature, tempFrom, tempTo])

  function pickCategory(next: string) {
    setCategoryKey(next)
    const cat = CATEGORIES.find((c) => c.key === next)
    if (next === 'temperature') {
      setFrom('c')
      setTo('f')
    } else if (cat) {
      const keys = Object.keys(cat.units)
      setFrom(keys[0] === 'm' ? 'm' : keys[0])
      setTo(keys[1] ?? keys[0])
    }
  }

  function swap() {
    setFrom(to)
    setTo(from)
  }

  const selectUnit = (value: string, onChange: (v: string) => void, ariaLabel: string) => (
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="min-h-10 w-full rounded-[10px] border border-line bg-surface px-2 text-sm font-medium text-ink"
    >
      {(isTemperature && tempUnits ? tempUnits.map((u) => ({ key: u.key, name: u.name })) : Object.entries(category.units).map(([key, u]) => ({ key, name: u.name })))
        .map((unit) => (
          <option key={unit.key} value={unit.key}>{unit.name}</option>
        ))}
    </select>
  )

  return (
    <ToolLayout slug="unit-converter">
      <div className="space-y-5">
        <div>
          <SegmentedControl
            label="Category"
            value={categoryKey}
            onChange={pickCategory}
            options={[...CATEGORIES.map((c) => ({ value: c.key, label: c.label })), { value: 'temperature', label: 'Temperature' }]}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <label className="space-y-1.5">
            <span className="block text-sm font-semibold">Amount</span>
            <input
              aria-label="Amount"
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Enter a value"
              className="min-h-10 w-full rounded-[10px] border border-line bg-surface px-3 text-sm text-ink"
            />
          </label>
          <button
            type="button"
            onClick={swap}
            aria-label="Swap units"
            className={`${primaryButton} justify-self-start px-3 sm:justify-self-center`}
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden /> Swap
          </button>
          <div className="space-y-1.5">
            <span className="block text-sm font-semibold">Result</span>
            <output
              data-result
              aria-live="polite"
              className="flex min-h-10 items-center rounded-[10px] border border-line bg-soft px-3 text-sm font-semibold text-accent"
            >
              {result === null ? 'Enter an amount to convert' : result}
            </output>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {selectUnit(from, setFrom, 'From unit')}
          {selectUnit(to, setTo, 'To unit')}
        </div>
      </div>
    </ToolLayout>
  )
}
