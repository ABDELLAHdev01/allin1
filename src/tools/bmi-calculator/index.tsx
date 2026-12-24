import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

function parsePositive(raw: string): number | null {
  const value = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || !Number.isFinite(value) || value <= 0) return null
  return value
}

function categoryFor(bmi: number): string {
  if (bmi < 18.5) return 'Underweight'
  if (bmi < 25) return 'Healthy weight'
  if (bmi < 30) return 'Overweight'
  return 'Obese'
}

export default function BmiCalculatorPage() {
  const [weight, setWeight] = useState('70')
  const [height, setHeight] = useState('175')

  const result = useMemo(() => {
    const weightKg = parsePositive(weight)
    const heightCm = parsePositive(height)
    if (weightKg === null || heightCm === null) return null
    const bmi = weightKg / (heightCm / 100) ** 2
    return `BMI ${bmi.toFixed(1)} — ${categoryFor(bmi)}`
  }, [weight, height])

  return (
    <ToolLayout slug="bmi-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Weight (kg)" value={weight} onChange={setWeight} placeholder="70" />
          <TextField label="Height (cm)" value={height} onChange={setHeight} placeholder="175" />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {result === null ? (
            <p className="text-sm text-muted">Enter weight and height — calculated locally in your browser.</p>
          ) : (
            <p className="font-mono text-sm font-semibold text-ink">{result}</p>
          )}
        </div>
      </div>
    </ToolLayout>
  )
}
