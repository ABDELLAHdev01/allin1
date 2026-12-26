import { useEffect, useState } from 'react'
import { ChevronDown, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import SegmentedControl from '../../components/SegmentedControl'
import { primaryButton, secondaryButton } from '../../components/Layout'
import type { ReactNode } from 'react'

type Mode = '2p' | 'ai'
type Player = 1 | 2

const ROWS = 6
const COLS = 7

/** board[row][col]; row 0 is the top row, discs fall to the highest row index. */
type Board = number[][]

function emptyBoard(): Board {
  return Array.from({ length: ROWS }, () => Array<number>(COLS).fill(0))
}

function isFull(board: Board, col: number): boolean {
  return board[0][col] !== 0
}

function dropRow(board: Board, col: number): number {
  for (let row = ROWS - 1; row >= 0; row -= 1) {
    if (board[row][col] === 0) return row
  }
  return -1
}

/** Returns the winning cell chain if `player` just completed four in a row at (row, col). */
function winLineAt(board: Board, row: number, col: number, player: Player): number[] | null {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ]
  for (const [dr, dc] of dirs) {
    const cells = [row * COLS + col]
    for (const sign of [-1, 1]) {
      let r = row + dr * sign
      let c = col + dc * sign
      while (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
        cells.push(r * COLS + c)
        r += dr * sign
        c += dc * sign
      }
    }
    if (cells.length >= 4) return cells
  }
  return null
}

function dropped(board: Board, col: number, player: Player): Board | null {
  const row = dropRow(board, col)
  if (row < 0) return null
  const next = board.map((line) => [...line])
  next[row][col] = player
  return next
}

function boardFull(board: Board): boolean {
  return board[0].every((cell) => cell !== 0)
}

function aiChooseColumn(board: Board): number {
  const open = [0, 1, 2, 3, 4, 5, 6].filter((col) => !isFull(board, col))
  const winsNow = open.find((col) => {
    const next = dropped(board, col, 2)
    return next !== null && winLineAt(next, dropRow(board, col), col, 2) !== null
  })
  if (winsNow !== undefined) return winsNow

  const mustBlock = open.find((col) => {
    const next = dropped(board, col, 1)
    return next !== null && winLineAt(next, dropRow(board, col), col, 1) !== null
  })
  if (mustBlock !== undefined) return mustBlock

  const safe = open.filter((col) => {
    const next = dropped(board, col, 2)
    if (next === null) return false
    return !open.some((reply) => {
      const counter = dropped(next, reply, 1)
      return counter !== null && winLineAt(counter, dropRow(next, reply), reply, 1) !== null
    })
  })
  const pool = safe.length > 0 ? safe : open
  const bestDistance = Math.min(...pool.map((col) => Math.abs(col - 3)))
  const centered = pool.filter((col) => Math.abs(col - 3) === bestDistance)
  return centered[Math.floor(Math.random() * centered.length)]
}

const MODE_OPTIONS = [
  { value: '2p' as const, label: '2 players' },
  { value: 'ai' as const, label: 'vs AI' },
]

interface Tally {
  red: number
  gold: number
  draws: number
}

function Cell({ value, winning }: { value: number; winning: boolean }): ReactNode {
  const disc =
    value === 1 ? 'bg-danger' : value === 2 ? 'bg-accent' : 'bg-soft border border-line'
  return (
    <div className="flex aspect-square items-center justify-center">
      <div
        className={`h-[86%] w-[86%] rounded-full ${disc} ${winning ? 'animate-pulse ring-2 ring-ink ring-inset' : ''}`}
      />
    </div>
  )
}

