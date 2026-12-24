import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import { secondaryButton } from '../../components/Layout'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type Direction = 'dateToWeek' | 'weekToDate'

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null
}

function longDate(date: Date): string {
  return `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}

function utcKey(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
}

/** ISO-8601 week: the ISO year is the year of the week's Thursday, so year edges resolve correctly. */
function isoWeekOf(date: Date): { week: number; isoYear: number } {
  const thursday = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  thursday.setDate(thursday.getDate() - ((thursday.getDay() + 6) % 7) + 3)
  const isoYear = thursday.getFullYear()
  const jan4 = new Date(isoYear, 0, 4)
  const week1Thursday = new Date(isoYear, 0, 4 - ((jan4.getDay() + 6) % 7) + 3)
  const days = Math.round((utcKey(thursday) - utcKey(week1Thursday)) / 86_400_000)
  return { week: days / 7 + 1, isoYear }
}

function isoWeek1Monday(year: number): Date {
  const jan4 = new Date(year, 0, 4)
  return new Date(year, 0, 4 - ((jan4.getDay() + 6) % 7))
}

function isoWeeksInYear(year: number): number {
  const days = Math.round((utcKey(isoWeek1Monday(year + 1)) - utcKey(isoWeek1Monday(year))) / 86_400_000)
  return days / 7
}

const ISO_NOTE = 'ISO-8601: weeks start on Monday and week 1 is the week containing the first Thursday of the year.'

export default function WeekNumberCalculatorPage() {
  const [direction, setDirection] = useState<Direction>('dateToWeek')
  const [date, setDate] = useState('')
  const [year, setYear] = useState('')
  const [week, setWeek] = useState('')

  function reset(): void {
    setDirection('dateToWeek')
    setDate('')
    setYear('')
    setWeek('')
  }

  const outcome = useMemo((): { headline: string; unit: string; lines: string[] } | string | null => {
    if (direction === 'dateToWeek') {
      if (date.trim() === '') return null
      const parsed = parseIsoDate(date)
      if (!parsed) return null
      const { week, isoYear } = isoWeekOf(parsed)
      const monday = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())
      monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
      const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6)
      return {
        headline: `W ${`${week}`.padStart(2, '0')}`,
        unit: `ISO week of ${isoYear}`,
        lines: [
          `ISO week year: ${isoYear}`,
          `Monday of this week: ${longDate(monday)}`,
          `Sunday of this week: ${longDate(sunday)}`,
        ],
      }
    }
    if (year.trim() === '' || week.trim() === '') return null
    const parsedYear = Number(year)
    const parsedWeek = Number(week.replace(',', '.'))
    if (!Number.isInteger(parsedYear) || parsedYear < 1900 || parsedYear > 2100) {
      return 'Enter a year between 1900 and 2100.'
    }
    if (!Number.isFinite(parsedWeek)) return null
    if (!Number.isInteger(parsedWeek) || parsedWeek < 1 || parsedWeek > isoWeeksInYear(parsedYear)) {
      return `Year ${parsedYear} has ${isoWeeksInYear(parsedYear)} ISO weeks.`
    }
    const monday = isoWeek1Monday(parsedYear)
    monday.setDate(monday.getDate() + (parsedWeek - 1) * 7)
    return {
      headline: longDate(monday),
      unit: `Monday of week ${parsedWeek}`,
      lines: [`ISO week: W ${`${parsedWeek}`.padStart(2, '0')} of ${parsedYear}`, `ISO weeks in ${parsedYear}: ${isoWeeksInYear(parsedYear)}`],
    }
  }, [direction, date, year, week])

  return (
    <ToolLayout slug="week-number-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <SegmentedControl
            label="Direction"
            value={direction}
            onChange={setDirection}
            options={[
              { value: 'dateToWeek', label: 'Date to week' },
              { value: 'weekToDate', label: 'Week to date' },
            ]}
          />
          {direction === 'dateToWeek' ? (
            <TextField label="Date" value={date} onChange={setDate} placeholder="2026-01-01" hint="Format YYYY-MM-DD." />
          ) : (
            <>
              <TextField label="Year" value={year} onChange={setYear} placeholder="2026" hint="Year between 1900 and 2100." />
              <TextField label="Week number" value={week} onChange={setWeek} placeholder="1" />
            </>
          )}
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {outcome === null ? (
            <p className="text-sm text-muted">
              {direction === 'dateToWeek'
                ? 'Enter a date to see its ISO-8601 week number — computed instantly, locally in your browser.'
                : 'Enter a year and a week number to get the Monday of that week — computed instantly, locally in your browser.'}
            </p>
          ) : typeof outcome === 'string' ? (
            <p className="text-sm font-semibold text-danger">{outcome}</p>
          ) : (
            <div>
              <p className="text-xl font-extrabold tracking-tight text-ink">
                {outcome.headline} <span className="text-sm font-semibold text-muted">{outcome.unit}</span>
              </p>
              <div className="mt-1 font-mono text-sm leading-relaxed text-ink">
                {outcome.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">{ISO_NOTE}</p>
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
