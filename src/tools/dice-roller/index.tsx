import { useState } from 'react'
import { Dices } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { secureRandomBelow } from '../../lib/secureRandom'

const MIN_SIDES = 2
const MAX_SIDES = 1000
const MIN_DICE = 1
const MAX_DICE = 10

function rollDie(sides: number): number {
  return 1 + secureRandomBelow(sides)
}

export default function DiceRollerPage() {
  const [sides, setSides] = useState('6')
  const [dice, setDice] = useState('2')
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function roll() {
    setError(null)
    const sidesNum = Number(sides)
    const diceNum = Number(dice)
    if (sides.trim() === '' || !Number.isInteger(sidesNum)) {
      setError('Enter a whole number of sides.')
      return
    }
    if (dice.trim() === '' || !Number.isInteger(diceNum)) {
      setError('Enter a whole number of dice.')
      return
    }
    if (sidesNum < MIN_SIDES || sidesNum > MAX_SIDES) {
      setError(`Use dice with ${MIN_SIDES} to ${MAX_SIDES} sides.`)
      return
    }
    if (diceNum < MIN_DICE || diceNum > MAX_DICE) {
      setError(`Roll ${MIN_DICE} to ${MAX_DICE} dice at a time.`)
      return
    }
    const rolls: number[] = []
    for (let index = 0; index < diceNum; index += 1) rolls.push(rollDie(sidesNum))
    if (rolls.length === 1) {
      setResult(`${rolls[0]}`)
      return
    }
    const total = rolls.reduce((sum, value) => sum + value, 0)
    setResult(`${rolls.join(' + ')} = ${total}`)
  }

  return (
    <ToolLayout slug="dice-roller" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Sides" value={sides} onChange={setSides} placeholder="6" hint={`Between ${MIN_SIDES} and ${MAX_SIDES}.`} />
          <TextField label="How many dice" value={dice} onChange={setDice} placeholder="2" hint={`Between ${MIN_DICE} and ${MAX_DICE}.`} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={roll} className={primaryButton}>
            <Dices size={16} aria-hidden="true" /> Roll dice
          </button>
          <button
            type="button"
            onClick={() => { setResult(null); setError(null) }}
            className={secondaryButton}
          >
            Reset
          </button>
        </div>
        {error !== null ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-danger">{error}</p>
        ) : null}
        <div data-result="" aria-live="polite" className="mt-5 rounded-[10px] border border-line bg-soft p-4">
          {result === null ? (
            <p className="text-sm text-muted">Set your dice and press roll — every face comes from crypto.getRandomValues in your browser.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">{result}</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
