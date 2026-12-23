import { useEffect, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

type Digits = '6' | '8'
type Period = '30' | '60'

const DIGIT_OPTIONS: { value: Digits; label: string }[] = [
  { value: '6', label: '6' },
  { value: '8', label: '8' },
]

const PERIOD_OPTIONS: { value: Period; label: string }[] = [
  { value: '30', label: '30' },
  { value: '60', label: '60' },
]

/** crypto.subtle only exists in secure contexts (HTTPS or localhost); it is undefined elsewhere. */
function getSubtle(): SubtleCrypto | undefined {
  if (typeof window === 'undefined') return undefined
  return window.crypto.subtle
}

/** RFC 4648 base32, lenient: strips spaces, dashes and = padding; case-insensitive. Null on any other character. */
function decodeBase32(value: string): Uint8Array<ArrayBuffer> | null {
  const cleaned = value.toUpperCase().replace(/[\s\-=_]/g, '')
  if (cleaned.length === 0) return null
  let bits = 0
  let buffer = 0
  const bytes: number[] = []
  for (const char of cleaned) {
    const index = BASE32_ALPHABET.indexOf(char)
    if (index === -1) return null
    buffer = (buffer << 5) | index
    bits += 5
    if (bits >= 8) {
      bits -= 8
      bytes.push((buffer >>> bits) & 0xff)
    }
  }
  return bytes.length > 0 ? new Uint8Array(bytes) : null
}

/** 64-bit big-endian counter without BigInt: two bytes per octet, highest first. */
function encodeCounter(counter: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(8)
  let value = counter
  for (let index = 7; index >= 0; index -= 1) {
    bytes[index] = value % 256
    value = Math.floor(value / 256)
  }
  return bytes
}

async function computeTotp(subtle: SubtleCrypto, keyBytes: BufferSource, counter: number, digitCount: number): Promise<string> {
  const key = await subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign'])
  const signature = new Uint8Array(await subtle.sign('HMAC', key, encodeCounter(counter)))
  const offset = signature[signature.length - 1] & 0x0f
  let value = signature[offset] & 0x7f
  for (let index = 1; index < 4; index += 1) {
    value = value * 256 + (signature[offset + index] & 0xff)
  }
  const otp = value % 10 ** digitCount
  return otp.toString().padStart(digitCount, '0')
}

/** n = period - (now/1000 % period), floored and clamped to 1..period. */
function secondsRemaining(nowSeconds: number, periodSeconds: number): number {
  const remaining = Math.floor(periodSeconds - (nowSeconds % periodSeconds))
  return Math.min(periodSeconds, Math.max(1, remaining))
}

export default function TotpGeneratorPage() {
  const [secret, setSecret] = useState('')
  const [digits, setDigits] = useState<Digits>('6')
  const [period, setPeriod] = useState<Period>('30')
  const [code, setCode] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(30)
  const [computeFailed, setComputeFailed] = useState(false)

  const hasSecret = secret.trim() !== ''
  const keyBytes = hasSecret ? decodeBase32(secret) : null
  const digitCount = Number(digits)
  const periodSeconds = Number(period)

  useEffect(() => {
    const bytes = decodeBase32(secret)
    if (bytes === null) {
      setCode(null)
      setComputeFailed(false)
      return
    }
    let cancelled = false
    const tick = (): void => {
      const nowSeconds = Date.now() / 1000
      setSecondsLeft(secondsRemaining(nowSeconds, periodSeconds))
      const subtle = getSubtle()
      if (subtle === undefined) {
        if (!cancelled) setComputeFailed(true)
        return
      }
      const counter = Math.floor(nowSeconds / periodSeconds)
      void computeTotp(subtle, bytes, counter, digitCount).then(
        (value) => {
          if (cancelled) return
          setComputeFailed(false)
          setCode(value)
        },
        () => {
          if (cancelled) return
          setComputeFailed(true)
        },
      )
    }
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [secret, digitCount, periodSeconds])

  return (
    <ToolLayout slug="totp-generator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <TextField
          label="Secret key"
          value={secret}
          onChange={setSecret}
          placeholder="GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"
          hint="Base32 — letters A–Z and digits 2–7; spaces, dashes and = padding are ignored."
        />

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <SegmentedControl<Digits> label="Digits" value={digits} options={DIGIT_OPTIONS} onChange={setDigits} />
          <SegmentedControl<Period> label="Period" value={period} options={PERIOD_OPTIONS} onChange={setPeriod} />
        </div>

        <div data-result="" className="mt-4">
          {!hasSecret ? (
            <p className="rounded-[12px] border border-line bg-soft px-4 py-3 text-sm text-muted">
              Paste a base32 secret to generate codes — computed locally, your keys never leave the browser.
            </p>
          ) : keyBytes === null ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              Invalid base32 secret — use letters A–Z and digits 2–7; spaces, dashes and = padding are ignored.
            </p>
          ) : computeFailed ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              Secure context required — code generation needs HTTPS or localhost.
            </p>
          ) : code === null ? (
            <p className="rounded-[12px] border border-line bg-soft px-4 py-3 text-sm text-muted">Computing…</p>
          ) : (
            <div className="rounded-[12px] border border-line bg-soft p-5 text-center">
              <p aria-label="One-time code" className="font-mono text-3xl font-bold tracking-[0.25em] text-accent sm:text-4xl">
                {code}
              </p>
              <p className="mt-1.5 text-xs font-medium text-muted">expires in {secondsLeft}s</p>
            </div>
          )}
        </div>

        <p className="mt-4 text-xs text-muted">
          RFC 6238 TOTP via HMAC-SHA-1 — the code refreshes every second and never leaves your device.
        </p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
