import { useMemo, useState } from 'react'
import { Check, Copy, Lock } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

/** UTF-8-safe Base64: TextEncoder first, then btoa over the byte string. */
function base64Utf8(input: string): string {
  const bytes = new TextEncoder().encode(input)
  let binary = ''
  const CHUNK = 0x8000
  for (let offset = 0; offset < bytes.length; offset += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + CHUNK))
  }
  return btoa(binary)
}

export default function BasicAuthGeneratorPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [copied, setCopied] = useState(false)

  const header = useMemo(() => {
    if (username === '' && password === '') return null
    return `Authorization: Basic ${base64Utf8(`${username}:${password}`)}`
  }, [username, password])

  async function copyHeader(): Promise<void> {
    if (header === null) return
    try {
      await navigator.clipboard.writeText(header)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard access blocked; nothing else to do.
    }
  }

  return (
    <ToolLayout slug="basic-auth-generator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Username" value={username} onChange={setUsername} placeholder="api-user" />
          <TextField label="Password" value={password} onChange={setPassword} placeholder="hunter2" />
        </div>

        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
          <Lock size={13} aria-hidden="true" />
          Generated locally — the username and password never leave your browser.
        </p>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {header === null ? (
            <p className="text-sm text-muted">
              Enter a username and password — the Base64 header is built in your browser and never sent anywhere.
            </p>
          ) : (
            <>
              <p className="break-all font-mono text-sm leading-relaxed text-ink">{header}</p>
              <div className="mt-3 flex items-center gap-3">
                <button type="button" onClick={() => void copyHeader()} className={secondaryButton}>
                  {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  {copied ? 'Copied!' : 'Copy header'}
                </button>
                <span className="text-xs text-muted">Paste straight into an HTTP request header field.</span>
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
