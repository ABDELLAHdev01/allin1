import { useCallback, useEffect, useState } from 'react'
import { Lightbulb, RotateCcw, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { COUNTRIES, CONTINENTS, shuffle } from '../../lib/worldData'

const QUESTION_COUNT = 10

interface Question {
  capital: string
  correct: string
  continent: string
  options: string[]
}

export default function GuessTheCapitalPage() {
  const [continent, setContinent] = useState<string | null>(null)
  const [question, setQuestion] = useState<Question | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState(0)
  const [hint, setHint] = useState(false)

  const pool = continent === null ? COUNTRIES : COUNTRIES.filter((country) => country.continent === continent)

  const buildQuestion = useCallback((): Question => {
    const country = pool[Math.floor(Math.random() * pool.length)]
    const wrong = pool
      .filter((entry) => entry.code !== country.code)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
    return {
      capital: country.capital,
      correct: country.name,
      continent: country.continent,
      options: shuffle([country.name, ...wrong.map((entry) => entry.name)]),
    }
  }, [continent])

  const start = useCallback(() => {
    setScore(0)
    setStreak(0)
    setQuestionIndex(0)
    setHint(false)
    setQuestion(buildQuestion())
    setPicked(null)
  }, [buildQuestion])

  // Start on the first question instead of the finished-round screen.
  useEffect(() => {
    setQuestion(buildQuestion())
  }, [buildQuestion])

  const answer = useCallback(
    (option: string) => {
      if (picked !== null || question === null) return
      setPicked(option)
      if (option === question.correct) {
        setScore((value) => value + 1)
        setStreak((value) => {
          const next = value + 1
          setBest((current) => (next > current ? next : current))
          return next
        })
      } else {
        setStreak(0)
      }
    },
    [picked, question],
  )

  const advance = useCallback(() => {
    if (questionIndex + 1 >= QUESTION_COUNT) {
      setQuestion(null)
      return
    }
    setQuestionIndex((value) => value + 1)
    setHint(false)
    setPicked(null)
    setQuestion(buildQuestion())
  }, [questionIndex, buildQuestion])

  return (
    <ToolLayout slug="guess-the-capital">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <p>
            Score <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="guess-the-capital-score">{score}</span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Streak {streak} · best {best}
          </p>
          <p className="ml-auto rounded-full border border-line bg-soft px-3 py-1 text-xs font-semibold text-muted">
            Question {Math.min(questionIndex + 1, QUESTION_COUNT)} / {QUESTION_COUNT}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Region filter">
          {[null, ...CONTINENTS].map((value) => (
            <button
              key={value ?? 'all'}
              type="button"
              onClick={() => {
                setContinent(value)
                setScore(0)
                setStreak(0)
                setQuestionIndex(0)
                setHint(false)
                setPicked(null)
                setQuestion(buildQuestion())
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

        {question === null ? (
          <div className="mt-8 text-center">
            <p className="text-lg font-bold text-ink">
              {score} / {QUESTION_COUNT} correct · best streak {best}
            </p>
            <button type="button" onClick={start} className={primaryButton + ' mt-4'}>
              Play again
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 text-center" data-testid="guess-the-capital-question">
              <p className="text-sm text-muted">What is the capital of</p>
              <p className="text-3xl font-extrabold tracking-tight text-ink">{question.correct}</p>
              {hint && <p className="mt-1 text-xs font-semibold text-accent">Continent: {question.continent}</p>}
            </div>

            <div className="mx-auto mt-5 grid max-w-md grid-cols-1 gap-2 sm:grid-cols-2" data-testid="guess-the-capital-options">
              {question.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => answer(option)}
                  disabled={picked !== null}
                  className={
                    picked === option
                      ? option === question.correct
                        ? 'min-h-11 rounded-[10px] border border-accent bg-tint px-4 text-sm font-bold text-accent'
                        : 'min-h-11 rounded-[10px] border border-danger bg-tint px-4 text-sm font-bold text-danger'
                      : picked === null
                        ? 'min-h-11 rounded-[10px] border border-line bg-surface px-4 text-left text-sm font-semibold text-ink hover:border-accent'
                        : 'min-h-11 rounded-[10px] border border-line bg-surface px-4 text-left text-sm font-semibold text-muted'
                  }
                >
                  {option}
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setHint(true)}
                disabled={picked !== null || hint}
                className={
                  hint
                    ? 'inline-flex items-center gap-1.5 rounded-full border border-accent bg-tint px-3.5 py-1.5 text-sm font-semibold text-accent'
                    : 'inline-flex items-center gap-1.5 rounded-full border border-line bg-soft px-3.5 py-1.5 text-sm font-semibold text-muted'
                }
              >
                <Lightbulb size={14} aria-hidden="true" /> {hint ? `Continent: ${question.continent}` : 'Show hint'}
              </button>
              {picked !== null && (
                <button type="button" onClick={advance} className={primaryButton}>
                  Next question
                </button>
              )}
            </div>
          </>
        )}

        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={start} className={secondaryButton} data-testid="guess-the-capital-restart">
            <RotateCcw size={15} aria-hidden="true" /> Restart
          </button>
          <p className="text-xs text-muted">Using a hint resets your streak — capitals are always in your head somewhere</p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
