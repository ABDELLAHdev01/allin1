import { useState } from 'react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

const ZONES: string[] = [
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Tokyo',
  'Australia/Sydney',
]

const WALL_PATTERN = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/

/** Offset of a zone at a given instant, in minutes east of UTC (DST-correct via Intl). */
function zoneOffsetMinutes(zone: string, instant: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(instant)
  const lookup = new Map(parts.map((part) => [part.type, part.value] as const))
  const wallAsUtc = Date.UTC(
    Number(lookup.get('year')),
    Number(lookup.get('month')) - 1,
    Number(lookup.get('day')),
    Number(lookup.get('hour')),
    Number(lookup.get('minute')),
    Number(lookup.get('second')),
  )
  return (wallAsUtc - instant.getTime()) / 60_000
}

/** Read the entered wall-clock as being in the zone: two offset passes settle DST edges. */
function instantForWallTime(wallMs: number, zone: string): Date {
  const firstPass = wallMs - zoneOffsetMinutes(zone, new Date(wallMs)) * 60_000
  const secondPass = wallMs - zoneOffsetMinutes(zone, new Date(firstPass)) * 60_000
  return new Date(secondPass)
}

function formatTime(zone: string, instant: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(instant)
}

function parseDateTimeLocal(value: string): number | null {
  const match = WALL_PATTERN.exec(value)
  if (match === null) return null
  const [, year, month, day, hour, minute, second] = match
  const ms = Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second ?? '0'))
  const check = new Date(ms)
  if (
    check.getUTCFullYear() !== Number(year) ||
    check.getUTCMonth() + 1 !== Number(month) ||
    check.getUTCDate() !== Number(day) ||
    check.getUTCHours() !== Number(hour) ||
    check.getUTCMinutes() !== Number(minute)
  ) {
    return null
  }
  return ms
}

export default function TimeZoneConverterPage() {
  const [dateTime, setDateTime] = useState('2025-06-15T12:00')
  const [fromZone, setFromZone] = useState('UTC')
  const [toZone, setToZone] = useState('America/New_York')

  const wallMs = parseDateTimeLocal(dateTime)
  const instant = wallMs !== null ? instantForWallTime(wallMs, fromZone) : null
  const converted = instant !== null
    ? `${formatTime(fromZone, instant)} ${fromZone} = ${formatTime(toZone, instant)} ${toZone}`
    : null

  return (
    <ToolLayout slug="time-zone-converter" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Date &amp; time</span>
            <input
              type="datetime-local"
              aria-label="Date & time"
              value={dateTime}
              onChange={(event) => setDateTime(event.target.value)}
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">From time zone</span>
            <select
              aria-label="From time zone"
              value={fromZone}
              onChange={(event) => setFromZone(event.target.value)}
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent"
            >
              {ZONES.map((zone) => (
                <option key={zone} value={zone}>{zone}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">To time zone</span>
            <select
              aria-label="To time zone"
              value={toZone}
              onChange={(event) => setToZone(event.target.value)}
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent"
            >
              {ZONES.map((zone) => (
                <option key={zone} value={zone}>{zone}</option>
              ))}
            </select>
          </label>
        </div>

        <div data-result="" aria-live="polite" className="mt-5 rounded-[10px] border border-line bg-soft p-4">
          {converted === null ? (
            <p className="text-sm text-muted">Times are converted locally using the Intl API.</p>
          ) : (
            <p className="break-words text-sm font-semibold text-ink">{converted}</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
