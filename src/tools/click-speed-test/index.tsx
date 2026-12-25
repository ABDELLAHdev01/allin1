import { useCallback, useEffect, useRef, useState } from 'react'
import { MousePointerClick, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

const MODES = [1, 5, 10, 30] as const
type Mode = (typeof MODES)[number]

export default function ClickSpeedPage() {
  const [mode, setMode] = useState<Mode>(5)
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle')
  const [clicks, setClicks] = useState(0)
  const [remaining, setRemaining] = useState<number>(mode)
  const [best, setBest] = useState<number | null>(() => readPersonalBest('clicks-best-5'))

  const clicksRef = useRef(0)
  const endAtRef = useRef(0)
  const rafRef = useRef<number | null>(null)

  const stop = useCallback(() => {
    setPhase('done')
    const cps = clicksRef.current / mode
    if (readPersonalBest(`clicks-best-${mode}`) === null || cps > (readPersonalBest(`clicks-best-${mode}`) ?? 0))
      if (savePersonalBest(`clicks-best-${mode}`, Math.round(cps * 100) / 100)) setBest(Math.round(cps * 100) / 100)
  }, [mode, setBest])

  const start = useCallback(() => {
    clicksRef.current = 0
    setClicks(0)
    setRemaining(mode)
    setPhase('running')
    const endAt = performance.now() + mode * 1000
    endAtRef.current = endAt
    const tick = () => {
      const left = Math.max(0, (endAt - performance.now()) / 1000)
      setRemaining(Math.ceil(left * 10) / 10)
      if (left <= 0) {
        stop()
        return
      }
      rafRef.current = window.requestAnimationFrame(tick)
    }
    rafRef.current = window.requestAnimationFrame(tick)
  }, [mode, setBest])

  useEffect(
    () => () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
    },
    [],
  )

  const register = useCallback(() => {
    if (phase === 'idle' || phase === 'done') {
      start()
      return
    }
    clicksRef.current += 1
    setClicks(clicksRef.current)
  }, [phase, start])

  const switchMode = useCallback(
    (next: Mode) => {
      setMode(next)
      setBest(readPersonalBest(`clicks-best-${next}`))
      clicksRef.current = 0
      setClicks(0)
      setRemaining(next)
      setPhase('idle')
    },
    [setBest],
  )

  return (
    <ToolLayout slug="click-speed-test">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <p>
            Clicks <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="click-speed-count">{clicks}</span>
          </p>
          <p>
            CPS <span className="ml-1 font-bold tabular-nums text-ink" data-testid="click-speed-cps">{phase === 'running' ? (clicks / Math.max(0.1, mode - remaining)).toFixed(1) : '0.0'}</span>
          </p>
          <p className="inline-flex items-center gap-1">
            <MousePointerClick size={15} aria-hidden="true" /> Best {best === null ? '—' : `${best} CPS`}
          </p>
          <div className="ml-auto flex items-center gap-2" role="group" aria-label="Duration">
            {MODES.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => switchMode(value)}
                aria-pressed={mode === value}
                className={
                  mode === value
                    ? 'min-h-9 rounded-full border border-accent bg-tint px-3.5 text-sm font-semibold text-accent'
                    : 'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted hover:border-accent hover:text-accent'
                }
              >
                {value}s
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={register}
          className="mt-4 grid h-56 w-full place-items-center rounded-[14px] bg-soft transition-colors hover:bg-tint active:bg-tint"
          data-testid="click-speed-area"
        >
          {phase === 'running' ? (
            <span>
              <span className="block text-5xl font-extrabold tabular-nums text-ink">{remaining.toFixed(1)}s</span>
              <span className="mt-1 block text-sm text-muted">Keep clicking!</span>
            </span>
          ) : (
            <span>
              <span className="block text-xl font-bold text-ink">{phase === 'done' ? `${(clicks / mode).toFixed(1)} CPS` : 'Click to start'}</span>
              <span className="mt-1 block text-sm text-muted">{mode}-second sprint</span>
            </span>
          )}
        </button>

        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={start} className={primaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Restart
          </button>
          <p className="text-xs text-muted">Live CPS · PB stored per duration in this browser</p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
