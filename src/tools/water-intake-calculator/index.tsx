import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type WeightUnit = 'kg' | 'lb'
type Activity = 'low' | 'moderate' | 'high'
type HotWeather = 'no' | 'yes'

const ML_PER_KG = 32
const ACTIVITY_ADDITION_L: Record<Activity, number> = { low: 0, moderate: 0.5, high: 1 }
const ACTIVITY_LABEL: Record<Activity, string> = { low: 'Low', moderate: 'Moderate', high: 'High' }
const HOT_WEATHER_ADDITION_L = 0.5
const ML_PER_CUP = 240

function parsePositive(raw: string): number | null {
  const value = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || !Number.isFinite(value) || value <= 0) return null
  return value
}

export default function WaterIntakeCalculatorPage() {
  const [weight, setWeight] = useState('')
  const [unit, setUnit] = useState<WeightUnit>('kg')
  const [activity, setActivity] = useState<Activity>('moderate')
  const [hotWeather, setHotWeather] = useState<HotWeather>('no')

  const result = useMemo((): string[] | null => {
    const rawWeight = parsePositive(weight)
    if (rawWeight === null) return null
    const weightKg = unit === 'kg' ? rawWeight : rawWeight / 2.20462
    const baseMl = weightKg * ML_PER_KG
    const activityLiters = ACTIVITY_ADDITION_L[activity]
    const hotLiters = hotWeather === 'yes' ? HOT_WEATHER_ADDITION_L : 0
    const totalMl = baseMl + (activityLiters + hotLiters) * 1000
    const cups = Math.round(totalMl / ML_PER_CUP)
    return [
      `Base: 32 ml per kg × ${weightKg.toFixed(1)} kg = ${(baseMl / 1000).toFixed(2)} L`,
      `Activity (${ACTIVITY_LABEL[activity]}): +${activityLiters.toFixed(1)} L`,
      ...(hotLiters > 0 ? [`Hot weather: +${hotLiters.toFixed(1)} L`] : []),
      `Recommended: ${(totalMl / 1000).toFixed(2)} L/day (about ${cups} cups)`,
    ]
  }, [weight, unit, activity, hotWeather])

  return (
    <ToolLayout slug="water-intake-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="space-y-4">
          <div className="grid items-end gap-3 sm:grid-cols-2">
            <TextField
              label={`Weight (${unit})`}
              value={weight}
              onChange={setWeight}
              placeholder="70"
              hint="Roughly 30–35 ml of water per kilogram of body weight."
            />
            <SegmentedControl<WeightUnit>
              label="Weight unit"
              value={unit}
              onChange={setUnit}
              options={[
                { value: 'kg', label: 'Kg' },
                { value: 'lb', label: 'Lb' },
              ]}
            />
          </div>
          <SegmentedControl<Activity>
            label="Activity level"
            value={activity}
            onChange={setActivity}
            options={[
              { value: 'low', label: 'Low' },
              { value: 'moderate', label: 'Moderate' },
              { value: 'high', label: 'High' },
            ]}
          />
          <SegmentedControl<HotWeather>
            label="Hot weather"
            value={hotWeather}
            onChange={setHotWeather}
            options={[
              { value: 'no', label: 'No' },
              { value: 'yes', label: 'Yes' },
            ]}
          />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {result === null ? (
            <p className="text-sm text-muted">Enter your weight to see your daily water target — calculated locally in your browser.</p>
          ) : (
            <div className="font-mono text-sm leading-relaxed text-ink">
              {result.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">General estimate only — not medical advice. Fluid needs vary with health, diet and climate.</p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
