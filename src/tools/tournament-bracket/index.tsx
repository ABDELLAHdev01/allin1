import { useState } from 'react'
import { Crown, RotateCcw, Swords } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

const MIN_PLAYERS = 3
const MAX_PLAYERS = 32

type Mode = 'single' | 'double'
type Area = 'wb' | 'lb' | 'gf'
type Side = 'a' | 'b'

interface Match {
  a: string | null
  b: string | null
  winner: string | null
}

/** Where a losers-bracket slot is fed from: a WB match's loser or an LB match's winner. */
interface Source {
  area: 'wb' | 'lb'
  round: number
  match: number
}

interface LbRound {
  matches: Match[]
  sources: [Source, Source][]
}

interface Bracket {
  mode: Mode
  wb: Match[][]
  lb: LbRound[]
  gf: Match | null
}

function emptyMatch(): Match {
  return { a: null, b: null, winner: null }
}

function cloneMatch(match: Match): Match {
  return { a: match.a, b: match.b, winner: match.winner }
}

function cloneBracket(bracket: Bracket): Bracket {
  return {
    mode: bracket.mode,
    wb: bracket.wb.map(round => round.map(cloneMatch)),
    lb: bracket.lb.map(round => ({
      matches: round.matches.map(cloneMatch),
      sources: round.sources.map(pair => [{ ...pair[0] }, { ...pair[1] }] as [Source, Source]),
    })),
    gf: bracket.gf === null ? null : cloneMatch(bracket.gf),
  }
}

function nextPow2(count: number): number {
  let size = 2
  while (size < count) size *= 2
  return size
}

/** Classic seeding order so the top seed meets the bottom seed (and byes spread out). */
function seedOrder(size: number): number[] {
  let order = [1, 2]
  while (order.length < size) {
    const total = order.length * 2
    const next: number[] = []
    for (const seed of order) next.push(seed, total + 1 - seed)
    order = next
  }
  return order
}

function buildBracket(names: string[], mode: Mode): Bracket {
  const size = nextPow2(names.length)
  const slots = seedOrder(size).map(seed => (seed <= names.length ? names[seed - 1] : null))
  const wb: Match[][] = []
  for (let roundSize = size / 2; roundSize >= 1; roundSize /= 2) {
    wb.push(Array.from({ length: roundSize }, () => emptyMatch()))
  }
  for (let index = 0; index < size / 2; index += 1) {
    wb[0][index].a = slots[index * 2]
    wb[0][index].b = slots[index * 2 + 1]
  }
  if (mode === 'single' || size < 4) return { mode, wb, lb: [], gf: null }

  // Losers bracket: pairs of rounds — "reduce" rounds pair LB winners against
  // each other, "join" rounds mix them with the losers dropping out of the
  // matching winners-bracket round. Sizes go [n/4, n/4, n/8, n/8, …, 1, 1].
  const lb: LbRound[] = []
  const counts: number[] = []
  for (let count = size / 4; count >= 1; count = Math.floor(count / 2)) {
    counts.push(count, count)
  }
  for (let q = 0; q < counts.length; q += 1) {
    const count = counts[q]
    const sources: [Source, Source][] = []
    if (q === 0) {
      for (let index = 0; index < count; index += 1) {
        sources.push([
          { area: 'wb', round: 0, match: index * 2 },
          { area: 'wb', round: 0, match: index * 2 + 1 },
        ])
      }
    } else if (q % 2 === 0) {
      for (let index = 0; index < count; index += 1) {
        sources.push([
          { area: 'lb', round: q - 1, match: index * 2 },
          { area: 'lb', round: q - 1, match: index * 2 + 1 },
        ])
      }
    } else {
      const wbRound = (q + 1) / 2
      for (let index = 0; index < count; index += 1) {
        sources.push([{ area: 'lb', round: q - 1, match: index }, { area: 'wb', round: wbRound, match: index }])
      }
    }
    lb.push({ matches: sources.map(() => emptyMatch()), sources })
  }
  return { mode, wb, lb, gf: emptyMatch() }
}

/**
 * Recompute every slot from its source match and drop winners that are no
 * longer one of the two slots (e.g. after an upstream re-pick). Byes
 * auto-advance whenever a match has exactly one participant.
 */
