import { useEffect, useRef, useState } from 'react'
import { Flag, Play, RotateCcw, Square } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

type Phase = 'idle' | 'running' | 'paused'

interface Lap {
  index: number
  splitMs: number
  totalMs: number
}

function pad(value: number): string {
  return value.toString().padStart(2, '0')
}

/** m:ss.cc — gains an hours segment past one hour. */
function formatElapsed(ms: number): string {
  const clamped = Math.max(0, ms)
  const hundredths = Math.floor(clamped / 10) % 100
  const wholeSeconds = Math.floor(clamped / 1000)
  const core = `${pad(Math.floor(wholeSeconds / 60) % 60)}:${pad(wholeSeconds % 60)}.${pad(hundredths)}`
  const hours = Math.floor(wholeSeconds / 3600)
  return hours === 0 ? core : `${hours}:${core}`
}

export default function StopwatchPage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [elapsedMs, setElapsedMs] = useState(0)
  const [laps, setLaps] = useState<Lap[]>([])
  const elapsedRef = useRef(0)
  const segmentStartRef = useRef(0)
  const frameRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    },
    [],
  )

  function runTotal(): number {
    return elapsedRef.current + (performance.now() - segmentStartRef.current)
  }

  function tick(): void {
    setElapsedMs(runTotal())
    frameRef.current = requestAnimationFrame(tick)
  }

  function start(): void {
    segmentStartRef.current = performance.now()
    setPhase('running')
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(tick)
  }

  function stop(): void {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
    const total = runTotal()
    elapsedRef.current = total
    setElapsedMs(total)
    setPhase('paused')
  }

  function lap(): void {
    if (phase !== 'running') return
    const total = runTotal()
    const previousTotal = laps.length === 0 ? 0 : laps[laps.length - 1].totalMs
    setLaps((current) => [...current, { index: current.length + 1, splitMs: total - previousTotal, totalMs: total }])
  }

  function reset(): void {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
    elapsedRef.current = 0
    setElapsedMs(0)
    setLaps([])
    setPhase('idle')
  }

  return (
    <ToolLayout slug="stopwatch" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="mt-2 text-center">
          <p className="font-mono text-[clamp(3rem,12vw,6rem)] font-extrabold leading-none tabular-nums tracking-tight text-ink">
            {formatElapsed(elapsedMs)}
          </p>
          <p className="mt-2 text-xs text-muted">Measured with performance.now() — high-resolution timing, hundredths shown.</p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={phase === 'running' ? stop : start} className={primaryButton}>
            {phase === 'running' ? <Square size={15} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            {phase === 'running' ? 'Stop' : 'Start'}
          </button>
          <button type="button" onClick={lap} disabled={phase !== 'running'} className={secondaryButton}>
            <Flag size={15} aria-hidden="true" /> Lap
          </button>
          <button type="button" onClick={reset} disabled={phase === 'idle'} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result className="mt-4">
          {laps.length > 0 ? (
            <ul className="overflow-hidden rounded-[10px] border border-line bg-soft">
              {[...laps].reverse().map((lap) => (
                <li key={lap.index} className="flex items-center justify-between border-b border-line px-4 py-2.5 font-mono text-sm text-ink last:border-b-0">
                  <span className="font-semibold text-muted">Lap {lap.index}</span>
                  <span className="tabular-nums">
                    +{formatElapsed(lap.splitMs)}
                    <span className="ml-4 text-muted">{formatElapsed(lap.totalMs)}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted">Press Start to begin timing — laps are recorded locally in your browser.</p>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-muted">Everything runs locally in your browser — nothing is sent or stored.</p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
