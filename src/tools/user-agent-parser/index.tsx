import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

interface Rule {
  name: string
  /** First capture group holds the version. */
  pattern: RegExp
}

/** Ordered first-match rules — earlier entries win, so prefer the most specific token. */
const BROWSER_RULES: readonly Rule[] = [
  { name: 'Microsoft Edge', pattern: /(?:Edg|Edge|EdgA|EdgiOS)\/([\d.]+)/ },
  { name: 'Opera', pattern: /(?:OPR|Opera)[/ ]([\d.]+)/ },
  { name: 'Samsung Internet', pattern: /SamsungBrowser\/([\d.]+)/ },
  { name: 'Internet Explorer', pattern: /(?:MSIE[ /]|Trident\/[\d.]+; rv:)([\d.]+)/ },
  { name: 'Mozilla Firefox', pattern: /(?:Firefox|FxiOS)\/([\d.]+)/ },
  { name: 'Google Chrome', pattern: /(?:Chrome|Chromium|CriOS)\/([\d.]+)/ },
  { name: 'Safari', pattern: /Version\/([\d.]+)[^)]*Safari/ },
]

const WINDOWS_NT_NAMES: Record<string, string> = {
  '10.0': 'Windows 10 / 11',
  '6.3': 'Windows 8.1',
  '6.2': 'Windows 8',
  '6.1': 'Windows 7',
}

const OS_RULES: readonly Rule[] = [
  { name: 'Windows', pattern: /Windows NT ([\d.]+)/ },
  { name: 'Android', pattern: /Android[ /]([\d.]+)/ },
  { name: 'iOS', pattern: /(?:iPhone|iPad|iPod)[^\]]*Version\/([\d.]+)|(?:iPhone|iPad|iPod)/ },
  { name: 'macOS', pattern: /Mac OS X[ /]([\d_.]+)/ },
  { name: 'ChromeOS', pattern: /CrOS/ },
  { name: 'Linux', pattern: /Linux/ },
]

const DEVICE_RULES: readonly { label: string; pattern: RegExp }[] = [
  { label: 'Bot / crawler', pattern: /(?:bot|crawler|spider|slurp|headless)/i },
  { label: 'Tablet', pattern: /iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/ },
  { label: 'Mobile', pattern: /Mobi|iPhone|iPod|Windows Phone|IEMobile/ },
]

const ENGINE_RULES: readonly Rule[] = [
  { name: 'Trident', pattern: /Trident\/([\d.]+)/ },
  { name: 'Blink', pattern: /(?:Chrome|Chromium|CriOS|Edg|OPR)\/([\d.]+)/ },
  { name: 'Gecko', pattern: /rv:([\d.]+\))[^)]*Gecko/ },
  { name: 'WebKit', pattern: /AppleWebKit\/([\d.]+)/ },
]

const UNKNOWN = 'Unknown'

function firstMatch(raw: string, rules: readonly Rule[]): { name: string; version: string } {
  for (const rule of rules) {
    const match = rule.pattern.exec(raw)
    if (match === null) continue
    let version = UNKNOWN
    if (match[1] !== undefined) {
      version = match[1].replace(/[_)]/g, (char) => (char === '_' ? '.' : ''))
      if (version === '') version = UNKNOWN
    }
    return { name: rule.name, version }
  }
  return { name: UNKNOWN, version: UNKNOWN }
}

interface UaReport {
  browser: string
  browserVersion: string
  os: string
  device: string
  engine: string
  engineVersion: string
}

function parseUserAgent(raw: string): UaReport {
  const browser = firstMatch(raw, BROWSER_RULES)
  const os = firstMatch(raw, OS_RULES)
  const engine = firstMatch(raw, ENGINE_RULES)
  let osName = os.name
  if (osName === 'Windows') osName = WINDOWS_NT_NAMES[os.version] ?? `Windows NT ${os.version}`
  let device = UNKNOWN
  for (const rule of DEVICE_RULES) {
    if (rule.pattern.test(raw)) {
      device = rule.label
      break
    }
  }
  if (device === UNKNOWN) device = 'Desktop'
  return {
    browser: browser.name,
    browserVersion: browser.version,
    os: osName,
    device,
    engine: engine.name,
    engineVersion: engine.version,
  }
}

export default function UserAgentParserPage() {
  const [ua, setUa] = useState('')

  const report = useMemo(() => {
    const raw = ua.trim()
    if (raw === '') return null
    return { raw, info: parseUserAgent(raw) }
  }, [ua])

  const rows: ReadonlyArray<{ field: string; value: string }> = report
    ? [
        { field: 'Browser', value: report.info.browser },
        { field: 'Browser version', value: report.info.browserVersion },
        { field: 'Operating system', value: report.info.os },
        { field: 'Device type', value: report.info.device },
        { field: 'Engine', value: report.info.engine },
        { field: 'Engine version', value: report.info.engineVersion },
      ]
    : []

  return (
    <ToolLayout slug="user-agent-parser" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <textarea
          value={ua}
          onChange={(event) => setUa(event.target.value)}
          spellCheck={false}
          aria-label="User-Agent string"
          placeholder="Paste a User-Agent string, e.g. Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
          className="min-h-[110px] w-full resize-y rounded-[12px] border border-line bg-soft p-4 font-mono text-sm leading-relaxed outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
        />

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {report === null ? (
            <p className="text-sm text-muted">
              Paste a User-Agent string above — parsing runs locally in your browser and the string is never sent anywhere.
            </p>
          ) : (
            <>
              <table className="w-full border-collapse text-left text-sm">
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.field} className="border-b border-line last:border-b-0">
                      <th scope="row" className="w-40 py-1.5 pr-3 align-top text-xs font-bold uppercase tracking-wide text-muted">
                        {row.field}
                      </th>
                      <td className="py-1.5 font-mono text-xs leading-relaxed">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-3 border-t border-line pt-3">
                <h2 className="text-xs font-bold uppercase tracking-wide text-muted">Raw string</h2>
                <p className="mt-1 break-all font-mono text-xs leading-relaxed text-muted">{report.raw}</p>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