function syncBracket(bracket: Bracket): Bracket {
  const next = cloneBracket(bracket)
  for (let round = 0; round < next.wb.length; round += 1) {
    const matches = next.wb[round]
    for (const match of matches) {
      if (match.winner !== null && match.winner !== match.a && match.winner !== match.b) match.winner = null
      if (match.winner === null) {
        if (match.a !== null && match.b === null) match.winner = match.a
        else if (match.a === null && match.b !== null) match.winner = match.b
      }
    }
    if (round + 1 < next.wb.length) {
      for (let index = 0; index < matches.length; index += 1) {
        const target = next.wb[round + 1][index >> 1]
        if (index % 2 === 0) target.a = matches[index].winner
        else target.b = matches[index].winner
      }
    }
  }
  const wbLoser = (round: number, match: number): string | null => {
    const source = next.wb[round][match]
    if (source.winner === null) return null
    return source.winner === source.a ? source.b : source.a
  }
  for (let round = 0; round < next.lb.length; round += 1) {
    const lbRound = next.lb[round]
    for (let index = 0; index < lbRound.matches.length; index += 1) {
      const match = lbRound.matches[index]
      const [first, second] = lbRound.sources[index]
      match.a = first.area === 'wb' ? wbLoser(first.round, first.match) : next.lb[first.round].matches[first.match].winner
      match.b = second.area === 'wb' ? wbLoser(second.round, second.match) : next.lb[second.round].matches[second.match].winner
      if (match.winner !== null && match.winner !== match.a && match.winner !== match.b) match.winner = null
      if (match.winner === null) {
        if (match.a !== null && match.b === null) match.winner = match.a
        else if (match.a === null && match.b !== null) match.winner = match.b
      }
    }
  }
  if (next.gf !== null) {
    next.gf.a = next.wb[next.wb.length - 1][0].winner
    next.gf.b = next.lb.length > 0 ? next.lb[next.lb.length - 1].matches[0].winner : null
    if (next.gf.winner !== null && next.gf.winner !== next.gf.a && next.gf.winner !== next.gf.b) next.gf.winner = null
  }
  return next
}

interface SlotProps {
  match: Match
  area: Area
  round: number
  index: number
  side: Side
  onPick: (area: Area, round: number, index: number, side: Side) => void
}

function Slot({ match, area, round, index, side, onPick }: SlotProps) {
  const name = match[side]
  if (name === null) {
    return <span className="flex h-9 items-center border-b border-line px-2.5 text-xs italic text-muted last:border-b-0">bye</span>
  }
  const isWinner = match.winner === name
  const isLoser = match.winner !== null && !isWinner
  return (
    <button
      type="button"
      onClick={() => onPick(area, round, index, side)}
      aria-pressed={isWinner}
      className={`flex h-9 w-full items-center truncate border-b border-line px-2.5 text-left text-sm transition-colors last:border-b-0 ${
        isWinner ? 'bg-tint font-bold text-accent' : isLoser ? 'text-muted line-through' : 'text-ink hover:bg-soft'
      }`}
    >
      {name}
    </button>
  )
}

