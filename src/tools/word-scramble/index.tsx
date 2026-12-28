import { useEffect, useState } from 'react'
import { RotateCcw, SkipForward, Timer, Trophy } from 'lucide-react'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import AdSlot from '../../components/AdSlot'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

const WORD_BANK = [
  'APPLE', 'BANANA', 'CHERRY', 'ORANGE', 'GRAPE', 'LEMON', 'MANGO', 'PEACH', 'MELON', 'KIWI',
  'PLUM', 'APRICOT', 'COCONUT', 'PAPAYA', 'TOMATO', 'POTATO', 'CARROT', 'ONION', 'GARLIC', 'SPINACH',
  'LETTUCE', 'BROCCOLI', 'PEPPER', 'RADISH', 'PUMPKIN', 'CABBAGE', 'CELERY', 'TURNIP', 'FENNEL', 'GINGER',
  'WALNUT', 'ALMOND', 'PEANUT', 'CASHEW', 'HAZELNUT', 'OATMEAL', 'PRETZEL', 'WAFFLE', 'MUFFIN', 'DONUT',
]

const ROUND_SECONDS = 60
const BEST_KEY = 'word-scramble-best'

function randomWord(exclude: string): string {
  let next = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)] ?? 'PUZZLE'
  let guard = 0
  while (WORD_BANK.length > 1 && next === exclude && guard < 50) {
    next = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)] ?? 'PUZZLE'
    guard += 1
  }
  return next
}

function scramble(word: string): string[] {
  const letters = word.split('')
  for (let attempt = 0; attempt < 10; attempt += 1) {
    for (let i = letters.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1))
      const swap = letters[i]
      letters[i] = letters[j]
      letters[j] = swap
    }
    if (letters.join('') !== word) break
  }
  return letters
}

export default function WordScramblePage() {
  const [word, setWord] = useState(() => randomWord(''))
  const [tiles, setTiles] = useState<string[]>(() => scramble(word))
  const [guess, setGuess] = useState('')
  const [usedTiles, setUsedTiles] = useState<number[]>([])
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState<number | null>(() => readPersonalBest(BEST_KEY))
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS)
  const [status, setStatus] = useState<'playing' | 'over'>('playing')
  const [message, setMessage] = useState('Unscramble the word — type it or tap the letter tiles.')

  useEffect(() => {
    if (status !== 'playing' || secondsLeft <= 0) return
    const id = window.setTimeout(() => setSecondsLeft((value) => value - 1), 1000)
    return () => window.clearTimeout(id)
  }, [secondsLeft, status])

  useEffect(() => {
    if (secondsLeft === 0 && status === 'playing') {
      setStatus('over')
      setMessage("Time's up! Press New round to try again.")
    }
  }, [secondsLeft, status])

  const nextWord = (current: string) => {
    const upcoming = randomWord(current)
    setWord(upcoming)
    setTiles(scramble(upcoming))
    setGuess('')
    setUsedTiles([])
  }

  const submitGuess = () => {
    if (status !== 'playing' || guess === '') return
    if (guess !== word) {
      setStreak(0)
      setMessage(`"${guess}" is not it — keep trying!`)
      setGuess('')
      setUsedTiles([])
      return
    }
    const nextScore = score + 10
    setScore(nextScore)
    setStreak((value) => value + 1)
    savePersonalBest(BEST_KEY, nextScore, 'high')
    setBest(readPersonalBest(BEST_KEY))
    setMessage(`Correct! ${word} was worth 10 points.`)
    nextWord(word)
  }

  const appendTile = (index: number) => {
    if (status !== 'playing') return
    setGuess((prev) => (prev.length >= 12 ? prev : prev + tiles[index]))
    setUsedTiles((prev) => (prev.includes(index) ? prev : [...prev, index]))
  }

  const skipWord = () => {
    if (status !== 'playing') return
    setMessage(`Skipped — the word was ${word}.`)
    setStreak(0)
    nextWord(word)
  }

  const restartRound = () => {
    setScore(0)
    setStreak(0)
    setSecondsLeft(ROUND_SECONDS)
    setStatus('playing')
    setMessage('Fresh round — unscramble as many as you can!')
    nextWord(word)
  }

  return (
    <ToolLayout slug="word-scramble">
      <div className={toolPanel}>
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-muted">
            A jumbled kitchen-and-garden word appears — unscramble it before the 60-second round timer runs dry. Tap
            tiles or type your answer; each solve is worth 10 points and your best score is saved locally, never
            uploaded.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p data-testid="word-scramble-status" className="text-sm text-muted">
              {message}
            </p>
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-accent">
              <Timer aria-hidden="true" className="h-4 w-4" />
              {secondsLeft}s
            </p>
          </div>

          <div data-testid="word-scramble-word" className="flex flex-wrap justify-center gap-1.5">
            {tiles.map((letter, index) => (
              <button
                key={`${letter}-${index}`}
                type="button"
                onClick={() => appendTile(index)}
                disabled={usedTiles.includes(index) || status === 'over'}
                aria-label={`Letter ${letter}, position ${index + 1}`}
                className={`flex h-12 w-10 items-center justify-center rounded-xl border border-line bg-tint text-lg font-bold text-ink uppercase transition ${
                  usedTiles.includes(index) ? 'opacity-40' : ''
                } disabled:opacity-40`}
              >
                {letter}
              </button>
            ))}
          </div>

          <form
            className="mx-auto flex w-full max-w-md items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              submitGuess()
            }}
          >
            <input
              data-testid="word-scramble-input"
              value={guess}
              onChange={(event) => setGuess(event.target.value.toUpperCase())}
              placeholder="Type your guess"
              maxLength={12}
              spellCheck={false}
              disabled={status === 'over'}
              className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 py-2 text-center text-lg font-bold tracking-widest text-ink uppercase focus:border-accent focus:outline-none"
            />
            <button type="submit" disabled={status === 'over'} className={primaryButton}>
              Guess
            </button>
            <button type="button" onClick={skipWord} disabled={status === 'over'} className={secondaryButton}>
              <SkipForward aria-hidden="true" className="h-4 w-4" />
              Skip
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-accent">
              <Trophy aria-hidden="true" className="h-4 w-4" />
              Score {score} · Streak {streak} · Best {best ?? 0}
            </p>
            <button type="button" data-testid="word-scramble-restart" onClick={restartRound} className={secondaryButton}>
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              New round
            </button>
          </div>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
