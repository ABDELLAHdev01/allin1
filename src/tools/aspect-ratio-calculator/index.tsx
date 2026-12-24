import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

const COMMON_RATIOS: { name: string; ratio: number }[] = [
  { name: '16:9', ratio: 16 / 9 },
  { name: '4:3', ratio: 4 / 3 },
  { name: '1:1', ratio: 1 },
  { name: '21:9', ratio: 21 / 9 },
  { name: '3:2', ratio: 3 / 2 },
]

function gcd(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) {
    const remainder = x % y
    x = y
    y = remainder
  }
  return x
}

function parsePositive(raw: string): number | null {
  const value = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || !Number.isFinite(value) || value <= 0) return null
  return value
}

export default function AspectRatioCalculatorPage() {
  const [width, setWidth] = useState('1920')
  const [height, setHeight] = useState('1080')

  const result = useMemo(() => {
    const w = parsePositive(width)
    const h = parsePositive(height)
    if (w === null || h === null) return null
    // Scale decimals up to integers so gcd can reduce any ratio exactly.
    const scaledWidth = Math.round(w * 1_000_000)
    const scaledHeight = Math.round(h * 1_000_000)
    if (scaledWidth === 0 || scaledHeight === 0) return null
    const divisor = gcd(scaledWidth, scaledHeight)
    const actual = w / h
    const match = COMMON_RATIOS.find((entry) => Math.abs(actual - entry.ratio) / entry.ratio <= 0.005)
    return {
      summary: `${w} × ${h} is ${scaledWidth / divisor}:${scaledHeight / divisor}`,
      match: `Common match: ${match ? match.name : '—'}`,
    }
  }, [width, height])

  return (
    <ToolLayout slug="aspect-ratio-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Width" value={width} onChange={setWidth} placeholder="1920" />
          <TextField label="Height" value={height} onChange={setHeight} placeholder="1080" />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {result === null ? (
            <p className="text-sm text-muted">Enter dimensions to simplify the ratio — calculated locally in your browser.</p>
          ) : (
            <div className="font-mono text-sm leading-relaxed text-ink">
              <p>{result.summary}</p>
              <p>{result.match}</p>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  )
}