export default function TournamentBracketPage() {
  const [namesText, setNamesText] = useState('')
  const [mode, setMode] = useState<Mode>('single')
  const [shuffle, setShuffle] = useState(true)
  const [bracket, setBracket] = useState<Bracket | null>(null)
  const [error, setError] = useState<string | null>(null)

  function build(names: string[], useMode: Mode): Bracket {
    const pool = shuffle ? [...names] : names
    if (shuffle) {
      for (let index = pool.length - 1; index > 0; index -= 1) {
        const swap = Math.floor(Math.random() * (index + 1))
        const temp = pool[index]
        pool[index] = pool[swap]
        pool[swap] = temp
      }
    }
    return syncBracket(buildBracket(pool, useMode))
  }

  function start() {
    setError(null)
    const names = namesText.split('\n').map(line => line.trim()).filter(line => line !== '')
    if (names.length < MIN_PLAYERS) {
      setError(`Add at least ${MIN_PLAYERS} names, one per line.`)
      return
    }
    if (names.length > MAX_PLAYERS) {
      setError(`Keep the field between ${MIN_PLAYERS} and ${MAX_PLAYERS} players.`)
      return
    }
    if (new Set(names).size !== names.length) {
      setError('Every participant needs a unique name.')
      return
    }
    setBracket(build(names, mode))
  }

  function changeMode(next: Mode) {
    setMode(next)
    setError(null)
    const names = namesText.split('\n').map(line => line.trim()).filter(line => line !== '')
    if (bracket !== null && names.length >= MIN_PLAYERS && names.length <= MAX_PLAYERS) {
      setBracket(build(names, next))
    }
  }

  function reset() {
    setBracket(null)
    setError(null)
  }

  const handlePick = (area: Area, round: number, index: number, side: Side) => {
    setBracket(current => {
      if (current === null) return current
      const next = cloneBracket(current)
      const match =
        area === 'gf' ? next.gf : area === 'wb' ? next.wb[round][index] : next.lb[round].matches[index]
      if (match === null) return current
      const target = match[side]
      if (target === null) return current
      match.winner = match.winner === target ? null : target
      return syncBracket(next)
    })
  }

  const champion =
    bracket === null
      ? null
      : bracket.mode === 'double'
        ? bracket.gf?.winner ?? null
        : bracket.wb[bracket.wb.length - 1][0].winner

  const size = bracket === null ? 0 : bracket.wb[0].length * 2
  const byes = bracket === null ? 0 : size - bracket.wb[0].reduce((sum, match) => sum + (match.a !== null ? 1 : 0) + (match.b !== null ? 1 : 0), 0)

  const roundLabel = (area: Area, round: number, total: number): string => {
    const prefix = area === 'wb' ? 'Winners' : 'Losers'
    if (round === total - 1) return area === 'wb' ? 'WB Final' : 'LB Final'
    return `${prefix} R${round + 1}`
  }

  return (
    <ToolLayout slug="tournament-bracket">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <button type="button" onClick={start} className={primaryButton} data-testid="tournament-bracket-start">
            <Swords size={16} aria-hidden="true" /> Generate bracket
          </button>
          <div role="group" aria-label="Bracket mode" data-testid="tournament-bracket-mode" className="flex gap-2">
            {(['single', 'double'] as const).map(option => (
              <button
                key={option}
                type="button"
                onClick={() => changeMode(option)}
                aria-pressed={mode === option}
                className={
                  mode === option
                    ? 'min-h-9 rounded-full border border-accent bg-tint px-3.5 text-sm font-semibold text-accent'
                    : 'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted hover:border-accent hover:text-accent'
                }
              >
                {option === 'single' ? 'Single elimination' : 'Double elimination'}
              </button>
            ))}
          </div>
          <label className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={shuffle}
              onChange={(event) => setShuffle(event.target.checked)}
              className="h-4 w-4 accent-[#454bd6]"
            />
            Shuffle seeding
          </label>
          {bracket !== null && (
            <button type="button" onClick={reset} className={secondaryButton}>
              <RotateCcw size={15} aria-hidden="true" /> Reset
            </button>
          )}
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Participants, one per line (3–32)</span>
          <textarea
            aria-label="Participants, one per line"
            value={namesText}
            onChange={(event) => setNamesText(event.target.value)}
            rows={6}
            data-testid="tournament-bracket-names"
            placeholder={'Ada\nGrace\nAlan\nLinus\nBarbara\nKen'}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 text-sm leading-relaxed text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
          />
        </label>

        {error !== null ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-danger">{error}</p>
        ) : null}

        <div data-testid="tournament-bracket-champion" className={champion === null ? 'hidden' : 'mt-5'}>
          {champion !== null && (
            <p className="flex items-center gap-3 rounded-[12px] border border-accent bg-tint px-4 py-3 text-base font-bold text-ink">
              <Crown size={20} className="text-accent" aria-hidden="true" />
              Champion: <span className="text-accent">{champion}</span>
            </p>
          )}
        </div>

        <div className="mt-5" aria-live="polite">
          {bracket === null ? (
            <div className="rounded-[10px] border border-line bg-soft p-4">
              <p className="text-sm text-muted">
                Paste one name per line and generate — byes are seeded to the next power of two, then click a player in any
                match to advance them. Everything runs locally in your browser.
              </p>
            </div>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                {size}-slot bracket · {byes} bye{byes === 1 ? '' : 's'} · click a player to advance them
              </p>
              <div className="mt-3 flex items-start gap-8 overflow-x-auto pb-3" data-testid="tournament-bracket-rounds">
                {bracket.wb.map((round, roundIndex) => (
                  <section key={`wb-${roundIndex}`} className="shrink-0">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">
                      {roundLabel('wb', roundIndex, bracket.wb.length)}
                    </h3>
                    <div className="flex flex-col justify-around gap-2" style={{ minHeight: `${round.length * 5}rem` }}>
                      {round.map((match, matchIndex) => (
                        <div key={`wb-${roundIndex}-${matchIndex}`} className="w-44 shrink-0 overflow-hidden rounded-[10px] border border-line bg-surface">
                          <Slot match={match} area="wb" round={roundIndex} index={matchIndex} side="a" onPick={handlePick} />
                          <Slot match={match} area="wb" round={roundIndex} index={matchIndex} side="b" onPick={handlePick} />
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
                {bracket.lb.map((lbRound, roundIndex) => (
                  <section key={`lb-${roundIndex}`} className="shrink-0">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted">
                      {roundLabel('lb', roundIndex, bracket.lb.length)}
                    </h3>
                    <div className="flex flex-col gap-2">
                      {lbRound.matches.map((match, matchIndex) => (
                        <div key={`lb-${roundIndex}-${matchIndex}`} className="w-44 shrink-0 overflow-hidden rounded-[10px] border border-line bg-surface">
                          <Slot match={match} area="lb" round={roundIndex} index={matchIndex} side="a" onPick={handlePick} />
                          <Slot match={match} area="lb" round={roundIndex} index={matchIndex} side="b" onPick={handlePick} />
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
                {bracket.gf !== null && (
                  <section className="shrink-0">
                    <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-accent">Grand final</h3>
                    <div className="w-44 shrink-0 overflow-hidden rounded-[10px] border border-accent bg-surface">
                      <Slot match={bracket.gf} area="gf" round={0} index={0} side="a" onPick={handlePick} />
                      <Slot match={bracket.gf} area="gf" round={0} index={0} side="b" onPick={handlePick} />
                    </div>
                  </section>
                )}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