export default function ConnectFourPage() {
  const [mode, setMode] = useState<Mode>('2p')
  const [board, setBoard] = useState<Board>(emptyBoard)
  const [turn, setTurn] = useState<Player>(1)
  const [winCells, setWinCells] = useState<number[] | null>(null)
  const [draw, setDraw] = useState(false)
  const [tally, setTally] = useState<Tally>({ red: 0, gold: 0, draws: 0 })

  const gameOver = winCells !== null || draw
  const aiTurn = mode === 'ai' && !gameOver && turn === 2

  const finish = (cells: number[] | null, winner: Player | null): void => {
    setWinCells(cells)
    setTally((current) =>
      winner === 1
        ? { ...current, red: current.red + 1 }
        : winner === 2
          ? { ...current, gold: current.gold + 1 }
          : { ...current, draws: current.draws + 1 },
    )
  }

  const play = (col: number): void => {
    if (gameOver || aiTurn) return
    const row = dropRow(board, col)
    if (row < 0) return
    const next = board.map((line) => [...line])
    next[row][col] = turn
    setBoard(next)
    const line = winLineAt(next, row, col, turn)
    if (line !== null) {
      finish(line, turn)
    } else if (boardFull(next)) {
      setDraw(true)
      finish(null, null)
    } else {
      setTurn(turn === 1 ? 2 : 1)
    }
  }

  useEffect(() => {
    if (!aiTurn) return
    const id = window.setTimeout(() => {
      play(aiChooseColumn(board))
    }, 450)
    return () => window.clearTimeout(id)
  }, [aiTurn, board])

  const newGame = (nextMode: Mode = mode): void => {
    setMode(nextMode)
    setBoard(emptyBoard())
    setTurn(1)
    setWinCells(null)
    setDraw(false)
  }

  const statusText =
    winCells !== null
      ? `${turn === 1 ? 'Red' : 'Gold'} wins — four in a row!`
      : draw
        ? 'Draw — the grid is full.'
        : `${turn === 1 ? 'Red' : mode === 'ai' ? 'Gold (AI)' : 'Gold'} to drop`

  return (
    <ToolLayout slug="game-connect-four">
      <div className={toolPanel}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="w-full max-w-[480px] shrink-0">
            <div className="grid grid-cols-7 gap-1.5">
              {[0, 1, 2, 3, 4, 5, 6].map((col) => {
                const full = isFull(board, col)
                return (
                  <button
                    key={col}
                    type="button"
                    data-testid={`game-connect-four-col-${col}`}
                    aria-label={`Drop a disc in column ${col + 1}`}
                    onClick={() => play(col)}
                    disabled={gameOver || aiTurn || full}
                    className="flex items-center justify-center rounded-[10px] border border-line bg-soft py-1.5 text-muted transition-colors hover:bg-tint hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                )
              })}
            </div>
            <div
              className="mt-1.5 grid grid-cols-7 gap-1.5 rounded-[12px] border border-line bg-tint p-1.5"
              data-testid="game-connect-four-board"
            >
              {board.map((line, row) =>
                line.map((value, col) => (
                  <button
                    key={`${row}-${col}`}
                    type="button"
                    aria-label={`Column ${col + 1}, row ${row + 1}`}
                    onClick={() => play(col)}
                    className="cursor-pointer"
                    disabled={gameOver || aiTurn}
                  >
                    <Cell value={value} winning={winCells !== null && winCells.includes(row * COLS + col)} />
                  </button>
                )),
              )}
            </div>
            <p
              className="mt-3 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm font-semibold text-ink"
              data-testid="game-connect-four-status"
            >
              {statusText}
            </p>
          </div>

          <div className="min-w-0 flex-1">
            <SegmentedControl label="Mode" value={mode} onChange={(next) => newGame(next)} options={MODE_OPTIONS} />
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" data-testid="game-connect-four-restart" onClick={() => newGame()} className={primaryButton}>
                <RotateCcw size={15} aria-hidden="true" /> New game
              </button>
              <button type="button" onClick={() => setTally({ red: 0, gold: 0, draws: 0 })} className={secondaryButton}>
                Reset score
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-[10px] border border-line bg-soft p-3 text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Red wins</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{tally.red}</p>
              </div>
              <div className="rounded-[10px] border border-line bg-soft p-3 text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Gold wins</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{tally.gold}</p>
              </div>
              <div className="rounded-[10px] border border-line bg-soft p-3 text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Draws</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{tally.draws}</p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted">
              Click a column to drop your disc. Red starts; in AI mode you play Red against Gold. Connect four in a row — across,
              down, or diagonally — to win. The winning line pulses when the game ends.
            </p>
          </div>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
