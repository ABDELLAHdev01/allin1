import { useEffect, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import SegmentedControl from '../../components/SegmentedControl'
import { primaryButton, secondaryButton } from '../../components/Layout'

type Cell = 'X' | 'O'
type Mode = '2p' | 'ai'

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function findWinner(board: (Cell | null)[]): { player: Cell; line: number[] } | null {
  for (const line of LINES) {
    const [a, b, c] = line
    if (board[a] !== null && board[a] === board[b] && board[a] === board[c]) {
      return { player: board[a] as Cell, line }
    }
  }
  return null
}

function boardFull(board: (Cell | null)[]): boolean {
  return board.every((cell) => cell !== null)
}

function withMove(board: (Cell | null)[], index: number, player: Cell): (Cell | null)[] {
  const next = [...board]
  next[index] = player
  return next
}

/** Depth-adjusted minimax score: wins are worth 10 - depth, losses depth - 10. */
function minimax(board: (Cell | null)[], current: Cell, ai: Cell, depth: number): number {
  const win = findWinner(board)
  if (win !== null) return win.player === ai ? 10 - depth : depth - 10
  if (boardFull(board)) return 0
  const other: Cell = current === 'X' ? 'O' : 'X'
  const scores = board
    .map((cell, index) => (cell === null ? index : -1))
    .filter((index) => index >= 0)
    .map((index) => minimax(withMove(board, index, current), other, ai, depth + 1))
  return current === ai ? Math.max(...scores) : Math.min(...scores)
}

function bestMoves(board: (Cell | null)[], ai: Cell): number[] {
  const other: Cell = ai === 'X' ? 'O' : 'X'
  const scored = board
    .map((cell, index) => (cell === null ? index : -1))
    .filter((index) => index >= 0)
    .map((index) => ({ index, score: minimax(withMove(board, index, ai), other, ai, 1) }))
  const top = Math.max(...scored.map((entry) => entry.score))
  return scored.filter((entry) => entry.score === top).map((entry) => entry.index)
}

const MODE_OPTIONS = [
  { value: '2p' as const, label: '2 players' },
  { value: 'ai' as const, label: 'vs AI' },
]

interface Tally {
  x: number
  o: number
  draws: number
}

export default function TicTacToePage() {
  const [mode, setMode] = useState<Mode>('ai')
  const [board, setBoard] = useState<(Cell | null)[]>(Array(9).fill(null))
  const [turn, setTurn] = useState<Cell>('X')
  const [winLine, setWinLine] = useState<number[] | null>(null)
  const [draw, setDraw] = useState(false)
  const [tally, setTally] = useState<Tally>({ x: 0, o: 0, draws: 0 })

  const gameOver = winLine !== null || draw
  const aiTurn = mode === 'ai' && !gameOver && turn === 'O'

  const play = (index: number): void => {
    if (gameOver || aiTurn || board[index] !== null) return
    const next = [...board]
    next[index] = turn
    setBoard(next)
    const win = findWinner(next)
    if (win !== null) {
      setWinLine(win.line)
      setTally((current) =>
        win.player === 'X' ? { ...current, x: current.x + 1 } : { ...current, o: current.o + 1 },
      )
    } else if (boardFull(next)) {
      setDraw(true)
      setTally((current) => ({ ...current, draws: current.draws + 1 }))
    } else {
      setTurn(turn === 'X' ? 'O' : 'X')
    }
  }

  useEffect(() => {
    if (!aiTurn) return
    const id = window.setTimeout(() => {
      const options = bestMoves(board, 'O')
      play(options[Math.floor(Math.random() * options.length)])
    }, 350)
    return () => window.clearTimeout(id)
  }, [aiTurn, board])

  const newGame = (nextMode: Mode = mode): void => {
    setMode(nextMode)
    setBoard(Array(9).fill(null))
    setTurn('X')
    setWinLine(null)
    setDraw(false)
  }

  const statusText =
    winLine !== null
      ? `${board[winLine[0]]} wins!`
      : draw
        ? 'Draw — the board is full.'
        : `${turn === 'X' ? 'X' : mode === 'ai' ? 'O (AI)' : 'O'} to move`

  return (
    <ToolLayout slug="game-tic-tac-toe">
      <div className={toolPanel}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="w-full max-w-[380px] shrink-0">
            <div
              className="grid grid-cols-3 gap-2 rounded-[12px] border border-line bg-tint p-2"
              data-testid="game-tic-tac-toe-board"
            >
              {board.map((cell, index) => {
                const highlighted = winLine !== null && winLine.includes(index)
                return (
                  <button
                    key={index}
                    type="button"
                    data-testid="game-tic-tac-toe-cell"
                    aria-label={`Cell ${index + 1}${cell === null ? ', empty' : `, ${cell}`}`}
                    onClick={() => play(index)}
                    disabled={cell !== null || gameOver || aiTurn}
                    className={`flex aspect-square items-center justify-center rounded-[10px] border border-line bg-surface text-[clamp(2rem,8vw,3rem)] font-bold leading-none transition-colors hover:bg-soft disabled:cursor-not-allowed ${
                      highlighted ? 'bg-tint ring-2 ring-accent ring-inset' : ''
                    }`}
                  >
                    {cell !== null ? (
                      <span className={cell === 'X' ? 'text-accent' : 'text-ink'}>{cell}</span>
                    ) : null}
                  </button>
                )
              })}
            </div>
            <p
              className="mt-3 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm font-semibold text-ink"
              data-testid="game-tic-tac-toe-status"
            >
              {statusText}
            </p>
          </div>

          <div className="min-w-0 flex-1">
            <div data-testid="game-tic-tac-toe-mode">
              <SegmentedControl label="Mode" value={mode} onChange={(next) => newGame(next)} options={MODE_OPTIONS} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" data-testid="game-tic-tac-toe-restart" onClick={() => newGame()} className={primaryButton}>
                <RotateCcw size={15} aria-hidden="true" /> New round
              </button>
              <button type="button" onClick={() => setTally({ x: 0, o: 0, draws: 0 })} className={secondaryButton}>
                Reset score
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-[10px] border border-line bg-soft p-3 text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">X wins</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{tally.x}</p>
              </div>
              <div className="rounded-[10px] border border-line bg-soft p-3 text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">O wins</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{tally.o}</p>
              </div>
              <div className="rounded-[10px] border border-line bg-soft p-3 text-center">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Draws</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{tally.draws}</p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted">
              X always starts. In AI mode you play X against an unbeatable minimax AI — the best you can hope for is a draw. The
              winning line is highlighted when a round ends.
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
