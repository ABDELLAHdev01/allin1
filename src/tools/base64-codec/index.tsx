import { useState } from 'react'
import { ArrowLeftRight, Check, Copy, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

type Mode = 'encode' | 'decode'

const MODE_OPTIONS = [
  { value: 'encode' as const, label: 'Encode' },
  { value: 'decode' as const, label: 'Decode' },
]

/** UTF-8 safe: bytes go through TextEncoder, not charCodeAt on the raw string. */
function encodeBase64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

/** Accepts standard and URL-safe alphabets; throws on input that is not Base64. */
function decodeBase64(value: string): string {
  const normalized = value.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/')
  const binary = atob(normalized)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export default function Base64CodecPage() {
  const [mode, setMode] = useState<Mode>('encode')
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  /** Returns '' and sets the alert when conversion fails; input.trim() === '' yields ''. */
  function convert(value: string, activeMode: Mode): string {
    setError('')
    if (value.trim() === '') return ''
    try {
      return activeMode === 'encode' ? encodeBase64(value) : decodeBase64(value)
    } catch {
      setError('That is not valid Base64 — check for stray characters or truncation.')
      return ''
    }
  }

  function updateInput(value: string) {
    setInput(value)
    setOutput(convert(value, mode))
  }

  /** Switching direction carries the last result over as the new input. */
  function updateMode(nextMode: Mode) {
    setMode(nextMode)
    setError('')
    if (output !== '') {
      setInput(output)
      setOutput(convert(output, nextMode))
    } else if (input.trim() !== '') {
      setOutput(convert(input, nextMode))
    }
  }

  function swap() {
    if (output === '') return
    setMode(mode === 'encode' ? 'decode' : 'encode')
    setInput(output)
    setOutput(convert(output, mode === 'encode' ? 'decode' : 'encode'))
  }

  function clear() {
    setInput('')
    setOutput('')
    setError('')
  }

  async function copyOutput() {
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setError('Copy failed — your browser blocked clipboard access.')
    }
  }

  return (
    <ToolLayout slug="base64-codec" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-56">
            <SegmentedControl label="Mode" value={mode} onChange={updateMode} options={MODE_OPTIONS} />
          </div>
          <button type="button" onClick={swap} disabled={output === ''} className={secondaryButton}>
            <ArrowLeftRight size={15} aria-hidden="true" /> Swap
          </button>
          <button type="button" onClick={() => void copyOutput()} disabled={output === ''} className={secondaryButton}>
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={clear}
            disabled={input === '' && output === ''}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        <textarea
          value={input}
          onChange={(event) => updateInput(event.target.value)}
          spellCheck={false}
          aria-label={mode === 'encode' ? 'Text to encode' : 'Base64 to decode'}
          placeholder={mode === 'encode' ? 'Type text to encode…' : 'Paste Base64 to decode…'}
          className="mt-4 min-h-[140px] w-full resize-y rounded-[12px] border border-line bg-soft p-4 font-mono text-sm leading-relaxed outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
        />

        <textarea
          value={output}
          readOnly
          aria-label={mode === 'encode' ? 'Base64 result' : 'Decoded text'}
          placeholder="Result appears here…"
          className="mt-3 min-h-[140px] w-full resize-y rounded-[12px] border border-line bg-surface p-4 font-mono text-sm leading-relaxed outline-none placeholder:text-muted/60"
        />

        {error !== '' ? (
          <p role="alert" className="mt-3 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>
            {input.length.toLocaleString()} characters in · {output.length.toLocaleString()} out
          </span>
          <span>UTF-8 safe · URL-safe Base64 accepted · Processed locally.</span>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
