import { useCallback, useEffect, useState } from 'react'
import { RefreshCw, Trophy } from 'lucide-react'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import AdSlot from '../../components/AdSlot'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

const MAX_WRONG = 6

const STREAK_KEY = 'hangman-current-streak'

interface WordCategory {
  id: string
  label: string
  words: string[]
}

const ANIMALS: WordCategory = {
  id: 'animals',
  label: 'Animals',
  words: [
    'DOLPHIN', 'ELEPHANT', 'FALCON', 'GIRAFFE', 'HAMSTER', 'IGUANA', 'JAGUAR', 'KANGAROO', 'LEOPARD', 'MONKEY',
    'OCTOPUS', 'PENGUIN', 'RABBIT', 'SQUIRREL', 'TURTLE',
  ],
}

const COUNTRIES: WordCategory = {
  id: 'countries',
  label: 'Countries',
  words: [
    'ARGENTINA', 'BRAZIL', 'CANADA', 'DENMARK', 'EGYPT', 'FINLAND', 'GERMANY', 'HUNGARY', 'ICELAND', 'JAPAN',
    'KENYA', 'MOROCCO', 'NORWAY', 'PORTUGAL', 'THAILAND',
  ],
}

const TECH: WordCategory = {
  id: 'tech',
  label: 'Tech',
  words: [
    'ALGORITHM', 'BINARY', 'CACHE', 'DATABASE', 'ENCRYPTION', 'FIRMWARE', 'GATEWAY', 'HARDWARE', 'INTERFACE',
    'JAVASCRIPT', 'KERNEL', 'LAPTOP', 'MONITOR', 'PROCESSOR', 'ROUTER',
  ],
}

const FOOD: WordCategory = {
  id: 'food',
  label: 'Food',
  words: [
    'AVOCADO', 'BROWNIE', 'CHEESECAKE', 'DUMPLING', 'ESPRESSO', 'FALAFEL', 'GRANOLA', 'HUMMUS', 'LASAGNA',
    'MEATBALL', 'NOODLE', 'OMELETTE', 'PRETZEL', 'QUESADILLA', 'WAFFLE',
  ],
}

const CATEGORIES: WordCategory[] = [ANIMALS, COUNTRIES, TECH, FOOD]

const DEFAULT_CATEGORY = ANIMALS.id

function readCurrentStreak(): number {
  try {
    const raw = window.localStorage.getItem(STREAK_KEY)
    const parsed = raw === null ? 0 : parseInt(raw, 10)
    return Number.isNaN(parsed) ? 0 : parsed
  } catch {
    return 0
  }
}

function writeCurrentStreak(value: number): void {
  try {
    window.localStorage.setItem(STREAK_KEY, String(value))
  } catch {
    /* private mode or quota — streak simply stays in memory */
  }
}

function randomWord(categoryId: string, exclude: string): string {
  const category = CATEGORIES.find((item) => item.id === categoryId) ?? ANIMALS
  const words = category.words
  let next = words[Math.floor(Math.random() * words.length)] ?? 'PUZZLE'
  let guard = 0
  while (words.length > 1 && next === exclude && guard < 50) {
    next = words[Math.floor(Math.random() * words.length)] ?? 'PUZZLE'
    guard += 1
  }
  return next
}

