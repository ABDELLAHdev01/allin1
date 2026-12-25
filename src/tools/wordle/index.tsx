import { useCallback, useEffect, useState } from 'react'
import { Delete, RotateCcw, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

const WORDS = [
  'apple', 'beach', 'brain', 'bread', 'chair', 'chest', 'chord', 'click', 'clock', 'cloud',
  'dance', 'diary', 'drank', 'dream', 'eagle', 'earth', 'feast', 'fiber', 'flame', 'forge',
  'ghost', 'glory', 'grape', 'guard', 'heart', 'hobby', 'juice', 'koala', 'light', 'lunar',
  'maple', 'medal', 'motor', 'noble', 'ocean', 'olive', 'paint', 'piano', 'pilot', 'pixel',
  'plant', 'quest', 'raven', 'river', 'robot', 'salad', 'scope', 'shark', 'sheep', 'solar',
  'spice', 'storm', 'sugar', 'tiger', 'toast', 'train', 'vivid', 'water', 'whale', 'world',
  'zebra', 'tiger', 'candy', 'cabin', 'wagon', 'lemon', 'mango', 'peach', 'berry', 'melon',
  'novel', 'pearl', 'sugar', 'sunny', 'storm', 'cycle', 'dwarf', 'echo', 'flint', 'gauge',
  'haven', 'ivory', 'jelly', 'kayak', 'lobby', 'lunar', 'mimic', 'north', 'opera', 'prism',
  'quirk', 'rally', 'spiral', 'tempo', 'ultra', 'vapor', 'waltz', 'yacht', 'zonal', 'amber',
].filter((word) => word.length === 5)

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
const MAX_GUESSES = 6
const FLUSH_STREAK_KEY = 'wordle-streak'

type Feedback = 'correct' | 'present' | 'absent'

interface Stats {
  played: number
  won: number
  streak: number
  maxStreak: number
}

const loadStats = (): Stats => {
  try {
    const raw = window.localStorage.getItem(FLUSH_STREAK_KEY)
    return raw === null ? { played: 0, won: 0, streak: 0, maxStreak: 0 } : (JSON.parse(raw) as Stats)
  } catch {
    return { played: 0, won: 0, streak: 0, maxStreak: 0 }
  }
}

const saveStats = (stats: Stats) => {
  try {
    window.localStorage.setItem(FLUSH_STREAK_KEY, JSON.stringify(stats))
  } catch {
    /* storage unavailable */
  }
}

const pickWord = (daily: boolean) => {
  if (daily) {
    const day = Math.floor(Date.now() / 86_400_000)
    return WORDS[day % WORDS.length]
  }
  return WORDS[Math.floor(Math.random() * WORDS.length)]
}

const tileClass = (feedback: Feedback | undefined) =>
  feedback === 'correct' ? 'bg-[#6aaa64] text-white' : feedback === 'present' ? 'bg-[#c9b458] text-white' : feedback === 'absent' ? 'bg-[#787c7e] text-white' : 'bg-tint text-ink'

// Two-pass scoring keeps duplicate letters honest.
const scoreGuess = (guess: string, answer: string): Feedback[] => {
  const result: Feedback[] = Array(guess.length).fill('absent')
  const pool: Record<string, number> = {}
  for (let index = 0; index < answer.length; index += 1) {
    if (guess[index] === answer[index]) result[index] = 'correct'
    else pool[answer[index]] = (pool[answer[index]] ?? 0) + 1
  }
  for (let index = 0; index < guess.length; index += 1) {
    if (result[index] === 'correct') continue
    if (pool[guess[index]] > 0) {
      result[index] = 'present'
      pool[guess[index]] -= 1
    }
  }
  return result
}

export default function WordlePage() {
  const [daily, setDaily] = useState(true)
  const [answer, setAnswer] = useState(() => pickWord(true))
  const [guesses, setGuesses] = useState<string[]>([])
  const [current, setCurrent] = useState('')
  const [stats, setStats] = useState<Stats>(() => loadStats())

  const rows = Array.from({ length: MAX_GUESSES }, (_, index) => guesses[index] ?? '')

  const reset = useCallback(
    (nextDaily: boolean) => {
      setDaily(nextDaily)
      setAnswer(pickWord(nextDaily))
      setGuesses([])
      setCurrent('')
    },
    [],
  )

  const submit = useCallback(() => {
    if (current.length !== 5 || guesses.length >= MAX_GUESSES) return
    const nextGuesses = [...guesses, current]
    setGuesses(nextGuesses)
    setCurrent('')
    if (current === answer) {
      const won = true
      setStats((previous) => {
        const updated: Stats = {
          played: previous.played + 1,
          won: previous.won + (won ? 1 : 0),
          streak: won ? previous.streak + 1 : 0,
          maxStreak: won ? Math.max(previous.maxStreak, previous.streak + 1) : previous.maxStreak,
        }
        saveStats(updated)
        return updated
      })
    } else if (nextGuesses.length === MAX_GUESSES) {
      setStats((previous) => {
        const updated: Stats = { played: previous.played + 1, won: previous.won, streak: 0, maxStreak: previous.maxStreak }
        saveStats(updated)
        return updated
      })
    }
  }, [current, guesses, answer])

  const keyStatus = (letter: string): Feedback | undefined => {
    let status: Feedback | undefined
    for (const guess of guesses) {
      const feedback = scoreGuess(guess, answer)
      for (let index = 0; index < guess.length; index += 1) {
        if (guess[index] !== letter) continue
        if (feedback[index] === 'correct') return 'correct'
        if (feedback[index] === 'present') status = 'present'
        else if (status === undefined) status = 'absent'
      }
    }
    return status
  }

  // Physical keyboard mirrors the on-screen one.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key === 'Enter') submit()
      else if (event.key === 'Backspace') setCurrent((value) => value.slice(0, -1))
      else if (/^[a-zA-Z]$/.test(event.key)) setCurrent((value) => (value.length < 5 ? value + event.key.toLowerCase() : value))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [submit])

  const gameOver = guesses.length === MAX_GUESSES || guesses[guesses.length - 1] === answer

  return (
    <ToolLayout slug="wordle">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <p>
            Won <span className="ml-1 font-bold text-ink">{stats.won}</span> of {stats.played}
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Streak {stats.streak} · max {stats.maxStreak}
          </p>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => reset(true)}
              aria-pressed={daily}
              className={daily ? 'min-h-9 rounded-full border border-accent bg-tint px-3.5 text-sm font-semibold text-accent' : 'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted'}
            >
              Daily
            </button>
            <button
              type="button"
              onClick={() => reset(false)}
              aria-pressed={!daily}
              className={!daily ? 'min-h-9 rounded-full border border-accent bg-tint px-3.5 text-sm font-semibold text-accent' : 'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted'}
            >
              Unlimited
            </button>
          </div>
        </div>

        <div className="mx-auto mt-4 grid max-w-xs gap-1.5" data-testid="wordle-board">
          {rows.map((_row, rowIndex) => {
            const scored = rowIndex < guesses.length ? scoreGuess(guesses[rowIndex], answer) : undefined
            return (
              <div key={rowIndex} className="grid grid-cols-5 gap-1.5">
                {Array.from({ length: 5 }, (_, colIndex) => {
                  const letter = rowIndex < guesses.length ? guesses[rowIndex][colIndex] : rowIndex === guesses.length ? current[colIndex] : ''
                  return (
                    <div
                      key={colIndex}
                      className={`grid aspect-square place-items-center rounded-[8px] text-xl font-extrabold uppercase ${scored ? tileClass(scored[colIndex]) : 'bg-tint text-ink'}`}
                    >
                      {letter ?? ''}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>

        {gameOver && (
          <p className="mt-3 text-center text-sm font-bold text-ink" data-testid="wordle-status">
            {guesses[guesses.length - 1] === answer ? 'Solved it!' : `Out of guesses — the word was ${answer.toUpperCase()}.`}
          </p>
        )}

        <div className="mx-auto mt-4 grid max-w-md gap-1.5" data-testid="wordle-keyboard">
          {KEY_ROWS.map((keyboardRow, rowIndex) => (
            <div key={keyboardRow} className="flex justify-center gap-1">
              {rowIndex === 2 && (
                <button type="button" onClick={submit} className="min-h-11 rounded-[8px] bg-tint px-2.5 text-xs font-bold text-ink" disabled={current.length !== 5}>
                  Enter
                </button>
              )}
              {keyboardRow.split('').map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => setCurrent((value) => (value.length < 5 ? value + letter : value))}
                  className={`min-h-11 min-w-8 flex-1 rounded-[8px] text-sm font-bold uppercase ${tileClass(keyStatus(letter))}`}
                >
                  {letter}
                </button>
              ))}
              {rowIndex === 2 && (
                <button type="button" onClick={() => setCurrent((value) => value.slice(0, -1))} className="min-h-11 rounded-[8px] bg-tint px-2.5 text-ink">
                  <Delete size={15} aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={() => reset(daily)} className={daily ? secondaryButton : primaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> New word
          </button>
          <p className="text-xs text-muted">Type with your keyboard or tap above — stats stay local</p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
