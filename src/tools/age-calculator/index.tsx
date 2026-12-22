import CalcTool, { type CalcResult } from '../../components/CalcTool'

function parseDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

function sortKey(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
}

function difference(from: Date, to: Date): { years: number; months: number; days: number; totalDays: number } {
  if (sortKey(from) > sortKey(to)) throw new Error('The end date must be on or after the start date.')
  let years = to.getFullYear() - from.getFullYear()
  let months = to.getMonth() - from.getMonth()
  let days = to.getDate() - from.getDate()
  if (days < 0) {
    months -= 1
    days += new Date(to.getFullYear(), to.getMonth(), 0).getDate()
  }
  if (months < 0) {
    years -= 1
    months += 12
  }
  const totalDays = Math.round((sortKey(to) - sortKey(from)) / 86_400_000)
  return { years, months, days, totalDays }
}

function todayIso(): string {
  const now = new Date()
  const month = `${now.getMonth() + 1}`.padStart(2, '0')
  const day = `${now.getDate()}`.padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export default function AgeCalculatorPage() {
  return (
    <CalcTool
      slug="age-calculator"
      fields={[
        { key: 'dob', label: 'Date of birth', type: 'date', width: 'w-44' },
        { key: 'asOf', label: 'Age at date', type: 'date', hint: 'Leave empty to use today.', width: 'w-44' },
      ]}
      sample={{ dob: '1990-06-15' }}
      compute={(values): CalcResult | null => {
        const dob = values.dob ? parseDate(values.dob) : null
        if (!dob) return null
        const asOf = values.asOf ? parseDate(values.asOf) : parseDate(todayIso())
        if (!asOf) return null
        const { years, months, days, totalDays } = difference(dob, asOf)
        return {
          result: `${years} years, ${months} months, ${days} days`,
          lines: [
            { label: 'Total months', value: `${years * 12 + months}` },
            { label: 'Total weeks', value: `${Math.floor(totalDays / 7)}` },
            { label: 'Total days', value: `${totalDays.toLocaleString('en-US')}` },
            { label: 'Total hours', value: `${(totalDays * 24).toLocaleString('en-US')}` },
          ],
          note: 'Calendar arithmetic handles leap years and unequal month lengths exactly.',
        }
      }}
    />
  )
}