export default function HangmanPage() {
  const [categoryId, setCategoryId] = useState(DEFAULT_CATEGORY)
  const [word, setWord] = useState<string>(() => randomWord(DEFAULT_CATEGORY, ''))
  const [guessed, setGuessed] = useState<Set<string>>(() => new Set())
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')
  const [streak, setStreak] = useState(() => readCurrentStreak())
  const [bestStreak, setBestStreak] = useState<number | null>(() => readPersonalBest('hangman-streak'))

  const wrongCount = [...guessed].filter((letter) => !word.includes(letter)).length

  const guess = useCallback(
    (letter: string) => {
      if (status !== 'playing' || guessed.has(letter)) return
      const next = new Set(guessed)
      next.add(letter)
      setGuessed(next)
      const solvedNow = [...word].every((char) => next.has(char))
      if (solvedNow) {
        setStatus('won')
        const nextStreak = streak + 1
        setStreak(nextStreak)
        writeCurrentStreak(nextStreak)
        savePersonalBest('hangman-streak', nextStreak, 'high')
        setBestStreak(readPersonalBest('hangman-streak'))
        return
      }
      const wrongNow = [...next].filter((char) => !word.includes(char)).length
      if (wrongNow >= MAX_WRONG) {
        setStatus('lost')
        setStreak(0)
        writeCurrentStreak(0)
      }
    },
    [guessed, status, streak, word],
  )

  const newWord = useCallback(
    (nextCategoryId: string) => {
      setCategoryId(nextCategoryId)
      setWord(randomWord(nextCategoryId, word))
      setGuessed(new Set())
      setStatus('playing')
    },
    [word],
  )

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const letter = event.key.toUpperCase()
      if (/^[A-Z]$/.test(letter)) guess(letter)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [guess])

  return (
    <ToolLayout slug="hangman">
      <div className={toolPanel}>
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-muted">
            The classic word guessing game, running entirely in your browser. Pick a category, tap letters on the
            keyboard, and save the stick figure — you get six wrong guesses before the word is revealed.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => {
                  setCategoryId(category.id)
                  newWord(category.id)
                }}
                aria-pressed={categoryId === category.id}
                className={categoryId === category.id ? primaryButton : secondaryButton}
              >
                {category.label}
              </button>
            ))}
            <button type="button" data-testid="hangman-restart" onClick={() => newWord(categoryId)} className={secondaryButton}>
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              New word
            </button>
          </div>

          <div className="flex justify-center">
            <Gallows wrongCount={wrongCount} />
          </div>

          <div data-testid="hangman-word" className="flex flex-wrap justify-center gap-1.5">
            {[...word].map((letter, index) => {
              const revealed = guessed.has(letter) || status === 'lost'
              return (
                <span
                  key={`${letter}-${index}`}
                  className={`flex h-11 w-8 items-end justify-center border-b-2 pb-0.5 text-xl font-bold uppercase ${
                    status === 'lost' && !guessed.has(letter)
                      ? 'border-danger text-danger'
                      : 'border-line text-ink'
                  }`}
                >
                  {revealed ? letter : ''}
                </span>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p data-testid="hangman-status" className="text-sm text-muted">
              {status === 'playing'
                ? `${MAX_WRONG - wrongCount} wrong guess${MAX_WRONG - wrongCount === 1 ? '' : 'es'} left`
                : status === 'won'
                  ? `Solved! ${word} was the word.`
                  : `Out of guesses — the word was ${word}.`}
            </p>
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-accent">
              <Trophy aria-hidden="true" className="h-4 w-4" />
              Streak {streak} · Best {bestStreak ?? 0}
            </p>
          </div>

          <div data-testid="hangman-keyboard" className="mx-auto grid w-full max-w-md grid-cols-7 gap-1.5 sm:gap-1.5">
            {ALPHABET.map((letter) => {
              const isUsed = guessed.has(letter)
              const isCorrect = isUsed && word.includes(letter)
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => guess(letter)}
                  disabled={isUsed || status !== 'playing'}
                  className={`rounded-lg border px-0 py-2 text-sm font-bold transition ${
                    isCorrect
                      ? 'border-accent text-accent'
                      : isUsed
                        ? 'border-line text-danger line-through'
                        : 'bg-surface text-ink hover:bg-tint'
                  } border-line disabled:opacity-40`}
                >
                  {letter}
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}

function Gallows({ wrongCount }: { wrongCount: number }) {
  return (
    <svg viewBox="0 0 200 220" className="h-44 w-40 text-ink" fill="none" stroke="currentColor" strokeWidth={6} strokeLinecap="round" aria-hidden="true">
      {wrongCount > 0 ? <line x1="20" y1="200" x2="180" y2="200" /> : null}
      {wrongCount > 1 ? <line x1="50" y1="200" x2="50" y2="30" /> : null}
      {wrongCount > 2 ? <line x1="50" y1="30" x2="130" y2="30" /> : null}
      {wrongCount > 3 ? <line x1="130" y1="30" x2="130" y2="52" /> : null}
      {wrongCount > 4 ? <circle cx="130" cy="72" r="20" /> : null}
      {wrongCount > 5 ? (
        <path d="M130 92 L130 140 M130 102 L104 128 M130 102 L156 128 M130 140 L112 178 M130 140 L148 178" />
      ) : null}
    </svg>
  )
}
