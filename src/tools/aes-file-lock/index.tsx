import { useState } from 'react'
import { FileText, Loader2, Lock, LockOpen, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { downloadBlob, formatBytes } from '../../lib/files'

const MAGIC = 'AIL1'
const MAGIC_BYTES = new TextEncoder().encode(MAGIC)
const SALT_BYTES = 16
const IV_BYTES = 12
const PBKDF2_ITERATIONS = 250_000
const HEADER_BYTES = MAGIC_BYTES.length + SALT_BYTES + IV_BYTES
const BLOB_TYPE = 'application/octet-stream'

const DECRYPT_FAILURE = 'Decryption failed — wrong password or not an encrypted file.'

interface LockResult {
  verb: 'encrypted' | 'decrypted'
  name: string
  size: number
}

/** crypto.subtle only exists in secure contexts (HTTPS or localhost); it is undefined elsewhere. */
function getSubtle(): SubtleCrypto | undefined {
  if (typeof window === 'undefined') return undefined
  return window.crypto.subtle
}

function hasMagic(bytes: Uint8Array): boolean {
  return MAGIC_BYTES.every((byte, index) => bytes[index] === byte)
}

async function deriveKey(subtle: SubtleCrypto, password: string, salt: BufferSource): Promise<CryptoKey> {
  const baseKey = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'])
  return subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

async function encryptFile(subtle: SubtleCrypto, file: File, password: string): Promise<LockResult> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES))
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES))
  const key = await deriveKey(subtle, password, salt)
  const plaintext = new Uint8Array(await file.arrayBuffer())
  const ciphertext = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext))
  const payload = new Blob([MAGIC_BYTES, salt, iv, ciphertext], { type: BLOB_TYPE })
  const name = `${file.name}.enc`
  downloadBlob(payload, name)
  return { verb: 'encrypted', name, size: payload.size }
}

async function decryptFile(subtle: SubtleCrypto, file: File, password: string): Promise<LockResult> {
  const payload = new Uint8Array(await file.arrayBuffer())
  if (payload.length < HEADER_BYTES || !hasMagic(payload)) throw new Error('bad-header')
  let cursor = MAGIC_BYTES.length
  const salt = payload.slice(cursor, cursor + SALT_BYTES)
  cursor += SALT_BYTES
  const iv = payload.slice(cursor, cursor + IV_BYTES)
  cursor += IV_BYTES
  const ciphertext = payload.slice(cursor)
  const key = await deriveKey(subtle, password, salt)
  const plaintext = await subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext)
  const lower = file.name.toLowerCase()
  const name = lower.endsWith('.enc') ? file.name.slice(0, -4) : `${file.name}.dec`
  downloadBlob(new Blob([plaintext], { type: BLOB_TYPE }), name)
  return { verb: 'decrypted', name, size: plaintext.byteLength }
}

export default function AesFileLockPage() {
  const [file, setFile] = useState<File | null>(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busyMode, setBusyMode] = useState<'encrypt' | 'decrypt' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<LockResult | null>(null)

  function handleSelect(files: File[]): void {
    const chosen = files[0]
    if (chosen === undefined) return
    setError(null)
    setResult(null)
    setFile(chosen)
  }

  function reset(): void {
    if (busyMode !== null) return
    setFile(null)
    setPassword('')
    setConfirm('')
    setError(null)
    setResult(null)
  }

  async function run(mode: 'encrypt' | 'decrypt'): Promise<void> {
    if (busyMode !== null) return
    setError(null)
    setResult(null)
    const subtle = getSubtle()
    if (subtle === undefined) {
      setError('Secure context required — file encryption needs HTTPS or localhost.')
      return
    }
    if (file === null) {
      setError(
        mode === 'encrypt'
          ? 'Drop a file first — there is nothing to encrypt yet.'
          : 'Drop a file first — there is nothing to decrypt yet.',
      )
      return
    }
    if (mode === 'encrypt' && password === '') {
      setError('Enter a password first — it is used to derive the encryption key.')
      return
    }
    if (mode === 'encrypt' && password !== confirm) {
      setError('Passwords do not match — retype them before encrypting.')
      return
    }
    setBusyMode(mode)
    try {
      const outcome = mode === 'encrypt' ? await encryptFile(subtle, file, password) : await decryptFile(subtle, file, password)
      setResult(outcome)
    } catch {
      setError(mode === 'encrypt' ? 'Encryption failed — the file could not be read or encrypted.' : DECRYPT_FAILURE)
    } finally {
      setBusyMode(null)
    }
  }

  return (
    <ToolLayout slug="aes-file-lock" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        {/* Empty accept matches any file — a wildcard MIME value fails Dropzone's prefix check on drops. */}
        <Dropzone accept="" title="Drop any file here" hint="Encrypted locally with AES-256-GCM" onSelect={handleSelect} />

        {file !== null ? (
          <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
              <FileText size={16} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{file.name}</span>
              <span className="mt-0.5 block text-xs text-muted">{formatBytes(file.size)}</span>
            </span>
          </div>
        ) : null}

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Password</span>
            <input
              type="password"
              aria-label="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Confirm password</span>
            <input
              type="password"
              aria-label="Confirm password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              autoComplete="new-password"
              className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void run('encrypt')} disabled={busyMode !== null} className={primaryButton}>
            {busyMode === 'encrypt' ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Lock size={15} aria-hidden="true" />}
            {busyMode === 'encrypt' ? 'Encrypting…' : 'Encrypt & download'}
          </button>
          <button type="button" onClick={() => void run('decrypt')} disabled={busyMode !== null} className={primaryButton}>
            {busyMode === 'decrypt' ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <LockOpen size={15} aria-hidden="true" />}
            {busyMode === 'decrypt' ? 'Decrypting…' : 'Decrypt & download'}
          </button>
          <button type="button" onClick={reset} disabled={busyMode !== null} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">
          Key derivation: PBKDF2-SHA-256 · 250,000 iterations · random 16-byte salt and 12-byte IV per file.
        </p>

        <div data-result="" className="mt-4">
          {error !== null ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : result !== null ? (
            <p role="status" className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
              {result.verb === 'encrypted' ? 'Encrypted' : 'Decrypted'} — {result.name} · {formatBytes(result.size)}
            </p>
          ) : (
            <p className="text-xs text-muted">Files are encrypted in your browser with AES-256-GCM — nothing is uploaded.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
