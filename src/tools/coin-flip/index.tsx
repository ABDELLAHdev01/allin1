import { useState } from 'react'
import { Coins } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

const MIN_COINS = 1
const MAX_COINS = 50

type Flip = 'Heads' | 'Tails'

function flipCoins(count: number): Flip[] {
  const bits = globalThis.crypto.getRandomValues(new Uint8Array(count))
  return Array.from(bits, (byte): Flip => (byte % 2 === 0 ? 'Heads' : 'Tails'))
}

export default function CoinFlipPage() {
  const [count, setCount] = useState('1')
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function flip() {
    setError(null)
    const parsed = Number(count)
    if (count.trim() === '' || !Number.isInteger(parsed)) {
      setError('Enter a whole number of coins.')
      return
    }
    if (parsed < MIN_COINS || parsed > MAX_COINS) {
      setError(`Flip between ${MIN_COINS} and ${MAX_COINS} coins.`)
      return
    }
    const flips = flipCoins(parsed)
    if (flips.length === 1) {
      setResult(flips[0])
      return
    }
    const heads = flips.filter((flip) => flip === 'Heads').length
    setResult(`${heads} heads · ${flips.length - heads} tails (${flips.length} flips)`)
  }

  return (
    <ToolLayout slug="coin-flip" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-44">
            <TextField
              label="How many coins?"
              value={count}
              onChange={setCount}
              placeholder="1"
              hint={`Between ${MIN_COINS} and ${MAX_COINS}.`}
            />
          </div>
          <button type="button" onClick={flip} className={primaryButton}>
            <Coins size={16} aria-hidden="true" /> Flip a coin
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
            <p className="text-sm text-muted">Press flip to toss a coin — randomness comes from your browser's crypto API.</p>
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
