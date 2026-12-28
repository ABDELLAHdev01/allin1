import { useState } from 'react'
import { RotateCcw, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'
import { rankValue, shuffledDeck, SUITS } from '../../lib/cards'
import type { Card } from '../../lib/cards'

const BEST_KEY = 'highorlow-best-streak'

interface HighLowState {
  deck: Card[]
  current: Card
  next: Card | null
  phase: 'guess' | 'revealed' | 'over'
  streak: number
  best: number | null
  message: string
}

function suitOf(card: Card): { symbol: '♠' | '♥' | '♦' | '♣'; red: boolean } {
  const found = SUITS.find((suit) => suit.key === card.s)
  return found ?? { symbol: '♠', red: false }
}
function CardFace({ card, hidden }: { card: Card | null; hidden?: boolean }) {
  if (card === null || hidden) {
    return (
      <div className="flex h-24 w-16 select-none items-center justify-center rounded-md border border-line bg-tint text-xl font-bold text-muted">
        ?
      </div>
    )
  }
  const suit = suitOf(card)
  return (
    <div
      className={`flex h-24 w-16 select-none flex-col items-center justify-center rounded-md border border-line bg-surface leading-none ${
        suit.red ? 'text-danger' : 'text-ink'
      }`}
    >
      <span className="text-base font-extrabold">{card.r}</span>
      <span className="mt-1 text-2xl">{suit.symbol}</span>
    </div>
  )
}

export default function HighOrLowPage() {
  const [state, setState] = useState<HighLowState>(() => {
    const deck = shuffledDeck()
    const first = deck[0]!
    return {
      deck: deck.slice(1),
      current: first,
      next: null,
      phase: 'guess',
      streak: 0,
      best: readPersonalBest(BEST_KEY),
      message: 'Will the next card be higher or lower? Ties push.',
    }
  })

  const guess = (direction: 'higher' | 'lower'): void => {
    if (state.phase !== 'guess') return
    let deck = state.deck
    if (deck.length === 0) deck = shuffledDeck()
    const next = deck[0]!
    const rest = deck.slice(1)
    const from = rankValue(state.current.r)
    const to = rankValue(next.r)
    if (to === from) {
      // Ties push: the streak survives and play continues with the revealed card.
      setState({
        deck: rest,
        current: next,
        next: null,
        phase: 'revealed',
        streak: state.streak,
        best: state.best,
        message: `Push — both ${state.current.r}. Streak intact.`,
      })
      return
    }
    const higher = to > from
    const correct = direction === 'higher' ? higher : !higher
    if (correct) {
      const streak = state.streak + 1
      const savedBest = savePersonalBest(BEST_KEY, streak, 'high')
      setState({
        deck: rest,
        current: next,
        next: null,
        phase: 'revealed',
        streak,
        best: savedBest ? streak : state.best,
        message: `Correct — ${next.r} ${higher ? 'is higher' : 'is lower'}. Streak ${streak}!`,
      })
    } else {
      setState({
        deck: rest,
        current: state.current,
        next,
        phase: 'over',
        streak: state.streak,
        best: state.best,
        message: `Wrong — ${next.r} was ${higher ? 'higher' : 'lower'}. Round over at streak ${state.streak}.`,
      })
    }
  }

  const continueRound = (): void => {
    if (state.next === null) return
    const nextCard = state.next
    setState({ ...state, current: nextCard, next: null, phase: 'guess', message: 'Higher or lower?' })
  }

  const handleResetBest = (): void => {
    savePersonalBest(BEST_KEY, 0, 'high')
    setState({ ...state, best: 0 })
  }

  return (
    <ToolLayout slug="game-high-or-low">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <p>
            Streak{' '}
            <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="game-high-or-low-streak">
              {state.streak}
            </span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Best streak {state.best === null ? '—' : state.best}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-6">
          <div className="text-center">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Current card</p>
            <div data-testid="game-high-or-low-current">
              <CardFace card={state.current} />
            </div>
          </div>
          <div className="text-center">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Next card</p>
            <div data-testid="game-high-or-low-next">
              <CardFace card={state.next ?? null} hidden={state.next === null} />
            </div>
          </div>
        </div>

        <p
          className="mt-4 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm leading-relaxed text-muted"
          data-testid="game-high-or-low-status"
        >
          {state.message}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="game-high-or-low-higher"
            onClick={() => guess('higher')}
            disabled={state.phase !== 'guess'}
            className={primaryButton}
          >
            Higher
          </button>
          <button
            type="button"
            data-testid="game-high-or-low-lower"
            onClick={() => guess('lower')}
            disabled={state.phase !== 'guess'}
            className={primaryButton}
          >
            Lower
          </button>
          <button type="button" onClick={continueRound} disabled={state.phase !== 'revealed'} className={secondaryButton}>
            Continue
          </button>
          <button
            type="button"
            onClick={() => {
              const deck = shuffledDeck()
              const first = deck[0]!
              setState({
                deck: deck.slice(1),
                current: first,
                next: null,
                phase: 'guess',
                streak: 0,
                best: state.best,
                message: 'New round — will the next card be higher or lower?',
              })
            }}
            disabled={state.phase === 'revealed'}
            className={secondaryButton}
          >
            <RotateCcw size={15} aria-hidden="true" /> New round
          </button>
          {state.best !== null && state.best > 0 && (
            <button type="button" onClick={handleResetBest} className={secondaryButton}>
              Reset best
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
