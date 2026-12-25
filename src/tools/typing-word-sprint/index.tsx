import { useCallback, useEffect, useRef, useState } from 'react'
import { Play, Timer, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest, wordPool } from '../../lib/typingEngine'

type Phase = 'idle' | 'running' | 'over'

const START_MS = 15_000
const POOL = wordPool('200')

function nextWord(): string {
  return POOL[Math.floor(Math.random() * POOL.length)]
}

function bonusMs(wordLength: number, combo: number): number {
  return 600 + wordLength * 120 + Math.min(combo, 10) * 80
}

export default function WordSprintPage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [current, setCurrent] = useState('')
  const [input, setInput] = useState('')
  const [timeLeft, setTimeLeft] = useState(START_MS)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [cleared, setCleared] = useState(0)
  const [best, setBest] = useState<number | null>(() => readPersonalBest('word-sprint-cleared'))

  const deadlineRef = useRef(0)
  const comboRef = useRef(0)

  const start = useCallback(() => {
    deadlineRef.current = Date.now() + START_MS
    comboRef.current = 0
    setTimeLeft(START_MS)
    setCombo(0)
    setMaxCombo(0)
    setCleared(0)
    setCurrent(nextWord())
    setPhase('running')
  }, [])

  // Survival clock: 100 ms ticks keep the countdown smooth.
  useEffect(() => {
    if (phase !== 'running') return
    const interval = window.setInterval(() => {
      const left = deadlineRef.current - Date.now()
      if (left <= 0) {
        setTimeLeft(0)
        setPhase('over')
        window.clearInterval(interval)
      } else {
        setTimeLeft(left)
      }
    }, 100)
    return () => window.clearInterval(interval)
  }, [phase])

  // Save the personal best once the run is over.
  useEffect(() => {
    if (phase !== 'over') return
    if (savePersonalBest('word-sprint-cleared', cleared)) setBest(cleared)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- write once per finished sprint
  }, [phase])

  function onChange(value: string): void {
    if (phase !== 'running') return
    if (current.length > 0 && value === current) {
      const earned = bonusMs(current.length, comboRef.current)
      deadlineRef.current += earned
      comboRef.current += 1
      setCombo(comboRef.current)
      setMaxCombo((value2) => Math.max(value2, comboRef.current))
      setCleared((value2) => value2 + 1)
      setInput('')
      setCurrent(nextWord())
      return
    }
    // Only accept prefixes of the current word; ignore stray drift.
    if (current.startsWith(value) || value.length === 0) setInput(value)
  }

  const secondsLeft = Math.max(0, timeLeft / 1000).toFixed(1)
  const urgent = timeLeft <= 4000

  return (
    <ToolLayout slug="typing-word-sprint">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted" data-testid="sprint-hud">
          <p className="inline-flex items-center gap-1.5">
            <Timer size={16} aria-hidden="true" />
            <span className="font-mono text-2xl font-extrabold tabular-nums text-ink" data-testid="sprint-timer">
              {phase === 'idle' ? '15.0' : secondsLeft}s
            </span>
          </p>
          <p>
            Combo <span className="ml-1 font-bold tabular-nums text-ink" data-testid="sprint-combo">×{combo}</span>
          </p>
          <p>
            Max combo <span className="ml-1 font-bold tabular-nums text-ink">{maxCombo}</span>
          </p>
          <p>
            Words cleared <span className="ml-1 font-bold tabular-nums text-ink">{cleared}</span>
          </p>
          <p className="ml-auto inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Best {best ?? 0}
          </p>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-soft">
          <div
            className={`h-full rounded-full transition-[width] duration-100 ease-linear ${urgent ? 'bg-danger' : 'bg-accent'}`}
            style={{ width: `${Math.min(100, (timeLeft / START_MS) * 100)}%` }}
          />
        </div>

        <div className="relative mt-6 grid min-h-[180px] place-items-center rounded-[12px] border border-line bg-page p-6 text-center">
          {phase === 'running' ? (
            <p className="font-mono text-3xl font-bold tracking-tight" data-testid="sprint-word">
              {[...current].map((char, index) => {
                const typedChar = input[index]
                return (
                  <span key={index} className={typedChar === undefined ? 'text-ink' : typedChar === char ? 'text-accent' : 'text-danger underline'}>
                    {char}
                  </span>
                )
              })}
            </p>
          ) : (
            <div className="flex flex-col items-center gap-3" data-testid="sprint-overlay">
              <p className="text-4xl font-extrabold tracking-tight text-ink">{phase === 'over' ? "Time's up" : 'Word Sprint'}</p>
              <p className="max-w-sm text-sm text-muted">
                {phase === 'over'
                  ? `You cleared ${cleared} word${cleared === 1 ? '' : 's'} with a max combo of ×${maxCombo}.`
                  : 'You start with 15 seconds. Every word you clear adds bonus time scaled by its length and your combo. How long can you survive?'}
              </p>
              <button type="button" onClick={start} className={primaryButton}>
                <Play size={15} aria-hidden="true" /> {phase === 'over' ? 'Sprint again' : 'Start sprint'}
              </button>
            </div>
          )}
        </div>

        <label className="mt-4 block text-sm font-semibold text-ink" htmlFor="sprint-input">
          Type the word
        </label>
        <input
          id="sprint-input"
          type="text"
          value={input}
          onChange={(event) => onChange(event.target.value)}
          disabled={phase !== 'running'}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          data-testid="sprint-input"
          className="mt-1 w-full rounded-[12px] border border-line bg-surface px-4 py-3 font-mono text-lg text-ink outline-none transition-colors focus:border-accent disabled:opacity-50"
        />
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
