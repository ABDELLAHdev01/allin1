import { Bomb, Flag, RotateCcw, Trophy } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

interface Cell {
  mine: boolean
  revealed: boolean
  flagged: boolean
  adjacent: number
}

type Level = 'Beginner' | 'Intermediate' | 'Expert'

const DIFFICULTIES: Record<Level, { rows: number; cols: number; mines: number }> = {
  Beginner: { rows: 9, cols: 9, mines: 10 },
  Intermediate: { rows: 16, cols: 16, mines: 40 },
  Expert: { rows: 16, cols: 30, mines: 99 },
}

type Phase = 'idle' | 'running' | 'won' | 'lost'

const makeBoard = (level: Level): Cell[][] =>
  Array.from({ length: DIFFICULTIES[level].rows }, () =>
    Array.from({ length: DIFFICULTIES[level].cols }, () => ({ mine: false, revealed: false, flagged: false, adjacent: 0 })),
  )

export default function MinesweeperPage() {
  const [difficulty, setDifficulty] = useState<Level>('Beginner')
  const [board, setBoard] = useState<Cell[][]>(() => makeBoard('Beginner'))
  const [phase, setPhase] = useState<Phase>('idle')
  const [flags, setFlags] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [flagMode, setFlagMode] = useState(false)
  const [best, setBest] = useState<number | null>(() => readPersonalBest('minesweeper-Beginner'))

  const boardRef = useRef(board)
  const phaseRef = useRef<Phase>('idle')
  const elapsedRef = useRef(0)
  const minesPlacedRef = useRef(false)

  const setLevelState = (level: Level) => {
    boardRef.current = makeBoard(level)
    minesPlacedRef.current = false
    elapsedRef.current = 0
    phaseRef.current = 'running'
    setBoard(boardRef.current)
    setDifficulty(level)
    setPhase('running')
    setFlags(0)
    setElapsed(0)
    setBest(readPersonalBest(`minesweeper-${level}`))
  }

  const placeMines = useCallback((safeY: number, safeX: number, level: Level) => {
    const { rows, cols, mines } = DIFFICULTIES[level]
    const safe = new Set<number>()
    for (let dy = -1; dy <= 1; dy += 1)
      for (let dx = -1; dx <= 1; dx += 1) safe.add((safeY + dy) * 100 + safeX + dx)
    let placed = 0
    while (placed < mines) {
      const y = Math.floor(Math.random() * rows)
      const x = Math.floor(Math.random() * cols)
      if (safe.has(y * 100 + x)) continue
      if (boardRef.current[y][x].mine) continue
      boardRef.current[y][x].mine = true
      placed += 1
    }
    const offsets = [-1, 0, 1]
    for (let y = 0; y < rows; y += 1)
      for (let x = 0; x < cols; x += 1) {
        let adjacent = 0
        for (const dy of offsets)
          for (const dx of offsets) {
            const ny = y + dy
            const nx = x + dx
            if ((dy !== 0 || dx !== 0) && ny >= 0 && ny < rows && nx >= 0 && nx < cols && boardRef.current[ny][nx].mine) adjacent += 1
          }
        boardRef.current[y][x].adjacent = adjacent
      }
    minesPlacedRef.current = true
  }, [])

  const reveal = useCallback(
    (startY: number, startX: number) => {
      if (phaseRef.current === 'won' || phaseRef.current === 'lost') return
      if (!minesPlacedRef.current) placeMines(startY, startX, difficulty)
      const cell = boardRef.current[startY]?.[startX]
      if (!cell || cell.flagged) return
      if (cell.mine) {
        boardRef.current.forEach((row) => row.forEach((c) => { if (c.mine) c.revealed = true }))
        setBoard([...boardRef.current])
        phaseRef.current = 'lost'
        setPhase('lost')
        return
      }
      const queue: Array<[number, number]> = [[startY, startX]]
      while (queue.length > 0) {
        const [y, x] = queue.pop() as [number, number]
        const target = boardRef.current[y]?.[x]
        if (!target || target.revealed || target.flagged) continue
        target.revealed = true
        if (target.adjacent === 0) {
          for (let dy = -1; dy <= 1; dy += 1)
            for (let dx = -1; dx <= 1; dx += 1) {
              const ny = y + dy
              const nx = x + dx
              if (ny >= 0 && ny < boardRef.current.length && nx >= 0 && nx < boardRef.current[0].length) queue.push([ny, nx])
            }
        }
      }
      setBoard([...boardRef.current])
      const remaining = boardRef.current.flat().filter((c) => !c.mine && !c.revealed).length
      if (remaining === 0) {
        phaseRef.current = 'won'
        setPhase('won')
        if (savePersonalBest(`minesweeper-${difficulty}`, elapsedRef.current, 'low')) setBest(elapsedRef.current)
      }
    },
    [difficulty, placeMines],
  )

  const flagCell = useCallback((y: number, x: number) => {
    const cell = boardRef.current[y]?.[x]
    if (!cell || cell.revealed) return
    cell.flagged = !cell.flagged
    setBoard([...boardRef.current])
    setFlags(boardRef.current.flat().filter((c) => c.flagged).length)
  }, [])

  // Timer.
  useEffect(() => {
    if (phase !== 'running') return
    const interval = window.setInterval(() => {
      elapsedRef.current += 1
      setElapsed(elapsedRef.current)
    }, 1000)
    return () => window.clearInterval(interval)
  }, [phase])

  return (
    <ToolLayout slug="game-minesweeper">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <p>
            Mines left <span className="ml-1 font-bold text-ink" data-testid="game-minesweeper-mines">{Math.max(0, DIFFICULTIES[difficulty].mines - flags)}</span>
          </p>
          <p>
            Time <span className="ml-1 font-bold tabular-nums text-ink" data-testid="game-minesweeper-time">{elapsed}s</span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Best {best === null ? '—' : `${best}s`}
          </p>
          <button
            type="button"
            onClick={() => setFlagMode((current) => !current)}
            aria-pressed={flagMode}
            className={
              flagMode
                ? 'ml-auto inline-flex items-center gap-1.5 rounded-full border border-accent bg-tint px-3.5 py-1.5 text-sm font-semibold text-accent'
                : 'ml-auto inline-flex items-center gap-1.5 rounded-full border border-line bg-soft px-3.5 py-1.5 text-sm font-semibold text-muted'
            }
          >
            <Flag size={14} aria-hidden="true" /> Flag mode {flagMode ? 'on' : 'off'}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Difficulty">
          {(Object.keys(DIFFICULTIES) as Level[]).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setLevelState(level)}
              aria-pressed={difficulty === level}
              className={
                difficulty === level
                  ? 'min-h-9 rounded-full border border-accent bg-tint px-3.5 text-sm font-semibold text-accent'
                  : 'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted hover:border-accent hover:text-accent'
              }
            >
              {level}
            </button>
          ))}
        </div>

        <div className="mx-auto mt-4 w-fit overflow-x-auto" data-testid="game-minesweeper-board">
          <div className="grid gap-0.5" style={{ gridTemplateColumns: `repeat(${board[0].length}, minmax(0, 1fr))` }}>
            {board.map((row, y) =>
              row.map((cell, x) => (
                <button
                  key={`${y}-${x}`}
                  type="button"
                  onClick={() => (flagMode ? flagCell(y, x) : reveal(y, x))}
                  onContextMenu={(event) => {
                    event.preventDefault()
                    flagCell(y, x)
                  }}
                  aria-label={`cell ${y}-${x}`}
                  className={`grid h-7 w-7 place-items-center rounded-[4px] text-xs font-bold ${
                    cell.revealed ? (cell.mine ? 'bg-soft text-danger' : 'bg-soft text-ink') : 'bg-tint text-ink hover:bg-surface'
                  }`}
                >
                  {cell.revealed && cell.mine ? <Bomb size={13} aria-hidden="true" /> : cell.revealed && cell.adjacent > 0 ? cell.adjacent : cell.flagged ? <Flag size={12} aria-hidden="true" /> : ''}
                </button>
              )),
            )}
          </div>
        </div>

        {(phase === 'won' || phase === 'lost') && (
          <p className="mt-3 text-center text-sm font-bold text-ink" data-testid="game-minesweeper-status">
            {phase === 'won' ? 'Cleared! All mines avoided.' : 'Boom — you hit a mine.'}
          </p>
        )}

        <div className="mt-4">
          <button type="button" onClick={() => setLevelState(difficulty)} className={primaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> New game
          </button>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
