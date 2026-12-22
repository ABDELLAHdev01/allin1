import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

type Phase = 'idle' | 'running' | 'paused' | 'done'

const MAX_HOURS = 99
const MAX_MINUTES = 59
const MAX_SECONDS = 59

const PRESETS = [
  { label: '1 min', minutes: 1 },
  { label: '3 min', minutes: 3 },
  { label: '5 min', minutes: 5 },
  { label: '10 min', minutes: 10 },
  { label: '25 min', minutes: 25 },
]

function clampPart(raw: string, max: number): string {
  const digits = raw.replace(/\D/g, '')
  if (digits === '') return ''
  return String(Math.min(Number.parseInt(digits, 10), max))
}

function partToCount(raw: string, max: number): number {
  const parsed = Number.parseInt(raw, 10)
  return Number.isInteger(parsed) ? Math.min(Math.max(parsed, 0), max) : 0
}

function pad(value: number): string {
  return value.toString().padStart(2, '0')
}

function formatClock(durationMs: number): string {
  const total = Math.max(0, Math.ceil(durationMs / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return hours === 0 ? `${pad(minutes)}:${pad(seconds)}` : `${hours}:${pad(minutes)}:${pad(seconds)}`
}

export default function CountdownTimerPage() {
  const [hours, setHours] = useState('0')
  const [minutes, setMinutes] = useState('0')
  const [seconds, setSeconds] = useState('0')
  const [phase, setPhase] = useState<Phase>('idle')
  const [remainingMs, setRemainingMs] = useState(0)
  const [endTs, setEndTs] = useState<number | null>(null)
  const endTsRef = useRef<number | null>(null)
  const frameRef = useRef<number | null>(null)
  const audioRef = useRef<AudioContext | null>(null)

  const totalMs =
    (partToCount(hours, MAX_HOURS) * 3600 + partToCount(minutes, MAX_MINUTES) * 60 + partToCount(seconds, MAX_SECONDS)) * 1000
  const displayMs = phase === 'idle' ? totalMs : Math.max(0, remainingMs)
  const progressPct = totalMs > 0 ? Math.min(100, Math.max(0, ((totalMs - displayMs) / totalMs) * 100)) : 0
  const startLabel = phase === 'running' ? 'Pause' : phase === 'paused' ? 'Resume' : 'Start'
  const startDisabled = (phase === 'idle' || phase === 'done') && totalMs === 0

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
      const context = audioRef.current
      if (context !== null) void context.close().catch(() => undefined)
    },
    [],
  )

  function tick(): void {
    const end = endTsRef.current
    if (end === null) return
    const remaining = end - Date.now()
    if (remaining <= 0) {
      frameRef.current = null
      setRemainingMs(0)
      setPhase('done')
      playTimeUpBlips()
      return
    }
    setRemainingMs(remaining)
    frameRef.current = requestAnimationFrame(tick)
  }

  function playTimeUpBlips(): void {
    const context = audioRef.current
    if (context === null) return
    try {
      const start = context.currentTime + 0.05
      for (const offset of [0, 0.35]) {
        const oscillator = context.createOscillator()
        const gain = context.createGain()
        oscillator.type = 'square'
        oscillator.frequency.value = 880
        gain.gain.setValueAtTime(0.0001, start + offset)
        gain.gain.exponentialRampToValueAtTime(0.1, start + offset + 0.01)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.15)
        oscillator.connect(gain)
        gain.connect(context.destination)
        oscillator.start(start + offset)
        oscillator.stop(start + offset + 0.16)
      }
    } catch {
      // Audio output can be blocked; the visual "Time is up!" is enough.
    }
  }

  /** Called from the Start click handler so the AudioContext exists inside a user gesture. */
  function ensureAudioContext(): void {
    if (audioRef.current !== null) return
    try {
      const context = new AudioContext()
      if (context.state === 'suspended') void context.resume().catch(() => undefined)
      audioRef.current = context
    } catch {
      // Web Audio unavailable; the timer still runs, just silent.
    }
  }

  function toggleRun(): void {
    if (phase === 'running') {
      const end = endTsRef.current
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current)
        frameRef.current = null
      }
      endTsRef.current = null
      const remaining = end !== null ? Math.max(0, end - Date.now()) : 0
      if (remaining <= 0) {
        setRemainingMs(0)
        setPhase('done')
        playTimeUpBlips()
      } else {
        setRemainingMs(remaining)
        setPhase('paused')
      }
      return
    }
    ensureAudioContext()
    const durationMs = phase === 'paused' ? Math.max(0, remainingMs) : totalMs
    if (durationMs <= 0) return
    const end = Date.now() + durationMs
    endTsRef.current = end
    setEndTs(end)
    setRemainingMs(durationMs)
    setPhase('running')
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(tick)
  }

  function resetTimer(): void {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
    endTsRef.current = null
    setEndTs(null)
    setRemainingMs(totalMs)
    setPhase('idle')
  }

  function applyPreset(totalMinutes: number): void {
    setHours('0')
    setMinutes(String(totalMinutes))
    setSeconds('0')
  }

  return (
    <ToolLayout slug="countdown-timer" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField label="Hours" value={hours} onChange={(value) => setHours(clampPart(value, MAX_HOURS))} hint="0–99" />
          <TextField label="Minutes" value={minutes} onChange={(value) => setMinutes(clampPart(value, MAX_MINUTES))} hint="0–59" />
          <TextField label="Seconds" value={seconds} onChange={(value) => setSeconds(clampPart(value, MAX_SECONDS))} hint="0–59" />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((preset) => (
            <button key={preset.label} type="button" onClick={() => applyPreset(preset.minutes)} className={secondaryButton}>
              {preset.label}
            </button>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p aria-live="polite" className="font-mono text-[clamp(3rem,10vw,5rem)] font-extrabold leading-none tabular-nums tracking-tight text-ink">
            {formatClock(displayMs)}
          </p>
        </div>

        <div
          role="progressbar"
          aria-label="Countdown progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progressPct)}
          className="mt-5 h-2 w-full overflow-hidden rounded-full bg-tint"
        >
          <div className="h-full rounded-full bg-accent" style={{ width: `${progressPct}%` }} aria-hidden="true" />
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={toggleRun} disabled={startDisabled} className={primaryButton}>
            {phase === 'running' ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {startLabel}
          </button>
          <button type="button" onClick={resetTimer} disabled={phase === 'idle'} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result role={phase === 'done' ? 'status' : undefined} className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-center text-sm">
          {phase === 'done' ? (
            <p className="font-semibold text-accent">Time is up!</p>
          ) : phase === 'idle' ? (
            <p className="text-muted">Set hours, minutes and seconds above, then press Start.</p>
          ) : endTs !== null ? (
            <p className="font-semibold text-ink">Ends at {new Date(endTs).toLocaleTimeString()}</p>
          ) : null}
        </div>

        <p className="mt-4 text-center text-xs text-muted">Everything runs locally in your browser — nothing is sent or stored.</p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
