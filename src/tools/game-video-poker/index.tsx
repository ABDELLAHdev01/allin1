import { useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { bestPokerHand7, readChipBank, shuffledDeck, writeChipBank, SUITS } from '../../lib/cards'
import type { Card } from '../../lib/cards'

const BANK_KEY = 'video-poker-bank'

const PAY_TABLE: Array<{ name: string; multiplier: number }> = [
  { name: 'Royal Flush', multiplier: 250 },
  { name: 'Straight Flush', multiplier: 50 },
  { name: 'Four of a Kind', multiplier: 25 },
  { name: 'Full House', multiplier: 9 },
  { name: 'Flush', multiplier: 6 },
  { name: 'Straight', multiplier: 4 },
  { name: 'Three of a Kind', multiplier: 3 },
  { name: 'Two Pair', multiplier: 2 },
  { name: 'Jacks or Better', multiplier: 1 },
]

type Phase = 'betting' | 'draw' | 'result'

function CardSlot({
  card,
  held,
  interactive,
  onToggle,
  index,
}: {
  card: Card | undefined
  held: boolean
  interactive: boolean
  onToggle: () => void
  index: number
}) {
  const suit = card === undefined ? undefined : SUITS.find((entry) => entry.key === card.s)
  const red = suit?.red ?? false
  return (
    <button
      type="button"
      data-testid={`game-video-poker-card-${index}`}
      onClick={onToggle}
      disabled={!interactive}
      aria-pressed={held}
      className={`flex h-24 w-16 select-none flex-col items-center justify-center rounded-md border leading-none transition-colors ${
        card === undefined ? 'border-dashed border-line' : `border-line bg-surface ${red ? 'text-danger' : 'text-ink'}`
      } ${held ? 'ring-2 ring-accent' : ''} ${interactive ? 'hover:border-accent' : ''}`}
    >
      {card === undefined ? (
        <span className="text-xs text-muted">{index + 1}</span>
      ) : (
        <>
          <span className="text-base font-extrabold">{card.r}</span>
          <span className="mt-1 text-xl">{suit?.symbol ?? '♠'}</span>
          <span className={`mt-1 text-[10px] font-bold uppercase tracking-wider ${held ? 'text-accent' : 'text-transparent'}`}>
            held
          </span>
        </>
      )}
    </button>
  )
}

export default function VideoPokerPage() {
  const [bank, setBank] = useState<number>(() => readChipBank(BANK_KEY, 100))
  const [coins, setCoins] = useState(1)
  const [hand, setHand] = useState<Array<Card | undefined>>([undefined, undefined, undefined, undefined, undefined])
  const [held, setHeld] = useState<boolean[]>([false, false, false, false, false])
  const [phase, setPhase] = useState<Phase>('betting')
  const [message, setMessage] = useState('Bet 1–5 coins, then Deal. Click cards you want to keep before drawing.')
  const deckRef = useRef<Card[]>([])

  const adjustBank = (delta: number): void => {
    setBank((current) => {
      const next = Math.max(0, current + delta)
      writeChipBank(BANK_KEY, next)
      return next
    })
  }

  const handleBet = (amount: number): void => {
    if (phase === 'draw') return
    setCoins(amount)
  }

  const handleDeal = (): void => {
    if (coins < 1 || bank < coins) return
    adjustBank(-coins)
    deckRef.current = shuffledDeck()
    setHand([0, 1, 2, 3, 4].map((index) => deckRef.current[index]))
    setHeld([false, false, false, false, false])
    setPhase('draw')
    setMessage('Click cards to HOLD them, then Draw.')
  }

  const handleDraw = (): void => {
    if (phase !== 'draw' || hand.some((card) => card === undefined)) return
    const replacementDeck = shuffledDeck()
    const finalHand = hand.map((card, index) => (held[index] ? card : replacementDeck[index]))
    const finalCards = finalHand.filter((card): card is Card => card !== undefined)
    const evaluation = bestPokerHand7(finalCards)
    let mult = 0
    if (evaluation.category === 9) mult = 250
    else if (evaluation.category === 8) mult = 50
    else if (evaluation.category === 7) mult = 25
    else if (evaluation.category === 6) mult = 9
    else if (evaluation.category === 5) mult = 6
    else if (evaluation.category === 4) mult = 4
    else if (evaluation.category === 3) mult = 3
    else if (evaluation.category === 2) mult = 2
    else if (evaluation.category === 1 && evaluation.primaryRank >= 11) mult = 1
    const win = mult * coins
    if (win > 0) adjustBank(win)
    setHand(finalHand)
    setPhase('result')
    setMessage(
      win > 0
        ? `${evaluation.name} — you win ${win} coins!`
        : `${evaluation.name} — no pay. Deal again?`,
    )
  }

  const handleResetBank = (): void => {
    setBank(100)
    writeChipBank(BANK_KEY, 100)
    setCoins(1)
  }

  return (
    <ToolLayout slug="game-video-poker">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <p>
            Bank{' '}
            <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="game-video-poker-bank">
              {Math.floor(bank)}
            </span>{' '}
            coins
          </p>
          <p>
            Bet <span className="font-bold tabular-nums text-ink">{coins}</span> coin{coins === 1 ? '' : 's'}
          </p>
        </div>

        <div
          className="mt-4 flex flex-wrap items-center gap-2 rounded-[10px] border border-line bg-soft px-3 py-2"
          data-testid="game-video-poker-bet"
        >
          {[1, 2, 3, 4, 5].map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => handleBet(amount)}
              disabled={phase === 'draw' || amount > Math.max(1, Math.floor(bank))}
              aria-pressed={coins === amount}
              className={`${secondaryButton} px-3 py-1 text-xs`}
            >
              {amount}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-[10px] border border-line bg-surface p-4">
          <div className="flex flex-wrap items-start gap-3" data-testid="game-video-poker-hand">
            {hand.map((card, index) => (
              <CardSlot
                key={index}
                index={index}
                card={card}
                held={held[index] ?? false}
                interactive={phase === 'draw'}
                onToggle={() => {
                  setHeld((current) => current.map((value, position) => (position === index ? !value : value)))
                }}
              />
            ))}
          </div>
        </div>

        <p
          className="mt-4 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm leading-relaxed text-muted"
          data-testid="game-video-poker-result"
        >
          {message}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="game-video-poker-deal"
            onClick={handleDeal}
            disabled={phase === 'draw' || coins > bank}
            className={primaryButton}
          >
            {phase === 'result' ? 'Deal again' : 'Deal'}
          </button>
          <button
            type="button"
            data-testid="game-video-poker-draw"
            onClick={handleDraw}
            disabled={phase !== 'draw'}
            className={primaryButton}
          >
            Draw
          </button>
          {bank < 1 && (
            <button type="button" onClick={handleResetBank} className={secondaryButton}>
              <RotateCcw size={15} aria-hidden="true" /> Reset bankroll
            </button>
          )}
        </div>

        <table className="mt-6 w-full max-w-md text-sm">
          <caption className="caption-bottom pb-1 text-left text-xs text-muted">Winnings = multiplier × coins bet.</caption>
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-muted">
              <th className="py-1 font-semibold">Hand</th>
              <th className="py-1 text-right font-semibold">Pays</th>
            </tr>
          </thead>
          <tbody>
            {PAY_TABLE.map((row) => (
              <tr key={row.name} className="border-t border-line text-ink">
                <td className="py-1">{row.name}</td>
                <td className="py-1 text-right tabular-nums">{row.multiplier}×</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
