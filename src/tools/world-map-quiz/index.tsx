import { useCallback, useEffect, useState } from 'react'
import { Flame, MousePointerClick, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'
import { CONTINENTS, COUNTRIES, shuffle } from '../../lib/worldData'
import type { Continent } from '../../lib/worldData'
import { MAP_CONTINENTS, MAP_VIEWBOX } from './worldMap'

const ROUND_LENGTH = 10
const STREAK_KEY = 'world-map-quiz-streak'

type MapTarget = Continent | 'Antarctica'
const ALL_TARGETS: MapTarget[] = [...CONTINENTS, 'Antarctica']

type QuizMode = 'click' | 'country'

interface ClickQuestion {
  kind: 'click'
  answer: MapTarget
}

interface CountryQuestion {
  kind: 'country'
  country: string
  answer: Continent
  options: Continent[]
}

type Question = ClickQuestion | CountryQuestion

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

export default function WorldMapQuizPage() {
  const [mode, setMode] = useState<QuizMode>('click')
  const [filter, setFilter] = useState<Continent | null>(null)
  const [question, setQuestion] = useState<Question | null>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [questionIndex, setQuestionIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [best, setBest] = useState<number>(() => readPersonalBest('world-map-quiz-streak') ?? 0)
  const [hover, setHover] = useState<string | null>(null)

  const buildQuestion = useCallback((): Question => {
    if (mode === 'click') {
      const targets: MapTarget[] = filter === null ? ALL_TARGETS : [filter]
      return { kind: 'click', answer: pickRandom(targets) }
    }
    const pool = COUNTRIES.filter((country) => filter === null || country.continent === filter)
    const country = pickRandom(pool)
    const wrong = shuffle(CONTINENTS.filter((entry) => entry !== country.continent)).slice(0, 3)
    const options = shuffle<Continent>([country.continent, ...wrong])
    return { kind: 'country', country: country.name, answer: country.continent, options }
  }, [mode, filter])

  const startRound = useCallback(() => {
    setScore(0)
    setStreak(0)
    setQuestionIndex(0)
    setPicked(null)
    setQuestion(buildQuestion())
  }, [buildQuestion])

  // Restart the round whenever the mode or continent filter changes.
  useEffect(() => {
    setQuestion(buildQuestion())
  }, [buildQuestion])

  const registerAnswer = useCallback(
    (pickedValue: string, isCorrect: boolean) => {
      setPicked(pickedValue)
      if (isCorrect) {
        setScore((value) => value + 1)
        setStreak((value) => {
          const next = value + 1
          setBest((current) => (next > current ? next : current))
          savePersonalBest(STREAK_KEY, next, 'high')
          return next
        })
      } else {
        setStreak(0)
      }
    },
    [],
  )

  function answerClickContinent(name: string): void {
    if (question === null || question.kind !== 'click' || picked !== null) return
    registerAnswer(name, name === question.answer)
  }

  function answerCountryOption(option: Continent): void {
    if (question === null || question.kind !== 'country' || picked !== null) return
    registerAnswer(option, option === question.answer)
  }

  function advance(): void {
    if (questionIndex + 1 >= ROUND_LENGTH) {
      setQuestion(null)
      return
    }
    setQuestionIndex((value) => value + 1)
    setPicked(null)
    setQuestion(buildQuestion())
  }

  const answered = picked !== null
  const finished = question === null

  function landFill(continentId: string): string {
    if (question !== null && answered) {
      if (continentId === question.answer) return 'var(--green-bg)'
      if (continentId === picked) return 'var(--danger-bg)'
    }
    if (hover === continentId && question !== null && !answered && question.kind === 'click') return 'var(--tint)'
    return 'var(--soft)'
  }

  const statusMessage = ((): string => {
    if (question === null) return `Round complete — ${score} of ${ROUND_LENGTH} correct. Best streak ${best}.`
    if (!answered) {
      return question.kind === 'click'
        ? `Click ${question.answer} on the map`
        : `Which continent is ${question.country} in?`
    }
    if (question.kind === 'click') {
      return picked === question.answer
        ? `Correct — that is ${question.answer}.`
        : `That is ${picked ?? 'off the map'}. ${question.answer} is highlighted.`
    }
    return picked === question.answer
      ? `Correct — ${question.country} is in ${question.answer}.`
      : `${question.country} is in ${question.answer}.`
  })()

  return (
    <ToolLayout slug="world-map-quiz">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
          <p>
            Score{' '}
            <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="world-map-quiz-score">
              {score}
            </span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Flame size={15} aria-hidden="true" /> Streak {streak} · best {best}
          </p>
          <p className="ml-auto rounded-full border border-line bg-soft px-3 py-1 text-xs font-semibold text-muted">
            {finished ? 'Round complete' : `Question ${questionIndex + 1} / ${ROUND_LENGTH}`}
          </p>
        </div>

        <div className="mt-4 w-full sm:w-96">
          <SegmentedControl<QuizMode>
            label="Quiz mode"
            value={mode}
            onChange={(value) => {
              setMode(value)
              setScore(0)
              setStreak(0)
              setQuestionIndex(0)
              setPicked(null)
            }}
            options={[
              { value: 'click', label: 'Click the continent' },
              { value: 'country', label: 'Country → continent' },
            ]}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Continent filter">
          {[null, ...CONTINENTS].map((value) => (
            <button
              key={value ?? 'all'}
              type="button"
              onClick={() => {
                setFilter(value)
                setScore(0)
                setStreak(0)
                setQuestionIndex(0)
                setPicked(null)
                setQuestion(buildQuestion())
              }}
              aria-pressed={filter === value}
              className={
                filter === value
                  ? 'min-h-9 rounded-full border border-accent bg-tint px-3.5 text-sm font-semibold text-accent'
                  : 'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted hover:border-accent hover:text-accent'
              }
            >
              {value ?? 'All'}
            </button>
          ))}
        </div>

        <p
          data-testid="world-map-quiz-status"
          aria-live="polite"
          className="mt-5 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm font-semibold text-ink"
        >
          {statusMessage}
        </p>

        {question !== null && question.kind === 'country' ? (
          <div className="mt-5 text-center">
            <p className="text-sm text-muted">Which continent is</p>
            <p className="text-3xl font-extrabold tracking-tight text-ink">{question.country}</p>
            <p className="text-sm text-muted">in?</p>
          </div>
        ) : null}

        <svg
          data-testid="world-map-quiz-map"
          viewBox={MAP_VIEWBOX}
          role="group"
          aria-label="Simplified world map"
          className={`mt-5 w-full rounded-[12px] border border-line bg-page ${question?.kind === 'click' && !answered ? '' : 'pointer-events-none'}`}
        >
          {MAP_CONTINENTS.flatMap((continent) =>
            continent.subpaths.map((d, subpathIndex) => (
              <path
                key={`${continent.id}-${subpathIndex}`}
                d={d}
                onClick={() => answerClickContinent(continent.id)}
                onMouseEnter={() => setHover(continent.id)}
                onMouseLeave={() => setHover(null)}
                style={{ fill: landFill(continent.id), stroke: 'var(--muted)', strokeOpacity: 0.45, cursor: question?.kind === 'click' && !answered ? 'pointer' : 'default' }}
                className="transition-[fill] duration-150"
              />
            )),
          )}
          {MAP_CONTINENTS.map((continent) => (
            <text
              key={`${continent.id}-label`}
              x={continent.label.x}
              y={continent.label.y}
              textAnchor="middle"
              fontSize={13}
              fill="var(--muted)"
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              {continent.id}
            </text>
          ))}
        </svg>

        {question !== null && question.kind === 'country' ? (
          <div className="mx-auto mt-5 grid max-w-md grid-cols-1 gap-2 sm:grid-cols-2">
            {question.options.map((option) => {
              const isCorrect = option === question.answer
              const isPicked = picked === option
              return (
                <button
                  key={option}
                  type="button"
                  data-testid="world-map-quiz-option"
                  onClick={() => answerCountryOption(option)}
                  disabled={answered}
                  className={
                    isPicked && isCorrect
                      ? 'min-h-11 rounded-[10px] border border-accent bg-tint px-4 text-sm font-bold text-accent'
                      : isPicked && !isCorrect
                        ? 'min-h-11 rounded-[10px] border border-danger bg-tint px-4 text-sm font-bold text-danger'
                        : answered
                          ? 'min-h-11 rounded-[10px] border border-line bg-surface px-4 text-left text-sm font-semibold text-muted'
                          : 'min-h-11 rounded-[10px] border border-line bg-surface px-4 text-left text-sm font-semibold text-ink hover:border-accent'
                  }
                >
                  {option}
                </button>
              )
            })}
          </div>
        ) : null}

        {finished ? (
          <div className="mt-6 text-center">
            <p className="text-lg font-bold text-ink">
              {score} / {ROUND_LENGTH} correct · best streak {best}
            </p>
            <button type="button" onClick={startRound} className={primaryButton + ' mt-4'}>
              Play again
            </button>
          </div>
        ) : (
          answered && (
            <div className="mt-4 flex justify-center">
              <button type="button" onClick={advance} className={primaryButton}>
                Next question
              </button>
            </div>
          )
        )}

        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={startRound} className={secondaryButton} data-testid="world-map-quiz-restart">
            <RotateCcw size={15} aria-hidden="true" /> Restart round
          </button>
          <p className="inline-flex items-center gap-1.5 text-xs text-muted">
            <MousePointerClick size={14} aria-hidden="true" /> Click mode targets the map directly; multiple choice names the continent.
          </p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
