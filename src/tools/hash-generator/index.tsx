import { useEffect, useRef, useState } from 'react'
import { Check, Copy, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

const ALGORITHMS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const

type HashAlgorithm = (typeof ALGORITHMS)[number]

interface HashEntry {
  algorithm: HashAlgorithm
  hex: string
}

const COPY_RESET_MS = 1500

/** crypto.subtle only exists in secure contexts (HTTPS or localhost); it is undefined elsewhere. */
function getSubtle(): SubtleCrypto | undefined {
  if (typeof window === 'undefined') return undefined
  return window.crypto.subtle
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export default function HashGeneratorPage() {
  const [text, setText] = useState('')
  const [uppercase, setUppercase] = useState(false)
  const [hashes, setHashes] = useState<HashEntry[] | null>(null)
  const [secureContextMissing, setSecureContextMissing] = useState(false)
  const [hashFailed, setHashFailed] = useState(false)
  const [copiedAlgorithm, setCopiedAlgorithm] = useState<HashAlgorithm | null>(null)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    const subtle = getSubtle()
    if (subtle === undefined) {
      setSecureContextMissing(true)
      return
    }
    let cancelled = false
    const encoded = new TextEncoder().encode(text)
    void Promise.all(
      ALGORITHMS.map(async (algorithm) => ({
        algorithm,
        hex: toHex(new Uint8Array(await subtle.digest(algorithm, encoded))),
      })),
    ).then(
      (entries) => {
        if (cancelled) return
        setHashFailed(false)
        setHashes(entries)
      },
      () => {
        if (cancelled) return
        setHashFailed(true)
      },
    )
    return () => {
      cancelled = true
    }
  }, [text])

  async function copyHash(algorithm: HashAlgorithm, hex: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(hex)
      setCopiedAlgorithm(algorithm)
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopiedAlgorithm(null), COPY_RESET_MS)
    } catch {
      // Clipboard blocked; ignore.
    }
  }

  function displayHex(entry: HashEntry): string {
    return uppercase ? entry.hex.toUpperCase() : entry.hex
  }

  const sha256Entry = hashes !== null ? hashes.find((entry) => entry.algorithm === 'SHA-256') : undefined

  return (
    <ToolLayout slug="hash-generator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={6}
            spellCheck={false}
            placeholder="Type or paste text — the digests update on every keystroke."
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
          />
        </label>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm font-medium text-muted">
            <input type="checkbox" checked={uppercase} onChange={(event) => setUppercase(event.target.checked)} className="h-4 w-4" />
            Uppercase hex
          </label>
          <button type="button" onClick={() => setText('')} disabled={text === ''} className={`${secondaryButton} ml-auto`}>
            <RotateCcw size={15} aria-hidden="true" /> Clear text
          </button>
        </div>

        <p className="mt-2 text-xs text-muted">
          SHA-1 is shown for legacy checks only — prefer SHA-256 or SHA-512 for integrity verification.
        </p>

        <div data-result className="mt-4">
          {secureContextMissing ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              Secure context required — hashing needs HTTPS or localhost.
            </p>
          ) : hashFailed ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              Hashing failed — try reloading the page.
            </p>
          ) : hashes === null ? (
            <p className="rounded-[12px] border border-line bg-soft px-4 py-3 text-sm text-muted">Hashing…</p>
          ) : (
            <>
              <p className="font-mono text-sm font-semibold text-accent">
                SHA-256 · {sha256Entry !== undefined ? displayHex(sha256Entry).slice(0, 8) : ''}…
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {hashes.map((entry) => {
                  const hex = displayHex(entry)
                  const copied = copiedAlgorithm === entry.algorithm
                  return (
                    <div key={entry.algorithm} className="rounded-[12px] border border-line bg-soft p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-ink">{entry.algorithm}</span>
                        <button
                          type="button"
                          onClick={() => void copyHash(entry.algorithm, hex)}
                          aria-label={`Copy ${entry.algorithm} hash`}
                          className={`grid size-9 shrink-0 place-items-center rounded-[8px] border transition-colors ${
                            copied ? 'border-accent text-accent' : 'border-line bg-surface text-muted hover:border-accent hover:text-accent'
                          }`}
                        >
                          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                        </button>
                      </div>
                      <p className="mt-1.5 break-all font-mono text-xs leading-relaxed text-ink">{hex}</p>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>

        <p className="mt-4 text-xs text-muted">Everything runs locally in your browser — nothing is sent or stored.</p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
