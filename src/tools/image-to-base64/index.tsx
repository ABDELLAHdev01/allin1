import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'
import { canvasToBlob, drawToCanvas, loadImage } from '../../lib/imageTools'
import { formatBytes } from '../../lib/files'

type OutputMode = 'original' | 'max512'

type Phase = 'empty' | 'loading' | 'encoding' | 'ready' | 'error'

interface SourceFile {
  file: File
  image: HTMLImageElement
  bytes: number
  width: number
  height: number
}

interface EncodedImage {
  uri: string
  base64: string
  mime: string
  bytes: number
  width: number
  height: number
}

const OUTPUT_OPTIONS: { value: OutputMode; label: string }[] = [
  { value: 'original', label: 'Original' },
  { value: 'max512', label: 'Max 512px' },
]

function readAsDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result
      if (typeof result === 'string') resolve(result)
      else reject(new Error('Could not encode this image.'))
    }
    reader.onerror = () => reject(new Error('Could not encode this image.'))
    reader.readAsDataURL(blob)
  })
}

/** Everything after the first comma is the raw Base64 payload. */
function rawBase64(uri: string): string {
  const comma = uri.indexOf(',')
  return comma === -1 ? '' : uri.slice(comma + 1)
}

function mimeFromUri(uri: string): string {
  const semi = uri.indexOf(';')
  return uri.startsWith('data:') && semi > 5 ? uri.slice(5, semi) : 'image/png'
}

async function encodeImage(source: SourceFile, mode: OutputMode): Promise<EncodedImage> {
  if (mode === 'max512') {
    const scale = Math.min(1, 512 / Math.max(source.width, source.height))
    const canvas = drawToCanvas(source.image, source.width * scale, source.height * scale)
    const blob = await canvasToBlob(canvas, 'image/png')
    const uri = await readAsDataURL(blob)
    return { uri, base64: rawBase64(uri), mime: 'image/png', bytes: uri.length, width: canvas.width, height: canvas.height }
  }
  const uri = await readAsDataURL(source.file)
  return { uri, base64: rawBase64(uri), mime: mimeFromUri(uri), bytes: uri.length, width: source.width, height: source.height }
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

export default function ImageToBase64Page() {
  const [source, setSource] = useState<SourceFile | null>(null)
  const [mode, setMode] = useState<OutputMode>('original')
  const [encoded, setEncoded] = useState<EncodedImage | null>(null)
  const [phase, setPhase] = useState<Phase>('empty')
  const [errorMessage, setErrorMessage] = useState('')
  const loadToken = useRef(0)
  const encodeToken = useRef(0)

  useEffect(() => {
    if (source === null) return
    const token = encodeToken.current + 1
    encodeToken.current = token
    setPhase('encoding')
    encodeImage(source, mode)
      .then((result) => {
        if (encodeToken.current !== token) return
        setEncoded(result)
        setPhase('ready')
      })
      .catch((error: unknown) => {
        if (encodeToken.current !== token) return
        setErrorMessage(error instanceof Error ? error.message : 'Could not encode this image.')
        setPhase('error')
      })
  }, [source, mode])

  async function loadFile(files: File[]): Promise<void> {
    const file = files[0]
    if (file === undefined) return
    const token = loadToken.current + 1
    loadToken.current = token
    setPhase('loading')
    try {
      const image = await loadImage(file)
      if (loadToken.current !== token) return
      setSource({ file, image, bytes: file.size, width: image.naturalWidth, height: image.naturalHeight })
      setPhase('encoding')
    } catch (error) {
      if (loadToken.current !== token) return
      setErrorMessage(error instanceof Error ? error.message : 'That image could not be loaded.')
      setPhase('error')
    }
  }

  function reset(): void {
    loadToken.current += 1
    encodeToken.current += 1
    setSource(null)
    setMode('original')
    setEncoded(null)
    setPhase('empty')
    setErrorMessage('')
  }

  return (
    <ToolLayout slug="image-to-base64" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          title="Drop an image here"
          hint="JPG, PNG, WebP and more"
          onSelect={(files) => void loadFile(files)}
        />

        {source !== null ? (
          <>
            <div className="mt-5 w-full sm:max-w-xs">
              <SegmentedControl label="Output size" value={mode} onChange={setMode} options={OUTPUT_OPTIONS} />
            </div>

            {encoded !== null ? (
              <>
                <div className="mt-4 flex justify-center rounded-[12px] bg-soft p-3">
                  <img
                    src={encoded.uri}
                    alt="Encoded image preview"
                    className="h-auto max-h-[220px] w-auto max-w-full rounded-[10px] border border-line"
                  />
                </div>
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold">Data URI</span>
                    <CopyButton label="Copy Data URI" value={encoded.uri} />
                  </div>
                  <textarea
                    readOnly
                    value={encoded.uri}
                    aria-label="Data URI"
                    spellCheck={false}
                    className="min-h-[88px] w-full resize-y rounded-[12px] border border-line bg-soft p-4 font-mono text-xs leading-relaxed outline-none"
                  />
                </div>
                <div className="mt-3">
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold">Base64</span>
                    <CopyButton label="Copy raw base64" value={encoded.base64} />
                  </div>
                  <textarea
                    readOnly
                    value={encoded.base64}
                    aria-label="Base64"
                    spellCheck={false}
                    className="min-h-[88px] w-full resize-y rounded-[12px] border border-line bg-soft p-4 font-mono text-xs leading-relaxed outline-none"
                  />
                </div>
              </>
            ) : null}
          </>
        ) : null}

        <div data-result aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
          {phase === 'empty' ? (
            <span className="text-muted">Drop an image to get its Base64 — nothing leaves your device.</span>
          ) : phase === 'loading' || phase === 'encoding' ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" />
              {phase === 'loading' ? 'Loading image…' : 'Encoding Base64…'}
            </span>
          ) : phase === 'error' ? (
            <span role="alert" className="text-danger">
              {errorMessage}
            </span>
          ) : source !== null && encoded !== null ? (
            <span className="font-semibold text-[var(--green)]">
              Encoded — original {formatBytes(source.bytes)} · encoded {formatBytes(encoded.bytes)} ·{' '}
              {encoded.width}×{encoded.height}px {encoded.mime}
            </span>
          ) : (
            <span className="text-muted">Drop an image to get its Base64 — nothing leaves your device.</span>
          )}
        </div>

        {source !== null ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={reset} className={secondaryButton}>
              <RotateCcw size={15} aria-hidden="true" /> Reset
            </button>
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
