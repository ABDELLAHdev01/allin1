import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Dices, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

type RafHandle = number

const CANVAS_SIZE = 340
const TOP_ANGLE = -Math.PI / 2
const FULL_TURN = Math.PI * 2
const MIN_SPIN_MS = 2800
const MAX_EXTRA_SPIN_MS = 600
const MIN_TURNS = 4
const MAX_EXTRA_TURNS = 2

/** Eight mid-saturation hues with white labels that stay legible on light and dark panels. */
const SEGMENT_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#8b5cf6', '#14b8a6']
const ACCENT = '#454bd6'

/** Uniform integer in [0, maxExclusive) via crypto rejection sampling (no modulo bias). */
function randomIndex(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0
  const buffer = new Uint32Array(1)
  const limit = 4294967296 - (4294967296 % maxExclusive)
  let value = 0
  do {
    crypto.getRandomValues(buffer)
    value = buffer[0]
  } while (value >= limit)
  return value % maxExclusive
}

function randomFraction(): number {
  const buffer = new Uint32Array(1)
  crypto.getRandomValues(buffer)
  return buffer[0] / 4294967296
}

function drawWheel(canvas: HTMLCanvasElement, names: string[], rotation: number): void {
  const context = canvas.getContext('2d')
  if (context === null) return
  const ratio = Math.max(window.devicePixelRatio || 1, 1)
  const pixelSize = Math.round(CANVAS_SIZE * ratio)
  if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
    canvas.width = pixelSize
    canvas.height = pixelSize
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE)

  const center = CANVAS_SIZE / 2
  const radius = center - 8
  const segment = FULL_TURN / names.length

  for (let index = 0; index < names.length; index += 1) {
    const start = rotation + index * segment
    context.beginPath()
    context.moveTo(center, center)
    context.arc(center, center, radius, start, start + segment)
    context.closePath()
    context.fillStyle = SEGMENT_COLORS[index % SEGMENT_COLORS.length]
    context.fill()
    context.lineWidth = 1
    context.strokeStyle = '#ffffff'
    context.stroke()
  }

  if (names.length <= 24) {
    context.save()
    context.translate(center, center)
    context.fillStyle = '#ffffff'
    context.font = `600 ${names.length > 12 ? 11 : 13}px system-ui, sans-serif`
    context.textAlign = 'right'
    context.textBaseline = 'middle'
    for (let index = 0; index < names.length; index += 1) {
      const name = names[index]
      const label = name.length > 16 ? `${name.slice(0, 15)}…` : name
      context.save()
      context.rotate(rotation + (index + 0.5) * segment)
      context.fillText(label, radius - 14, 0)
      context.restore()
    }
    context.restore()
  }

  context.beginPath()
  context.arc(center, center, radius + 3, 0, FULL_TURN)
  context.lineWidth = 3
  context.strokeStyle = ACCENT
  context.stroke()

  context.beginPath()
  context.arc(center, center, 18, 0, FULL_TURN)
  context.fillStyle = '#ffffff'
  context.fill()
  context.lineWidth = 2
  context.strokeStyle = ACCENT
  context.stroke()

  context.beginPath()
  context.moveTo(center - 11, 6)
  context.lineTo(center + 11, 6)
  context.lineTo(center, 26)
  context.closePath()
  context.fillStyle = ACCENT
  context.fill()
}

export default function WheelSpinnerPage() {
  const [raw, setRaw] = useState('')
  const [winner, setWinner] = useState<string | null>(null)
  const [spinning, setSpinning] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rotationRef = useRef(0)
  const frameRef = useRef<RafHandle | null>(null)

  const names = raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
  const namesKey = names.join('\n')
  const canSpin = names.length >= 2

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (canvas !== null) drawWheel(canvas, names, rotationRef.current)
    // namesKey tracks the parsed list without re-running on every keystroke re-render.
  }, [namesKey])

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current)
    },
    [],
  )

  function paint() {
    const canvas = canvasRef.current
    if (canvas !== null) drawWheel(canvas, names, rotationRef.current)
  }

  function spin() {
    if (spinning || !canSpin) return
    setSpinning(true)
    setWinner(null)

    const winnerIndex = randomIndex(names.length)
    const offset = 0.15 + randomFraction() * 0.7
    const segment = FULL_TURN / names.length
    const target = TOP_ANGLE - (winnerIndex + offset) * segment
    const from = rotationRef.current
    const forward = (((target - from) % FULL_TURN) + FULL_TURN) % FULL_TURN
    const total = forward + FULL_TURN * (MIN_TURNS + randomIndex(MAX_EXTRA_TURNS + 1))
    const duration = MIN_SPIN_MS + randomIndex(MAX_EXTRA_SPIN_MS + 1)
    const startedAt = performance.now()

    const tick = (now: number) => {
      const progress = Math.min((now - startedAt) / duration, 1)
      const eased = 1 - (1 - progress) ** 3
      rotationRef.current = from + total * eased
      paint()
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick)
      } else {
        rotationRef.current = (((from + total) % FULL_TURN) + FULL_TURN) % FULL_TURN
        frameRef.current = null
        setSpinning(false)
        setWinner(names[winnerIndex])
      }
    }
    frameRef.current = requestAnimationFrame(tick)
  }

  function reset() {
    setRaw('')
    setWinner(null)
    rotationRef.current = 0
  }

  const resultText = spinning
    ? 'Spinning...'
    : winner !== null
      ? `Winner: ${winner}`
      : canSpin
        ? 'Ready when you are — press Spin to pick a winner.'
        : 'Add at least two names to spin the wheel.'

  return (
    <ToolLayout slug="wheel-spinner" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-start gap-6">
          <div className="min-w-[260px] flex-1">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Names</span>
              <textarea
                aria-label="Names, one per line"
                value={raw}
                onChange={(event) => setRaw(event.target.value)}
                rows={9}
                spellCheck={false}
                placeholder={'Maria\nKenji\nAmara\nLeo'}
                className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
              />
            </label>
            <p className="mt-1 text-xs text-muted">Each line is one entry. Blank lines are ignored.</p>
            {!canSpin ? <p className="mt-1 text-xs text-danger">Enter at least two names to spin the wheel.</p> : null}

            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={spin} disabled={spinning || !canSpin} className={primaryButton}>
                <Dices size={16} aria-hidden="true" /> Spin
              </button>
              <button type="button" onClick={reset} disabled={spinning || (raw === '' && winner === null)} className={secondaryButton}>
                <RotateCcw size={15} aria-hidden="true" /> Reset
              </button>
            </div>
          </div>

          <div className="flex w-full max-w-[340px] flex-col items-center">
            {canSpin ? (
              <canvas
                ref={canvasRef}
                role="img"
                aria-label="Spinner wheel with one segment per name"
                className="aspect-square w-full"
              />
            ) : (
              <div className="grid aspect-square w-full place-items-center rounded-full border border-dashed border-line bg-soft p-8 text-center">
                <p className="text-sm text-muted">The wheel appears here once you add at least two names.</p>
              </div>
            )}
          </div>
        </div>

        <div data-result className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-5 text-center">
          <p className={winner !== null && !spinning ? 'text-2xl font-extrabold tracking-tight' : 'text-sm text-muted'}>
            {resultText}
          </p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
