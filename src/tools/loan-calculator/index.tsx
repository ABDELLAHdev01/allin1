import CalcTool, { type CalcResult } from '../../components/CalcTool'

function money(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function LoanCalculatorPage() {
  return (
    <CalcTool
      slug="loan-calculator"
      fields={[
        { key: 'amount', label: 'Loan amount', type: 'number', placeholder: '250000', width: 'w-40' },
        { key: 'rate', label: 'Annual interest rate (%)', type: 'number', placeholder: '6.5', hint: 'Nominal yearly rate.', width: 'w-40' },
        { key: 'years', label: 'Term (years)', type: 'number', placeholder: '30', width: 'w-36' },
      ]}
      sample={{ amount: '250000', rate: '6.5', years: '30' }}
      compute={(values, num): CalcResult | null => {
        const amount = num('amount')
        const rate = num('rate')
        const years = num('years')
        if (!Number.isFinite(amount) || !Number.isFinite(years) || values.rate.trim() === '') return null
        if (amount <= 0) throw new Error('Enter a loan amount above zero.')
        if (rate < 0) throw new Error('The interest rate cannot be negative.')
        if (years <= 0 || years > 100) throw new Error('The term must be between 1 and 100 years.')
        const months = Math.round(years * 12)
        const monthlyRate = rate / 100 / 12
        const payment =
          monthlyRate === 0 ? amount / months : (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
        const total = payment * months
        return {
          result: money(payment),
          unit: 'per month',
          lines: [
            { label: 'Total interest', value: money(total - amount) },
            { label: 'Total repaid', value: money(total) },
            { label: 'Number of payments', value: `${months}` },
          ],
          note: 'Standard amortization: equal monthly payments, interest compounded monthly.',
        }
      }}
    />
  )
}
