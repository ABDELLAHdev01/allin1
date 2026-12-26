import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Dices, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import SegmentedControl from '../../components/SegmentedControl'
import { primaryButton, secondaryButton } from '../../components/Layout'

type Player = 'w' | 'b'
type Mode = '2p' | 'ai'

interface BGMove {
  from: number | 'bar'
  die: number
  to: number | 'off'
}

interface BGState {
  /** Positive = white checkers, negative = red checkers. Index 0 = white's 1-point. */
  points: number[]
  barW: number
  barB: number
  offW: number
  offB: number
  turn: Player
  /** Remaining dice values this turn (doubles appear four times). */
  dice: number[]
  rolled: boolean
  winner: Player | null
  note: string
}

function initialBG(): BGState {
  const points = Array<number>(24).fill(0)
  points[23] = 2
  points[12] = 5
  points[7] = 3
  points[5] = 5
  points[0] = -2
  points[11] = -5
  points[16] = -3
  points[18] = -5
  return { points, barW: 0, barB: 0, offW: 0, offB: 0, turn: 'w', dice: [], rolled: false, winner: null, note: '' }
}

function cloneState(state: BGState): BGState {
  return { ...state, points: [...state.points], dice: [...state.dice] }
}

function isBlocked(points: number[], dest: number, sign: number): boolean {
  const stack = points[dest]
  return sign === 1 ? stack <= -2 : stack >= 2
}

function allHome(state: BGState, player: Player): boolean {
  if (player === 'w') {
    if (state.barW > 0) return false
    return state.points.slice(6).every((stack) => stack <= 0)
  }
  if (state.barB > 0) return false
  return state.points.slice(0, 18).every((stack) => stack >= 0)
}

function canBearOff(state: BGState, player: Player, from: number, die: number): boolean {
  if (!allHome(state, player)) return false
  if (player === 'w') {
    const distance = from + 1
    if (die === distance) return true
    if (die > distance) return state.points.slice(from + 1, 6).every((stack) => stack <= 0)
    return false
  }
  const distance = 24 - from
  if (die === distance) return true
  if (die > distance) return state.points.slice(18, from).every((stack) => stack >= 0)
  return false
}

function movesWithDie(state: BGState, player: Player, die: number): BGMove[] {
  const sign = player === 'w' ? 1 : -1
  const result: BGMove[] = []
  const onBar = player === 'w' ? state.barW : state.barB
  if (onBar > 0) {
    const dest = player === 'w' ? 24 - die : die - 1
    if (!isBlocked(state.points, dest, sign)) result.push({ from: 'bar', die, to: dest })
    return result
  }
  for (let index = 0; index < 24; index += 1) {
    if (state.points[index] * sign <= 0) continue
    const dest = index - sign * die
    if (dest >= 0 && dest <= 23) {
      if (!isBlocked(state.points, dest, sign)) result.push({ from: index, die, to: dest })
    } else if (canBearOff(state, player, index, die)) {
      result.push({ from: index, die, to: 'off' })
    }
  }
  return result
}

function legalMoves(state: BGState): BGMove[] {
  if (state.winner !== null) return []
  return [...new Set(state.dice)].flatMap((die) => movesWithDie(state, state.turn, die))
}

function passTurn(state: BGState): BGState {
  return {
    ...state,
    points: [...state.points],
    dice: [],
    rolled: false,
    turn: state.turn === 'w' ? 'b' : 'w',
    note: 'No legal moves — turn passes.',
  }
}

