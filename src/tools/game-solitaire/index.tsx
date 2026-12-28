import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Trophy, Undo2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'
import { SUITS } from '../../lib/cards'
import type { Card } from '../../lib/cards'
import {
  dealSolitaire,
  drawFromStock,
  isSolitaireWon,
  samePile,
  stackAt,
  tryMove,
  type PileRef,
  type SolitaireState,
  type StackSelection,
} from './engine'

const BEST_KEY = 'solitaire-best-moves'

function suitMeta(card: Card): { symbol: '♠' | '♥' | '♦' | '♣'; red: boolean } {
  const found = SUITS.find((suit) => suit.key === card.s)
  return found ?? { symbol: '♠', red: false }
}

interface CardViewProps {
  card: Card
  faceUp: boolean
  selected: boolean
  onClick: () => void
  label: string
}

function CardButton({ card, faceUp, selected, onClick, label }: CardViewProps) {
  const suit = suitMeta(card)
  return (
    <button
      type="button"
      data-testid="game-solitaire-card"
      onClick={onClick}
      aria-label={label}
      aria-pressed={selected}
      className={`flex h-20 w-14 select-none flex-col items-center justify-center rounded-md border text-center leading-none transition-colors ${
        faceUp
          ? `border-line bg-surface hover:border-accent ${suit.red ? 'text-danger' : 'text-ink'}`
          : 'border-line bg-tint text-muted'
      } ${selected ? 'ring-2 ring-accent' : ''}`}
    >
      {faceUp ? (
        <>
          <span className="text-sm font-extrabold">{card.r}</span>
          <span className="mt-0.5 text-lg">{suit.symbol}</span>
        </>
      ) : (
        <span className="text-base font-bold text-muted">?</span>
      )}
    </button>
  )
}

