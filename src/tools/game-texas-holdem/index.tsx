import { useEffect, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { describeHand, readChipBank, writeChipBank, SUITS } from '../../lib/cards'
import type { Card } from '../../lib/cards'
import {
  BIG_BLIND,
  RAISE_STEP,
  aiTurn,
  playerBet,
  playerCall,
  playerCheck,
  playerFold,
  startHoldemRound,
  type HoldemRound,
} from './engine'

const BANK_KEY = 'holdem-bank'

function MiniCard({ card, hidden, red }: { card?: Card; hidden?: boolean; red?: boolean }) {
  return (
    <div
      className={`flex h-20 w-14 select-none flex-col items-center justify-center rounded-md border border-line leading-none ${
        hidden ? 'bg-tint text-muted' : `bg-surface ${red ? 'text-danger' : 'text-ink'}`
      }`}
    >
      {hidden || card === undefined ? (
        <span className="text-base font-bold text-muted">?</span>
      ) : (
        <>
          <span className="text-sm font-extrabold">{card.r}</span>
          <span className="mt-0.5 text-lg">{red ? SUITS.find((suit) => suit.key === card.s)?.symbol ?? '♠' : '♠'}</span>
        </>
      )}
    </div>
  )
}

export default function TexasHoldemPage() {
  const [bank, setBank] = useState<number>(() => readChipBank(BANK_KEY, 1000))
  const [aiBank, setAiBank] = useState(1000)
  const [round, setRound] = useState<HoldemRound | null>(null)

  useEffect(() => {
    if (round === null) return
    setBank(round.player.bank)
    setAiBank(round.ai.bank)
    writeChipBank(BANK_KEY, round.player.bank)
  }, [round])

  useEffect(() => {
    if (round === null || round.result !== null || round.nextToAct !== 'ai') return
    const id = window.setTimeout(() => {
      setRound((current) => {
        if (current === null || current.result !== null || current.nextToAct !== 'ai') return current
        return aiTurn(current)
      })
    }, 700)
    return () => window.clearTimeout(id)
  }, [round])

  const handleDeal = (): void => {
    const aiStart = aiBank < BIG_BLIND ? 1000 : aiBank
    const next = startHoldemRound(bank, aiStart)
    setRound(next)
  }

  const handleResetBank = (): void => {
    setBank(1000)
    writeChipBank(BANK_KEY, 1000)
  }

  const act = (action: (round: HoldemRound) => HoldemRound): void => {
    setRound((current) => {
      if (current === null || current.result !== null || current.nextToAct !== 'player') return current
      return action(current)
    })
  }

  const toCall = round === null ? 0 : Math.max(0, round.ai.bet - round.player.bet)
  const playerTurn = round !== null && round.result === null && round.nextToAct === 'player'
  const canCheck = playerTurn && toCall === 0
  const canCall = playerTurn && toCall > 0
  const canBet = playerTurn && round !== null && round.player.bank > 0

  return (
    <ToolLayout slug="game-texas-holdem">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <p>
            Your bank{' '}
            <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="game-texas-holdem-bank">
              {Math.floor(bank)}
            </span>
          </p>
          <p>
            AI bank <span className="font-bold tabular-nums text-ink">{Math.floor(aiBank)}</span>
          </p>
          <p>
            Pot{' '}
            <span className="text-2xl font-extrabold tabular-nums text-accent" data-testid="game-texas-holdem-pot">
              {round === null ? 0 : round.pot}
            </span>
          </p>
          {round !== null && <p className="uppercase tracking-wide">{round.street}</p>}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-[10px] border border-line bg-soft p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Board</p>
            <div className="mt-2 flex gap-2" data-testid="game-texas-holdem-board">
              {[0, 1, 2, 3, 4].map((slot) => {
                const card = round?.board[slot]
                return (
                  <div
                    key={slot}
                    className={`flex h-20 w-14 select-none flex-col items-center justify-center rounded-md border leading-none ${
                      card === undefined ? 'border-dashed border-line' : 'border-line bg-surface'
                    }`}
                  >
                    {card === undefined ? (
                      <span className="text-xs text-muted">{slot + 1}</span>
                    ) : (
                      <>
                        <span className={`text-sm font-extrabold ${slot !== undefined && ['h', 'd'].includes(card.s) ? 'text-danger' : 'text-ink'}`}>
                          {card.r}
                        </span>
                        <span className={`mt-0.5 text-lg ${['h', 'd'].includes(card.s) ? 'text-danger' : 'text-ink'}`}>
                          {SUITS.find((suit) => suit.key === card.s)?.symbol ?? '♠'}
                        </span>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-[10px] border border-line bg-soft p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Your hand</p>
            <div className="mt-2 flex gap-2" data-testid="game-texas-holdem-hand">
              {(round === null ? [undefined, undefined] : round.playerCards).map((card, index) => (
                <MiniCard
                  key={index}
                  card={card}
                  hidden={false}
                  red={card !== undefined && ['h', 'd'].includes(card.s)}
                />
              ))}
            </div>
            {round !== null && (
              <p className="mt-2 text-xs text-muted">
                {round.result === null ? `Currently: ${describeHand([...round.playerCards, ...round.board])}` : ''}
              </p>
            )}
          </div>
        </div>

        <p
          className="mt-4 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm leading-relaxed text-muted"
          data-testid="game-texas-holdem-action"
        >
          {round === null
            ? `Heads-up hold'em, blinds ${10}/${20}. You are on the button and act first preflop.`
            : round.result !== null
              ? round.result
              : round.nextToAct === 'player'
                ? toCall > 0
                  ? `AI bet ${toCall} — call, raise, or fold.`
                  : 'Check or bet.'
                : 'AI is thinking…'}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="game-texas-holdem-deal"
            onClick={handleDeal}
            disabled={round !== null && round.result === null}
            className={primaryButton}
          >
            {round !== null && round.result !== null ? 'Next hand' : 'Deal'}
          </button>
          <button type="button" onClick={() => act(playerCheck)} disabled={!canCheck} className={secondaryButton}>
            Check
          </button>
          <button type="button" onClick={() => act(playerCall)} disabled={!canCall} className={secondaryButton}>
            Call {toCall > 0 ? toCall : ''}
          </button>
          <button
            type="button"
            onClick={() => act(playerBet)}
            disabled={!canBet}
            className={secondaryButton}
          >
            Bet {round === null ? RAISE_STEP : Math.min(toCall + RAISE_STEP, round.player.bank)}
          </button>
          <button
            type="button"
            onClick={() => act(playerFold)}
            disabled={!playerTurn}
            className={secondaryButton}
          >
            Fold
          </button>
          {bank <= 0 && (round === null || round.result !== null) && (
            <button type="button" onClick={handleResetBank} className={secondaryButton}>
              <RotateCcw size={15} aria-hidden="true" /> Reset bankroll
            </button>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
