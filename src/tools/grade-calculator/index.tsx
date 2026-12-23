import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

function parseNonNegative(raw: string): number | null {
  const value = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || !Number.isFinite(value) || value < 0) return null
  return value
}

export default function GradeCalculatorPage() {
  const [currentGrade, setCurrentGrade] = useState('')
  const [examWeight, setExamWeight] = useState('')
  const [desiredGrade, setDesiredGrade] = useState('')

  const result = useMemo((): string[] | string | null => {
    const current = parseNonNegative(currentGrade)
    const weightPercent = parseNonNegative(examWeight)
    const desired = parseNonNegative(desiredGrade)
    if (current === null || weightPercent === null || desired === null) return null
    if (current > 100 || desired > 100) return 'Grades must be between 0 and 100.'
    if (weightPercent <= 0 || weightPercent > 100) return 'Final-exam weight must be above 0% and at most 100%.'
    const weight = weightPercent / 100
    const required = (desired - current * (1 - weight)) / weight
    const headline =
      required <= 0
        ? `Required final exam score: 0% or less — you are already on track for ${desired}%.`
        : required > 100
          ? `Required final exam score: ${required.toFixed(1)}% — above 100%, so this target is not achievable.`
          : `Required final exam score: ${required.toFixed(1)}%`
    return [
      headline,
      `Final exam counts for ${weightPercent}% of the overall grade.`,
      `Current work so far: ${current}% × ${((1 - weight) * 100).toFixed(0)}% weight = ${(current * (1 - weight)).toFixed(1)} points banked.`,
    ]
  }, [currentGrade, desiredGrade, examWeight])

  return (
    <ToolLayout slug="grade-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField label="Current grade (%)" value={currentGrade} onChange={setCurrentGrade} placeholder="78" />
          <TextField
            label="Final-exam weight (%)"
            value={examWeight}
            onChange={setExamWeight}
            placeholder="40"
            hint="How much of the overall grade the final is worth."
          />
          <TextField label="Desired overall grade (%)" value={desiredGrade} onChange={setDesiredGrade} placeholder="85" />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {result === null ? (
            <p className="text-sm text-muted">
              Enter your current grade, the final-exam weight and your target — computed locally in your browser.
            </p>
          ) : typeof result === 'string' ? (
            <p className="text-sm font-semibold text-danger">{result}</p>
          ) : (
            <div className="font-mono text-sm leading-relaxed text-ink">
              {result.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">Scores above 100% or below 0% are flagged as not achievable.</p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
