import { useEffect, useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import SegmentedControl from '../../components/SegmentedControl'
import { primaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'
import {
  aiBestMove,
  applyMove,
  colorOf,
  initialPosition,
  legalMoves,
  moveToSan,
  squareName,
  statusOf,
} from './engine'
import type { Color, Move, Piece, Position } from './engine'

const WINS_KEY = 'chess-best-wins'
const AI_DEPTH = 3

type Mode = '2p' | 'ai'

const GLYPH: Record<Piece, string> = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
}

const VALUE: Record<string, number> = { P: 1, N: 3, B: 3, R: 5, Q: 9, p: 1, n: 3, b: 3, r: 5, q: 9 }

interface Captured {
  /** Pieces captured BY White (black pieces). */
  w: Piece[]
  /** Pieces captured BY Black (white pieces). */
  b: Piece[]
}

function capturedValue(list: Piece[]): number {
  return list.reduce((total, piece) => total + VALUE[piece], 0)
}

const MODE_OPTIONS = [
  { value: '2p' as const, label: '2 players' },
  { value: 'ai' as const, label: 'vs AI' },
]

const SIDE_OPTIONS = [
  { value: 'w' as const, label: 'White' },
  { value: 'b' as const, label: 'Black' },
]

export default function ChessPage() {
  const [mode, setMode] = useState<Mode>('2p')
  const [playerColor, setPlayerColor] = useState<Color>('w')
  const [pos, setPos] = useState<Position>(initialPosition)
  const [selected, setSelected] = useState<number | null>(null)
  const [history, setHistory] = useState<string[]>([])
  const [captured, setCaptured] = useState<Captured>({ w: [], b: [] })
  const [lastMove, setLastMove] = useState<{ from: number; to: number } | null>(null)
  const [wins, setWins] = useState(0)
  const [bestWins, setBestWins] = useState<number | null>(() => readPersonalBest(WINS_KEY))

  const moves = useMemo(() => legalMoves(pos), [pos])
  const status = useMemo(() => statusOf(pos, moves), [pos, moves])
  const gameOver = status === 'checkmate' || status === 'stalemate'
  const aiThinking = mode === 'ai' && !gameOver && pos.turn !== playerColor

  const playMove = (move: Move): void => {
    const mover = pos.turn
    const san = moveToSan(pos, move)
    const next = applyMove(pos, move)
    setPos(next)
    setHistory((current) => [...current, san])
    if (move.captured !== null) {
      setCaptured((current) => ({ ...current, [mover]: [...current[mover], move.captured as Piece] }))
    }
    setLastMove({ from: move.from, to: move.to })
    setSelected(null)
    if (mode === 'ai' && mover === playerColor && statusOf(next) === 'checkmate') {
      const nextWins = wins + 1
      setWins(nextWins)
      if (savePersonalBest(WINS_KEY, nextWins, 'high')) setBestWins(nextWins)
    }
  }

  useEffect(() => {
    if (!aiThinking) return
    const id = window.setTimeout(() => {
      const move = aiBestMove(pos, AI_DEPTH)
      if (move !== null) playMove(move)
    }, 250)
    return () => window.clearTimeout(id)
  }, [aiThinking, pos])

  const handleSquare = (sq: number): void => {
    if (gameOver || aiThinking) return
    if (selected !== null) {
      const move = moves.find((m) => m.from === selected && m.to === sq)
      if (move !== undefined) {
        playMove(move)
        return
      }
    }
    const piece = pos.board[sq]
    if (piece !== null && colorOf(piece) === pos.turn) {
      setSelected(sq === selected ? null : sq)
    } else {
      setSelected(null)
    }
  }

  const newGame = (nextMode: Mode = mode, nextColor: Color = playerColor): void => {
    setMode(nextMode)
    setPlayerColor(nextColor)
    setPos(initialPosition())
    setSelected(null)
    setHistory([])
    setCaptured({ w: [], b: [] })
    setLastMove(null)
  }

  const flipped = mode === 'ai' && playerColor === 'b'
  const ranks = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]
  const files = flipped ? [7, 6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6, 7]

  const destSquares = selected === null ? [] : moves.filter((m) => m.from === selected).map((m) => m.to)
  const kingSquare =
    status === 'check' || status === 'checkmate'
      ? pos.board.indexOf(pos.turn === 'w' ? 'K' : 'k')
      : -1

  const turnName = pos.turn === 'w' ? 'White' : 'Black'
  const statusText =
    status === 'checkmate'
      ? `Checkmate — ${pos.turn === 'w' ? 'Black' : 'White'} wins!`
      : status === 'stalemate'
        ? 'Draw — stalemate.'
        : `${turnName} to move${status === 'check' ? ' — check!' : ''}${aiThinking ? ' (AI thinking…)' : ''}`

  const materialLead = capturedValue(captured.w) - capturedValue(captured.b)

  return (
    <ToolLayout slug="game-chess">
      <div className={toolPanel}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="w-full max-w-[560px] shrink-0">
            <div className="grid grid-cols-8 border border-line" data-testid="game-chess-board">
              {ranks.map((r) =>
                files.map((f) => {
                  const sq = r * 8 + f
                  const piece = pos.board[sq]
                  const isSelected = selected === sq
                  const isDest = destSquares.includes(sq)
                  const isDestCapture = isDest && piece !== null
                  const isLast = lastMove !== null && (lastMove.from === sq || lastMove.to === sq)
                  const isLight = (r + f) % 2 === 0
                  const inCheck = sq === kingSquare
                  const ringClass =
                    isDestCapture || inCheck
                      ? 'ring-2 ring-danger ring-inset'
                      : isSelected
                        ? 'ring-2 ring-accent ring-inset'
                        : isLast
                          ? 'ring-1 ring-accent ring-inset'
                          : ''
                  return (
                    <button
                      key={sq}
                      type="button"
                      data-testid="game-chess-square"
                      aria-label={`${squareName(sq)}${piece === null ? ', empty' : `, ${colorOf(piece) === 'w' ? 'white' : 'black'} ${GLYPH[piece]}`}`}
                      onClick={() => handleSquare(sq)}
                      className={`relative flex aspect-square select-none items-center justify-center text-[clamp(1.5rem,4.5vw,2.5rem)] leading-none ${ringClass} ${
                        isLight ? 'bg-surface' : 'bg-tint'
                      }`}
                    >
                      {piece !== null ? <span className="text-ink">{GLYPH[piece]}</span> : null}
                      {isDest && piece === null ? (
                        <span className="absolute h-[22%] w-[22%] rounded-full bg-accent" aria-hidden="true" />
                      ) : null}
                    </button>
                  )
                }),
              )}
            </div>
            <p
              className="mt-3 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm font-semibold text-ink"
              data-testid="game-chess-status"
            >
              {statusText}
            </p>
          </div>

          <div className="min-w-0 flex-1">
            <div data-testid="game-chess-mode" className="grid gap-4 sm:grid-cols-2">
              <SegmentedControl
                label="Mode"
                value={mode}
                onChange={(next) => newGame(next)}
                options={MODE_OPTIONS}
              />
              {mode === 'ai' ? (
                <SegmentedControl
                  label="Play as"
                  value={playerColor}
                  onChange={(next) => newGame('ai', next)}
                  options={SIDE_OPTIONS}
                />
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <button type="button" data-testid="game-chess-restart" onClick={() => newGame()} className={primaryButton}>
                <RotateCcw size={15} aria-hidden="true" /> New game
              </button>
              {mode === 'ai' ? (
                <p className="text-sm text-muted">
                  Wins vs AI:{' '}
                  <span className="font-bold tabular-nums text-ink">{wins}</span> (best{' '}
                  <span className="font-bold tabular-nums text-ink">{bestWins ?? 0}</span>)
                </p>
              ) : null}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-[10px] border border-line bg-soft p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Captured by White</p>
                <p className="mt-1 min-h-8 text-2xl leading-8 text-ink">
                  {captured.w.length === 0 ? (
                    <span className="text-sm text-muted">—</span>
                  ) : (
                    captured.w.map((piece, index) => <span key={index}>{GLYPH[piece]}</span>)
                  )}
                </p>
              </div>
              <div className="rounded-[10px] border border-line bg-soft p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Captured by Black</p>
                <p className="mt-1 min-h-8 text-2xl leading-8 text-ink">
                  {captured.b.length === 0 ? (
                    <span className="text-sm text-muted">—</span>
                  ) : (
                    captured.b.map((piece, index) => <span key={index}>{GLYPH[piece]}</span>)
                  )}
                </p>
              </div>
            </div>
            {materialLead !== 0 ? (
              <p className="mt-2 text-sm text-muted">
                Material: {materialLead > 0 ? 'White' : 'Black'} leads by {Math.abs(materialLead)}
              </p>
            ) : null}

            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Move history</p>
            <ol
              className="mt-1 max-h-44 overflow-y-auto rounded-[10px] border border-line bg-soft p-3 text-sm leading-7 text-ink"
              data-testid="game-chess-history"
            >
              {history.length === 0 ? (
                <li className="text-muted">No moves yet — White starts.</li>
              ) : (
                Array.from({ length: Math.ceil(history.length / 2) }, (_, pair) => (
                  <li key={pair} className="flex gap-2">
                    <span className="w-6 shrink-0 text-right tabular-nums text-muted">{pair + 1}.</span>
                    <span className="w-16 font-semibold">{history[pair * 2]}</span>
                    <span className="w-16 font-semibold">{history[pair * 2 + 1] ?? ''}</span>
                  </li>
                ))
              )}
            </ol>

            <p className="mt-3 text-xs leading-relaxed text-muted">
              Click a piece, then a highlighted square to move. Castling and en passant are fully supported; pawns auto-promote to queens.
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
