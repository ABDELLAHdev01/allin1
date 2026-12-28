import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { blackjackHandValue, readChipBank, shuffledDeck, writeChipBank, SUITS } from '../../lib/cards'
import type { Card } from '../../lib/cards'

const BANK_KEY = 'blackjack-bank'
const CHIPS = [10, 25, 50, 100] as const

interface Round {
  player: Card[]
  dealer: Card[]
  wager: number
  holeHidden: boolean
  settled: boolean
  message: string
}

function MiniCard({ card, hidden }: { card: Card; hidden?: boolean }) {
  if (hidden) {
    return (
      <div className="flex h-20 w-14 items-center justify-center rounded-md border border-line bg-tint">
        <span className="text-base font-bold text-muted">?</span>
      </div>
    )
  }
  const found = SUITS.find((suit) => suit.key === card.s)
  const suit = found ?? SUITS[0]!
  return (
    <div
      className={`flex h-20 w-14 select-none flex-col items-center justify-center rounded-md border border-line bg-surface ${
        suit.red ? 'text-danger' : 'text-ink'
      }`}
    >
      <span className="text-sm font-extrabold">{card.r}</span>
      <span className="mt-0.5 text-lg">{suit.symbol}</span>
    </div>
  )
}

export default function BlackjackPage() {
  const [bank, setBank] = useState<number>(() => readChipBank(BANK_KEY, 1000))
  const [bet, setBet] = useState(10)
  const [round, setRound] = useState<Round | null>(null)

  const adjustBank = (delta: number): void => {
    setBank((current) => {
      const next = Math.max(0, current + delta)
      writeChipBank(BANK_KEY, next)
      return next
    })
  }

  const activeBet = Math.min(bet, Math.floor(bank))

  const handleDeal = (): void => {
    if (activeBet <= 0) return
    const deck = shuffledDeck()
    const player = [deck[0]!, deck[2]!]
    const dealer = [deck[1]!, deck[3]!]
    adjustBank(-activeBet)
    const playerBlackjack = player.length === 2 && blackjackHandValue(player).total === 21
    const dealerBlackjack = blackjackHandValue(dealer).total === 21
    if (playerBlackjack || dealerBlackjack) {
      let message: string
      let returned = 0
      if (playerBlackjack && dealerBlackjack) {
        message = 'Both have blackjack — push, bet returned.'
        returned = activeBet
      } else if (playerBlackjack) {
        message = `Blackjack! Pays 3:2 — you win ${Math.floor(activeBet * 1.5)}.`
        returned = activeBet + Math.floor(activeBet * 1.5)
      } else {
        message = 'Dealer has blackjack — you lose.'
      }
      adjustBank(returned)
      setRound({
        player,
        dealer,
        wager: activeBet,
        holeHidden: false,
        settled: true,
        message,
      })
      return
    }
    setRound({ player, dealer, wager: activeBet, holeHidden: true, settled: false, message: 'Hit, Stand, or Double.' })
  }

  const dealerPlay = (dealer: Card[]): Card[] => {
    // Dealer stands on all 17s (including soft 17).
    let cards = [...dealer]
    while (blackjackHandValue(cards).total < 17) cards = [...cards, shuffledDeck()[0]!]
    return cards
  }

  const settle = (player: Card[], dealer: Card[], wager: number, holeHidden: boolean): void => {
    const revealed = holeHidden ? dealerPlay(dealer) : dealer
    const playerTotal = blackjackHandValue(player).total
    const dealerTotal = blackjackHandValue(revealed).total
    let message: string
    if (playerTotal > 21) {
      message = `Bust with ${playerTotal} — you lose ${wager}.`
    } else if (dealerTotal > 21) {
      message = `Dealer busts with ${dealerTotal} — you win ${wager}!`
      adjustBank(wager * 2)
    } else if (playerTotal > dealerTotal) {
      message = `You win ${wager} — ${playerTotal} beats ${dealerTotal}.`
      adjustBank(wager * 2)
    } else if (playerTotal < dealerTotal) {
      message = `Dealer wins ${wager} — ${dealerTotal} beats ${playerTotal}.`
    } else {
      message = 'Push — bet returned.'
      adjustBank(wager)
    }
    setRound({ player, dealer: revealed, wager, holeHidden: false, settled: true, message })
  }

  const handleHit = (): void => {
    if (round === null || round.settled) return
    const player = [...round.player, shuffledDeck()[0]!]
    const value = blackjackHandValue(player).total
    if (value > 21) {
      setRound({ ...round, player, holeHidden: false, settled: true, message: `Bust with ${value} — you lose ${round.wager}.` })
      return
    }
    setRound({ ...round, player, message: value === 21 ? 'Twenty-one! Stand to settle.' : 'Hit or stand?' })
  }

  const handleDouble = (): void => {
    if (round === null || round.settled) return
    if (round.player.length !== 2 || Math.floor(bank) < round.wager) return
    adjustBank(-round.wager)
    const player = [...round.player, shuffledDeck()[0]!]
    const wager = round.wager * 2
    if (blackjackHandValue(player).total > 21) {
      setRound({
        ...round,
        player,
        wager,
        holeHidden: false,
        settled: true,
        message: `Bust after doubling — you lose ${wager}.`,
      })
      return
    }
    settle(player, round.dealer, wager, true)
  }

  const handleResetBank = (): void => {
    setBank(1000)
    writeChipBank(BANK_KEY, 1000)
    setBet(10)
  }

  const playerValue = round === null ? null : blackjackHandValue(round.player)
  const canDouble = round !== null && !round.settled && round.player.length === 2 && Math.floor(bank) >= round.wager

  return (
    <ToolLayout slug="game-blackjack">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <p className="text-sm text-muted">
            Bank <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="game-blackjack-bank">{Math.floor(bank)}</span>
          </p>
          {playerValue !== null && (
            <p className="text-sm text-muted">
              You <span className="font-bold text-ink">{playerValue.total > 21 ? `${playerValue.total} bust` : playerValue.total}</span>
            </p>
          )}
          {round !== null && !round.holeHidden && (
            <p className="text-sm text-muted">
              Dealer <span className="font-bold text-ink">{blackjackHandValue(round.dealer).total}</span>
            </p>
          )}
        </div>

        <div
          className="mt-4 flex flex-wrap items-center gap-2 rounded-[10px] border border-line bg-soft px-3 py-2"
          data-testid="game-blackjack-bet"
        >
          <span className="text-sm font-semibold text-ink">Bet {activeBet}</span>
          {CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setBet(bet === chip ? 0 : chip)}
              disabled={round !== null && !round.settled}
              className={`${secondaryButton} px-3 py-1 text-xs`}
              aria-pressed={bet === chip}
            >
              {chip}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setBet(Math.floor(bank))}
            disabled={round !== null && !round.settled}
            className={`${secondaryButton} px-3 py-1 text-xs`}
          >
            All-in
          </button>
          <button
            type="button"
            onClick={() => setBet(0)}
            disabled={round !== null && !round.settled}
            className={`${secondaryButton} px-3 py-1 text-xs`}
          >
            Clear
          </button>
        </div>

        <div className="mt-5 rounded-[10px] border border-line bg-surface p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Dealer</p>
          <div className="mt-2 flex gap-2">
            {round === null
              ? <span className="text-sm text-muted">Waiting for the deal…</span>
              : round.dealer.map((card, index) => (
                  <MiniCard
                    key={`${card.s}${card.r}-${index}`}
                    card={card}
                    hidden={round.holeHidden && index === 1}
                  />
                ))}
          </div>

          <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Your hand</p>
          <div className="mt-2 flex gap-2" data-testid="game-blackjack-hand">
            {round === null ? (
              <span className="text-sm text-muted">Place a bet and press Deal.</span>
            ) : (
              round.player.map((card, index) => <MiniCard key={`${card.s}${card.r}-${index}`} card={card} />)
            )}
          </div>
        </div>

        <p className="mt-4 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm leading-relaxed text-muted">
          {round === null
            ? 'Choose a chip bet, then Deal. Blackjack pays 3:2 and the dealer stands on soft 17.'
            : round.message}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="game-blackjack-deal"
            onClick={handleDeal}
            disabled={activeBet <= 0}
            className={primaryButton}
          >
            {round !== null && round.settled ? 'Deal again' : 'Deal'}
          </button>
          <button
            type="button"
            data-testid="game-blackjack-hit"
            onClick={handleHit}
            disabled={round === null || round.settled}
            className={secondaryButton}
          >
            Hit
          </button>
          <button
            type="button"
            data-testid="game-blackjack-stand"
            onClick={() => {
              if (round !== null && !round.settled) settle(round.player, round.dealer, round.wager, true)
            }}
            disabled={round === null || round.settled}
            className={secondaryButton}
          >
            Stand
          </button>
          <button type="button" onClick={handleDouble} disabled={!canDouble} className={secondaryButton}>
            Double
          </button>
          {Math.floor(bank) < 10 && (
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
