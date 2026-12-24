import { useState } from 'react'
import { Users } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

const MIN_TEAMS = 2
const MAX_TEAMS = 10

function randomBelow(max: number): number {
  return globalThis.crypto.getRandomValues(new Uint32Array(1))[0] % max
}

function shuffleLocally(items: string[]): string[] {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swap = randomBelow(index + 1)
    const temp = shuffled[index]
    shuffled[index] = shuffled[swap]
    shuffled[swap] = temp
  }
  return shuffled
}

export default function TeamSplitterPage() {
  const [namesText, setNamesText] = useState('')
  const [teamCount, setTeamCount] = useState('2')
  const [teams, setTeams] = useState<string[][] | null>(null)
  const [error, setError] = useState<string | null>(null)

  function split() {
    setError(null)
    const teamNum = Number(teamCount)
    if (teamCount.trim() === '' || !Number.isInteger(teamNum)) {
      setError('Enter a whole number of teams.')
      return
    }
    if (teamNum < MIN_TEAMS || teamNum > MAX_TEAMS) {
      setError(`Split into ${MIN_TEAMS} to ${MAX_TEAMS} teams.`)
      return
    }
    const names = namesText.split('\n').map((line) => line.trim()).filter((line) => line !== '')
    if (names.length === 0) {
      setError('Add at least one name — one per line.')
      return
    }
    if (names.length < teamNum) {
      setError(`Add at least ${teamNum} names so every team gets a member.`)
      return
    }
    const shuffled = shuffleLocally(names)
    const groups: string[][] = Array.from({ length: teamNum }, () => [])
    for (let index = 0; index < shuffled.length; index += 1) {
      groups[index % teamNum].push(shuffled[index])
    }
    setTeams(groups)
  }

  return (
    <ToolLayout slug="team-splitter" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-44">
            <TextField
              label="Number of teams"
              value={teamCount}
              onChange={setTeamCount}
              placeholder="2"
              hint={`Between ${MIN_TEAMS} and ${MAX_TEAMS}.`}
            />
          </div>
          <button type="button" onClick={split} className={primaryButton}>
            <Users size={16} aria-hidden="true" /> Split into teams
          </button>
          <button
            type="button"
            onClick={() => { setNamesText(''); setTeams(null); setError(null) }}
            className={secondaryButton}
          >
            Reset
          </button>
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Names, one per line</span>
          <textarea
            aria-label="Names, one per line"
            value={namesText}
            onChange={(event) => setNamesText(event.target.value)}
            rows={8}
            placeholder={'Ada Lovelace\nGrace Hopper\nAlan Turing'}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 text-sm leading-relaxed text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
          />
        </label>

        {error !== null ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-danger">{error}</p>
        ) : null}

        <div data-result="" aria-live="polite" className="mt-5 rounded-[10px] border border-line bg-soft p-4">
          {teams === null ? (
            <p className="text-sm text-muted">Paste names and split — shuffled locally in your browser.</p>
          ) : (
            <div className="space-y-1">
              {teams.map((team, index) => (
                <p key={index} className="text-sm font-semibold text-ink">
                  Team {index + 1}: {team.join(', ')}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
