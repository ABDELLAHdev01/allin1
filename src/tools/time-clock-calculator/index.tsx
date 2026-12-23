import { useMemo, useRef, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import { secondaryButton } from '../../components/Layout'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

interface ShiftRow {
  id: number
  timeIn: string
  timeOut: string
  breakMinutes: string
}

/** Minutes since midnight from 24-hour HH:MM. */
function parseTime(raw: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(raw.trim())
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

function parseBreak(raw: string): number | null {
  if (raw.trim() === '') return 0
  const value = Number(raw.replace(',', '.'))
  return Number.isFinite(value) && value >= 0 ? value : null
}

export default function TimeClockCalculatorPage() {
  const [rows, setRows] = useState<ShiftRow[]>([
    { id: 1, timeIn: '', timeOut: '', breakMinutes: '' },
    { id: 2, timeIn: '', timeOut: '', breakMinutes: '' },
  ])
  const nextId = useRef(3)

  function updateRow(id: number, patch: Partial<Omit<ShiftRow, 'id'>>): void {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)))
  }

  function addRow(): void {
    setRows((current) => [...current, { id: nextId.current, timeIn: '', timeOut: '', breakMinutes: '' }])
    nextId.current += 1
  }

  function removeRow(id: number): void {
    setRows((current) => current.filter((row) => row.id !== id))
  }

  function reset(): void {
    setRows([
      { id: nextId.current, timeIn: '', timeOut: '', breakMinutes: '' },
      { id: nextId.current + 1, timeIn: '', timeOut: '', breakMinutes: '' },
    ])
    nextId.current += 2
  }

  const outcome = useMemo((): { headline: string; lines: string[] } | string | null => {
    let totalMinutes = 0
    for (const [index, row] of rows.entries()) {
      if (row.timeIn.trim() === '' || row.timeOut.trim() === '') return null
      const timeIn = parseTime(row.timeIn)
      const timeOut = parseTime(row.timeOut)
      if (timeIn === null || timeOut === null) return null
      const breakMinutes = parseBreak(row.breakMinutes)
      if (breakMinutes === null) return null
      let span = timeOut - timeIn
      if (timeOut === timeIn) return `Row ${index + 1}: time out must be different from time in.`
      if (timeOut < timeIn) span += 24 * 60
      if (breakMinutes > span) return `Row ${index + 1}: the break cannot be longer than the shift.`
      totalMinutes += span - breakMinutes
    }
    if (rows.length === 0) return null
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    return {
      headline: `${(totalMinutes / 60).toFixed(2)} hours`,
      lines: [
        `In hh:mm: ${hours}:${`${minutes}`.padStart(2, '0')}`,
        `Total minutes: ${totalMinutes.toLocaleString('en-US')}`,
        `Entries counted: ${rows.length}`,
      ],
    }
  }, [rows])

  return (
    <ToolLayout slug="time-clock-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="space-y-2">
          <div className="hidden gap-2 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_6rem_5.25rem]">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Time in</span>
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Time out</span>
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">Break (min)</span>
            <span />
          </div>
          {rows.map((row, index) => (
            <div key={row.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_6rem_5.25rem] items-center gap-2">
              <input
                type="text"
                aria-label={`Row ${index + 1} time in`}
                value={row.timeIn}
                onChange={(event) => updateRow(row.id, { timeIn: event.target.value })}
                placeholder="09:00"
                spellCheck={false}
                autoComplete="off"
                className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
              />
              <input
                type="text"
                aria-label={`Row ${index + 1} time out`}
                value={row.timeOut}
                onChange={(event) => updateRow(row.id, { timeOut: event.target.value })}
                placeholder="17:00"
                spellCheck={false}
                autoComplete="off"
                className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
              />
              <input
                type="text"
                aria-label={`Row ${index + 1} break minutes`}
                value={row.breakMinutes}
                onChange={(event) => updateRow(row.id, { breakMinutes: event.target.value })}
                placeholder="0"
                spellCheck={false}
                autoComplete="off"
                className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
              />
              <button
                type="button"
                aria-label={`Remove row ${index + 1}`}
                onClick={() => removeRow(row.id)}
                disabled={rows.length === 1}
                className="min-h-10 rounded-[10px] border border-line px-2 text-xs font-semibold text-muted transition-colors hover:border-danger hover:text-danger disabled:cursor-not-allowed disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          ))}
          <button type="button" onClick={addRow} className={secondaryButton}>
            Add entry
          </button>
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {outcome === null ? (
            <p className="text-sm text-muted">
              Enter a time-in and time-out for at least one row — computed instantly, locally in your browser.
            </p>
          ) : typeof outcome === 'string' ? (
            <p className="text-sm font-semibold text-danger">{outcome}</p>
          ) : (
            <div>
              <p className="text-xl font-extrabold tracking-tight text-ink">{outcome.headline}</p>
              <div className="mt-1 font-mono text-sm leading-relaxed text-ink">
                {outcome.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">
                Times are 24-hour HH:MM. An end time earlier than its start time is treated as an overnight shift.
              </p>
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
