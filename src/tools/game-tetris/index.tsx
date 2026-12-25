import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

const COLS = 10
const ROWS = 20
const CELL = 24
const COLORS: Record<string, string> = {
  I: '#06b6d4', J: '#6366f1', L: '#f59e0b', O: '#eab308',
  S: '#22c55e', T: '#a855f7', Z: '#ef4444',
}
const SHAPES: Record<string, number[][]> = {
  I: [[1, 1, 1, 1]],
  J: [[1, 0, 0], [1, 1, 1]],
  L: [[0, 0, 1], [1, 1, 1]],
  O: [[1, 1], [1, 1]],
  S: [[0, 1, 1], [1, 1, 0]],
  T: [[0, 1, 0], [1, 1, 1]],
  Z: [[1, 1, 0], [0, 1, 1]],
}
const KINDS = Object.keys(SHAPES)

interface Piece {
  kind: string
  shape: number[][]
  x: number
  y: number
}

const emptyBoard = () => Array.from({ length: ROWS }, () => Array<string>(COLS).fill(''))
const rotateShape = (shape: number[][]): number[][] => shape[0].map((_, col) => shape.map((row) => row[col]).reverse())

export default function TetrisPage() {
  const [phase, setPhase] = useState<'idle' | 'running' | 'paused' | 'over'>('idle')
  const [lines, setLines] = useState(0)
  const [level, setLevel] = useState(1)
  const [best, setBest] = useState<number | null>(() => readPersonalBest('tetris-lines'))
  const [holdKind, setHoldKind] = useState<string | null>(null)
  const [holdUsed, setHoldUsed] = useState(false)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const boardRef = useRef<string[][]>(emptyBoard())
  const pieceRef = useRef<Piece | null>(null)
  const bagRef = useRef<string[]>([...KINDS].sort(() => Math.random() - 0.5))
  const holdRef = useRef<string | null>(null)
  const linesRef = useRef(0)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    context.clearRect(0, 0, canvas.width, canvas.height)
    const piece = pieceRef.current
    if (!piece) return
    // Ghost projection.
    let ghost = 0
    while (
      !piece.shape.some((row, y) =>
        row.some((cell, x) => {
          const by = piece.y + y + ghost + 1
          const bx = piece.x + x
          return cell && (by >= ROWS || (by >= 0 && boardRef.current[by][bx] !== ''))
        }),
      )
    )
      ghost += 1
    context.fillStyle = 'rgba(128,128,128,0.35)'
    piece.shape.forEach((row, y) =>
      row.forEach((cell, x) => {
        if (cell && piece.y + y + ghost >= 0) context.fillRect((piece.x + x) * CELL + 1, (piece.y + y + ghost) * CELL + 1, CELL - 2, CELL - 2)
      }),
    )
    context.fillStyle = COLORS[piece.kind] ?? '#888'
    piece.shape.forEach((row, y) =>
      row.forEach((cell, x) => {
        if (cell && piece.y + y >= 0) context.fillRect((piece.x + x) * CELL + 1, (piece.y + y) * CELL + 1, CELL - 2, CELL - 2)
      }),
    )
  }, [])

  const spawn = useCallback(() => {
    if (bagRef.current.length === 0) bagRef.current = [...KINDS].sort(() => Math.random() - 0.5)
    const kind = bagRef.current.pop() ?? 'T'
    const shape = SHAPES[kind]
    pieceRef.current = { kind, shape, x: Math.floor((COLS - shape[0].length) / 2), y: 0 }
    const piece = pieceRef.current
    const spawnBlocked = piece.shape.some((row, y) =>
      row.some((cell, x) => cell && y >= 0 && boardRef.current[y][piece.x + x] !== ''),
    )
    draw()
    if (spawnBlocked) {
      pieceRef.current = null
      setPhase('over')
      if (savePersonalBest('tetris-lines', linesRef.current)) setBest(linesRef.current)
    }
  }, [draw, setBest])

  const lock = useCallback(() => {
    const piece = pieceRef.current
    if (!piece) return
    piece.shape.forEach((row, y) =>
      row.forEach((cell, x) => {
        if (cell && piece.y + y >= 0) boardRef.current[piece.y + y][piece.x + x] = piece.kind
      }),
    )
    let cleared = 0
    for (let y = ROWS - 1; y >= 0; y -= 1)
      if (boardRef.current[y].every((cell) => cell !== '')) {
        boardRef.current.splice(y, 1)
        boardRef.current.push(Array(COLS).fill(''))
        cleared += 1
        y += 1
      }
    if (cleared > 0) {
      linesRef.current += [0, 100, 300, 500, 800][cleared]
      setLines(linesRef.current)
      if (savePersonalBest('tetris-lines', linesRef.current)) setBest(linesRef.current)
    }
    setHoldUsed(false)
    pieceRef.current = null
    spawn()
  }, [spawn, setBest, setHoldUsed])

  const collides = useCallback((shape: number[][], px: number, py: number) =>
    shape.some((row, y) =>
      row.some((cell, x) => {
        if (!cell) return false
        const bx = px + x
        const by = py + y
        return bx < 0 || bx >= COLS || by >= ROWS || (by >= 0 && boardRef.current[by][bx] !== '')
      }),
    ), [])

  const tick = useCallback(() => {
    const piece = pieceRef.current
    if (!piece) return
    if (collides(piece.shape, piece.x, piece.y + 1)) lock()
    else {
      piece.y += 1
      draw()
    }
  }, [collides, lock, draw])

  const start = useCallback(() => {
    boardRef.current = emptyBoard()
    bagRef.current = [...KINDS].sort(() => Math.random() - 0.5)
    linesRef.current = 0
    holdRef.current = null
    setLines(0)
    setLevel(1)
    setHoldKind(null)
    setHoldUsed(false)
    spawn()
    setPhase('running')
  }, [spawn, setHoldUsed])

  // Keyboard controls.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'p' || event.key === 'P') {
        setPhase((current) => (current === 'running' ? 'paused' : current === 'paused' ? 'running' : current))
        return
      }
      if (phase !== 'running') return
      const piece = pieceRef.current
      if (!piece) return
      const handlers: Record<string, () => void> = {
        ArrowLeft: () => {
          if (!collides(piece.shape, piece.x - 1, piece.y)) piece.x -= 1
        },
        ArrowRight: () => {
          if (!collides(piece.shape, piece.x + 1, piece.y)) piece.x += 1
        },
        ArrowDown: () => {
          if (!collides(piece.shape, piece.x, piece.y + 1)) piece.y += 1
          else lock()
        },
        ArrowUp: () => {
          const rotated = rotateShape(piece.shape)
          if (!collides(rotated, piece.x, piece.y)) piece.shape = rotated
        },
        ' ': () => {
          while (!collides(piece.shape, piece.x, piece.y + 1)) piece.y += 1
          lock()
        },
        c: () => {
          if (holdUsed) return
          const previous = holdRef.current
          holdRef.current = piece.kind
          setHoldKind(piece.kind)
          setHoldUsed(true)
          if (previous) pieceRef.current = { kind: previous, shape: SHAPES[previous], x: Math.floor(COLS / 2 - 1), y: 0 }
          else spawn()
        },
      }
      const handler = handlers[event.key]
      if (handler === undefined) return
      event.preventDefault()
      handler()
      draw()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, collides, lock, spawn, draw, holdUsed, setHoldUsed])

  // Gravity: level ramps every 4 cleared lines (lines score x100).
  useEffect(() => {
    if (phase !== 'running') return
    const gravityLevel = Math.max(1, Math.floor(linesRef.current / 400) + 1)
    setLevel(gravityLevel)
    const interval = window.setInterval(tick, Math.max(110, 800 - (gravityLevel - 1) * 100))
    return () => window.clearInterval(interval)
  }, [phase, lines, tick])

  return (
    <ToolLayout slug="game-tetris">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted" data-testid="game-tetris-hud">
          <p>
            Lines <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="game-tetris-lines">{lines}</span>
          </p>
          <p>
            Level <span className="font-bold text-ink">{level}</span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Best {best ?? 0}
          </p>
          <p className="ml-auto rounded-full border border-line bg-soft px-3 py-1 text-xs font-semibold text-muted">
            Hold: {holdKind ?? '—'}
          </p>
        </div>
        <canvas
          ref={canvasRef}
          width={COLS * CELL}
          height={ROWS * CELL}
          className="mx-auto mt-4 w-full max-w-[240px] rounded-[12px] border border-line bg-page"
          data-testid="game-tetris-canvas"
        />
        <p className="mt-3 text-center text-xs text-muted">← → move · ↑ rotate · ↓ soft drop · Space hard drop · C hold · P pause</p>
        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={start} className={primaryButton} data-testid="game-tetris-restart">
            <RotateCcw size={15} aria-hidden="true" /> {phase === 'over' ? 'Play again' : 'New game'}
          </button>
          <button type="button" onClick={() => setPhase(phase === 'running' ? 'paused' : 'running')} className={secondaryButton}>
            {phase === 'running' ? (
              <>
                <Pause size={15} aria-hidden="true" /> Pause
              </>
            ) : (
              <>
                <Play size={15} aria-hidden="true" /> Resume
              </>
            )}
          </button>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
