import { useMemo, useState } from 'react'
import { Check, Copy, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

const outputTextarea =
  'w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none'

interface QueryParam {
  raw: string
  rawName: string
  rawValue: string
  name: string
  value: string
}

interface ParsedUrl {
  protocol: string
  host: string
  hostname: string
  port: string
  path: string
  search: string
  hash: string
  origin: string
  params: QueryParam[]
}

/** decodeURIComponent that never throws — malformed escapes come back raw. */
function safeDecode(raw: string): string {
  try {
    return decodeURIComponent(raw.replace(/\+/g, ' '))
  } catch {
    return raw
  }
}

function parseUrl(input: string): ParsedUrl | null {
  const trimmed = input.trim()
  if (trimmed === '') return null
  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return null
  }
  const search = url.search.startsWith('?') ? url.search.slice(1) : url.search
  const params: QueryParam[] = search === '' ? [] : search.split('&').filter((pair) => pair !== '').map((pair) => {
    const eq = pair.indexOf('=')
    const rawName = eq === -1 ? pair : pair.slice(0, eq)
    const rawValue = eq === -1 ? '' : pair.slice(eq + 1)
    return {
      raw: pair,
      rawName,
      rawValue,
      name: safeDecode(rawName),
      value: safeDecode(rawValue),
    }
  })
  return {
    protocol: url.protocol,
    host: url.host,
    hostname: url.hostname,
    port: url.port,
    path: url.pathname,
    search: url.search,
    hash: url.hash,
    origin: url.origin,
    params,
  }
}

function toBreakdown(parsed: ParsedUrl): string {
  const lines = [
    `protocol: ${parsed.protocol}`,
    `host: ${parsed.host}`,
    `port: ${parsed.port === '' ? '(default)' : parsed.port}`,
    `path: ${parsed.path}`,
    `query: ${parsed.search === '' ? '(none)' : parsed.search}`,
    `hash: ${parsed.hash === '' ? '(none)' : parsed.hash}`,
  ]
  for (const param of parsed.params) {
    lines.push(`param ${param.name}: ${param.value}`)
  }
  return lines.join('\n')
}

export default function UrlParserPage() {
  const [input, setInput] = useState('')
  const [copied, setCopied] = useState(false)

  const parsed = useMemo(() => parseUrl(input), [input])
  const invalid = parsed === null && input.trim() !== ''

  async function copyOutput(): Promise<void> {
    if (parsed === null) return
    try {
      await navigator.clipboard.writeText(toBreakdown(parsed))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <ToolLayout slug="url-parser" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">URL</span>
          <textarea
            aria-label="URL to parse"
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              setCopied(false)
            }}
            rows={3}
            spellCheck={false}
            placeholder="https://allin1place.app/tools/url-parser?q=hello%20world&page=2#results"
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 font-mono text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setInput('')}
            disabled={input === ''}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        {invalid ? (
          <p role="alert" className="mt-3 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            That does not look like a valid URL — include the scheme, e.g. https://example.com/path?a=1.
          </p>
        ) : null}

        {parsed !== null ? (
          <>
            <div className="mt-4 overflow-auto rounded-[12px] border border-line">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      Part
                    </th>
                    <th scope="col" className="bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      Value
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-3 py-2 font-semibold">Protocol</th>
                    <td className="px-3 py-2 font-mono text-xs">{parsed.protocol}</td>
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-3 py-2 font-semibold">Host</th>
                    <td className="px-3 py-2 font-mono text-xs">
                      {parsed.host}
                      {parsed.port === '' ? <span className="ml-2 font-sans text-muted">(default port)</span> : null}
                    </td>
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-3 py-2 font-semibold">Port</th>
                    <td className="px-3 py-2 font-mono text-xs">{parsed.port === '' ? '(default)' : parsed.port}</td>
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-3 py-2 font-semibold">Path</th>
                    <td className="px-3 py-2 font-mono text-xs">{parsed.path}</td>
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-3 py-2 font-semibold">Query</th>
                    <td className="px-3 py-2 font-mono text-xs">{parsed.search === '' ? '(none)' : parsed.search}</td>
                  </tr>
                  <tr className="border-t border-line">
                    <th scope="row" className="px-3 py-2 font-semibold">Hash</th>
                    <td className="px-3 py-2 font-mono text-xs">{parsed.hash === '' ? '(none)' : parsed.hash}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {parsed.params.length > 0 ? (
              <div className="mt-4 overflow-auto rounded-[12px] border border-line">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr>
                      <th scope="col" className="bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                        Query param
                      </th>
                      <th scope="col" className="bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                        Decoded value
                      </th>
                      <th scope="col" className="bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                        Raw
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.params.map((param, index) => (
                      <tr key={index} className="border-t border-line">
                        <td className="px-3 py-2 font-mono text-xs">{param.name}</td>
                        <td className="px-3 py-2 font-mono text-xs">{param.value}</td>
                        <td className="px-3 py-2 font-mono text-xs text-muted">{param.raw}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            <label className="mt-4 block space-y-1.5">
              <span className="block text-sm font-semibold">Breakdown</span>
              <textarea
                readOnly
                data-text-output
                aria-label="Parsed URL breakdown"
                value={toBreakdown(parsed)}
                rows={6}
                spellCheck={false}
                className={outputTextarea}
              />
            </label>

            <div className="mt-2 flex justify-end">
              <button type="button" onClick={() => void copyOutput()} className={secondaryButton}>
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </>
        ) : null}

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          <p className="text-sm text-muted">
            Parsed locally with the browser URL API — nothing is requested, fetched or uploaded.
          </p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
