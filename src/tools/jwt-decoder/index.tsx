import { useState } from 'react'
import { AlertTriangle, Check, Copy, ShieldAlert, ShieldCheck } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

interface DecodedJwt {
  header: Record<string, unknown>
  payload: Record<string, unknown>
  signature: string
}

/** Base64url decode with padding restored; returns null on malformed input. */
function decodePart(part: string): string | null {
  try {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
    return new TextDecoder().decode(bytes)
  } catch {
    return null
  }
}

function parseJwt(token: string): DecodedJwt | { problem: string } {
  const parts = token.trim().split('.')
  if (parts.length !== 3 || parts.some((part) => part === '')) {
    return { problem: 'A JWT has three dot-separated sections: header.payload.signature.' }
  }
  const headerJson = decodePart(parts[0])
  const payloadJson = decodePart(parts[1])
  if (headerJson === null || payloadJson === null) {
    return { problem: 'Sections could not be Base64url-decoded — the token looks truncated or altered.' }
  }
  let header: unknown
  let payload: unknown
  try {
    header = JSON.parse(headerJson)
    payload = JSON.parse(payloadJson)
  } catch {
    return { problem: 'Decoded sections are not valid JSON — this is not a JWT.' }
  }
  if (header === null || typeof header !== 'object' || Array.isArray(header) || payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    return { problem: 'Decoded sections are not JSON objects — this is not a JWT.' }
  }
  return { header: header as Record<string, unknown>, payload: payload as Record<string, unknown>, signature: parts[2] }
}

function describeClaim(value: unknown): string | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null
  return new Date(value * 1000).toUTCString()
}

function expiryState(payload: Record<string, unknown>): 'expired' | 'valid' | 'none' {
  if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) return 'none'
  return payload.exp * 1000 < Date.now() ? 'expired' : 'valid'
}

function ClaimList({ label, value }: { label: string; value: unknown }) {
  const friendly = describeClaim(value)
  return (
    <div className="flex items-baseline gap-2 border-b border-line py-1.5 last:border-b-0">
      <dt className="w-24 shrink-0 text-xs font-bold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="min-w-0 break-all font-mono text-xs">{friendly ?? String(value)}</dd>
    </div>
  )
}

export default function JwtDecoderPage() {
  const [token, setToken] = useState('')
  const [copied, setCopied] = useState(false)

  const trimmed = token.trim()
  const result = trimmed === '' ? null : parseJwt(token)
  const decoded = result !== null && 'header' in result ? result : null
  const problem = result !== null && 'problem' in result ? result.problem : null
  const expiry = decoded === null ? 'none' : expiryState(decoded.payload)

  async function copyJson() {
    if (decoded === null) return
    try {
      await navigator.clipboard.writeText(JSON.stringify({ header: decoded.header, payload: decoded.payload }, null, 2))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard access blocked; nothing else to do.
    }
  }

  return (
    <ToolLayout slug="jwt-decoder" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <textarea
          value={token}
          onChange={(event) => setToken(event.target.value)}
          spellCheck={false}
          aria-label="JWT token"
          placeholder="Paste a JWT — header.payload.signature"
          className="min-h-[120px] w-full resize-y rounded-[12px] border border-line bg-soft p-4 font-mono text-sm leading-relaxed outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
        />

        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
          <AlertTriangle size={13} aria-hidden="true" />
          Decoding only — the signature is <strong>not verified</strong>. Never trust an unverified token for access decisions.
        </p>

        {problem !== null ? (
          <p role="alert" className="mt-3 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {problem}
          </p>
        ) : null}

        {decoded !== null ? (
          <>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {expiry === 'expired' ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-danger px-3 py-1 text-xs font-bold text-danger">
                  <ShieldAlert size={13} aria-hidden="true" /> Expired
                </span>
              ) : expiry === 'valid' ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-[var(--green-bg)] px-3 py-1 text-xs font-bold text-[var(--green)]">
                  <ShieldCheck size={13} aria-hidden="true" /> Not expired
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-soft px-3 py-1 text-xs font-bold text-muted">
                  No expiry (exp) claim
                </span>
              )}
              <button type="button" onClick={() => void copyJson()} className={secondaryButton}>
                {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                {copied ? 'Copied!' : 'Copy decoded JSON'}
              </button>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {(
                [
                  ['Header', decoded.header],
                  ['Payload', decoded.payload],
                ] as const
              ).map(([title, claims]) => (
                <section key={title} className="rounded-[12px] border border-line bg-surface p-4">
                  <h2 className="text-sm font-bold">{title}</h2>
                  <dl className="mt-2">
                    {Object.entries(claims).map(([key, value]) => (
                      <ClaimList key={key} label={key} value={value} />
                    ))}
                  </dl>
                </section>
              ))}
            </div>

            <div className="mt-4 rounded-[12px] border border-line bg-surface p-4">
              <h2 className="text-sm font-bold">Signature</h2>
              <p className="mt-2 break-all font-mono text-xs text-muted">
                {decoded.signature} <span className="text-muted/80">(left as-is — verification requires the secret or public key)</span>
              </p>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
              <span>
                {Object.keys(decoded.payload).length} {Object.keys(decoded.payload).length === 1 ? 'claim' : 'claims'} in payload
              </span>
              <span>Processed locally — the token never leaves your browser.</span>
            </div>
          </>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
