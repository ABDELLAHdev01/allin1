import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type SubnetState =
  | { kind: 'empty' }
  | { kind: 'invalid'; message: string }
  | { kind: 'ok'; ip: string; prefix: number; network: string; broadcast: string; usable: number; mask: string }

function ipToInt(ip: string): number | null {
  const parts = ip.split('.')
  if (parts.length !== 4) return null
  const octets: number[] = []
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null
    const octet = Number(part)
    if (octet > 255) return null
    octets.push(octet)
  }
  return ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0
}

function intToIp(value: number): string {
  return `${(value >>> 24) & 255}.${(value >>> 16) & 255}.${(value >>> 8) & 255}.${value & 255}`
}

function computeSubnet(ip: string, prefixRaw: string): SubnetState {
  const trimmedIp = ip.trim()
  const trimmedPrefix = prefixRaw.trim()
  if (trimmedIp === '' || trimmedPrefix === '') return { kind: 'empty' }
  const address = ipToInt(trimmedIp)
  if (address === null) {
    return {
      kind: 'invalid',
      message: `"${trimmedIp}" is not a valid IPv4 address — use four octets between 0 and 255, like 192.168.1.130.`,
    }
  }
  if (!/^\d+$/.test(trimmedPrefix)) {
    return { kind: 'invalid', message: `Prefix length "${trimmedPrefix}" is not a whole number between 0 and 32.` }
  }
  const prefix = Number(trimmedPrefix)
  if (prefix > 32) {
    return { kind: 'invalid', message: `Prefix length must be between 0 and 32 — got ${prefix}.` }
  }
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
  const network = (address & mask) >>> 0
  const broadcast = (network | (~mask >>> 0)) >>> 0
  const usable = prefix >= 31 ? 0 : broadcast - network - 1
  return {
    kind: 'ok',
    ip: trimmedIp,
    prefix,
    network: intToIp(network),
    broadcast: intToIp(broadcast),
    usable,
    mask: intToIp(mask),
  }
}

export default function IpSubnetCalculatorPage() {
  const [ip, setIp] = useState('192.168.1.130')
  const [prefix, setPrefix] = useState('26')
  const state = useMemo(() => computeSubnet(ip, prefix), [ip, prefix])

  return (
    <ToolLayout slug="ip-subnet-calculator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="IP address" value={ip} onChange={setIp} placeholder="192.168.1.130" />
          <TextField label="Prefix length (CIDR)" value={prefix} onChange={setPrefix} placeholder="26" />
        </div>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {state.kind === 'empty' ? (
            <p className="text-sm text-muted">
              Enter an IP address and prefix length — everything is computed locally in your browser.
            </p>
          ) : state.kind === 'invalid' ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              {state.message}
            </p>
          ) : (
            <div className="font-mono text-sm leading-relaxed text-ink">
              <p>Network: {state.ip}/{state.prefix}</p>
              <p>Network address: {state.network}</p>
              <p>Broadcast: {state.broadcast}</p>
              <p>Usable hosts: {state.usable}</p>
              <p>Mask: {state.mask}</p>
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
