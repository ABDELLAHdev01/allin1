import CalcTool, { type CalcResult } from '../../components/CalcTool'

function money(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function TipSplitCalculatorPage() {
  return (
    <CalcTool
      slug="tip-split-calculator"
      fields={[
        { key: 'bill', label: 'Bill amount', type: 'number', placeholder: '84.50', width: 'w-36' },
        { key: 'tip', label: 'Tip (%)', type: 'number', placeholder: '18', hint: 'Leave empty for no tip.', width: 'w-32' },
        { key: 'people', label: 'People', type: 'number', placeholder: '4', width: 'w-28' },
      ]}
      sample={{ bill: '84.50', tip: '18', people: '4' }}
      compute={(values, num): CalcResult | null => {
        const bill = num('bill')
        if (!Number.isFinite(bill) || values.bill.trim() === '') return null
        if (bill < 0) throw new Error('The bill cannot be negative.')
        const tipPercent = values.tip.trim() === '' ? 0 : num('tip')
        if (!Number.isFinite(tipPercent) || tipPercent < 0) throw new Error('Enter a tip percentage of zero or more.')
        const peopleRaw = values.people.trim() === '' ? '1' : values.people
        const people = Number(peopleRaw)
        if (!Number.isInteger(people) || people < 1 || people > 999) throw new Error('Split between 1 and 500 people.')
        const tip = (bill * tipPercent) / 100
        const total = bill + tip
        return {
          result: money(total / people),
          unit: 'per person',
          lines: [
            { label: 'Tip amount', value: money(tip) },
            { label: 'Total with tip', value: money(total) },
            { label: 'Each pays of the tip', value: money(tip / people) },
          ],
          note: `Splitting ${money(total)} across ${people} ${people === 1 ? 'person' : 'people'}.`,
        }
      }}
    />
  )
}
