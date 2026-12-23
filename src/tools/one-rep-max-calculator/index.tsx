import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type Unit = 'kg' | 'lb'

const TRAINING_PERCENTAGES = [60, 65, 70, 75, 80, 85, 90, 95]

function parsePositive(raw: string): number | null {
  const value = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || !Number.isFinite(value) || value <= 0) return null
  return value
}

function parseReps(raw: string): number | null {
  const value = parsePositive(raw)
  if (value === null || !Number.isInteger(value) || value < 1 || value > 12) return null
  return value
}

export default function OneRepMaxCalculatorPage() {
  const [unit, setUnit] = useState<Unit>('kg')
  const [weight, setWeight] = useState('')
  const [reps, setReps] = useState('')

  const result = useMemo((): { epley: number; brzycki: number } | string | null => {
    const weightLifted = parsePositive(weight)
    const repCount = parseReps(reps)
    if (weightLifted === null || repCount === null) return null
    const epley = weightLifted * (1 + repCount / 30)
    const brzycki = (weightLifted * 36) / (37 - repCount)
    return { epley, brzycki }
  }, [reps, weight])

  return (
    <ToolLayout slug="one-rep-max-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="space-y-4">
          <div className="grid items-end gap-3 sm:grid-cols-3">
            <TextField label={`Weight lifted (${unit})`} value={weight} onChange={setWeight} placeholder="100" />
            <TextField
              label="Reps performed"
              value={reps}
              onChange={setReps}
              placeholder="5"
              hint="Whole number between 1 and 12."
            />
            <SegmentedControl<Unit>
              label="Unit"
              value={unit}
              onChange={setUnit}
              options={[
                { value: 'kg', label: 'Kg' },
                { value: 'lb', label: 'Lb' },
              ]}
            />
          </div>
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {result === null ? (
            <p className="text-sm text-muted">Enter the weight you lifted and your reps — computed locally in your browser.</p>
          ) : typeof result === 'string' ? (
            <p className="text-sm font-semibold text-danger">{result}</p>
          ) : (
            <div>
              <p className="font-mono text-sm font-semibold text-ink">
                Estimated 1RM: {result.epley.toFixed(1)} {unit} (Epley) · {result.brzycki.toFixed(1)} {unit} (Brzycki)
              </p>
              <table className="mt-3 w-full max-w-[16rem] text-left text-sm">
                <thead>
                  <tr className="text-xs uppercase tracking-wide text-muted">
                    <th scope="col" className="py-1 pr-4 font-semibold">
                      % of 1RM
                    </th>
                    <th scope="col" className="py-1 font-semibold">
                      Load ({unit})
                    </th>
                  </tr>
                </thead>
                <tbody className="font-mono text-ink">
                  {TRAINING_PERCENTAGES.map((percentage) => (
                    <tr key={percentage} className="border-t border-line">
                      <td className="py-1 pr-4">{percentage}%</td>
                      <td className="py-1">{((result.epley * percentage) / 100).toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs text-muted">Training loads derive from the Epley estimate.</p>
            </div>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">Estimates only — actual 1RM varies by lift and technique. Max lifts carry injury risk.</p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
