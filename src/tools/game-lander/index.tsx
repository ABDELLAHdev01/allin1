import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, Play, RotateCcw, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

type Phase = 'idle' | 'flying' | 'landed' | 'over'

interface Input {
  thrust: boolean
  left: boolean
  right: boolean
}

interface TerrainPoint {
  x: number
  y: number
}

interface Pad {
  x1: number
  x2: number
  y: number
}

interface Terrain {
  points: TerrainPoint[]
  pads: Pad[]
}

interface Lander {
  x: number
  y: number
  vx: number
  vy: number
  angle: number
}

interface Hud {
  vs: number
  hs: number
  fuel: number
  alt: number
  angle: number
}

const CANVAS_W = 480
const CANVAS_H = 360
const GRAVITY = 28
const THRUST = 60
const ROT_SPEED = 2.6
const MAX_FUEL = 100
const FUEL_BURN = 14
const SAFE_VS = 26
const SAFE_HS = 22
const SAFE_TILT = 0.2
const STEP = 16
const PAD_W = 64
const PAD_SPAN = Math.round(PAD_W / STEP)
const LEG_DROP = 12
const LEG_SPREAD = 12
const ROUND_PAUSE = 1.4

const EMPTY_HUD: Hud = { vs: 0, hs: 0, fuel: MAX_FUEL, alt: 0, angle: 0 }

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max))
}

function makeTerrain(): Terrain {
  const points: TerrainPoint[] = []
  let y = 180 + Math.random() * 100
  for (let x = 0; x <= CANVAS_W; x += STEP) {
    y = clamp(y + (Math.random() - 0.5) * 34, 120, CANVAS_H - 34)
    points.push({ x, y })
  }
  const padCount = Math.random() < 0.5 ? 1 : 2
  const starts: number[] = []
  let guard = 0
  while (starts.length < padCount && guard < 200) {
    guard += 1
    const start = 1 + Math.floor(Math.random() * (points.length - 2 - PAD_SPAN))
    if (starts.every(existing => Math.abs(existing - start) > PAD_SPAN + 3)) starts.push(start)
  }
  const pads: Pad[] = starts.map(start => {
    const segment = points.slice(start, start + PAD_SPAN + 1)
    const flat = segment.reduce((sum, point) => sum + point.y, 0) / segment.length
    segment.forEach(point => {
      point.y = flat
    })
    return { x1: segment[0].x, x2: segment[segment.length - 1].x, y: flat }
  })
  return { points, pads }
}

function terrainY(points: TerrainPoint[], x: number): number {
  const clamped = clamp(x, 0, CANVAS_W)
  const index = Math.min(points.length - 2, Math.floor(clamped / STEP))
  const p0 = points[index]
  const p1 = points[index + 1]
  const t = (clamped - p0.x) / STEP
  return p0.y + (p1.y - p0.y) * t
}

function makeStars(): { x: number; y: number }[] {
  return Array.from({ length: 36 }, () => ({ x: Math.random() * CANVAS_W, y: Math.random() * 110 }))
}

function makeLander(): Lander {
  return {
    x: 60 + Math.random() * (CANVAS_W - 120),
    y: 16,
    vx: (Math.random() - 0.5) * 24,
    vy: 0,
    angle: (Math.random() - 0.5) * 0.3,
  }
}

