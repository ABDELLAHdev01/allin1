import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import { primaryButton } from '../../components/Layout'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type Mode = 'wake-at' | 'sleep-now'

const CYCLE_MINUTES = 90
const FALL_ASLEEP_OFFSET = 15
const CYCLE_COUNTS = [6, 5, 4, 3, 2, 1]

function parseClock(raw: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(raw)
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

function formatClock(totalMinutes: number): string {
  const minutes = ((totalMinutes % 1440) + 1440) % 1440
  const hours24 = Math.floor(minutes / 60)
  const rest = minutes % 60
  const suffix = hours24 < 12 ? 'AM' : 'PM'
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12
  return `${hours12}:${String(rest).padStart(2, '0')} ${suffix}`
}

function cycleLabel(cycles: number): string {
  return cycles === 1 ? '1 cycle' : `${cycles} cycles`
}

function sleepSpan(cycles: number): string {
  return `${((cycles * CYCLE_MINUTES) / 60).toFixed(1)} hr sleep`
}

export default function SleepCalculatorPage() {
  const [mode, setMode] = useState<Mode>('wake-at')
  const [wakeTime, setWakeTime] = useState('')
  const [bedtimeMinutes, setBedtimeMinutes] = useState<number | null>(null)

  function logBedtimeNow(): void {
    const now = new Date()
    setBedtimeMinutes(now.getHours() * 60 + now.getMinutes())
  }

  const wakeMinutes = parseClock(wakeTime)

  const output = useMemo((): { headline: string; lines: string[] } | null => {
    if (mode === 'wake-at') {
      if (wakeMinutes === null) return null
      const lines = CYCLE_COUNTS.map((cycles) => {
        const bedtime = wakeMinutes - (cycles * CYCLE_MINUTES + FALL_ASLEEP_OFFSET)
        const dayNote = bedtime < 0 ? ' (previous day)' : ''
        return `${cycleLabel(cycles)} · ${sleepSpan(cycles)} — in bed by ${formatClock(bedtime)}${dayNote}`
      })
      return { headline: `Bedtime options for waking up at ${formatClock(wakeMinutes)}:`, lines }
    }
    if (bedtimeMinutes === null) return null
    const lines = CYCLE_COUNTS.map((cycles) => {
      const wake = bedtimeMinutes + FALL_ASLEEP_OFFSET + cycles * CYCLE_MINUTES
      const dayNote = wake >= 1440 ? ' (next day)' : ''
      return `${cycleLabel(cycles)} · ${sleepSpan(cycles)} — wake at ${formatClock(wake)}${dayNote}`
    })
    return { headline: `Wake-up options for a bedtime of ${formatClock(bedtimeMinutes)}:`, lines }
  }, [mode, wakeMinutes, bedtimeMinutes])

  return (
    <ToolLayout slug="sleep-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="space-y-4">
          <SegmentedControl<Mode>
            label="Mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'wake-at', label: 'Wake up at' },
              { value: 'sleep-now', label: 'Sleep now' },
            ]}
          />
          {mode === 'wake-at' ? (
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">I want to wake up at</span>
              <input
                type="time"
                aria-label="I want to wake up at"
                value={wakeTime}
                onChange={(event) => setWakeTime(event.target.value)}
                className="min-h-11 w-44 rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent"
              />
            </label>
          ) : (
            <div>
              <button type="button" onClick={logBedtimeNow} className={primaryButton}>
                I’m going to bed now
              </button>
              <p className="mt-1.5 text-xs text-muted">Logs the current time as your bedtime.</p>
            </div>
          )}
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {output === null ? (
            <p className="text-sm text-muted">
              {mode === 'wake-at'
                ? 'Pick a wake-up time to see six bedtime options — computed locally in your browser.'
                : 'Tap the button to log tonight’s bedtime — six wake-up times are computed locally in your browser.'}
            </p>
          ) : (
            <div>
              <p className="text-sm font-semibold text-ink">{output.headline}</p>
              <div className="mt-2 font-mono text-sm leading-relaxed text-ink">
                {output.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">Includes a 15-minute fall-asleep buffer · 90-minute sleep cycles.</p>
            </div>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">Informational only — not medical advice. Sleep needs vary from person to person.</p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
