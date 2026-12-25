import { useCallback, useEffect, useRef, useState } from 'react'
import { Heart, Pause, Play, RotateCcw, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest, wordPool } from '../../lib/typingEngine'

interface FallingWord {
  id: number
  text: string
  y: number
  leftPct: number
}

type Phase = 'idle' | 'running' | 'paused' | 'over'

const LIVES = 3
const AREA_HEIGHT = 320
const DESPAWN_Y = 292
const SPAWN_BASE_MS = 1600
const FALL_BASE_PX_PER_S = 42
const WORD_POOL = wordPool('200')

let nextId = 1

function randomWord(): string {
  return WORD_POOL[Math.floor(Math.random() * WORD_POOL.length)]
}

export default function FallingWordsPage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [falling, setFalling] = useState<FallingWord[]>([])
  const [typed, setTyped] = useState('')
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [lives, setLives] = useState(LIVES)
  const [wave, setWave] = useState(1)
  const [highScore, setHighScore] = useState<number | null>(() => readPersonalBest('falling-words-score'))

  // The rAF loop reads/writes everything through refs to avoid stale closures.
  const fallingRef = useRef<FallingWord[]>([])
  const typedRef = useRef('')
  const scoreRef = useRef(0)
  const streakRef = useRef(0)
  const livesRef = useRef(LIVES)
  const waveRef = useRef(1)
  const elapsedRef = useRef(0)
  const spawnAccRef = useRef(0)
  const frameRef = useRef<number | null>(null)
  const lastTickRef = useRef<number | null>(null)

  const syncFromRefs = useCallback(() => {
    setFalling([...fallingRef.current])
    setTyped(typedRef.current)
    setScore(scoreRef.current)
    setStreak(streakRef.current)
    setLives(livesRef.current)
    setWave(waveRef.current)
  }, [])

  const startGame = useCallback(() => {
    fallingRef.current = []
    typedRef.current = ''
    scoreRef.current = 0
    streakRef.current = 0
    livesRef.current = LIVES
    waveRef.current = 1
    elapsedRef.current = 0
    spawnAccRef.current = SPAWN_BASE_MS // first word spawns immediately
    lastTickRef.current = null
    syncFromRefs()
    setPhase('running')
  }, [syncFromRefs])

  const endGame = useCallback(() => {
    setPhase('over')
    if (savePersonalBest('falling-words-score', scoreRef.current)) setHighScore(scoreRef.current)
  }, [])

  // Game loop: move words, spawn, escalate waves, cost lives.
  useEffect(() => {
    if (phase !== 'running') return
    const step = (timestamp: number) => {
      const last = lastTickRef.current ?? timestamp
      const dt = Math.min((timestamp - last) / 1000, 0.1)
      lastTickRef.current = timestamp
      elapsedRef.current += dt
      waveRef.current = 1 + Math.floor(elapsedRef.current / 10)

      const speed = FALL_BASE_PX_PER_S + (waveRef.current - 1) * 9
      const survivors: FallingWord[] = []
      for (const word of fallingRef.current) {
        const nextY = word.y + speed * dt
        if (nextY >= DESPAWN_Y) {
          livesRef.current -= 1
          streakRef.current = 0
        } else {
          survivors.push({ ...word, y: nextY })
        }
      }
      fallingRef.current = survivors

      spawnAccRef.current += dt * 1000
      const interval = Math.max(SPAWN_BASE_MS - (waveRef.current - 1) * 140, 520)
      if (spawnAccRef.current >= interval) {
        spawnAccRef.current = 0
        fallingRef.current = [...fallingRef.current, { id: (nextId += 1), text: randomWord(), y: 0, leftPct: 4 + Math.random() * 72 }]
      }

      if (livesRef.current <= 0) {
        fallingRef.current = []
        syncFromRefs()
        endGame()
        return
      }
      syncFromRefs()
      frameRef.current = requestAnimationFrame(step)
    }
    frameRef.current = requestAnimationFrame(step)
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
      frameRef.current = null
      lastTickRef.current = null
    }
  }, [phase, syncFromRefs, endGame])

  // Typing: append keys, auto-clear on exact match, drop the buffer on a miss.
  useEffect(() => {
    if (phase !== 'running') return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Backspace') {
        event.preventDefault()
        typedRef.current = typedRef.current.slice(0, -1)
        setTyped(typedRef.current)
        return
      }
      if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return
      event.preventDefault()
      const candidate = typedRef.current + event.key
      const target = fallingRef.current.find((word) => word.text.startsWith(candidate))
      if (target === undefined) {
        streakRef.current = 0
        typedRef.current = ''
      } else if (candidate === target.text) {
        fallingRef.current = fallingRef.current.filter((word) => word.id !== target.id)
        streakRef.current += 1
        scoreRef.current += Math.round(10 * target.text.length * (1 + 0.1 * streakRef.current))
        typedRef.current = ''
      } else {
        typedRef.current = candidate
      }
      syncFromRefs()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, syncFromRefs])

  const activeWord = typed.length > 0 ? falling.find((word) => word.text.startsWith(typed)) : undefined

  return (
    <ToolLayout slug="typing-falling-words">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted" data-testid="falling-hud">
          <p>
            Score <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="falling-score">{score}</span>
          </p>
          <p>
            Streak <span className="ml-1 font-bold tabular-nums text-ink">×{streak}</span>
          </p>
          <p className="inline-flex items-center gap-1" data-testid="falling-lives" aria-label={`${lives} lives remaining`}>
            Lives
            <span className="ml-1 inline-flex">
              {Array.from({ length: LIVES }, (_, index) => (
                <Heart key={index} size={16} aria-hidden="true" className={index < lives ? 'fill-danger text-danger' : 'text-muted/40'} />
              ))}
            </span>
          </p>
          <p>
            Wave <span className="ml-1 font-bold tabular-nums text-ink">{wave}</span>
          </p>
          <p className="ml-auto inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Best {highScore ?? 0}
          </p>
        </div>

        <div className="relative mt-4 overflow-hidden rounded-[12px] border border-line bg-page" style={{ height: AREA_HEIGHT }} data-testid="falling-area">
          {falling.map((word) => {
            const isActive = word === activeWord
            const dangerZone = word.y > DESPAWN_Y - 70
            return (
              <span
                key={word.id}
                className="absolute font-mono text-lg font-bold tracking-tight"
                style={{ left: `${word.leftPct}%`, top: `${word.y}px` }}
              >
                {isActive ? (
                  <>
                    <span className="text-accent">{typed}</span>
                    <span className="text-ink">{word.text.slice(typed.length)}</span>
                  </>
                ) : (
                  <span className={dangerZone ? 'text-danger' : 'text-ink'}>{word.text}</span>
                )}
              </span>
            )
          })}

          {phase !== 'running' && (
            <div className="absolute inset-0 grid place-items-center bg-surface/70 backdrop-blur-[2px]" data-testid="falling-overlay">
              <div className="flex flex-col items-center gap-3 text-center">
                {phase === 'over' ? (
                  <>
                    <p className="text-4xl font-extrabold tracking-tight text-ink">Game over</p>
                    <p className="text-sm text-muted">
                      Score <span className="font-bold text-ink">{score}</span> · best streak ×{streak}
                    </p>
                    <button type="button" onClick={startGame} className={primaryButton}>
                      <RotateCcw size={15} aria-hidden="true" /> Play again
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-4xl font-extrabold tracking-tight text-ink">{phase === 'paused' ? 'Paused' : 'Falling Words'}</p>
                    <p className="max-w-xs text-sm text-muted">
                      Type each word before it lands. Keep a streak alive for a bigger score multiplier — 3 missed words ends the run.
                    </p>
                    <button
                      type="button"
                      onClick={phase === 'paused' ? () => setPhase('running') : startGame}
                      className={primaryButton}
                    >
                      {phase === 'paused' ? (
                        <>
                          <Play size={15} aria-hidden="true" /> Resume
                        </>
                      ) : (
                        <>
                          <Play size={15} aria-hidden="true" /> Start game
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center gap-3">
          {phase === 'running' && (
            <button type="button" onClick={() => setPhase('paused')} className={secondaryButton}>
              <Pause size={15} aria-hidden="true" /> Pause
            </button>
          )}
          {phase !== 'idle' && (
            <button type="button" onClick={startGame} className={secondaryButton}>
              <RotateCcw size={15} aria-hidden="true" /> Restart
            </button>
          )}
          <p className="text-xs text-muted">Everything runs locally — your high score stays in this browser</p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