export default function LanderPage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [score, setScore] = useState(0)
  const [round, setRound] = useState(1)
  const [best, setBest] = useState<number | null>(() => readPersonalBest('lander-best'))
  const [hud, setHud] = useState<Hud>(EMPTY_HUD)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const phaseRef = useRef<Phase>('idle')
  const scoreRef = useRef(0)
  const roundRef = useRef(1)
  const fuelRef = useRef(MAX_FUEL)
  const landerRef = useRef<Lander>(makeLander())
  const terrainRef = useRef<Terrain>(makeTerrain())
  const starsRef = useRef(makeStars())
  const inputRef = useRef<Input>({ thrust: false, left: false, right: false })
  const thrustingRef = useRef(false)
  const landTimerRef = useRef(0)
  const hudAccRef = useRef(0)
  const gainRef = useRef(0)

  const setPhaseBoth = useCallback((next: Phase) => {
    phaseRef.current = next
    setPhase(next)
  }, [])

  const pushHud = useCallback(() => {
    const lander = landerRef.current
    const altitude = Math.max(0, terrainY(terrainRef.current.points, lander.x) - (lander.y + LEG_DROP))
    setHud({
      vs: lander.vy,
      hs: lander.vx,
      fuel: fuelRef.current,
      alt: altitude,
      angle: lander.angle,
    })
  }, [])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    context.fillStyle = '#0b0d1c'
    context.fillRect(0, 0, CANVAS_W, CANVAS_H)
    context.fillStyle = 'rgba(244,245,251,0.65)'
    for (const star of starsRef.current) context.fillRect(star.x, star.y, 2, 2)
    const terrain = terrainRef.current
    context.beginPath()
    context.moveTo(0, CANVAS_H)
    for (const point of terrain.points) context.lineTo(point.x, point.y)
    context.lineTo(CANVAS_W, CANVAS_H)
    context.closePath()
    context.fillStyle = '#161a36'
    context.fill()
    context.strokeStyle = '#5b6285'
    context.lineWidth = 2
    context.beginPath()
    terrain.points.forEach((point, index) => (index === 0 ? context.moveTo(point.x, point.y) : context.lineTo(point.x, point.y)))
    context.stroke()
    context.strokeStyle = '#059669'
    context.lineWidth = 5
    for (const pad of terrain.pads) {
      context.beginPath()
      context.moveTo(pad.x1, pad.y)
      context.lineTo(pad.x2, pad.y)
      context.stroke()
    }
    const lander = landerRef.current
    context.save()
    context.translate(lander.x, lander.y)
    context.rotate(lander.angle)
    if (thrustingRef.current) {
      context.fillStyle = '#f97316'
      context.beginPath()
      context.moveTo(-4, 10)
      context.lineTo(4, 10)
      context.lineTo(0, 19 + Math.random() * 7)
      context.closePath()
      context.fill()
    }
    context.fillStyle = '#e8eaf6'
    context.fillRect(-8, -8, 16, 18)
    context.fillStyle = '#e5484d'
    context.beginPath()
    context.moveTo(-8, -8)
    context.lineTo(8, -8)
    context.lineTo(0, -16)
    context.closePath()
    context.fill()
    context.strokeStyle = '#b9bddd'
    context.lineWidth = 2
    context.beginPath()
    context.moveTo(-8, 10)
    context.lineTo(-LEG_SPREAD, LEG_DROP)
    context.moveTo(8, 10)
    context.lineTo(LEG_SPREAD, LEG_DROP)
    context.stroke()
    context.restore()
  }, [])

  const crash = useCallback(() => {
    pushHud()
    setPhaseBoth('over')
    if (savePersonalBest('lander-best', scoreRef.current)) setBest(scoreRef.current)
  }, [pushHud, setPhaseBoth])

  const nextRound = useCallback(() => {
    roundRef.current += 1
    setRound(roundRef.current)
    fuelRef.current = MAX_FUEL
    landerRef.current = makeLander()
    terrainRef.current = makeTerrain()
    starsRef.current = makeStars()
    pushHud()
    setPhaseBoth('flying')
  }, [pushHud, setPhaseBoth])

  const resolveTouchdown = useCallback(() => {
    const lander = landerRef.current
    const terrain = terrainRef.current
    const ground = terrainY(terrain.points, lander.x)
    lander.y = Math.min(lander.y, ground - LEG_DROP)
    const pad = terrain.pads.find(candidate => lander.x >= candidate.x1 && lander.x <= candidate.x2)
    const gentle = Math.abs(lander.vy) <= SAFE_VS && Math.abs(lander.vx) <= SAFE_HS && Math.abs(lander.angle) <= SAFE_TILT
    if (pad !== undefined && gentle) {
      lander.vx = 0
      lander.vy = 0
      const gain = 100 + Math.round(fuelRef.current) * 2
      scoreRef.current += gain
      setScore(scoreRef.current)
      gainRef.current = gain
      landTimerRef.current = 0
      pushHud()
      setPhaseBoth('landed')
    } else {
      crash()
    }
  }, [crash, pushHud, setPhaseBoth])

  const update = useCallback(
    (dt: number) => {
      const lander = landerRef.current
      const input = inputRef.current
      let thrusting = false
      if (input.thrust && fuelRef.current > 0) {
        lander.vx += Math.sin(lander.angle) * THRUST * dt
        lander.vy -= Math.cos(lander.angle) * THRUST * dt
        fuelRef.current = Math.max(0, fuelRef.current - FUEL_BURN * dt)
        thrusting = true
      }
      thrustingRef.current = thrusting
      if (input.left) lander.angle -= ROT_SPEED * dt
      if (input.right) lander.angle += ROT_SPEED * dt
      lander.vy += GRAVITY * dt
      lander.x += lander.vx * dt
      lander.y += lander.vy * dt
      if (lander.x < 12) {
        lander.x = 12
        lander.vx = Math.max(0, lander.vx)
      }
      if (lander.x > CANVAS_W - 12) {
        lander.x = CANVAS_W - 12
        lander.vx = Math.min(0, lander.vx)
      }
      if (lander.y < 14) {
        lander.y = 14
        lander.vy = Math.max(0, lander.vy)
      }
      const leftGround = terrainY(terrainRef.current.points, lander.x - LEG_SPREAD)
      const rightGround = terrainY(terrainRef.current.points, lander.x + LEG_SPREAD)
      if (lander.y + LEG_DROP >= leftGround || lander.y + LEG_DROP >= rightGround) {
        resolveTouchdown()
        return
      }
      hudAccRef.current += dt
      if (hudAccRef.current >= 0.1) {
        hudAccRef.current = 0
        pushHud()
      }
    },
    [pushHud, resolveTouchdown],
  )

  const start = useCallback(() => {
    scoreRef.current = 0
    roundRef.current = 1
    setScore(0)
    setRound(1)
    fuelRef.current = MAX_FUEL
    landerRef.current = makeLander()
    terrainRef.current = makeTerrain()
    starsRef.current = makeStars()
    pushHud()
    setPhaseBoth('flying')
    draw()
  }, [draw, pushHud, setPhaseBoth])

  useEffect(() => {
    if (phase !== 'flying' && phase !== 'landed') return
    let raf = 0
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.033)
      last = now
      if (phaseRef.current === 'flying') update(dt)
      else if (phaseRef.current === 'landed') {
        landTimerRef.current += dt
        if (landTimerRef.current >= ROUND_PAUSE) nextRound()
      }
      draw()
      raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [phase, update, nextRound, draw])

  useEffect(() => {
    const scrollKeys = new Set(['ArrowUp', 'ArrowLeft', 'ArrowRight', ' '])
    const press = (key: string, active: boolean) => {
      if (key === 'ArrowUp' || key === 'w' || key === 'W') inputRef.current.thrust = active
      else if (key === 'ArrowLeft' || key === 'a' || key === 'A') inputRef.current.left = active
      else if (key === 'ArrowRight' || key === 'd' || key === 'D') inputRef.current.right = active
    }
    const onKey = (event: KeyboardEvent) => {
      press(event.key, true)
      if (phaseRef.current === 'flying' && scrollKeys.has(event.key)) event.preventDefault()
    }
    const onKeyUp = (event: KeyboardEvent) => {
      press(event.key, false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('keyup', onKeyUp)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [])

  useEffect(() => {
    draw()
  }, [draw])

  const hold = (key: keyof Input) => ({
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.preventDefault()
      inputRef.current[key] = true
    },
    onPointerUp: () => {
      inputRef.current[key] = false
    },
    onPointerLeave: () => {
      inputRef.current[key] = false
    },
    onPointerCancel: () => {
      inputRef.current[key] = false
    },
  })

  const status =
    phase === 'idle'
      ? 'Press Start — ease off the throttle and aim for a green pad.'
      : phase === 'flying'
        ? 'Flying — land with low speed, low tilt, both legs on a pad.'
        : phase === 'landed'
          ? `Landed! +${gainRef.current} points — next pad incoming.`
          : `Crashed. Run over with ${score} points.`

  const degrees = Math.round((hud.angle * 180) / Math.PI)

  return (
    <ToolLayout slug="game-lander">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted">
          <p>
            Score <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink">{score}</span>
          </p>
          <p>
            Round <span className="font-bold text-ink">{round}</span>
          </p>
          <p className="inline-flex items-center gap-1" data-testid="game-lander-fuel">
            Fuel <span className="font-bold tabular-nums text-ink">{Math.ceil(hud.fuel)}%</span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Best {best ?? 0}
          </p>
        </div>

        <div className="mx-auto mt-4 grid w-full max-w-[480px] grid-cols-4 gap-2 text-center text-xs font-semibold text-muted">
          <p>
            Down <span className="tabular-nums text-ink">{hud.vs.toFixed(0)}</span>
          </p>
          <p>
            Drift <span className="tabular-nums text-ink">{hud.hs.toFixed(0)}</span>
          </p>
          <p>
            Altitude <span className="tabular-nums text-ink">{hud.alt.toFixed(0)}</span>
          </p>
          <p>
            Angle <span className="tabular-nums text-ink">{degrees}°</span>
          </p>
        </div>

        <div className="relative mx-auto mt-3 w-full max-w-[480px]">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="w-full touch-none rounded-[12px] border border-line bg-page"
            data-testid="game-lander-canvas"
          />
          {phase === 'landed' && (
            <p className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full border border-accent bg-tint px-4 py-1.5 text-sm font-bold text-accent">
              Landed! +{gainRef.current} — next pad incoming
            </p>
          )}
          {(phase === 'idle' || phase === 'over') && (
            <div className="absolute inset-0 grid place-items-center rounded-[12px] bg-surface/80 backdrop-blur-[2px]">
              <div className="flex flex-col items-center gap-3 text-center">
                <p className="text-3xl font-extrabold tracking-tight text-ink">{phase === 'over' ? 'Crashed' : 'Lander'}</p>
                {phase === 'over' && (
                  <p className="text-sm text-muted">
                    Score <span className="font-bold text-ink">{score}</span> · best {best ?? 0}
                  </p>
                )}
                <button type="button" onClick={start} className={primaryButton}>
                  <Play size={15} aria-hidden="true" /> {phase === 'over' ? 'New run' : 'Start'}
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="mt-3 text-center text-sm font-semibold text-ink" data-testid="game-lander-status" aria-live="polite">
          {status}
        </p>

        <div className="mx-auto mt-4 grid w-56 grid-cols-3 gap-2" aria-label="Touch controls">
          <button type="button" aria-label="Rotate left" {...hold('left')} className="grid touch-none place-items-center rounded-[10px] border border-line bg-soft py-2.5 text-ink">
            <ArrowLeft size={16} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Thrust" {...hold('thrust')} className="grid touch-none place-items-center rounded-[10px] border border-line bg-soft py-2.5 text-ink">
            <ArrowUp size={16} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Rotate right" {...hold('right')} className="grid touch-none place-items-center rounded-[10px] border border-line bg-soft py-2.5 text-ink">
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={start} className={secondaryButton} data-testid="game-lander-restart">
            <RotateCcw size={15} aria-hidden="true" /> New run
          </button>
          <p className="text-xs text-muted">Up/W thrust · arrows or A/D rotate — soft landings bank fuel bonus points</p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
