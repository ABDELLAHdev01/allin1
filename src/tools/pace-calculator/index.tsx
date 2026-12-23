import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import { secondaryButton } from '../../components/Layout'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type Mode = 'time' | 'pace'
type Unit = 'km' | 'mi'

const KM_PER_MILE = 1.609344

function parseNonNegative(raw: string): number | null {
  if (raw.trim() === '') return null
  const value = Number(raw.replace(',', '.'))
  return Number.isFinite(value) && value >= 0 ? value : null
}

function pad2(value: number): string {
  return `${value}`.padStart(2, '0')
}

/** Whole-second clock format: h:mm:ss over an hour, otherwise m:ss. */
function clockLabel(totalSeconds: number): string {
  const seconds = Math.round(totalSeconds)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  if (hours > 0) return `${hours}:${pad2(minutes)}:${pad2(secs)}`
  return `${minutes}:${pad2(secs)}`
}

function paceLabel(totalSeconds: number): string {
  const seconds = Math.round(totalSeconds)
  return `${Math.floor(seconds / 60)}:${pad2(seconds % 60)}`
}

function speedLabel(kmh: number): string {
  return `${kmh.toFixed(2)} km/h (${(kmh / KM_PER_MILE).toFixed(2)} mph)`
}

export default function PaceCalculatorPage() {
  const [mode, setMode] = useState<Mode>('time')
  const [unit, setUnit] = useState<Unit>('km')
  const [distance, setDistance] = useState('')
  const [hours, setHours] = useState('')
  const [minutes, setMinutes] = useState('')
  const [seconds, setSeconds] = useState('')
  const [paceMinutes, setPaceMinutes] = useState('')
  const [paceSeconds, setPaceSeconds] = useState('')

  function reset(): void {
    setMode('time')
    setUnit('km')
    setDistance('')
    setHours('')
    setMinutes('')
    setSeconds('')
    setPaceMinutes('')
    setPaceSeconds('')
  }

  const outcome = useMemo((): { headline: string; unit: string; lines: string[] } | string | null => {
    const distanceValue = parseNonNegative(distance)
    if (distanceValue === null) return null
    if (distanceValue <= 0) return 'Enter a distance above zero.'
    const distanceKm = unit === 'km' ? distanceValue : distanceValue * KM_PER_MILE
    const distanceMi = distanceKm / KM_PER_MILE

    if (mode === 'time') {
      if (hours.trim() === '' && minutes.trim() === '' && seconds.trim() === '') return null
      const h = hours.trim() === '' ? 0 : parseNonNegative(hours)
      const m = minutes.trim() === '' ? 0 : parseNonNegative(minutes)
      const s = seconds.trim() === '' ? 0 : parseNonNegative(seconds)
      if (h === null || m === null || s === null) return null
      const totalSeconds = h * 3600 + m * 60 + s
      if (totalSeconds <= 0) return 'Enter a finish time above zero.'
      return {
        headline: paceLabel(unit === 'km' ? totalSeconds / distanceKm : totalSeconds / distanceMi),
        unit: `per ${unit}`,
        lines: [
          `Pace per km: ${paceLabel(totalSeconds / distanceKm)} /km`,
          `Pace per mile: ${paceLabel(totalSeconds / distanceMi)} /mi`,
          `Speed: ${speedLabel(distanceKm / (totalSeconds / 3600))}`,
          `Finish time: ${clockLabel(totalSeconds)}`,
        ],
      }
    }

    if (paceMinutes.trim() === '' && paceSeconds.trim() === '') return null
    const pm = paceMinutes.trim() === '' ? 0 : parseNonNegative(paceMinutes)
    const ps = paceSeconds.trim() === '' ? 0 : parseNonNegative(paceSeconds)
    if (pm === null || ps === null) return null
    const paceTotalSeconds = pm * 60 + ps
    if (paceTotalSeconds <= 0) return 'Enter a target pace above zero.'
    const finishSeconds = paceTotalSeconds * (unit === 'km' ? distanceKm : distanceMi)
    return {
      headline: clockLabel(finishSeconds),
      unit: 'finish time',
      lines: [
        `Distance: ${distanceValue.toLocaleString('en-US')} ${unit}`,
        `Pace: ${paceLabel(paceTotalSeconds)} /${unit}`,
        `Speed: ${speedLabel(3600 / paceTotalSeconds)}`,
      ],
    }
  }, [distance, hours, minutes, mode, paceMinutes, paceSeconds, seconds, unit])

  return (
    <ToolLayout slug="pace-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <SegmentedControl
            label="Mode"
            value={mode}
            onChange={setMode}
            options={[
              { value: 'time', label: 'Time & distance' },
              { value: 'pace', label: 'Pace & distance' },
            ]}
          />
          <SegmentedControl
            label="Distance unit"
            value={unit}
            onChange={setUnit}
            options={[
              { value: 'km', label: 'km' },
              { value: 'mi', label: 'mi' },
            ]}
          />
          <TextField label="Distance" value={distance} onChange={setDistance} placeholder="10" hint={`In ${unit === 'km' ? 'kilometers' : 'miles'}.`} />
          {mode === 'time' ? (
            <>
              <TextField label="Hours" value={hours} onChange={setHours} placeholder="0" />
              <TextField label="Minutes" value={minutes} onChange={setMinutes} placeholder="50" />
              <TextField label="Seconds" value={seconds} onChange={setSeconds} placeholder="0" />
            </>
          ) : (
            <>
              <TextField label="Pace (minutes)" value={paceMinutes} onChange={setPaceMinutes} placeholder="5" hint={`Minutes per ${unit}.`} />
              <TextField label="Pace (seconds)" value={paceSeconds} onChange={setPaceSeconds} placeholder="0" hint={`Seconds per ${unit}.`} />
            </>
          )}
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {outcome === null ? (
            <p className="text-sm text-muted">
              {mode === 'time'
                ? 'Enter a distance and a finish time to get your pace — computed instantly, locally in your browser.'
                : 'Enter a distance and a target pace to get your finish time — computed instantly, locally in your browser.'}
            </p>
          ) : typeof outcome === 'string' ? (
            <p className="text-sm font-semibold text-danger">{outcome}</p>
          ) : (
            <div>
              <p className="text-xl font-extrabold tracking-tight text-ink">
                {outcome.headline} <span className="text-sm font-semibold text-muted">{outcome.unit}</span>
              </p>
              <div className="mt-1 font-mono text-sm leading-relaxed text-ink">
                {outcome.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">
                Pace is an even split of the distance. 1 mile = 1.609344 km, so paces and speeds convert exactly.
              </p>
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
