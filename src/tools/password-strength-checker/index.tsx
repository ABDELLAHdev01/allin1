import { useMemo, useState } from 'react'
import { Eye, EyeOff, Timer } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

/**
 * Offline attack model: a well-funded GPU rig against a fast, unsalted hash.
 * Memory-hard hashes (bcrypt, Argon2) would stretch these times enormously.
 */
const GUESSES_PER_SECOND = 10_000_000_000
const SECONDS_PER_YEAR = 31_557_600

type BandTone = 'danger' | 'warn' | 'ok'

interface Band {
  label: string
  tone: BandTone
}

const BAND_STEPS: readonly { minBits: number; band: Band }[] = [
  { minBits: 0, band: { label: 'Very weak', tone: 'danger' } },
  { minBits: 28, band: { label: 'Weak', tone: 'danger' } },
  { minBits: 36, band: { label: 'Fair', tone: 'warn' } },
  { minBits: 60, band: { label: 'Strong', tone: 'ok' } },
  { minBits: 80, band: { label: 'Excellent', tone: 'ok' } },
]

const BAND_TONE_CLASSES: Record<BandTone, string> = {
  danger: 'border-danger bg-[var(--danger-bg)] text-danger',
  warn: 'border-line bg-tint text-ink',
  ok: 'border-line bg-[var(--green-bg)] text-[var(--green)]',
}

interface CharsetHits {
  lowercase: boolean
  uppercase: boolean
  digits: boolean
  symbols: boolean
  /** Distinct characters outside printable ASCII; each adds its own pool entry. */
  uniqueOther: number
}

function charsetsOf(password: string): CharsetHits {
  const hits: CharsetHits = { lowercase: false, uppercase: false, digits: false, symbols: false, uniqueOther: 0 }
  const others = new Set<string>()
  for (const char of password) {
    if (char >= 'a' && char <= 'z') hits.lowercase = true
    else if (char >= 'A' && char <= 'Z') hits.uppercase = true
    else if (char >= '0' && char <= '9') hits.digits = true
    else if (char >= ' ' && char <= '~') hits.symbols = true
    else others.add(char)
  }
  hits.uniqueOther = others.size
  return hits
}

function poolSizeOf(charsets: CharsetHits): number {
  return (
    (charsets.lowercase ? 26 : 0) +
    (charsets.uppercase ? 26 : 0) +
    (charsets.digits ? 10 : 0) +
    (charsets.symbols ? 33 : 0) +
    charsets.uniqueOther
  )
}

/** Entropy of a uniformly random password over this pool, in bits. */
function entropyBitsOf(length: number, pool: number): number {
  if (length === 0 || pool <= 1) return 0
  return length * Math.log2(pool)
}

function bandFor(bits: number): Band {
  let current = BAND_STEPS[0]!.band
  for (const step of BAND_STEPS) {
    if (bits >= step.minBits) current = step.band
  }
  return current
}

/** Average-case guesses (half the keyspace) at the modelled offline rate; clamped so 2**n stays finite. */
function crackTimeFor(bits: number): string {
  const clampedBits = Math.min(bits, 1023)
  if (clampedBits <= 0) return 'instantly'
  const averageGuesses = 2 ** (clampedBits - 1)
  const seconds = averageGuesses / GUESSES_PER_SECOND
  if (seconds < 1) return 'instantly'
  if (seconds < 60) return `${Math.max(1, Math.round(seconds))} seconds`
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`
  if (seconds < 86_400) return `${Math.round(seconds / 3600)} hours`
  if (seconds < SECONDS_PER_YEAR) return `${Math.round(seconds / 86_400)} days`
  const years = seconds / SECONDS_PER_YEAR
  if (years < 1_000_000) return `${Math.round(years).toLocaleString('en-US')} years`
  return `about 10^${Math.floor(Math.log10(years))} years`
}

const CHARSET_LABELS: readonly { key: 'lowercase' | 'uppercase' | 'digits' | 'symbols' | 'uniqueOther'; label: string }[] = [
  { key: 'lowercase', label: 'lowercase' },
  { key: 'uppercase', label: 'uppercase' },
  { key: 'digits', label: 'digits' },
  { key: 'symbols', label: 'symbols' },
  { key: 'uniqueOther', label: 'non-ASCII' },
]

export default function PasswordStrengthCheckerPage() {
  const [password, setPassword] = useState('')
  const [reveal, setReveal] = useState(false)

  const analysis = useMemo(() => {
    const charsets = charsetsOf(password)
    const pool = poolSizeOf(charsets)
    const entropyBits = entropyBitsOf(password.length, pool)
    return { charsets, pool, entropyBits, band: bandFor(entropyBits) }
  }, [password])

  const { charsets, pool, entropyBits, band } = analysis

  return (
    <ToolLayout slug="password-strength-checker" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Password</span>
          <span className="relative block">
            <input
              type={reveal ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Type or paste a password to test"
              autoComplete="off"
              spellCheck={false}
              aria-label="Password to check"
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 pr-11 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
            />
            <button
              type="button"
              onClick={() => setReveal((value) => !value)}
              aria-label={reveal ? 'Hide password' : 'Show password'}
              aria-pressed={reveal}
              className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-[8px] text-muted transition-colors hover:text-accent"
            >
              {reveal ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
            </button>
          </span>
        </label>

        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
          <Timer size={13} aria-hidden="true" />
          Everything is computed on this page — the password is never sent anywhere or stored.
        </p>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {password.length === 0 ? (
            <p className="text-sm text-muted">
              Type a password to rate it — all math runs locally in your browser and the password never leaves this page.
            </p>
          ) : (
            <div className="text-sm leading-relaxed text-ink">
              <div className="flex flex-wrap items-center gap-3">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${BAND_TONE_CLASSES[band.tone]}`}>
                  {band.label}
                </span>
                <span className="font-mono text-xs text-muted">Length: {password.length}</span>
                <span className="font-mono text-xs text-muted">Entropy: {entropyBits.toFixed(1)} bits</span>
                <span className="font-mono text-xs text-muted">Charset pool: {pool} symbols</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {CHARSET_LABELS.map(({ key, label }) => {
                  const present = key === 'uniqueOther' ? charsets.uniqueOther > 0 : charsets[key]
                  return (
                    <span
                      key={key}
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        present ? 'border-accent bg-tint text-accent' : 'border-line bg-surface text-muted/70'
                      }`}
                    >
                      {label}
                    </span>
                  )
                })}
              </div>

              <p className="mt-3">
                Estimated offline crack time: <strong className="font-mono">{crackTimeFor(entropyBits)}</strong>
              </p>
              <p className="mt-1.5 text-xs text-muted">
                Assumptions: offline attack against a fast unsalted hash at {GUESSES_PER_SECOND.toLocaleString('en-US')} guesses per second
                (a multi-GPU rig), average case. Slow memory-hard hashes like bcrypt or Argon2 multiply these times enormously.
              </p>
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
