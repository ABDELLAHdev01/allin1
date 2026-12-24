import CalcTool, { type CalcResult } from '../../components/CalcTool'

export default function PercentageCalculatorPage() {
  return (
    <CalcTool
      slug="percentage-calculator"
      fields={[
        { key: 'x', label: 'Number (X)', type: 'number', placeholder: '15', width: 'w-36' },
        { key: 'y', label: 'Of value (Y)', type: 'number', placeholder: '240', width: 'w-36' },
      ]}
      sample={{ x: '15', y: '240' }}
      compute={(values, num): CalcResult | null => {
        const x = num('x')
        const y = num('y')
        if (values.x.trim() === '' || values.y.trim() === '' || !Number.isFinite(x) || !Number.isFinite(y)) return null
        const share = (x / 100) * y
        const shareOfY = y === 0 ? Number.NaN : (x / y) * 100
        const change = x === 0 ? Number.NaN : ((y - x) / Math.abs(x)) * 100
        return {
          result: `${Number.isFinite(share) ? +share.toFixed(4) : 0}`,
          unit: `${x}% of ${y}`,
          lines: [
            ...(Number.isFinite(shareOfY) ? [{ label: `${x} is what % of ${y}`, value: `${+shareOfY.toFixed(4)}%` }] : []),
            ...(Number.isFinite(change) ? [{ label: 'Change from X to Y', value: `${+change.toFixed(4)}%` }] : []),
            ...(y !== 0 ? [{ label: 'Ratio X:Y', value: `${+(x / y).toFixed(4)}` }] : []),
          ],
          note: 'Answers for the three most common percentage questions at once.',
        }
      }}
    />
  )
}