function applyMove(state: BGState, move: BGMove): BGState {
  const next = cloneState(state)
  const sign = state.turn === 'w' ? 1 : -1
  if (move.from === 'bar') {
    if (sign === 1) next.barW -= 1
    else next.barB -= 1
  } else {
    next.points[move.from] -= sign
  }
  if (move.to === 'off') {
    if (sign === 1) next.offW += 1
    else next.offB += 1
  } else {
    const occupant = next.points[move.to]
    if (sign === 1 && occupant === -1) {
      next.points[move.to] = 0
      next.barB += 1
    } else if (sign === -1 && occupant === 1) {
      next.points[move.to] = 0
      next.barW += 1
    }
    next.points[move.to] += sign
  }
  const dieIndex = next.dice.indexOf(move.die)
  next.dice = next.dice.filter((_, index) => index !== dieIndex)
  if (next.offW === 15) {
    next.winner = 'w'
    next.dice = []
    next.rolled = false
  } else if (next.offB === 15) {
    next.winner = 'b'
    next.dice = []
    next.rolled = false
  } else if (next.dice.length === 0 || legalMoves(next).length === 0) {
    const stranded = next.dice.length > 0
    next.turn = state.turn === 'w' ? 'b' : 'w'
    next.dice = []
    next.rolled = false
    if (stranded) next.note = 'No legal moves — turn passes.'
  }
  return next
}

function moveScore(state: BGState, move: BGMove): number {
  const sign = state.turn === 'w' ? 1 : -1
  let score = Math.random() * 2
  if (move.to === 'off') return score + 100
  const occupant = state.points[move.to]
  if (occupant * sign < 0) score += 45
  const ownBefore = sign === 1 ? Math.max(occupant, 0) : Math.max(-occupant, 0)
  if (ownBefore + 1 >= 2) score += 12
  else score -= 6
  if (move.from !== 'bar') {
    const left = Math.abs(state.points[move.from] - sign)
    if (left === 1) score -= 4
  } else {
    score += 8
  }
  const progress = move.from === 'bar' ? (sign === 1 ? 25 : -1) : move.from
  score += sign === 1 ? progress * 0.5 : (23 - progress) * 0.5
  return score
}

function aiPickMove(state: BGState, moves: BGMove[]): BGMove {
  let best = moves[0]
  let bestScore = -Infinity
  for (const move of moves) {
    const score = moveScore(state, move)
    if (score > bestScore) {
      bestScore = score
      best = move
    }
  }
  return best
}

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
}

function Die({ value }: { value: number }): ReactNode {
  return (
    <div className="grid h-8 w-8 grid-cols-3 grid-rows-3 gap-0.5 rounded-[8px] border border-line bg-surface p-1">
      {Array.from({ length: 9 }, (_, cell) => (
        <span key={cell} className={`rounded-full ${PIPS[value].includes(cell) ? 'bg-line' : ''}`} />
      ))}
    </div>
  )
}

const MODE_OPTIONS = [
  { value: '2p' as const, label: '2 players' },
  { value: 'ai' as const, label: 'vs AI' },
]

const TOP_ROW = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]
const BOTTOM_ROW = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]

