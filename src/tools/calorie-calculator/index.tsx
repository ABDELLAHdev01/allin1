import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type Sex = 'male' | 'female'

const ACTIVITY_LEVELS: { label: string; factor: number }[] = [
  { label: 'Sedentary', factor: 1.2 },
  { label: 'Lightly active', factor: 1.375 },
  { label: 'Moderately active', factor: 1.55 },
  { label: 'Very active', factor: 1.725 },
]

function parsePositive(raw: string): number | null {
  const value = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || !Number.isFinite(value) || value <= 0) return null
  return value
}

export default function CalorieCalculatorPage() {
  const [sex, setSex] = useState<Sex>('male')
  const [age, setAge] = useState('30')
  const [weight, setWeight] = useState('70')
  const [height, setHeight] = useState('175')
  const [activity, setActivity] = useState('Sedentary')

  const selected = ACTIVITY_LEVELS.find((level) => level.label === activity) ?? ACTIVITY_LEVELS[0]

  const result = useMemo(() => {
    const ageYears = parsePositive(age)
    const weightKg = parsePositive(weight)
    const heightCm = parsePositive(height)
    if (ageYears === null || weightKg === null || heightCm === null) return null
    const bmr = 10 * weightKg + 6.25 * heightCm - 5 * ageYears + (sex === 'male' ? 5 : -161)
    const maintenance = bmr * selected.factor
    return `BMR: ${Math.round(bmr)} kcal · Maintenance: ${Math.round(maintenance)} kcal`
  }, [age, height, sex, weight, selected])

  return (
    <ToolLayout slug="calorie-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="space-y-4">
          <SegmentedControl
            label="Sex"
            value={sex}
            onChange={setSex}
            options={[
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
            ]}
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <TextField label="Age" value={age} onChange={setAge} placeholder="30" />
            <TextField label="Weight (kg)" value={weight} onChange={setWeight} placeholder="70" />
            <TextField label="Height (cm)" value={height} onChange={setHeight} placeholder="175" />
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Activity level</span>
            <select
              aria-label="Activity level"
              value={activity}
              onChange={(event) => setActivity(event.target.value)}
              className="min-h-10 w-full rounded-[10px] border border-line bg-surface px-2 text-sm font-medium text-ink"
            >
              {ACTIVITY_LEVELS.map((level) => (
                <option key={level.label} value={level.label}>
                  {level.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {result === null ? (
            <p className="text-sm text-muted">Fill in your details — everything is computed locally in your browser.</p>
          ) : (
            <p className="font-mono text-sm font-semibold text-ink">{result}</p>
          )}
        </div>
      </div>
    </ToolLayout>
  )
}
