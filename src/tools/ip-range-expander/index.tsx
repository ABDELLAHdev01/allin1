import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

const PREVIEW_LIMIT = 20

type OctetParse = { kind: 'ok'; value: number } | { kind: 'invalid'; message: string }

/** Strict IPv4 parse: exactly four numeric octets, 0-255, no leading zeros. */
function parseIpv4(text: string): OctetParse {
  const trimmed = text.trim()
  const parts = trimmed.split('.')
  if (parts.length !== 4) {
    return { kind: 'invalid', message: `"${trimmed}" is not a valid IPv4 address — use four dot-separated octets like 192.168.1.0.` }
  }
  let value = 0
  for (const part of parts) {
    if (!/^\d+$/.test(part) || part.length > 3 || (part.length > 1 && part.startsWith('0'))) {
      return { kind: 'invalid', message: `"${trimmed}" is not a valid IPv4 address — octets must be plain numbers from 0 to 255 without leading zeros.` }
    }
    const octet = Number(part)
    if (octet > 255) {
      return { kind: 'invalid', message: `Octet "${part}" in "${trimmed}" is out of range — every octet must be between 0 and 255.` }
    }
    value = (value << 8) | octet
  }
  return { kind: 'ok', value: value >>> 0 }
}

function intToIp(value: number): string {
  return `${(value >>> 24) & 255}.${(value >>> 16) & 255}.${(value >>> 8) & 255}.${value & 255}`
}

type RangeState =
  | { kind: 'empty' }
  | { kind: 'invalid'; message: string }
  | {
      kind: 'ok'
      input: string
      mode: 'CIDR block' | 'IP range'
      network: string
      broadcast: string
      firstUsable: string
      lastUsable: string
      totalAddresses: number
      usableHosts: number
      preview: string[]
      previewCapped: boolean
    }

function buildOk(input: string, mode: 'CIDR block' | 'IP range', start: number, end: number): RangeState {
  const startValue = start >>> 0
  const endValue = end >>> 0
  const totalAddresses = endValue - startValue + 1
  const usableHosts = totalAddresses >= 2 ? totalAddresses - 2 : 1
  const preview: string[] = []
  for (let offset = 0; offset < PREVIEW_LIMIT; offset += 1) {
    const candidate = (startValue + offset) >>> 0
    if (candidate > endValue) break
    preview.push(intToIp(candidate))
  }
  const singleAddress = totalAddresses === 1
  return {
    kind: 'ok',
    input,
    mode,
    network: intToIp(startValue),
    broadcast: intToIp(endValue),
    firstUsable: usableHosts > 0 ? intToIp(startValue + 1) : singleAddress ? intToIp(startValue) : 'none',
    lastUsable: usableHosts > 0 ? intToIp(endValue - 1) : singleAddress ? intToIp(startValue) : 'none',
    totalAddresses,
    usableHosts,
    preview,
    previewCapped: totalAddresses > PREVIEW_LIMIT,
  }
}

function parseRangeInput(raw: string): RangeState {
  const text = raw.trim()
  if (text === '') return { kind: 'empty' }

  const cidr = /^([\d.]+)\s*\/\s*(\d{1,3})$/.exec(text)
  if (cidr !== null) {
    const address = parseIpv4(cidr[1])
    if (address.kind === 'invalid') return address
    const prefix = Number(cidr[2])
    if (prefix > 32) {
      return { kind: 'invalid', message: `Prefix length must be between 0 and 32 — got ${prefix}.` }
    }
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
    const network = (address.value & mask) >>> 0
    const broadcast = (network | (~mask >>> 0)) >>> 0
    return buildOk(text, 'CIDR block', network, broadcast)
  }

  const range = /^(.+?)\s*(?:-|–|—|to)\s*(.+)$/i.exec(text)
  if (range !== null) {
    const start = parseIpv4(range[1])
    if (start.kind === 'invalid') return start
    const end = parseIpv4(range[2])
    if (end.kind === 'invalid') return end
    if (start.value > end.value) {
      return {
        kind: 'invalid',
        message: `Start address ${intToIp(start.value)} is higher than end address ${intToIp(end.value)} — list the lower address first.`,
      }
    }
    return buildOk(text, 'IP range', start.value, end.value)
  }

  return {
    kind: 'invalid',
    message: 'Enter a CIDR block like 192.168.1.0/26 or a start–end range like 10.0.0.1 - 10.0.0.25.',
  }
}

export default function IpRangeExpanderPage() {
  const [input, setInput] = useState('192.168.1.0/26')
  const state = useMemo(() => parseRangeInput(input), [input])

  return (
    <ToolLayout slug="ip-range-expander" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <TextField
          label="CIDR block or IP range"
          value={input}
          onChange={setInput}
          placeholder="192.168.1.0/26 or 10.0.0.1 - 10.0.0.25"
        />

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {state.kind === 'empty' ? (
            <p className="text-sm text-muted">
              Enter a CIDR block or a start–end range — everything is expanded locally in your browser.
            </p>
          ) : state.kind === 'invalid' ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              {state.message}
            </p>
          ) : (
            <div className="font-mono text-sm leading-relaxed text-ink">
              <p>Input: {state.input}</p>
              <p>Mode: {state.mode}</p>
              <p>Network: {state.network}</p>
              <p>Broadcast: {state.broadcast}</p>
              <p>First usable host: {state.firstUsable}</p>
              <p>Last usable host: {state.lastUsable}</p>
              <p>Total addresses: {state.totalAddresses.toLocaleString('en-US')}</p>
              <p>Usable hosts: {state.usableHosts.toLocaleString('en-US')}</p>
              <div className="mt-3 border-t border-line pt-3">
                <h2 className="font-sans text-xs font-bold uppercase tracking-wide text-muted">First addresses</h2>
                <ol className="mt-1.5 grid list-decimal gap-x-6 gap-y-0.5 pl-5 sm:grid-cols-2 lg:grid-cols-4">
                  {state.preview.map((address) => (
                    <li key={address}>{address}</li>
                  ))}
                </ol>
                {state.previewCapped ? (
                  <p className="mt-2 font-sans text-xs text-muted">
                    Showing the first {PREVIEW_LIMIT} of {state.totalAddresses.toLocaleString('en-US')} addresses — the full list is too long to display.
                  </p>
                ) : null}
              </div>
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
