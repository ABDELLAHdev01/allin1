import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Pause, Play, RotateCcw, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

type Phase = 'idle' | 'running' | 'paused' | 'over'
type Speed = 0 | 1 | 2

const GRID = 20
const SPEED_MS: Record<Speed, number> = { 0: 150, 1: 100, 2: 70 }
const CELL = 18

interface Point {
  x: number
  y: number
}

export default function SnakePage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [score, setScore] = useState(0)
  const [best, setBest] = useState<number | null>(() => readPersonalBest('snake-high'))
  const [speed, setSpeed] = useState<Speed>(1)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const snakeRef = useRef<Point[]>([])
  const dirRef = useRef<Point>({ x: 1, y: 0 })
  const queueRef = useRef<Point[]>([])
  const foodRef = useRef<Point>({ x: 15, y: 10 })
  const scoreRef = useRef(0)
  const speedRef = useRef<Speed>(1)
  const phaseRef = useRef<Phase>('idle')

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.strokeStyle = 'rgba(128,128,128,0.14)'
    for (let index = 0; index <= GRID; index += 1) {
      context.beginPath()
      context.moveTo(index * CELL, 0)
      context.lineTo(index * CELL, GRID * CELL)
      context.moveTo(0, index * CELL)
      context.lineTo(GRID * CELL, index * CELL)
      context.stroke()
    }
    const food = foodRef.current
    context.fillStyle = '#e5484d'
    context.beginPath()
    context.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL / 2 - 2, 0, Math.PI * 2)
    context.fill()
    snakeRef.current.forEach((segment, index) => {
      context.fillStyle = index === 0 ? '#059669' : 'rgba(16,185,129,0.6)'
      context.fillRect(segment.x * CELL + 1, segment.y * CELL + 1, CELL - 2, CELL - 2)
    })
  }, [])

  const placeFood = useCallback(() => {
    let next: Point
    do {
      next = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) }
    } while (snakeRef.current.some((segment) => segment.x === next.x && segment.y === next.y))
    foodRef.current = next
  }, [])

  const endGame = useCallback(() => {
    phaseRef.current = 'over'
    setPhase('over')
    if (savePersonalBest('snake-high', scoreRef.current)) setBest(scoreRef.current)
  }, [])

  const start = useCallback(() => {
    snakeRef.current = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ]
    dirRef.current = { x: 1, y: 0 }
    queueRef.current = []
    scoreRef.current = 0
    speedRef.current = speed
    phaseRef.current = 'running'
    setScore(0)
    setPhase('running')
    placeFood()
    draw()
  }, [draw, placeFood, speed])

  const turn = useCallback((dx: number, dy: number) => {
    const current = queueRef.current[queueRef.current.length - 1] ?? dirRef.current
    if (current.x === -dx && current.y === -dy) return
    if (current.x === dx && current.y === dy) return
    if (queueRef.current.length < 3) queueRef.current.push({ x: dx, y: dy })
  }, [])

  // Fixed-step game loop; redraws on every tick.
  useEffect(() => {
    if (phase !== 'running') return
    const interval = window.setInterval(() => {
      const next = queueRef.current.shift()
      if (next) dirRef.current = next
      const head = snakeRef.current[0]
      const newHead = { x: head.x + dirRef.current.x, y: head.y + dirRef.current.y }
      if (newHead.x < 0 || newHead.y < 0 || newHead.x >= GRID || newHead.y >= GRID) {
        endGame()
        return
      }
      if (snakeRef.current.some((segment, index) => index > 0 && segment.x === newHead.x && segment.y === newHead.y)) {
        endGame()
        return
      }
      snakeRef.current.unshift(newHead)
      if (newHead.x === foodRef.current.x && newHead.y === foodRef.current.y) {
        scoreRef.current += 10
        setScore(scoreRef.current)
        placeFood()
      } else {
        snakeRef.current.pop()
      }
      draw()
    }, SPEED_MS[speed])
    return () => window.clearInterval(interval)
  }, [phase, speed, draw, placeFood, endGame])

  // Keyboard controls.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const map: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        w: [0, -1],
        s: [0, 1],
        a: [-1, 0],
        d: [1, 0],
      }
      const direction = map[event.key]
      if (direction === undefined) return
      event.preventDefault()
      if (phase === 'idle' || phase === 'over') start()
      turn(direction[0], direction[1])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, start, turn])

  useEffect(() => {
    draw()
  }, [draw])

  return (
    <ToolLayout slug="game-snake">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted" data-testid="game-snake-hud">
          <p>
            Score <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="game-snake-score">{score}</span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Best {best ?? 0}
          </p>
          <div className="ml-auto flex items-center gap-2" role="group" aria-label="Speed level">
            {(['slow', 'normal', 'fast'] as const).map((label, level) => (
              <button
                key={label}
                type="button"
                onClick={() => setSpeed(level as Speed)}
                aria-pressed={speed === level}
                className={
                  speed === level
                    ? 'min-h-9 rounded-full border border-accent bg-tint px-3.5 text-sm font-semibold text-accent'
                    : 'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted hover:border-accent hover:text-accent'
                }
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mx-auto mt-4 w-full max-w-[360px]">
          <canvas ref={canvasRef} width={GRID * CELL} height={GRID * CELL} className="w-full rounded-[12px] border border-line bg-page" data-testid="game-snake-canvas" />
          {phase !== 'running' && (
            <div className="absolute inset-0 grid place-items-center rounded-[12px] bg-surface/80 backdrop-blur-[2px]" data-testid="game-snake-overlay">
              <div className="flex flex-col items-center gap-3 text-center">
                <p className="text-3xl font-extrabold tracking-tight text-ink">{phase === 'over' ? 'Game over' : phase === 'paused' ? 'Paused' : 'Snake'}</p>
                {phase === 'over' && (
                  <p className="text-sm text-muted">
                    Score <span className="font-bold text-ink">{score}</span> · best {best ?? 0}
                  </p>
                )}
                <button type="button" onClick={phase === 'paused' ? () => setPhase('running') : start} className={primaryButton}>
                  {phase === 'paused' ? (
                    <>
                      <Play size={15} aria-hidden="true" /> Resume
                    </>
                  ) : (
                    <>
                      <Play size={15} aria-hidden="true" /> {phase === 'over' ? 'Play again' : 'Start'}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mx-auto mt-4 grid w-44 grid-cols-3 gap-2" data-testid="game-snake-dpad">
          <span />
          <button type="button" aria-label="Up" onClick={() => turn(0, -1)} className="grid place-items-center rounded-[10px] border border-line bg-soft py-2.5 text-ink">
            <ArrowUp size={16} aria-hidden="true" />
          </button>
          <span />
          <button type="button" aria-label="Left" onClick={() => turn(-1, 0)} className="grid place-items-center rounded-[10px] border border-line bg-soft py-2.5 text-ink">
            <ArrowLeft size={16} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Down" onClick={() => turn(0, 1)} className="grid place-items-center rounded-[10px] border border-line bg-soft py-2.5 text-ink">
            <ArrowDown size={16} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Right" onClick={() => turn(1, 0)} className="grid place-items-center rounded-[10px] border border-line bg-soft py-2.5 text-ink">
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-3">
          {phase === 'running' && (
            <button type="button" onClick={() => setPhase('paused')} className={secondaryButton}>
              <Pause size={15} aria-hidden="true" /> Pause
            </button>
          )}
          <button type="button" onClick={start} className={secondaryButton} data-testid="game-snake-restart">
            <RotateCcw size={15} aria-hidden="true" /> Restart
          </button>
          <p className="text-xs text-muted">Arrow keys / WASD or the d-pad — high score stays local</p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
