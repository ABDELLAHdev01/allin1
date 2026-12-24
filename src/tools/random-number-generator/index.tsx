import { useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { Dices } from 'lucide-react'

function randomInts(min: number, max: number, count: number, unique: boolean): number[] | string {
  const span = max - min + 1
  if (unique && count > span) return 'Range is too small for that many unique numbers'
  const cryptoObj = globalThis.crypto
  const results: number[] = []
  const seen = new Set<number>()
  let guard = 0
  while (results.length < count && guard < 2_000_000) {
    guard += 1
    const random = cryptoObj.getRandomValues(new Uint32Array(1))[0]
    const value = min + (random % span)
    if (unique && seen.has(value)) continue
    seen.add(value)
    results.push(value)
  }
  return results
}

export default function RandomNumberGeneratorPage() {
  const [min, setMin] = useState('1')
  const [max, setMax] = useState('100')
  const [count, setCount] = useState('1')
  const [unique, setUnique] = useState(false)
  const [output, setOutput] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function generate() {
    setError(null)
    const minNum = Number(min.replace(',', '.'))
    const maxNum = Number(max.replace(',', '.'))
    const countNum = Number(count.replace(',', '.'))
    if (min.trim() === '' || !Number.isInteger(minNum)) { setError('Enter an integer minimum.'); return }
    if (max.trim() === '' || !Number.isInteger(maxNum)) { setError('Enter an integer maximum.'); return }
    if (count.trim() === '' || !Number.isInteger(countNum)) { setError('Enter an integer amount of numbers.'); return }
    if (minNum > maxNum) { setError('The minimum cannot exceed the maximum.'); return }
    if (countNum < 1 || countNum > 1000) { setError('Generate between 1 and 100 numbers.'); return }
    const span = maxNum - minNum + 1
    if (span > 4_294_967_296) { setError('The range is too wide for one draw.'); return }
    const uniqueOn = unique && countNum > 1
    const results = randomInts(minNum, maxNum, countNum, uniqueOn)
    if (typeof results === 'string') { setError(results); return }
    setOutput(results.join(', '))
  }

  return (
    <ToolLayout slug="random-number-generator">
      <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="space-y-1.5">
            <span className="block text-sm font-semibold">Minimum</span>
            <input aria-label="Minimum" inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value)} className="min-h-10 w-full rounded-[10px] border border-line bg-surface px-3 text-sm text-ink" />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-semibold">Maximum</span>
            <input aria-label="Maximum" inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} className="min-h-10 w-full rounded-[10px] border border-line bg-surface px-3 text-sm text-ink" />
          </label>
          <label className="space-y-1.5">
            <span className="block text-sm font-semibold">How many</span>
            <input aria-label="How many" inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value)} className="min-h-10 w-full rounded-[10px] border border-line bg-surface px-3 text-sm text-ink" />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-muted">
          <input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} className="h-4 w-4" />
          No repeats (unique numbers)
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={generate} className={primaryButton}>
            <Dices className="h-4 w-4" aria-hidden /> Generate random numbers
          </button>
          <button
            type="button"
            onClick={() => { setOutput(null); setError(null) }}
            className={secondaryButton}
          >
            Reset
          </button>
        </div>
        {error ? (
          <p role="alert" className="text-sm font-semibold text-danger">{error}</p>
        ) : null}
        <div data-result aria-live="polite" className="rounded-[10px] border border-line bg-soft p-4 text-sm font-semibold text-accent">
          {output ?? 'Pick your range and press generate'}
        </div>
      </div>
    </ToolLayout>
  )
}
