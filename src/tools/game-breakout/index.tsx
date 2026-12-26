import { useCallback, useEffect, useRef, useState } from 'react'
import { Heart, Pause, Play, RotateCcw, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

type Phase = 'idle' | 'serve' | 'running' | 'paused' | 'over'

const CANVAS_W = 480
const CANVAS_H = 360
const PADDLE_W = 72
const PADDLE_H = 10
const PADDLE_Y = CANVAS_H - 26
const BALL_R = 6
const COLS = 8
const ROWS = 5
const BRICK_H = 16
const BRICK_GAP = 5
const GRID_LEFT = 18
const GRID_TOP = 48
const KEY_PADDLE_SPEED = 430
const BASE_SPEED = 215
const LEVEL_SPEEDUP = 0.12
const ROW_COLORS = ['#e5484d', '#f76b15', '#eab308', '#059669', '#454bd6']
const BRICK_W = (CANVAS_W - GRID_LEFT * 2 - BRICK_GAP * (COLS - 1)) / COLS

interface Brick {
  x: number
  y: number
  row: number
  alive: boolean
}

interface Ball {
  x: number
  y: number
  vx: number
  vy: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max))
}

function makeBricks(): Brick[] {
  const bricks: Brick[] = []
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      bricks.push({
        x: GRID_LEFT + col * (BRICK_W + BRICK_GAP),
        y: GRID_TOP + row * (BRICK_H + BRICK_GAP),
        row,
        alive: true,
      })
    }
  }
  return bricks
}

function freshBall(): Ball {
  return { x: CANVAS_W / 2, y: PADDLE_Y - BALL_R - 1, vx: 0, vy: 0 }
}