export default function BackgammonPage() {
  const [mode, setMode] = useState<Mode>('ai')
  const [game, setGame] = useState<BGState>(initialBG)
  const [selected, setSelected] = useState<number | 'bar' | null>(null)

  const aiTurn = mode === 'ai' && game.turn === 'b' && game.winner === null
  const moves = aiTurn ? [] : legalMoves(game)
  const sign = game.turn === 'w' ? 1 : -1
  const onBar = game.turn === 'w' ? game.barW : game.barB
  const dests = selected === null ? [] : moves.filter((move) => move.from === selected).map((move) => move.to)
  const canOff = dests.includes('off')
  const gameOver = game.winner !== null

  const play = (move: BGMove): void => {
    setGame((current) => applyMove(current, move))
    setSelected(null)
  }

  const roll = (): void => {
    setGame((current) => {
      if (current.winner || current.rolled) return current
      const dieA = 1 + Math.floor(Math.random() * 6)
      const dieB = 1 + Math.floor(Math.random() * 6)
      const dice = dieA === dieB ? [dieA, dieA, dieA, dieA] : [dieA, dieB]
      const next = { ...current, points: [...current.points], dice, rolled: true, note: '' }
      if (legalMoves(next).length === 0) return passTurn(next)
      return next
    })
  }

  useEffect(() => {
    if (!aiTurn) return
    const id = window.setTimeout(() => {
      if (!game.rolled) {
        roll()
        return
      }
      const options = legalMoves(game)
      if (options.length === 0) {
        setGame((current) => passTurn(current))
        return
      }
      play(aiPickMove(game, options))
    }, 400)
    return () => window.clearTimeout(id)
  }, [aiTurn, game])

  const newGame = (nextMode: Mode = mode): void => {
    setMode(nextMode)
    setGame(initialBG())
    setSelected(null)
  }

  const handlePoint = (index: number): void => {
    if (gameOver || aiTurn || !game.rolled) return
    if (selected !== null) {
      const move = moves.find((candidate) => candidate.from === selected && candidate.to === index)
      if (move !== undefined) {
        play(move)
        return
      }
    }
    if (onBar > 0) {
      setSelected('bar')
      return
    }
    if (game.points[index] * sign > 0) setSelected(index === selected ? null : index)
    else setSelected(null)
  }

  const statusText =
    game.winner !== null
      ? `${game.winner === 'w' ? 'White' : 'Red'} wins — all fifteen checkers borne off!`
      : !game.rolled
        ? `${game.turn === 'w' ? 'White' : 'Red'} to roll`
        : `${game.turn === 'w' ? 'White' : 'Red'} to move — ${game.dice.length} ${game.dice.length === 1 ? 'die' : 'dice'} left${
            onBar > 0 ? ' (must enter from the bar)' : ''
          }`
  const fullStatus = game.note !== '' ? `${statusText} — ${game.note}` : statusText

  const renderPoint = (index: number, side: 'top' | 'bottom') => {
    const stack = game.points[index]
    const player: 'w' | 'b' | null = stack > 0 ? 'w' : stack < 0 ? 'b' : null
    const count = Math.abs(stack)
    return (
      <button
        key={index}
        type="button"
        aria-label={`Point ${index + 1}${player === null ? ', empty' : `, ${player === 'w' ? 'white' : 'red'} ×${count}`}${
          dests.includes(index) ? ', legal destination' : ''
        }`}
        onClick={() => handlePoint(index)}
        className={`flex min-h-[104px] flex-1 flex-col items-center gap-0.5 rounded-[6px] px-0.5 py-1 ${
          side === 'bottom' ? 'flex-col-reverse justify-start' : ''
        } ${index % 2 === (side === 'top' ? 0 : 1) ? 'bg-tint/60' : ''} ${
          selected === index ? 'ring-2 ring-accent' : dests.includes(index) ? 'ring-2 ring-accent ring-dashed' : ''
        }`}
      >
        {Array.from({ length: Math.min(count, 5) }, (_, disc) => (
          <span
            key={disc}
            className={`h-5 w-5 shrink-0 rounded-full sm:h-6 sm:w-6 ${player === 'w' ? 'border-2 border-line bg-surface' : 'bg-danger'}`}
          />
        ))}
        {count > 5 ? (
          <span className="text-[10px] font-bold tabular-nums leading-3 text-muted">+{count - 5}</span>
        ) : null}
        <span className={`text-[10px] tabular-nums text-muted ${side === 'top' ? 'order-first' : 'order-last'}`}>
          {index + 1}
        </span>
      </button>
    )
  }

  return (
    <ToolLayout slug="game-backgammon">
      <div className={toolPanel}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="w-full max-w-[620px] shrink-0">
            <div className="rounded-[12px] border border-line bg-soft p-2" data-testid="game-backgammon-board">
              <div className="grid grid-cols-[repeat(6,minmax(0,1fr))_2.25rem_repeat(6,minmax(0,1fr))] gap-0.5">
                {TOP_ROW.slice(0, 6).map((index) => renderPoint(index, 'top'))}
                <span aria-hidden="true" />
                {TOP_ROW.slice(6).map((index) => renderPoint(index, 'top'))}
              </div>

              <div className="my-1 grid grid-cols-[repeat(6,minmax(0,1fr))_2.25rem_repeat(6,minmax(0,1fr))] items-center gap-0.5">
                <div className="col-span-6 flex items-center justify-center">
                  <div
                    className="flex min-h-10 items-center gap-2 rounded-[10px] border border-line bg-page px-3 py-1.5"
                    data-testid="game-backgammon-dice"
                  >
                    {game.rolled ? (
                      game.dice.length > 0 ? (
                        <>
                          {game.dice.map((value, index) => (
                            <Die key={`${value}-${index}`} value={value} />
                          ))}
                          {canOff ? (
                            <button
                              type="button"
                              onClick={() => {
                                const off = moves.find((candidate) => candidate.from === selected && candidate.to === 'off')
                                if (off !== undefined) play(off)
                              }}
                              className={secondaryButton}
                            >
                              Bear off
                            </button>
                          ) : null}
                        </>
                      ) : (
                        <span className="text-sm text-muted">Turn passing…</span>
                      )
                    ) : game.winner === null ? (
                      aiTurn ? (
                        <span className="text-sm text-muted">Red is rolling…</span>
                      ) : (
                        <button type="button" onClick={roll} className={primaryButton}>
                          <Dices size={15} aria-hidden="true" /> Roll dice
                        </button>
                      )
                    ) : null}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="The bar — hit checkers wait here"
                  onClick={() => {
                    if (!gameOver && !aiTurn && onBar > 0) setSelected('bar')
                  }}
                  className={`flex h-16 flex-col items-center justify-center gap-1 rounded-[6px] border border-line bg-tint px-1 ${
                    selected === 'bar' ? 'ring-2 ring-accent' : ''
                  }`}
                >
                  {game.barW > 0
                    ? Array.from({ length: Math.min(game.barW, 3) }, (_, disc) => (
                        <span key={disc} className="h-3.5 w-3.5 rounded-full border-2 border-line bg-surface" />
                      ))
                    : null}
                  {game.barB > 0
                    ? Array.from({ length: Math.min(game.barB, 3) }, (_, disc) => (
                        <span key={disc} className="h-3.5 w-3.5 rounded-full bg-danger" />
                      ))
                    : null}
                </button>
                <div className="col-span-6 flex items-center justify-end gap-1.5">
                  <div className="flex flex-col items-center rounded-[6px] border border-line bg-page px-2 py-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">White off</span>
                    <span className="text-sm font-bold tabular-nums text-ink">{game.offW}</span>
                  </div>
                  <div className="flex flex-col items-center rounded-[6px] border border-line bg-page px-2 py-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">Red off</span>
                    <span className="text-sm font-bold tabular-nums text-ink">{game.offB}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-[repeat(6,minmax(0,1fr))_2.25rem_repeat(6,minmax(0,1fr))] gap-0.5">
                {BOTTOM_ROW.slice(0, 6).map((index) => renderPoint(index, 'bottom'))}
                <span aria-hidden="true" />
                {BOTTOM_ROW.slice(6).map((index) => renderPoint(index, 'bottom'))}
              </div>
            </div>
            <p
              className="mt-3 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm font-semibold text-ink"
              data-testid="game-backgammon-status"
            >
              {fullStatus}
            </p>
          </div>

          <div className="min-w-0 flex-1">
            <SegmentedControl label="Mode" value={mode} onChange={(next) => newGame(next)} options={MODE_OPTIONS} />
            <div className="mt-4">
              <button type="button" data-testid="game-backgammon-restart" onClick={() => newGame()} className={primaryButton}>
                <RotateCcw size={15} aria-hidden="true" /> New game
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted">
              White races toward point 1, Red toward point 24. Roll, click one of your checkers, then a highlighted point (or
              Bear off). Landing on a lone opposing checker sends it to the bar; a bar checker must re-enter before anything
              else may move. Doubles play four moves. Bear off all fifteen checkers to win.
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
