import { useState } from 'react'
import { RotateCcw, Target, TrendingDown, TrendingUp, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'
import { secureRandomBelow } from '../../lib/secureRandom'

const RANGES = [100, 500, 1000] as const

type Range = (typeof RANGES)[number]

interface GuessRecord {
  value: number
  direction: 'higher' | 'lower'
}

const DEFAULT_RANGE: Range = 100

function bestKey(max: Range): string {
  return `number-guessing-best-${max}`
}

export default function NumberGuessingPage() {
  const [range, setRange] = useState<Range>(DEFAULT_RANGE)
  const [secret, setSecret] = useState<number>(() => 1 + secureRandomBelow(DEFAULT_RANGE))
  const [input, setInput] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [history, setHistory] = useState<GuessRecord[]>([])
  const [won, setWon] = useState(false)
  const [newRecord, setNewRecord] = useState(false)
  const [best, setBest] = useState<number | null>(() => readPersonalBest(bestKey(DEFAULT_RANGE)))
  const [status, setStatus] = useState(`I picked a number from 1 to ${DEFAULT_RANGE}. Start guessing!`)

  function newGame(max: Range) {
    setRange(max)
    setSecret(1 + secureRandomBelow(max))
    setInput('')
    setAttempts(0)
    setHistory([])
    setWon(false)
    setNewRecord(false)
    setBest(readPersonalBest(bestKey(max)))
    setStatus(`I picked a number from 1 to ${max}. Start guessing!`)
  }

  function guess() {
    if (won) return
    const value = Number(input)
    if (input.trim() === '' || !Number.isInteger(value) || value < 1 || value > range) {
      setStatus(`Enter a whole number between 1 and ${range}.`)
      return
    }
    const next = attempts + 1
    if (value === secret) {
      setAttempts(next)
      setWon(true)
      setStatus(`Correct! ${secret} was the number — you got it in ${next} ${next === 1 ? 'try' : 'tries'}.`)
      if (savePersonalBest(bestKey(range), next, 'low')) {
        setBest(next)
        setNewRecord(true)
      }
      return
    }
    const direction: GuessRecord['direction'] = value < secret ? 'higher' : 'lower'
    setAttempts(next)
    setHistory([...history, { value, direction }])
    setInput('')
    setStatus(`${value} is too ${direction === 'higher' ? 'low' : 'high'} — go ${direction}.`)
  }

  return (
    <ToolLayout slug="number-guessing">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted">
          <p data-testid="number-guessing-attempts">
            Attempts <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink">{attempts}</span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" />
            {best === null ? `No best for 1–${range} yet` : `Best: ${best} ${best === 1 ? 'try' : 'tries'}`}
            {newRecord ? <span className="ml-1 font-bold text-accent">new record!</span> : null}
          </p>
          <div role="group" aria-label="Number range" className="ml-auto flex gap-2">
            {RANGES.map(option => (
              <button
                key={option}
                type="button"
                onClick={() => newGame(option)}
                aria-pressed={range === option}
                className={
                  range === option
                    ? 'min-h-9 rounded-full border border-accent bg-tint px-3.5 text-sm font-semibold text-accent'
                    : 'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted hover:border-accent hover:text-accent'
                }
              >
                1–{option}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-end gap-3">
          <label className="block w-40">
            <span className="mb-1.5 block text-sm font-semibold">Your guess (1–{range})</span>
            <input
              type="number"
              min={1}
              max={range}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') guess()
              }}
              disabled={won}
              data-testid="number-guessing-input"
              aria-label="Your guess"
              placeholder="50"
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm tabular-nums outline-none transition-colors placeholder:text-muted/70 focus:border-accent disabled:opacity-50"
            />
          </label>
          <button type="button" onClick={guess} className={primaryButton} data-testid="number-guessing-guess" disabled={won}>
            <Target size={16} aria-hidden="true" /> Guess
          </button>
          <button type="button" onClick={() => newGame(range)} className={secondaryButton} data-testid="number-guessing-restart">
            <RotateCcw size={15} aria-hidden="true" /> New game
          </button>
        </div>

        <p className="mt-4 rounded-[10px] border border-line bg-soft p-4 text-sm font-semibold text-ink" data-testid="number-guessing-status" aria-live="polite">
          {status}
        </p>

        {history.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {history.map((record, index) => (
              <li
                key={`${record.value}-${index}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-soft px-3 py-1.5 text-xs text-muted"
              >
                {record.direction === 'higher' ? (
                  <TrendingUp size={13} className="text-accent" aria-hidden="true" />
                ) : (
                  <TrendingDown size={13} className="text-accent" aria-hidden="true" />
                )}
                <span className="font-semibold tabular-nums text-ink">{record.value}</span> → go {record.direction}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
