import CalcTool, { type CalcResult } from '../../components/CalcTool'

function money(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function DiscountCalculatorPage() {
  return (
    <CalcTool
      slug="discount-calculator"
      fields={[
        { key: 'price', label: 'Original price', type: 'number', placeholder: '129.99', width: 'w-36' },
        { key: 'discount', label: 'Discount (%)', type: 'number', placeholder: '25', width: 'w-32' },
        { key: 'tax', label: 'Sales tax (%)', type: 'number', placeholder: '0', hint: 'Optional, applied after the discount.', width: 'w-36' },
      ]}
      sample={{ price: '129.99', discount: '30' }}
      compute={(values, num): CalcResult | null => {
        if (values.price.trim() === '' || values.discount.trim() === '') return null
        const price = num('price')
        const discount = num('discount')
        if (!Number.isFinite(price) || !Number.isFinite(discount)) return null
        if (price < 0) throw new Error('The price cannot be negative.')
        if (discount < 0 || discount > 100) throw new Error('The discount must be between 0 and 100 percent.')
        const tax = values.tax.trim() === '' ? 0 : num('tax')
        if (!Number.isFinite(tax) || tax < 0) throw new Error('The tax rate cannot be negative.')
        const saved = (price * discount) / 100
        const discounted = price - saved
        const withTax = discounted * (1 + tax / 100)
        return {
          result: money(withTax),
          unit: 'final price',
          lines: [
            { label: 'You save', value: money(saved) },
            { label: 'Price after discount', value: money(discounted) },
            ...(tax > 0 ? [{ label: 'Tax added', value: money(withTax - discounted) }] : []),
          ],
          note: tax > 0 ? 'Tax applies to the discounted price.' : 'Add a tax rate to see the checkout total.',
        }
      }}
    />
  )
}
