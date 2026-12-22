import { useState } from 'react'
import { Check, Copy, RefreshCw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

type Casing = 'lower' | 'upper'
type Hyphens = 'with' | 'without'

const CASING_OPTIONS = [
  { value: 'lower' as const, label: 'Lowercase' },
  { value: 'upper' as const, label: 'Uppercase' },
]

const HYPHEN_OPTIONS = [
  { value: 'with' as const, label: 'With hyphens' },
  { value: 'without' as const, label: 'No hyphens' },
]

/** v4 UUID: crypto.randomUUID when present, getRandomValues fallback otherwise. */
function generateUuidV4(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function formatId(raw: string, casing: Casing, hyphens: Hyphens): string {
  const value = hyphens === 'with' ? raw : raw.replaceAll('-', '')
  return casing === 'upper' ? value.toUpperCase() : value
}

export default function UuidGeneratorPage() {
  const [count, setCount] = useState('5')
  const [casing, setCasing] = useState<Casing>('lower')
  const [hyphens, setHyphens] = useState<Hyphens>('with')
  const [ids, setIds] = useState<string[]>([])
  const [copied, setCopied] = useState(false)

  const parsedCount = Number.parseInt(count, 10)
  const countInvalid = count.trim() !== '' && (!Number.isInteger(parsedCount) || parsedCount < 1 || parsedCount > 500)

  function buildBatch(casingChoice: Casing, hyphenChoice: Hyphens, rawCount: string): string[] {
    const parsed = Number.parseInt(rawCount, 10)
    if (rawCount.trim() === '' || !Number.isInteger(parsed) || parsed < 1 || parsed > 500) return []
    return Array.from({ length: parsed }, generateUuidV4).map((id) => formatId(id, casingChoice, hyphenChoice))
  }

  function run() {
    setIds(buildBatch(casing, hyphens, count))
    setCopied(false)
  }

  /** Toggling casing/hyphens re-runs the generator so the options visibly apply. */
  function regenerate(nextCasing: Casing, nextHyphens: Hyphens) {
    setCasing(nextCasing)
    setHyphens(nextHyphens)
    setIds(buildBatch(nextCasing, nextHyphens, count))
    setCopied(false)
  }

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(ids.join('\n'))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard blocked; ignore.
    }
  }

  return (
    <ToolLayout slug="uuid-generator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-28">
            <TextField label="How many" value={count} onChange={setCount} onEnter={run} />
          </div>
          <div className="w-48">
            <SegmentedControl label="Casing" value={casing} onChange={(value) => regenerate(value, hyphens)} options={CASING_OPTIONS} />
          </div>
          <div className="w-56">
            <SegmentedControl label="Hyphens" value={hyphens} onChange={(value) => regenerate(casing, value)} options={HYPHEN_OPTIONS} />
          </div>
          <button type="button" onClick={run} disabled={countInvalid} className={primaryButton}>
            <RefreshCw size={15} aria-hidden="true" /> Generate
          </button>
          <button type="button" onClick={() => void copyAll()} disabled={ids.length === 0} className={secondaryButton}>
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy all'}
          </button>
        </div>
        {countInvalid ? <p className="mt-1 text-xs text-danger">Enter a count between 1 and 500.</p> : null}

        {ids.length > 0 ? (
          <textarea
            readOnly
            aria-label="Generated UUIDs"
            value={ids.join('\n')}
            rows={Math.min(ids.length + 1, 14)}
            className="mt-4 w-full resize-y rounded-[12px] border border-line bg-surface p-4 font-mono text-sm leading-relaxed outline-none"
          />
        ) : (
          <div className="mt-4 rounded-[12px] border border-line bg-soft p-8 text-center">
            <p className="text-sm font-semibold">No UUIDs yet</p>
            <p className="mt-1 text-xs text-muted">Choose a count and press Generate.</p>
          </div>
        )}

        {ids.length > 0 ? (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span>
              {ids.length} {ids.length === 1 ? 'UUID' : 'UUIDs'} · RFC 4122 v4
            </span>
            <span>Generated locally with crypto-grade randomness.</span>
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
