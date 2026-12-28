import { useCallback, useState } from 'react'
import { RotateCcw, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { COUNTRIES, CONTINENTS, flagEmoji, shuffle } from '../../lib/worldData'

const QUESTION_COUNT = 10

interface Question {
  country: string
  emoji: string
  options: string[]
  correct: string
}

const buildQuestion = (continent: string | null): Question => {
  const pool = continent === null ? COUNTRIES : COUNTRIES.filter((country) => country.continent === continent)
  const country = pool[Math.floor(Math.random() * pool.length)]
  const emoji = flagEmoji(country.code)
  const options = shuffle([
    country.name,
    ...pool
      .filter((entry) => entry.code !== country.code)
      .map((entry) => entry.name)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3),
  ])
  return { country: country.name, emoji, options, correct: country.name }
}

export default function GuessTheFlagPage() {
  const [continent, setContinent] = useState<string | null>(null)
  const [endless, setEndless] = useState(false)
  const [question, setQuestion] = useState<Question | null>(() => buildQuestion(null))
  const [picked, setPicked] = useState<string | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(() => Number(window.localStorage.getItem('flag-best') ?? 0))

  const next = useCallback(() => {
    setQuestion(buildQuestion(continent))
    setPicked(null)
  }, [continent])

  const start = useCallback(() => {
    setScore(0)
    setStreak(0)
    setQuestionIndex(0)
    setQuestion(buildQuestion(continent))
    setPicked(null)
  }, [continent])

  const answer = useCallback(
    (option: string) => {
      if (picked !== null || question === null) return
      setPicked(option)
      if (option === question.correct) {
        setScore((value) => value + 1)
        setStreak((value) => {
          const next = value + 1
          if (next > best) {
            setBest(next)
            window.localStorage.setItem('flag-best', String(next))
          }
          return next
        })
      } else {
        setStreak(0)
      }
    },
    [picked, question, streak, best],
  )

  const advance = useCallback(() => {
    if (!endless && questionIndex + 1 >= QUESTION_COUNT) {
      setQuestion(null)
      return
    }
    setQuestionIndex((value) => value + 1)
    next()
  }, [endless, questionIndex, next])

  return (
    <ToolLayout slug="guess-the-flag">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <p>
            Score <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="guess-the-flag-score">{score}</span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Streak {streak} · best {best}
          </p>
          <p className="ml-auto rounded-full border border-line bg-soft px-3 py-1 text-xs font-semibold text-muted">
            {endless ? 'Endless' : `Question ${Math.min(questionIndex + 1, QUESTION_COUNT)} / ${QUESTION_COUNT}`}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Continent filter">
          {[null, ...CONTINENTS].map((value) => (
            <button
              key={value ?? 'all'}
              type="button"
              onClick={() => {
                setContinent(value)
                setScore(0)
                setStreak(0)
                setQuestionIndex(0)
                setQuestion(buildQuestion(value))
                setPicked(null)
              }}
              aria-pressed={continent === value}
              className={
                continent === value
                  ? 'min-h-9 rounded-full border border-accent bg-tint px-3.5 text-sm font-semibold text-accent'
                  : 'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted hover:border-accent hover:text-accent'
              }
            >
              {value ?? 'All'}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEndless((value) => !value)
              setQuestionIndex(0)
              setScore(0)
              setStreak(0)
              setQuestion(buildQuestion(continent))
              setPicked(null)
            }}
            aria-pressed={endless}
            className={
              endless
                ? 'min-h-9 rounded-full border border-accent bg-tint px-3.5 text-sm font-semibold text-accent'
                : 'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted hover:border-accent hover:text-accent'
            }
          >
            Endless mode
          </button>
        </div>

        {question === null ? (
          <div className="mt-8 text-center">
            <p className="text-lg font-bold text-ink">
              {score} / {QUESTION_COUNT} correct · best streak {best}
            </p>
            <button type="button" onClick={start} className={primaryButton + ' mt-4'}>
              <RotateCcw size={15} aria-hidden="true" /> Play again
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 text-center" data-testid="guess-the-flag-question">
              <p className="text-7xl leading-none" aria-label="mystery flag">
                {question.emoji}
              </p>
              <p className="mt-2 text-sm text-muted">Which country does this flag belong to?</p>
            </div>

            <div className="mx-auto mt-5 grid max-w-md grid-cols-1 gap-2 sm:grid-cols-2" data-testid="guess-the-flag-options">
              {question.options.map((option) => {
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => answer(option)}
                    disabled={picked !== null}
                    className={
                      picked === option
                        ? option === question.correct
                          ? 'min-h-11 rounded-[10px] border border-accent bg-tint px-4 py-2.5 text-sm font-bold text-accent'
                          : 'min-h-11 rounded-[8px] border border-danger bg-tint px-3 py-2 text-left text-sm font-bold text-danger'
                        : picked === null
                          ? 'min-h-11 rounded-[10px] border border-line bg-surface px-4 text-left text-sm font-semibold text-ink hover:border-accent'
                          : 'min-h-11 rounded-[10px] border border-line bg-surface px-4 text-left text-sm font-semibold text-muted'
                    }
                  >
                    {option}
                  </button>
                )
              })}
            </div>

            {picked !== null && (
              <div className="mt-4 text-center">
                <button type="button" onClick={advance} className={primaryButton}>
                  Next question
                </button>
              </div>
            )}
          </>
        )}

        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={start} className={secondaryButton} data-testid="guess-the-flag-restart">
            <RotateCcw size={15} aria-hidden="true" /> Restart
          </button>
          <p className="text-xs text-muted">Flags render as emoji — zero external images, everything offline-friendly</p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