export default function SolitairePage() {
  const [game, setGame] = useState<SolitaireState>(() => dealSolitaire())
  const [selection, setSelection] = useState<StackSelection | null>(null)
  const [moves, setMoves] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [won, setWon] = useState(false)
  const [best, setBest] = useState<number | null>(() => readPersonalBest(BEST_KEY))
  const historyRef = useRef<SolitaireState[]>([])

  useEffect(() => {
    if (won) return
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(id)
  }, [won])

  const applyState = (next: SolitaireState): void => {
    historyRef.current = [...historyRef.current.slice(-199), game]
    setGame(next)
    setSelection(null)
    setMoves(next.moves)
    if (isSolitaireWon(next)) {
      setWon(true)
      if (savePersonalBest(BEST_KEY, next.moves, 'low')) setBest(next.moves)
    }
  }

  const handlePileClick = (pile: PileRef, cardIndex: number): void => {
    if (won) return
    if (selection !== null && !samePile(selection.pile, pile)) {
      const next = tryMove(game, selection, pile)
      if (next !== null) applyState(next)
      return
    }
    const pickingUp = selection !== null && samePile(selection.pile, pile) && selection.cardIndex === cardIndex
    setSelection(pickingUp ? null : stackAt(game, pile, cardIndex) !== null ? { pile, cardIndex } : null)
  }

  const handleStockClick = (): void => {
    if (won) return
    const next = drawFromStock(game)
    if (next !== game) {
      historyRef.current = [...historyRef.current.slice(-199), game]
      setGame(next)
      setSelection(null)
    }
  }

  const handleUndo = (): void => {
    const previous = historyRef.current[historyRef.current.length - 1]
    if (previous === undefined) return
    historyRef.current = historyRef.current.slice(0, -1)
    setGame(previous)
    setSelection(null)
  }

  const handleRestart = (): void => {
    historyRef.current = []
    setGame(dealSolitaire())
    setSelection(null)
    setMoves(0)
    setSeconds(0)
    setWon(false)
  }

  const stockCount = game.stock.length

  return (
    <ToolLayout slug="game-solitaire">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <p>
            Moves <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="game-solitaire-moves">{moves}</span>
          </p>
          <p>
            Time <span className="ml-1 font-bold tabular-nums text-ink">{seconds}s</span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Best {best === null ? '—' : `${best} moves`}
          </p>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={won || historyRef.current.length === 0}
              className={secondaryButton}
            >
              <Undo2 size={15} aria-hidden="true" /> Undo
            </button>
            <button type="button" onClick={handleRestart} className={primaryButton} data-testid="game-solitaire-restart">
              <RotateCcw size={15} aria-hidden="true" /> New game
            </button>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <div className="flex min-w-[470px] items-start gap-4">
            <div className="flex flex-col items-center gap-1">
              <button
                type="button"
                data-testid="game-solitaire-stock"
                onClick={handleStockClick}
                aria-label={game.stock.length > 0 ? 'Draw from stock' : 'Recycle the waste'}
                className="flex h-20 w-14 items-center justify-center rounded-md border border-line bg-tint transition-colors hover:border-accent"
              >
                {stockCount > 0 ? (
                  <span className="text-xs font-bold text-muted">{stockCount}</span>
                ) : (
                  <RotateCcw size={18} className="text-muted" aria-hidden="true" />
                )}
              </button>
              <span className="text-[11px] text-muted">Stock</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              {game.waste.length > 0 ? (
                <CardButton
                  card={game.waste[game.waste.length - 1]!}
                  faceUp
                  selected={
                    selection !== null &&
                    selection.pile.zone === 'waste' &&
                    selection.cardIndex === game.waste.length - 1
                  }
                  onClick={() => handlePileClick({ zone: 'waste' }, game.waste.length - 1)}
                  label="Waste top card"
                />
              ) : (
                <div className="h-20 w-14 rounded-md border border-dashed border-line" aria-hidden="true" />
              )}
              <span className="text-[11px] text-muted">Waste</span>
            </div>
            <div className="ml-auto flex gap-2">
              {game.foundations.map((foundation, foundationIndex) => (
                <div key={foundationIndex} className="flex flex-col items-center gap-1">
                  {foundation.length > 0 ? (
                    <CardButton
                      card={foundation[foundation.length - 1]!}
                      faceUp
                      selected={
                        selection !== null &&
                        selection.pile.zone === 'foundation' &&
                        selection.pile.index === foundationIndex &&
                        selection.cardIndex === foundation.length - 1
                      }
                      onClick={() => handlePileClick({ zone: 'foundation', index: foundationIndex }, foundation.length - 1)}
                      label={`Foundation ${foundationIndex + 1}`}
                    />
                  ) : (
                    <button
                      type="button"
                      aria-label={`Empty foundation ${foundationIndex + 1}`}
                      onClick={() => handlePileClick({ zone: 'foundation', index: foundationIndex }, 0)}
                      className="flex h-20 w-14 items-center justify-center rounded-md border border-dashed border-line text-sm font-semibold text-muted"
                    >
                      A
                    </button>
                  )}
                  <span className="text-[11px] text-muted">{foundation.length}/13</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex min-w-[430px] gap-2">
            {game.tableau.map((column, columnIndex) => (
              <div key={columnIndex} className="min-h-[84px] flex-1">
                {column.length === 0 ? (
                  <button
                    type="button"
                    aria-label={`Empty tableau column ${columnIndex + 1}`}
                    onClick={() => handlePileClick({ zone: 'tableau', index: columnIndex }, 0)}
                    className="h-20 w-full rounded-md border border-dashed border-line"
                  />
                ) : (
                  column.map((card, cardIndex) => (
                    <div
                      key={`${card.s}${card.r}-${cardIndex}`}
                      className="relative"
                      style={{ marginTop: cardIndex === 0 ? 0 : card.faceUp ? -52 : -64, zIndex: cardIndex }}
                    >
                      <CardButton
                        card={card}
                        faceUp={card.faceUp}
                        selected={
                          selection !== null &&
                          selection.pile.zone === 'tableau' &&
                          selection.pile.index === columnIndex &&
                          selection.cardIndex === cardIndex
                        }
                        onClick={() => handlePileClick({ zone: 'tableau', index: columnIndex }, cardIndex)}
                        label={`Tableau ${columnIndex + 1}, card ${cardIndex + 1}`}
                      />
                    </div>
                  ))
                )}
              </div>
            ))}
          </div>
        </div>

        <p
          className="mt-4 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm leading-relaxed text-muted"
          data-testid="game-solitaire-status"
        >
          {won
            ? `You cleared all four foundations in ${moves} moves${best === moves ? ' — a new personal best!' : '.'}`
            : 'Pick a card, then click where it should go. Kings only onto empty columns; foundations build A to K by suit.'}
        </p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
