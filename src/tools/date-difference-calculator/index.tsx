import CalcTool, { type CalcResult } from '../../components/CalcTool'

function parseDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

function sortKey(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
}

export default function DateDifferenceCalculatorPage() {
  return (
    <CalcTool
      slug="date-difference-calculator"
      fields={[
        { key: 'start', label: 'Start date', type: 'date', width: 'w-44' },
        { key: 'end', label: 'End date', type: 'date', width: 'w-44' },
      ]}
      sample={{ start: '2025-01-01', end: '2026-12-31' }}
      compute={(values): CalcResult | null => {
        const start = values.start ? parseDate(values.start) : null
        const end = values.end ? parseDate(values.end) : null
        if (!start || !end) return null
        const totalDays = Math.round((sortKey(end) - sortKey(start)) / 86_400_000)
        if (totalDays < 0) throw new Error('The end date must be on or after the start date.')
        let workingDays = 0
        for (let offset = 1; offset <= totalDays; offset += 1) {
          const weekday = new Date(sortKey(start) + offset * 86_400_000).getUTCDay()
          if (weekday !== 0 && weekday !== 6) workingDays += 1
        }
        return {
          result: `${totalDays.toLocaleString('en-US')} days`,
          lines: [
            { label: 'In weeks', value: `${Math.floor(totalDays / 7)} weeks ${totalDays % 7} days` },
            { label: 'In months (average)', value: `${+(totalDays / 30.436875).toFixed(2)}` },
            { label: 'Working days (Mon-Fri)', value: `${workingDays.toLocaleString('en-US')}` },
            { label: 'In hours', value: `${(totalDays * 24).toLocaleString('en-US')}` },
          ],
          note: 'Working days count Monday to Friday and skip weekend days.',
        }
      }}
    />
  )
}
