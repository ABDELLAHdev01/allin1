import { useState } from 'react'
import { Check, Copy, RotateCcw, Search, UserRound } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { ApiError, requestJson } from '../../lib/api'

type Availability = 'available' | 'taken' | 'unknown'

interface PlatformResult {
  platform: string
  profile: string
  status: Availability
  detail: string | null
}

interface UsernameResponse {
  username: string
  results: PlatformResult[]
}

const PILL_LABEL: Record<Availability, string> = {
  available: 'Available',
  taken: 'Taken',
  unknown: 'Unknown',
}

export default function UsernameCheckPage() {
  const [handle, setHandle] = useState('')
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [results, setResults] = useState<PlatformResult[]>([])
  const [checked, setChecked] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [copied, setCopied] = useState(false)

  async function run() {
    const value = handle.trim().replace(/^@/, '')
    if (value === '') {
      setErrorMessage('Enter a handle to check.')
      setPhase('error')
      return
    }
    setPhase('loading')
    setErrorMessage('')
    setResults([])
    try {
      const data = await requestJson<UsernameResponse>(`/api/username?username=${encodeURIComponent(value)}`)
      setChecked(data.username)
      setResults(data.results)
      setPhase('done')
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : 'Lookup failed — try again.')
      setPhase('error')
    }
  }

  function reset() {
    setHandle('')
    setResults([])
    setChecked('')
    setErrorMessage('')
    setCopied(false)
    setPhase('idle')
  }

  async function copySummary() {
    const lines = [`Handle "${checked}" availability:`]
    for (const result of results) {
      lines.push(`- ${result.platform}: ${PILL_LABEL[result.status]}${result.detail !== null ? ` (${result.detail})` : ''}`)
      lines.push(`  ${result.profile}`)
    }
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setErrorMessage('Copy failed — your browser blocked clipboard access.')
    }
  }

  return (
    <ToolLayout slug="username-check" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <TextField
          label="Handle or username"
          value={handle}
          onChange={(value) => {
            setHandle(value)
            if (phase === 'error') setPhase('idle')
          }}
          placeholder="yourname"
          hint="Checked against GitHub, GitLab, Reddit, Telegram and Bluesky."
          onEnter={() => void run()}
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void run()} disabled={phase === 'loading'} className={primaryButton}>
            <Search size={16} aria-hidden="true" /> {phase === 'loading' ? 'Checking…' : 'Check availability'}
          </button>
          {results.length > 0 ? (
            <button type="button" onClick={() => void copySummary()} className={secondaryButton}>
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              {copied ? 'Copied!' : 'Copy summary'}
            </button>
          ) : null}
          <button
            type="button"
            onClick={reset}
            disabled={phase === 'idle'}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        {phase === 'loading' ? (
          <p className="mt-4 animate-pulse rounded-[10px] border border-line bg-soft px-3 py-2 text-sm text-muted">
            Checking profiles across platforms…
          </p>
        ) : null}

        {phase === 'error' && errorMessage !== '' ? (
          <p role="alert" className="mt-4 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {errorMessage}
          </p>
        ) : null}

        {phase === 'idle' ? (
          <div className="mt-4 rounded-[14px] border border-line bg-soft p-8 text-center">
            <UserRound size={26} className="mx-auto text-muted" aria-hidden="true" />
            <p className="mt-3 text-sm text-muted">Enter a handle to check where it is still available across public platforms.</p>
          </div>
        ) : null}

        {results.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {results.map((result) => (
              <li key={result.platform} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[12px] border border-line bg-surface px-3 py-2.5">
                <span className="w-24 shrink-0 text-sm font-bold">{result.platform}</span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${
                    result.status === 'available'
                      ? 'bg-[var(--green-bg)] text-[var(--green)] border-line'
                      : result.status === 'taken'
                        ? 'border-danger bg-[var(--danger-bg)] text-danger'
                        : 'border-line bg-soft text-muted'
                  }`}
                >
                  {PILL_LABEL[result.status]}
                </span>
                <a
                  href={result.profile}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-0 flex-1 truncate text-xs text-muted underline-offset-2 hover:text-accent hover:underline"
                >
                  {result.profile}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
