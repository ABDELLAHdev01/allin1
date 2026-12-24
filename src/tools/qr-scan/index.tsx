import { useEffect, useRef, useState } from 'react'
import { Check, Copy, FileImage, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'
import { loadImage } from '../../lib/imageTools'

type Phase = 'idle' | 'busy' | 'ready' | 'error'

const UNSUPPORTED_MESSAGE = 'Your browser does not support QR scanning yet — try Chrome or Edge.'
const NO_CODE_MESSAGE = 'No QR code found in that image — try a sharper, larger, or better-lit picture.'

/** Long-edge cap keeps the decode canvas light; QR codes survive far below this size. */
const MAX_DETECT_SIDE = 1600

interface ScanOutcome {
  name: string
  text: string
  codeCount: number
}

function CopyButton({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current)
  }, [])

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      if (timer.current !== null) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard blocked — the text stays selectable in the textarea.
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => void copy()}
      className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-line bg-surface px-2 text-muted transition-colors hover:border-accent hover:text-accent"
    >
      {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
    </button>
  )
}

async function decodeImage(file: File): Promise<ScanOutcome> {
  if (typeof BarcodeDetector === 'undefined') throw new Error(UNSUPPORTED_MESSAGE)
  const image = await loadImage(file)
  const scale = Math.min(1, MAX_DETECT_SIDE / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas 2D context unavailable.')
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  const results = await new BarcodeDetector().detect(canvas)
  const text = results.map((entry) => entry.rawValue).filter((value) => value !== '').join('\n')
  if (text === '') throw new Error(NO_CODE_MESSAGE)
  return { name: file.name, text, codeCount: results.length }
}

export default function QrScanPage() {
  const [supported] = useState<boolean>(() => typeof BarcodeDetector !== 'undefined')
  const [phase, setPhase] = useState<Phase>('idle')
  const [outcome, setOutcome] = useState<ScanOutcome | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const decodeToken = useRef(0)
  const previewUrlRef = useRef<string | null>(null)

  const busy = phase === 'busy'

  function releasePreview(): void {
    if (previewUrlRef.current !== null) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
  }

  useEffect(() => () => releasePreview(), [])

  async function decodeFile(file: File): Promise<void> {
    if (busy) return
    const token = decodeToken.current + 1
    decodeToken.current = token
    releasePreview()
    const url = URL.createObjectURL(file)
    previewUrlRef.current = url
    setPreviewUrl(url)
    setPhase('busy')
    setOutcome(null)
    setErrorMessage('')
    try {
      const result = await decodeImage(file)
      if (decodeToken.current !== token) return
      setOutcome(result)
      setPhase('ready')
    } catch (error) {
      if (decodeToken.current !== token) return
      setErrorMessage(error instanceof Error ? error.message : 'That image could not be scanned.')
      setPhase('error')
    }
  }

  const decodeRef = useRef(decodeFile)
  decodeRef.current = decodeFile

  useEffect(() => {
    function handlePaste(event: ClipboardEvent): void {
      const pasted = Array.from(event.clipboardData?.files ?? []).find((file) => file.type.startsWith('image/'))
      if (pasted !== undefined) void decodeRef.current(pasted)
    }
    document.addEventListener('paste', handlePaste)
    return () => document.removeEventListener('paste', handlePaste)
  }, [])

  function reset(): void {
    if (busy) return
    decodeToken.current += 1
    releasePreview()
    setPreviewUrl('')
    setOutcome(null)
    setErrorMessage('')
    setPhase('idle')
  }

  function handleReject(message: string): void {
    if (busy) return
    setErrorMessage(message)
    setPhase('error')
  }

  return (
    <ToolLayout slug="qr-scan" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          title="Drop an image with a QR code"
          hint="or paste from clipboard · scanned locally"
          onSelect={(files) => {
            const file = files[0]
            if (file !== undefined) void decodeFile(file)
          }}
          onError={handleReject}
        />

        {previewUrl !== '' ? (
          <div className="mt-4 flex justify-center rounded-[12px] bg-soft p-3">
            <img
              src={previewUrl}
              alt="Scanned image preview"
              className="h-auto max-h-[200px] w-auto max-w-full rounded-[10px] border border-line"
            />
          </div>
        ) : null}

        {outcome !== null ? (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <span className="text-sm font-semibold">Decoded text</span>
              <CopyButton label="Copy decoded text" value={outcome.text} />
            </div>
            <textarea
              readOnly
              data-text-output=""
              aria-label="Decoded text"
              value={outcome.text}
              spellCheck={false}
              className="min-h-[88px] w-full resize-y rounded-[12px] border border-line bg-soft p-4 font-mono text-xs leading-relaxed outline-none"
            />
          </div>
        ) : null}

        <div data-result="" aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
          {!supported ? (
            <span role="alert" className="text-danger">
              {UNSUPPORTED_MESSAGE}
            </span>
          ) : phase === 'busy' ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" />
              Scanning image…
            </span>
          ) : phase === 'error' ? (
            <span role="alert" className="text-danger">
              {errorMessage}
            </span>
          ) : phase === 'ready' && outcome !== null ? (
            <span className="font-semibold text-[var(--green)]">
              Decoded {outcome.codeCount === 1 ? '1 code' : `${outcome.codeCount} codes`} from {outcome.name} — copy the text above.
            </span>
          ) : (
            <span className="text-muted">Codes are decoded locally in your browser — images never leave your device.</span>
          )}
        </div>

        {phase !== 'idle' ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
              <RotateCcw size={15} aria-hidden="true" /> Reset
            </button>
          </div>
        ) : null}

        <p className="mt-3 flex items-center gap-2 text-xs text-muted">
          <FileImage size={14} aria-hidden="true" />
          Supports QR codes and most 1D/2D barcodes — decoding runs on your device, nothing is uploaded.
        </p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
