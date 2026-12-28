import { useCallback, useEffect, useRef, useState } from 'react'
import { RotateCcw, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

interface CardState {
  id: number
  face: string
  flipped: boolean
  matched: boolean
}

type GridSize = '4x4' | '4x6'
type Phase = 'idle' | 'running' | 'won'

const FACES = ['🍒', '🍋', '🍇', '⭐', '💎', '🌙', '🔥', '🎧', '🍀', '⚡', '🔔', '🎭']

const buildDeck = (pairs: number): CardState[] => {
  const deck: CardState[] = []
  for (let index = 0; index < pairs; index += 1) {
    deck.push({ id: index * 2, face: FACES[index], flipped: false, matched: false })
    deck.push({ id: index * 2 + 1, face: FACES[index], flipped: false, matched: false })
  }
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    const temporary = deck[index]
    deck[index] = deck[swap]
    deck[swap] = temporary
  }
  return deck
}

export default function MemoryCardsPage() {
  const [grid, setGrid] = useState<GridSize>('4x4')
  const [cards, setCards] = useState<CardState[]>(() => buildDeck(8))
  const [moves, setMoves] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [best, setBest] = useState<number | null>(() => readPersonalBest('memory-best-4x4'))

  const cardsRef = useRef(cards)
  const flippedRef = useRef<number[]>([])
  const lockRef = useRef(false)
  const movesRef = useRef(0)
  const secondsRef = useRef(0)

  const start = useCallback((level: GridSize) => {
    const deck = buildDeck(level === '4x4' ? 8 : 12)
    cardsRef.current = deck
    flippedRef.current = []
    lockRef.current = false
    movesRef.current = 0
    secondsRef.current = 0
    setCards(deck)
    setMoves(0)
    setSeconds(0)
    setPhase('running')
  }, [])

  const flip = useCallback(
    (index: number) => {
      if (phase !== 'running' || lockRef.current) return
      const target = cardsRef.current[index]
      if (target.matched || target.flipped) return
      const next = [...cardsRef.current]
      next[index] = { ...target, flipped: true }
      cardsRef.current = next
      setCards(next)
      flippedRef.current.push(index)
      if (flippedRef.current.length < 2) return
      const [first, second] = flippedRef.current
      flippedRef.current = []
      movesRef.current += 1
      setMoves(movesRef.current)
      if (next[first].face === next[second].face) {
        next[first] = { ...next[first], matched: true }
        next[second] = { ...next[second], matched: true }
        cardsRef.current = next
        setCards(next)
        if (next.every((card) => card.matched)) {
          setPhase('won')
          if (savePersonalBest(`memory-best-${grid}`, secondsRef.current, 'low')) setBest(secondsRef.current)
        }
        return
      }
      lockRef.current = true
      window.setTimeout(() => {
        const reverted = [...cardsRef.current]
        reverted[first] = { ...reverted[first], flipped: false }
        reverted[second] = { ...reverted[second], flipped: false }
        cardsRef.current = reverted
        setCards(reverted)
        lockRef.current = false
      }, 650)
    },
    [phase, grid],
  )

  // Timer.
  useEffect(() => {
    if (phase !== 'running') return
    const interval = window.setInterval(() => {
      secondsRef.current += 1
      setSeconds(secondsRef.current)
    }, 1000)
    return () => window.clearInterval(interval)
  }, [phase])

  return (
    <ToolLayout slug="game-memory-cards">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <p>
            Moves <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="game-memory-cards-moves">{moves}</span>
          </p>
          <p>
            Time <span className="ml-1 font-bold tabular-nums text-ink">{seconds}s</span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Best {best === null ? '—' : `${best}s`}
          </p>
          <div className="ml-auto flex items-center gap-2" role="group" aria-label="Grid size">
            {(['4x4', '4x6'] as const).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => {
                  setGrid(size)
                  setBest(readPersonalBest(`memory-best-${size}`))
                  start(size)
                }}
                aria-pressed={grid === size}
                className={
                  grid === size
                    ? 'min-h-9 rounded-full border border-accent bg-tint px-3.5 text-sm font-semibold text-accent'
                    : 'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted hover:border-accent hover:text-accent'
                }
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        <div
          className="mx-auto mt-4 grid w-full max-w-md gap-1.5"
          style={{ gridTemplateColumns: `repeat(${grid === '4x4' ? 4 : 6}, minmax(0, 1fr))` }}
          data-testid="game-memory-cards-board"
        >
          {cards.map((card, index) => (
            <button
              key={card.id}
              type="button"
              onClick={() => flip(index)}
              aria-label={`card ${index + 1}`}
              className={`grid aspect-square place-items-center rounded-[10px] text-2xl transition-colors ${
                card.flipped || card.matched ? 'bg-surface text-ink' : 'bg-tint text-transparent hover:bg-surface'
              }`}
            >
              {card.flipped || card.matched ? card.face : '?'}
            </button>
          ))}
        </div>

        {phase === 'won' && (
          <p className="mt-3 text-center text-sm font-bold text-ink" data-testid="game-memory-cards-status">
            Cleared in {moves} moves · {seconds}s. Deal a new grid to beat your best time.
          </p>
        )}

        <div className="mt-4">
          <button type="button" onClick={() => start(grid)} className={primaryButton} data-testid="game-memory-cards-restart">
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
