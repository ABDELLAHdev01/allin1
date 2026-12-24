import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type Sex = 'male' | 'female'
type Unit = 'cm' | 'in'

const CM_PER_INCH = 2.54

function parsePositive(raw: string): number | null {
  const value = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || !Number.isFinite(value) || value <= 0) return null
  return value
}

function categoryFor(sex: Sex, bodyFat: number): string {
  if (sex === 'male') {
    if (bodyFat < 6) return 'Essential fat'
    if (bodyFat < 14) return 'Athletic'
    if (bodyFat < 18) return 'Fitness'
    if (bodyFat < 25) return 'Average'
    return 'Obese'
  }
  if (bodyFat < 14) return 'Essential fat'
  if (bodyFat < 21) return 'Athletic'
  if (bodyFat < 25) return 'Fitness'
  if (bodyFat < 32) return 'Average'
  return 'Obese'
}

export default function BodyFatCalculatorPage() {
  const [sex, setSex] = useState<Sex>('male')
  const [unit, setUnit] = useState<Unit>('cm')
  const [height, setHeight] = useState('')
  const [neck, setNeck] = useState('')
  const [waist, setWaist] = useState('')
  const [hip, setHip] = useState('')

  const result = useMemo((): string[] | string | null => {
    const heightRaw = parsePositive(height)
    const neckRaw = parsePositive(neck)
    const waistRaw = parsePositive(waist)
    if (heightRaw === null || neckRaw === null || waistRaw === null) return null
    const scale = unit === 'cm' ? 1 : CM_PER_INCH
    const heightCm = heightRaw * scale
    const neckCm = neckRaw * scale
    const waistCm = waistRaw * scale
    let lean: number
    if (sex === 'male') {
      lean = waistCm - neckCm
      if (lean <= 0) return 'Waist must be larger than neck for the Navy method.'
    } else {
      const hipRaw = parsePositive(hip)
      if (hipRaw === null) return null
      const hipCm = hipRaw * scale
      lean = waistCm + hipCm - neckCm
      if (lean <= 0) return 'Waist plus hip must be larger than neck for the Navy method.'
    }
    const bodyFat =
      sex === 'male'
        ? 495 / (1.0324 - 0.19077 * Math.log10(lean) + 0.15456 * Math.log10(heightCm)) - 450
        : 495 / (1.29579 - 0.35004 * Math.log10(lean) + 0.221 * Math.log10(heightCm)) - 450
    if (!(bodyFat > 0) || bodyFat > 65) return 'Those measurements look invalid — double-check them.'
    return [
      `Body fat: ${bodyFat.toFixed(1)}% — ${categoryFor(sex, bodyFat)}`,
      `Method: US Navy tape formula (${sex === 'male' ? 'waist, neck, height' : 'waist, hip, neck, height'}).`,
    ]
  }, [height, hip, neck, sex, unit, waist])

  return (
    <ToolLayout slug="body-fat-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <SegmentedControl<Sex>
              label="Sex"
              value={sex}
              onChange={setSex}
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
              ]}
            />
            <SegmentedControl<Unit>
              label="Units"
              value={unit}
              onChange={setUnit}
              options={[
                { value: 'cm', label: 'Cm' },
                { value: 'in', label: 'In' },
              ]}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <TextField label={`Height (${unit})`} value={height} onChange={setHeight} placeholder="180" />
            <TextField label={`Neck (${unit})`} value={neck} onChange={setNeck} placeholder="38" hint="Measure below the larynx." />
            <TextField label={`Waist (${unit})`} value={waist} onChange={setWaist} placeholder="85" hint="At the narrowest point, at navel for men." />
            {sex === 'female' ? (
              <TextField label={`Hip (${unit})`} value={hip} onChange={setHip} placeholder="95" hint="At the widest point." />
            ) : null}
          </div>
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {result === null ? (
            <p className="text-sm text-muted">Enter your measurements to estimate body fat — calculated locally in your browser.</p>
          ) : typeof result === 'string' ? (
            <p className="text-sm font-semibold text-danger">{result}</p>
          ) : (
            <div>
              <p className="font-mono text-sm font-semibold text-ink">{result[0]}</p>
              <p className="mt-1 text-xs text-muted">{result[1]}</p>
            </div>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">
          Informational only — not medical advice. Tape estimates carry a margin of error versus DEXA or hydrostatic weighing.
        </p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
