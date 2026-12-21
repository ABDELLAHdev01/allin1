import { useState } from 'react'
import { RotateCcw, Search } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { ApiError, requestJson } from '../../lib/api'

interface HttpHop {
  url: string
  status: number
  ms: number
  location: string | null
}

interface HttpStatusResponse {
  url: string
  finalUrl: string
  status: number
  statusText: string | null
  redirects: HttpHop[]
  totalMs: number
  headers: Record<string, string>
}

const STATUS_PHRASES: Record<number, string> = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  301: 'Moved Permanently',
  302: 'Found',
  303: 'See Other',
  307: 'Temporary Redirect',
  308: 'Permanent Redirect',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  410: 'Gone',
  418: "I'm a teapot",
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
  508: 'Loop Detected',
}

function statusTone(status: number): string {
  if (status >= 200 && status < 300) return 'border-line bg-[var(--green-bg)] text-[var(--green)]'
  if (status >= 300 && status < 400) return 'border-accent bg-soft text-accent'
  return 'border-danger bg-[var(--danger-bg)] text-danger'
}

function statusPhrase(status: number, statusText: string | null): string {
  if (statusText !== null && statusText !== '') return statusText
  return STATUS_PHRASES[status] ?? 'Status'
}

export default function HttpStatusPage() {
  const [url, setUrl] = useState('')
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [result, setResult] = useState<HttpStatusResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState('')

  async function check() {
    const value = url.trim()
    if (value === '') {
      setErrorMessage('Enter a URL to check, e.g. https://example.com.')
      setPhase('error')
      return
    }
    setPhase('loading')
    setErrorMessage('')
    setResult(null)
    try {
      const data = await requestJson<HttpStatusResponse>(`/api/http-status?url=${encodeURIComponent(value)}`)
      setResult(data)
      setPhase('done')
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : 'Check failed — try again.')
      setPhase('error')
    }
  }

  function reset() {
    setUrl('')
    setResult(null)
    setErrorMessage('')
    setPhase('idle')
  }

  return (
    <ToolLayout slug="http-status" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <TextField
          label="URL"
          value={url}
          onChange={(value) => {
            setUrl(value)
            if (phase === 'error') setPhase('idle')
          }}
          placeholder="https://example.com"
          hint="Follows up to 10 redirects and reports timing — the target is never scraped."
          onEnter={() => void check()}
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void check()} disabled={phase === 'loading'} className={primaryButton}>
            <Search size={16} aria-hidden="true" /> {phase === 'loading' ? 'Checking…' : 'Check status'}
          </button>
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
            Contacting the server…
          </p>
        ) : null}

        {phase === 'error' && errorMessage !== '' ? (
          <p role="alert" className="mt-4 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {errorMessage}
          </p>
        ) : null}

        {result !== null ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`rounded-[10px] border px-3 py-1.5 text-lg font-extrabold ${statusTone(result.status)}`}>
                {result.status} {statusPhrase(result.status, result.statusText)}
              </span>
              <span className="text-sm text-muted">{result.totalMs} ms total</span>
            </div>

            <p className="break-all text-sm">
              <span className="font-semibold">Final URL: </span>
              <span className="font-mono text-xs break-all">{result.finalUrl}</span>
            </p>

            {result.redirects.length > 0 ? (
              <div>
                <p className="mb-1.5 text-sm font-semibold">Redirect chain</p>
                <ol className="space-y-1.5">
                  {result.redirects.map((hop) => (
                    <li key={hop.url} className="flex flex-wrap items-baseline gap-x-2 rounded-[10px] border border-line bg-soft px-3 py-2 text-xs">
                      <span className="font-bold">{hop.status}</span>
                      <span className="min-w-0 flex-1 break-all font-mono">{hop.url}</span>
                      {hop.location !== null ? <span className="text-muted">→ {hop.location}</span> : null}
                      <span className="text-muted">{hop.ms} ms</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            {Object.keys(result.headers).length > 0 ? (
              <div>
                <p className="mb-1.5 text-sm font-semibold">Response headers</p>
                <dl className="divide-y divide-line rounded-[12px] border border-line">
                  {Object.entries(result.headers).map(([name, value]) => (
                    <div key={name} className="flex flex-wrap items-baseline gap-x-3 px-3 py-2">
                      <dt className="w-56 shrink-0 font-mono text-xs font-semibold">{name}</dt>
                      <dd className="min-w-0 flex-1 break-all font-mono text-xs text-muted">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