export default function BreakoutPage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [level, setLevel] = useState(1)
  const [best, setBest] = useState<number | null>(() => readPersonalBest('breakout-best'))

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const phaseRef = useRef<Phase>('idle')
  const scoreRef = useRef(0)
  const livesRef = useRef(3)
  const levelRef = useRef(1)
  const paddleXRef = useRef((CANVAS_W - PADDLE_W) / 2)
  const ballRef = useRef<Ball>(freshBall())
  const bricksRef = useRef<Brick[]>(makeBricks())
  const keysRef = useRef(new Set<string>())

  const setPhaseBoth = useCallback((next: Phase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  const ballSpeed = useCallback(
    (): number => BASE_SPEED * (1 + LEVEL_SPEEDUP * (levelRef.current - 1)),
    [],
  )

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    context.fillStyle = '#0c0f22'
    context.fillRect(0, 0, CANVAS_W, CANVAS_H)
    for (const brick of bricksRef.current) {
      if (!brick.alive) continue
      context.fillStyle = ROW_COLORS[brick.row]
      context.fillRect(brick.x, brick.y, BRICK_W, BRICK_H)
      context.fillStyle = 'rgba(255,255,255,0.18)'
      context.fillRect(brick.x, brick.y, BRICK_W, 3)
    }
    context.fillStyle = '#454bd6'
    context.fillRect(paddleXRef.current, PADDLE_Y, PADDLE_W, PADDLE_H)
    context.fillStyle = '#f4f5fb'
    context.beginPath()
    context.arc(ballRef.current.x, ballRef.current.y, BALL_R, 0, Math.PI * 2)
    context.fill()
  }, [])

  const start = useCallback(() => {
    scoreRef.current = 0
    livesRef.current = 3
    levelRef.current = 1
    setScore(0)
    setLives(3)
    setLevel(1)
    paddleXRef.current = (CANVAS_W - PADDLE_W) / 2
    ballRef.current = freshBall()
    bricksRef.current = makeBricks()
    setPhaseBoth('serve')
    draw()
  }, [draw, setPhaseBoth])

  const launch = useCallback(() => {
    const angle = (Math.random() * 100 - 50) * (Math.PI / 180)
    const speed = ballSpeed()
    ballRef.current.vx = speed * Math.sin(angle)
    ballRef.current.vy = -Math.abs(speed * Math.cos(angle))
    setPhaseBoth('running')
  }, [ballSpeed, setPhaseBoth])

  const loseLife = useCallback(() => {
    livesRef.current -= 1
    setLives(livesRef.current)
    if (livesRef.current <= 0) {
      setPhaseBoth('over')
      if (savePersonalBest('breakout-best', scoreRef.current)) setBest(scoreRef.current)
    } else {
      setPhaseBoth('serve')
    }
  }, [setPhaseBoth])

  const update = useCallback(
    (dt: number) => {
      const ball = ballRef.current
      let move = 0
      if (keysRef.current.has('ArrowLeft')) move -= 1
      if (keysRef.current.has('ArrowRight')) move += 1
      if (move !== 0) {
        paddleXRef.current = clamp(paddleXRef.current + move * KEY_PADDLE_SPEED * dt, 0, CANVAS_W - PADDLE_W)
      }

      ball.x += ball.vx * dt
      ball.y += ball.vy * dt
      if (ball.x - BALL_R < 0) {
        ball.x = BALL_R
        ball.vx = Math.abs(ball.vx)
      }
      if (ball.x + BALL_R > CANVAS_W) {
        ball.x = CANVAS_W - BALL_R
        ball.vx = -Math.abs(ball.vx)
      }
      if (ball.y - BALL_R < 0) {
        ball.y = BALL_R
        ball.vy = Math.abs(ball.vy)
      }

      if (
        ball.vy > 0 &&
        ball.y + BALL_R >= PADDLE_Y &&
        ball.y - BALL_R <= PADDLE_Y + PADDLE_H &&
        ball.x >= paddleXRef.current - BALL_R &&
        ball.x <= paddleXRef.current + PADDLE_W + BALL_R
      ) {
        const hit = clamp((ball.x - (paddleXRef.current + PADDLE_W / 2)) / (PADDLE_W / 2), -1, 1)
        const speed = ballSpeed()
        ball.vx = speed * Math.sin(hit * (Math.PI / 3))
        ball.vy = -Math.abs(speed * Math.cos(hit * (Math.PI / 3)))
        ball.y = PADDLE_Y - BALL_R - 0.5
      }

      for (const brick of bricksRef.current) {
        if (!brick.alive) continue
        const closestX = clamp(ball.x, brick.x, brick.x + BRICK_W)
        const closestY = clamp(ball.y, brick.y, brick.y + BRICK_H)
        const dx = ball.x - closestX
        const dy = ball.y - closestY
        if (dx * dx + dy * dy > BALL_R * BALL_R) continue
        brick.alive = false
        scoreRef.current += (ROWS - brick.row) * 10
        setScore(scoreRef.current)
        if (Math.abs(dx) > Math.abs(dy)) ball.vx = -ball.vx
        else ball.vy = -ball.vy
        const current = Math.hypot(ball.vx, ball.vy) || 1
        const target = ballSpeed()
        ball.vx = (ball.vx / current) * target
        ball.vy = (ball.vy / current) * target
        break
      }

      if (ball.y - BALL_R > CANVAS_H) {
        ballRef.current = freshBall()
        ballRef.current.x = paddleXRef.current + PADDLE_W / 2
        loseLife()
        return
      }

      if (bricksRef.current.every(brick => !brick.alive)) {
        scoreRef.current += 100
        setScore(scoreRef.current)
        levelRef.current += 1
        setLevel(levelRef.current)
        bricksRef.current = makeBricks()
        ballRef.current = freshBall()
        ballRef.current.x = paddleXRef.current + PADDLE_W / 2
        setPhaseBoth('serve')
      }
    },
    [ballSpeed, loseLife, setPhaseBoth],
  )

  // Loop cancelled whenever the phase changes or the component unmounts.
  useEffect(() => {
    if (phase !== 'running' && phase !== 'serve') return
    let raf = 0
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.033)
      last = now
      if (phaseRef.current === 'running') update(dt)
      else if (phaseRef.current === 'serve') {
        const ball = ballRef.current
        ball.x = paddleXRef.current + PADDLE_W / 2
        ball.y = PADDLE_Y - BALL_R - 1
      }
      draw()
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [phase, update, draw])

  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        if (phaseRef.current !== 'idle' && phaseRef.current !== 'over') event.preventDefault()
        keysRef.current.add(event.key)
        return
      }
      if (event.key === 'p' || event.key === 'P') {
        if (phaseRef.current === 'running') setPhaseBoth('paused')
        else if (phaseRef.current === 'paused') setPhaseBoth('running')
        return
      }
      if (event.key === ' ' && phaseRef.current === 'serve') {
        event.preventDefault()
        launch()
      }
    }
    const release = (event: KeyboardEvent) => {
      keysRef.current.delete(event.key)
    }
    window.addEventListener('keydown', handle)
    window.addEventListener('keyup', release)
    return () => {
      window.removeEventListener('keydown', handle)
      window.removeEventListener('keyup', release)
    }
  }, [launch, setPhaseBoth])

  useEffect(() => {
    draw()
  }, [draw])

  const status =
    phase === 'idle'
      ? 'Press Start to play — the paddle follows your mouse or the arrow keys.'
      : phase === 'serve'
        ? 'Space or click the canvas to launch the ball.'
        : phase === 'running'
          ? 'Playing — press P to pause.'
          : phase === 'paused'
            ? 'Paused — press P to resume.'
            : 'Game over — press New game for another run.'

  return (
    <ToolLayout slug="game-breakout">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted">
          <p>
            Score{' '}
            <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="game-breakout-score">
              {score}
            </span>
          </p>
          <p className="inline-flex items-center gap-1" data-testid="game-breakout-lives" aria-label={`${lives} lives left`}>
            {Array.from({ length: lives }, (_, index) => (
              <Heart key={index} size={16} className="fill-danger text-danger" aria-hidden="true" />
            ))}
            {lives === 0 ? <span className="text-muted">none left</span> : null}
          </p>
          <p>
            Level <span className="font-bold text-ink">{level}</span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Best {best ?? 0}
          </p>
        </div>

        <div className="relative mx-auto mt-4 w-full max-w-[480px]">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            onPointerMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect()
              const x = ((event.clientX - rect.left) / rect.width) * CANVAS_W
              paddleXRef.current = clamp(x - PADDLE_W / 2, 0, CANVAS_W - PADDLE_W)
            }}
            onClick={() => {
              if (phaseRef.current === 'serve') launch()
              else if (phaseRef.current === 'idle' || phaseRef.current === 'over') start()
            }}
            className="w-full touch-none rounded-[12px] border border-line bg-page"
            data-testid="game-breakout-canvas"
          />
          {phase !== 'running' && phase !== 'serve' && (
            <div className="absolute inset-0 grid place-items-center rounded-[12px] bg-surface/80 backdrop-blur-[2px]">
              <div className="flex flex-col items-center gap-3 text-center">
                <p className="text-3xl font-extrabold tracking-tight text-ink">
                  {phase === 'over' ? 'Game over' : phase === 'paused' ? 'Paused' : 'Breakout'}
                </p>
                {phase === 'over' && (
                  <p className="text-sm text-muted">
                    Score <span className="font-bold text-ink">{score}</span> · best {best ?? 0}
                  </p>
                )}
                <button type="button" onClick={phase === 'paused' ? () => setPhaseBoth('running') : start} className={primaryButton}>
                  <Play size={15} aria-hidden="true" /> {phase === 'paused' ? 'Resume' : phase === 'over' ? 'Play again' : 'Start'}
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="mt-3 text-center text-sm font-semibold text-ink" data-testid="game-breakout-status" aria-live="polite">
          {status}
        </p>

        <div className="mt-4 flex items-center gap-3">
          {phase === 'running' && (
            <button type="button" onClick={() => setPhaseBoth('paused')} className={secondaryButton}>
              <Pause size={15} aria-hidden="true" /> Pause
            </button>
          )}
          <button type="button" onClick={start} className={secondaryButton} data-testid="game-breakout-restart">
            <RotateCcw size={15} aria-hidden="true" /> New game
          </button>
          <p className="text-xs text-muted">Top rows pay 50, bottom rows 10 — clearing the field ramps the ball speed.</p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
