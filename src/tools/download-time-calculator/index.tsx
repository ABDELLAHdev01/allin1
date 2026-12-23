import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import { secondaryButton } from '../../components/Layout'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type SizeUnit = 'mb' | 'gb'

function money(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function parseNonNegative(raw: string): number | null {
  const value = Number(raw.replace(',', '.'))
  if (raw.trim() === '' || !Number.isFinite(value) || value < 0) return null
  return value
}

function durationLabel(totalSeconds: number): string {
  if (totalSeconds < 60) return `${totalSeconds.toLocaleString('en-US', { maximumFractionDigits: 1 })} sec`
  const whole = Math.round(totalSeconds)
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor((whole % 3600) / 60)
  const seconds = whole % 60
  if (hours > 0) return `${hours} hr ${minutes} min ${seconds} sec`
  return `${minutes} min ${seconds} sec`
}

// Decimal units, matching how file sizes are advertised by stores and browsers.
const BYTES_PER_UNIT: Record<SizeUnit, number> = { mb: 1_000_000, gb: 1_000_000_000 }

export default function DownloadTimeCalculatorPage() {
  const [size, setSize] = useState('')
  const [sizeUnit, setSizeUnit] = useState<SizeUnit>('mb')
  const [speed, setSpeed] = useState('')

  function reset(): void {
    setSize('')
    setSizeUnit('mb')
    setSpeed('')
  }

  const lines = useMemo((): string[] | string | null => {
    const fileSize = parseNonNegative(size)
    const speedMbps = parseNonNegative(speed)
    if (fileSize === null || speedMbps === null) return null
    if (fileSize <= 0) return 'Enter a file size above zero.'
    if (speedMbps <= 0) return 'Enter a connection speed above zero.'
    const seconds = (fileSize * BYTES_PER_UNIT[sizeUnit] * 8) / (speedMbps * 1_000_000)
    return [
      `Download time: ${durationLabel(seconds)}`,
      `Exact: ${money(seconds)} seconds`,
      `Basis: ${fileSize.toLocaleString('en-US')} ${sizeUnit.toUpperCase()} at ${speedMbps.toLocaleString('en-US')} Mbps.`,
    ]
  }, [size, sizeUnit, speed])

  return (
    <ToolLayout slug="download-time-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="File size" value={size} onChange={setSize} placeholder="800" />
          <SegmentedControl
            label="Size unit"
            value={sizeUnit}
            onChange={setSizeUnit}
            options={[
              { value: 'mb', label: 'MB' },
              { value: 'gb', label: 'GB' },
            ]}
          />
          <TextField label="Connection speed" value={speed} onChange={setSpeed} placeholder="100" hint="Megabits per second (Mbps)." />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {lines === null ? (
            <p className="text-sm text-muted">
              Enter a file size and connection speed to estimate the wait — computed instantly, locally in your browser.
            </p>
          ) : typeof lines === 'string' ? (
            <p className="text-sm font-semibold text-danger">{lines}</p>
          ) : (
            <div className="font-mono text-sm leading-relaxed text-ink">
              {lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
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
