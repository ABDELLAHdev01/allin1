import { useState } from 'react'
import { Dices, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

/** Unbiased uniform integer in [0, maxExclusive) via rejection sampling on crypto values. */
function cryptoRandomInt(maxExclusive: number): number {
  const range = 4_294_967_296
  const limit = range - (range % maxExclusive)
  let value = 0
  do {
    value = globalThis.crypto.getRandomValues(new Uint32Array(1))[0]
  } while (value >= limit)
  return value % maxExclusive
}

/** Partial Fisher–Yates: shuffles the first `count` slots, so no line repeats. */
function pickLines(lines: string[], count: number): string[] {
  const pool = [...lines]
  for (let i = 0; i < count; i += 1) {
    const j = i + cryptoRandomInt(pool.length - i)
    const temp = pool[i]
    pool[i] = pool[j]
    pool[j] = temp
  }
  return pool.slice(0, count)
}

export default function RandomLinePickerPage() {
  const [list, setList] = useState('')
  const [count, setCount] = useState('1')
  const [picked, setPicked] = useState<string[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  const entries = list.split(/\r?\n/).map((line) => line.trim()).filter((line) => line !== '')

  function pick(): void {
    setError(null)
    if (entries.length === 0) {
      setPicked(null)
      setError('Paste at least one line first.')
      return
    }
    const parsed = Number(count)
    if (!Number.isInteger(parsed) || parsed < 1) {
      setError('Enter a whole number of lines to pick (1 or more).')
      return
    }
    if (parsed > entries.length) {
      setError(`Only ${entries.length} ${entries.length === 1 ? 'line' : 'lines'} available — pick fewer winners.`)
      return
    }
    setPicked(pickLines(entries, parsed))
  }

  function reset(): void {
    setPicked(null)
    setError(null)
  }

  return (
    <ToolLayout slug="random-line-picker" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your list</span>
          <textarea
            aria-label="Your list"
            value={list}
            onChange={(event) => setList(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder={'One entry per line, e.g.\nAlice\nBob\nCarol'}
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-4 max-w-xs">
          <TextField
            label="How many lines to pick"
            value={count}
            onChange={setCount}
            hint="Winners are drawn without repetition."
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={pick} disabled={list.trim() === ''} className={primaryButton}>
            <Dices size={16} aria-hidden="true" /> Pick lines
          </button>
          <button type="button" onClick={reset} disabled={picked === null && error === null} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        {picked !== null ? (
          <div className="mt-4">
            <span className="mb-1.5 block text-sm font-semibold">Picked lines</span>
            <textarea
              readOnly
              data-text-output
              aria-label="Picked lines"
              value={picked.join('\n')}
              rows={Math.min(10, Math.max(2, picked.length))}
              spellCheck={false}
              className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
            />
          </div>
        ) : null}

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {error !== null ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              {error}
            </p>
          ) : picked !== null ? (
            <p className="text-sm font-semibold text-[var(--green)]">
              Picked {picked.length} of {entries.length} lines — crypto-random, no repeats.
            </p>
          ) : (
            <p className="text-sm text-muted">Everything runs locally in your browser — your text never leaves your device.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
