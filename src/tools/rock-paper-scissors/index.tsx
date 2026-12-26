import { useState } from 'react'
import { Flame, Hand, HandMetal, RotateCcw, Scissors, Trophy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

const CHOICES = ['rock', 'paper', 'scissors'] as const

type Choice = (typeof CHOICES)[number]
type Target = '3' | '5' | '10' | 'endless'
type Outcome = 'win' | 'lose' | 'draw'

const BEATS: Record<Choice, Choice> = { rock: 'scissors', paper: 'rock', scissors: 'paper' }
const ICONS: Record<Choice, typeof Hand> = { rock: HandMetal, paper: Hand, scissors: Scissors }

const TARGETS: { value: Target; label: string }[] = [
  { value: '3', label: 'First to 3' },
  { value: '5', label: 'First to 5' },
  { value: '10', label: 'First to 10' },
  { value: 'endless', label: 'Endless' },
]

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

function outcomeText(player: Choice, cpu: Choice, outcome: Outcome): string {
  if (outcome === 'win') return `${capitalize(player)} beats ${cpu} — you win the round!`
  if (outcome === 'lose') return `${capitalize(cpu)} beats ${player} — the computer wins.`
  return `Both played ${player} — it's a draw.`
}

export default function RockPaperScissorsPage() {
  const [target, setTarget] = useState<Target>('3')
  const [playerWins, setPlayerWins] = useState(0)
  const [cpuWins, setCpuWins] = useState(0)
  const [draws, setDraws] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState<number | null>(() => readPersonalBest('rps-best-streak'))
  const [matchOver, setMatchOver] = useState(false)
  const [status, setStatus] = useState('Make your move — rock, paper or scissors.')
  const [last, setLast] = useState<{ player: Choice; cpu: Choice; outcome: Outcome } | null>(null)

  const goal = target === 'endless' ? 0 : Number(target)

  function play(choice: Choice) {
    if (matchOver) return
    const cpu = CHOICES[Math.floor(Math.random() * CHOICES.length)]
    const outcome: Outcome = choice === cpu ? 'draw' : BEATS[choice] === cpu ? 'win' : 'lose'
    const nextPlayer = playerWins + (outcome === 'win' ? 1 : 0)
    const nextCpu = cpuWins + (outcome === 'lose' ? 1 : 0)
    const nextStreak = outcome === 'win' ? streak + 1 : outcome === 'lose' ? 0 : streak
    setPlayerWins(nextPlayer)
    setCpuWins(nextCpu)
    setDraws(draws + (outcome === 'draw' ? 1 : 0))
    setStreak(nextStreak)
    setLast({ player: choice, cpu, outcome })
    if (nextStreak > 0 && (bestStreak === null || nextStreak > bestStreak)) {
      if (savePersonalBest('rps-best-streak', nextStreak)) setBestStreak(nextStreak)
    }
    if (goal > 0 && (nextPlayer >= goal || nextCpu >= goal)) {
      setMatchOver(true)
      setStatus(
        nextPlayer >= goal
          ? `You take the match ${nextPlayer}–${nextCpu}! Press Restart for another.`
          : `The computer takes the match ${nextCpu}–${nextPlayer}. Press Restart for a rematch.`,
      )
    } else {
      setStatus(outcomeText(choice, cpu, outcome))
    }
  }

  function restart() {
    setPlayerWins(0)
    setCpuWins(0)
    setDraws(0)
    setStreak(0)
    setMatchOver(false)
    setLast(null)
    setStatus('Make your move — rock, paper or scissors.')
  }

  function changeTarget(next: Target) {
    setTarget(next)
    restart()
  }

  const PlayerIcon = last === null ? null : ICONS[last.player]
  const CpuIcon = last === null ? null : ICONS[last.cpu]

  return (
    <ToolLayout slug="rock-paper-scissors">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted">
          <p data-testid="rock-paper-scissors-score">
            You <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink">{playerWins}</span>
            <span className="mx-1 text-muted">·</span>
            <span className="tabular-nums font-extrabold text-ink">{cpuWins}</span> CPU
            <span className="ml-2 text-xs text-muted">({draws} draw{draws === 1 ? '' : 's'})</span>
          </p>
          <p className="inline-flex items-center gap-1">
            <Flame size={15} aria-hidden="true" /> Streak {streak}
          </p>
          <p className="inline-flex items-center gap-1">
            <Trophy size={15} aria-hidden="true" /> Best streak {bestStreak ?? 0}
          </p>
          <div className="ml-auto flex items-center gap-2" role="group" aria-label="Match length">
            {TARGETS.map(item => (
              <button
                key={item.value}
                type="button"
                onClick={() => changeTarget(item.value)}
                aria-pressed={target === item.value}
                className={
                  target === item.value
                    ? 'min-h-9 rounded-full border border-accent bg-tint px-3.5 text-sm font-semibold text-accent'
                    : 'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted hover:border-accent hover:text-accent'
                }
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-center gap-6 rounded-[12px] border border-line bg-soft p-6">
          <div className="flex w-32 flex-col items-center gap-2" aria-live="polite">
            {PlayerIcon === null ? (
              <span className="grid h-16 w-16 place-items-center rounded-full border border-line bg-surface text-muted">?</span>
            ) : (
              <span className="grid h-16 w-16 place-items-center rounded-full border border-accent bg-tint text-accent">
                <PlayerIcon size={28} aria-hidden="true" />
              </span>
            )}
            <span className="text-xs font-bold uppercase tracking-wide text-muted">You{last === null ? '' : `: ${last.player}`}</span>
          </div>
          <span className="text-lg font-extrabold text-muted">vs</span>
          <div className="flex w-32 flex-col items-center gap-2">
            {CpuIcon === null ? (
              <span className="grid h-16 w-16 place-items-center rounded-full border border-line bg-surface text-muted">?</span>
            ) : (
              <span className="grid h-16 w-16 place-items-center rounded-full border border-line bg-surface text-ink">
                <CpuIcon size={28} aria-hidden="true" />
              </span>
            )}
            <span className="text-xs font-bold uppercase tracking-wide text-muted">CPU{last === null ? '' : `: ${last.cpu}`}</span>
          </div>
        </div>

        <p
          className="mt-4 text-center text-sm font-semibold text-ink"
          data-testid="rock-paper-scissors-status"
          aria-live="polite"
        >
          {status}
        </p>

        <div className="mx-auto mt-5 flex max-w-md gap-3">
          {CHOICES.map(choice => {
            const Icon = ICONS[choice]
            return (
              <button
                key={choice}
                type="button"
                data-testid={`rock-paper-scissors-${choice}`}
                onClick={() => play(choice)}
                disabled={matchOver}
                className={`${secondaryButton} flex-1 flex-col gap-1.5 py-4 text-sm`}
              >
                <Icon size={22} aria-hidden="true" />
                {capitalize(choice)}
              </button>
            )
          })}
        </div>

        <div className="mt-5 flex items-center justify-center gap-3">
          <button type="button" onClick={restart} className={primaryButton} data-testid="rock-paper-scissors-restart">
            <RotateCcw size={15} aria-hidden="true" /> Restart match
          </button>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
