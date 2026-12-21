import { useState } from 'react'
import { Globe, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { ApiError, requestJson } from '../../lib/api'

const RECORD_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS'] as const

interface DnsRecord {
  name: string
  type: string
  ttl: number
  data: string
}

interface DnsResponse {
  domain: string
  type: string
  rcode: string
  records: DnsRecord[]
}

export default function DnsLookupPage() {
  const [domain, setDomain] = useState('')
  const [recordType, setRecordType] = useState<(typeof RECORD_TYPES)[number]>('A')
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [rcode, setRcode] = useState('')
  const [records, setRecords] = useState<DnsRecord[]>([])

  async function lookup() {
    const value = domain.trim().toLowerCase()
    if (value === '') {
      setErrorMessage('Enter a domain to look up.')
      setPhase('error')
      return
    }
    setPhase('loading')
    setErrorMessage('')
    try {
      const data = await requestJson<DnsResponse>(`/api/dns?name=${encodeURIComponent(value)}&type=${recordType}`)
      setRcode(data.rcode)
      setRecords(data.records)
      setPhase('done')
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : 'Lookup failed — try again.')
      setPhase('error')
    }
  }

  function reset() {
    setDomain('')
    setRecords([])
    setRcode('')
    setErrorMessage('')
    setPhase('idle')
  }

  return (
    <ToolLayout slug="dns-lookup" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <TextField
          label="Domain"
          value={domain}
          onChange={(value) => {
            setDomain(value)
            if (phase === 'error') setPhase('idle')
          }}
          placeholder="example.com"
          hint="Resolved through DNS-over-HTTPS — answers come straight from the resolver."
          onEnter={() => void lookup()}
        />
        <div className="mt-4 max-w-md">
          <SegmentedControl
            label="Record type"
            value={recordType}
            onChange={setRecordType}
            options={RECORD_TYPES.map((value) => ({ value, label: value }))}
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void lookup()} disabled={phase === 'loading'} className={primaryButton}>
            <Globe size={16} aria-hidden="true" /> {phase === 'loading' ? 'Resolving…' : 'Look up DNS'}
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
            Resolving {recordType} records…
          </p>
        ) : null}

        {phase === 'error' && errorMessage !== '' ? (
          <p role="alert" className="mt-4 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {errorMessage}
          </p>
        ) : null}

        {phase === 'done' ? (
          records.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead>
                  <tr className="text-xs font-bold uppercase tracking-wide text-muted">
                    <th className="border-b border-line px-3 py-2 text-left">Name</th>
                    <th className="border-b border-line py-2 pl-3 text-left">Type</th>
                    <th className="border-b border-line py-2 pl-3 text-left">TTL</th>
                    <th className="border-b border-line py-2 pl-3 text-left">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record, index) => (
                    <tr key={`${record.name}-${record.type}-${index}`} className="even:bg-soft/60">
                      <td className="border-b border-line/60 py-2 pl-3 pr-3 font-mono text-xs break-all">{record.name}</td>
                      <td className="border-b border-line py-2 pl-3 text-xs font-semibold">{record.type}</td>
                      <td className="border-b border-line py-2 pl-3 text-xs">{record.ttl}s</td>
                      <td className="max-w-0 px-3 py-2.5 font-mono text-xs break-words">{record.data}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm text-muted">
              {rcode === 'NXDOMAIN'
                ? 'NXDOMAIN — this domain does not exist in DNS.'
                : `No ${recordType} records found for this domain.`}
            </p>
          )
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
