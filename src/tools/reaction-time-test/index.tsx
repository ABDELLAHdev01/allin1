import { useCallback, useEffect, useRef, useState } from 'react'
import { RotateCcw, Zap } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

const ROUNDS = 5

export default function ReactionTimePage() {
  const [phase, setPhase] = useState<'idle' | 'waiting' | 'ready' | 'done'>('idle')
  const [times, setTimes] = useState<number[]>([])
  const [early, setEarly] = useState(false)
  const [best, setBest] = useState<number | null>(() => readPersonalBest('reaction-best'))

  const shownAtRef = useRef(0)
  const timeoutRef = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current)
    },
    [],
  )

  const arm = useCallback(() => {
    setEarly(false)
    setPhase('waiting')
    window.setTimeout(() => {
      shownAtRef.current = performance.now()
      setPhase('ready')
    }, 900 + Math.random() * 2200)
  }, [])

  const click = useCallback(() => {
    if (phase === 'idle' || phase === 'done') {
      setTimes([])
      setEarly(false)
      arm()
      return
    }
    if (phase === 'ready') {
      const ms = Math.round(performance.now() - shownAtRef.current)
      setTimes((previous) => [...previous, ms])
      if (times.length + 1 === ROUNDS) {
        const averageMs = Math.round(
          ([...times, ms].reduce((sum, value) => sum + value, 0)) / ROUNDS,
        )
        setPhase('done')
        if (savePersonalBest('reaction-best', averageMs, 'low')) setBest(averageMs)
      }
      return
    }
    setEarly(true)
  }, [phase, arm, times.length])

  const average = times.length === ROUNDS ? Math.round(times.reduce((sum, value) => sum + value, 0) / times.length) : null

  return (
    <ToolLayout slug="reaction-time-test">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <p>
            Round <span className="ml-1 font-bold text-ink">{Math.min(times.length + 1, ROUNDS)}</span> / {ROUNDS}
          </p>
          <p className="inline-flex items-center gap-1">
            <Zap size={15} aria-hidden="true" /> Best average {best === null ? '—' : `${best}ms`}
          </p>
        </div>

        <button
          type="button"
          onClick={click}
          className={`mt-4 grid h-56 w-full place-items-center rounded-[14px] text-center transition-colors ${
            phase === 'ready' ? 'bg-tint' : 'bg-soft'
          }`}
          data-testid="reaction-area"
        >
          {phase === 'ready' ? (
            <span className="text-xl font-bold text-ink">Click now!</span>
          ) : phase === 'waiting' ? (
            <span className="text-sm text-muted">{early ? 'Too soon — wait for the signal' : 'Wait for green…'}</span>
          ) : (
            <span className="text-sm text-muted">Click to begin</span>
          )}
        </button>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm" data-testid="reaction-times">
          {times.map((ms, index) => (
            <span key={index} className="rounded-full border border-line bg-soft px-3 py-1 font-semibold tabular-nums text-ink">
              R{index + 1}: {ms}ms
            </span>
          ))}
          {average !== null && <span className="font-bold text-ink">Average {average}ms</span>}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={arm} className={primaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Restart
          </button>
          <p className="text-xs text-muted">5 rounds · early clicks re-arm · PB stays on your device</p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
