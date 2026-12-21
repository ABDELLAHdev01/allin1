import { useState } from 'react'
import type { ReactNode } from 'react'
import { Globe, RotateCcw, Search } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Badge from '../../components/Badge'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { ApiError, requestJson } from '../../lib/api'

interface RdapResult {
  domain: string
  status: 'registered' | 'available' | 'unknown'
  registrar: string | null
  registeredAt: string | null
  updatedAt: string | null
  expiresAt: string | null
  nameservers: string[]
  statuses: string[]
  dnssec: boolean | null
}

const STATUS_TONE: Record<RdapResult['status'], 'green' | 'accent' | 'neutral'> = {
  registered: 'green',
  available: 'accent',
  unknown: 'neutral',
}

const STATUS_LABEL: Record<RdapResult['status'], string> = {
  registered: 'Registered',
  available: 'Appears available',
  unknown: 'Could not determine',
}

function formatDate(iso: string | null): string {
  if (iso === null) return '—'
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString(undefined, { dateStyle: 'medium' })
}

function cleanDomain(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
    .replace(/[/?#].*$/, '')
    .replace(/^www\d*\./, '')
    .replace(/\.$/, '')
}

export default function DomainCheckPage() {
  const [domain, setDomain] = useState('')
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [result, setResult] = useState<RdapResult | null>(null)
  const [errorMessage, setErrorMessage] = useState('')

  async function lookup() {
    const cleaned = cleanDomain(domain)
    if (cleaned === '') {
      setErrorMessage('Enter a domain, e.g. example.com.')
      setPhase('error')
      return
    }
    setPhase('loading')
    setErrorMessage('')
    setResult(null)
    try {
      const data = await requestJson<RdapResult>(`/api/rdap?domain=${encodeURIComponent(cleaned)}`)
      setResult(data)
      setPhase('done')
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : 'Lookup failed — try again.')
      setPhase('error')
    }
  }

  function reset() {
    setDomain('')
    setResult(null)
    setErrorMessage('')
    setPhase('idle')
  }

  const rows: { label: string; value: ReactNode }[] =
    result === null
      ? []
      : [
          { label: 'Registrar', value: result.registrar ?? '—' },
          { label: 'Registered', value: formatDate(result.registeredAt) },
          { label: 'Last updated', value: formatDate(result.updatedAt) },
          { label: 'Expires', value: formatDate(result.expiresAt) },
          {
            label: 'DNSSEC',
            value:
              result.dnssec === null ? '—' : result.dnssec ? 'Delegation signed' : 'Delegation unsigned',
          },
          { label: 'Nameservers', value: result.nameservers.length > 0 ? result.nameservers.join(', ') : '—' },
          { label: 'Statuses', value: result.statuses.length > 0 ? result.statuses.join(', ') : '—' },
        ]

  return (
    <ToolLayout slug="domain-check" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <TextField
          label="Domain"
          value={domain}
          onChange={(value) => {
            setDomain(value)
            if (phase === 'error') setPhase('idle')
          }}
          placeholder="example.com"
          hint="RDAP lookup — registration status, registrar, dates and nameservers."
          onEnter={() => void lookup()}
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void lookup()} disabled={phase === 'loading'} className={primaryButton}>
            <Search size={16} aria-hidden="true" /> {phase === 'loading' ? 'Looking up…' : 'Look up domain'}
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
            Querying the registry via RDAP…
          </p>
        ) : null}

        {phase === 'error' && errorMessage !== '' ? (
          <p role="alert" className="mt-4 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {errorMessage}
          </p>
        ) : null}

        {phase === 'idle' ? (
          <div className="mt-4 rounded-[14px] border border-line bg-soft p-8 text-center">
            <Globe size={26} className="mx-auto text-muted" aria-hidden="true" />
            <p className="mt-3 text-sm text-muted">Enter a domain name to see whether it is registered and who it belongs to.</p>
          </div>
        ) : null}

        {result !== null ? (
          <div className="mt-4">
            <Badge tone={STATUS_TONE[result.status]}>
              {result.domain} — {STATUS_LABEL[result.status]}
            </Badge>
            <dl className="mt-3 divide-y divide-line rounded-[12px] border border-line">
              {rows.map((row) => (
                <div key={row.label} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-3 py-2.5">
                  <dt className="w-28 shrink-0 text-xs font-bold uppercase tracking-wide text-muted">{row.label}</dt>
                  <dd className="min-w-0 flex-1 break-words text-sm">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
