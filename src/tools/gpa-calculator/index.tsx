import { useMemo, useRef, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import { secondaryButton } from '../../components/Layout'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

interface CourseRow {
  id: number
  grade: string
  credits: string
}

const GRADE_POINTS: Record<string, number> = {
  'A+': 4,
  A: 4,
  'A-': 3.7,
  'B+': 3.3,
  B: 3,
  'B-': 2.7,
  'C+': 2.3,
  C: 2,
  'C-': 1.7,
  'D+': 1.3,
  D: 1,
  'D-': 0.7,
  F: 0,
}

function parseCredits(raw: string): number | null {
  const value = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || !Number.isFinite(value) || value <= 0) return null
  return value
}

function formatCredits(value: number): string {
  return Number(value.toFixed(2)).toString()
}

export default function GpaCalculatorPage() {
  const [courses, setCourses] = useState<CourseRow[]>([
    { id: 1, grade: 'A', credits: '' },
    { id: 2, grade: 'B', credits: '' },
  ])
  const nextId = useRef(3)

  function updateCourse(id: number, patch: Partial<Omit<CourseRow, 'id'>>): void {
    setCourses((rows) => rows.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  }

  function addCourse(): void {
    setCourses((rows) => [...rows, { id: nextId.current, grade: 'A', credits: '' }])
    nextId.current += 1
  }

  function removeCourse(id: number): void {
    setCourses((rows) => rows.filter((row) => row.id !== id))
  }

  const result = useMemo((): { headline: string; lines: string[] } | string | null => {
    let totalCredits = 0
    let qualityPoints = 0
    for (const course of courses) {
      const credits = parseCredits(course.credits)
      if (credits === null) return null
      const points = GRADE_POINTS[course.grade]
      if (points === undefined) return null
      totalCredits += credits
      qualityPoints += points * credits
    }
    if (totalCredits <= 0) return null
    const gpa = qualityPoints / totalCredits
    return {
      headline: `GPA: ${gpa.toFixed(2)} on a 4.0 scale`,
      lines: [`Total credits: ${formatCredits(totalCredits)}`, `Quality points: ${qualityPoints.toFixed(1)}`],
    }
  }, [courses])

  return (
    <ToolLayout slug="gpa-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="space-y-2">
          <div className="hidden gap-2 sm:grid sm:grid-cols-[minmax(0,1fr)_5.5rem_4.75rem]">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Grade</span>
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Credits</span>
            <span />
          </div>
          {courses.map((course, index) => (
            <div key={course.id} className="grid grid-cols-[minmax(0,1fr)_5.5rem_4.75rem] items-center gap-2">
              <select
                aria-label={`Course ${index + 1} grade`}
                value={course.grade}
                onChange={(event) => updateCourse(course.id, { grade: event.target.value })}
                className="min-h-11 w-full rounded-[10px] border border-line bg-surface px-2 text-sm font-medium text-ink"
              >
                {Object.keys(GRADE_POINTS).map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
              <input
                type="text"
                aria-label={`Course ${index + 1} credits`}
                value={course.credits}
                onChange={(event) => updateCourse(course.id, { credits: event.target.value })}
                placeholder="3"
                spellCheck={false}
                autoComplete="off"
                className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
              />
              <button
                type="button"
                aria-label={`Remove course ${index + 1}`}
                onClick={() => removeCourse(course.id)}
                disabled={courses.length === 0}
                className="min-h-10 rounded-[10px] border border-line px-2 text-xs font-semibold text-muted transition-colors hover:border-danger hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          ))}
          <button type="button" onClick={addCourse} className={secondaryButton}>
            Add course
          </button>
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {result === null ? (
            <p className="text-sm text-muted">Enter credits for at least one course — computed locally in your browser.</p>
          ) : typeof result === 'string' ? (
            <p className="text-sm font-semibold text-danger">{result}</p>
          ) : (
            <div>
              <p className="text-sm font-semibold text-ink">{result.headline}</p>
              <div className="mt-1 font-mono text-sm leading-relaxed text-ink">
                {result.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">Credit-weighted. Scale: A+ = 4.0, each +/- step = 0.3, F = 0.</p>
            </div>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
