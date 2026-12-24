import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, Loader2, RefreshCw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { canvasToBlob, loadImage } from '../../lib/imageTools'

type OutputFormat = 'auto' | 'png' | 'jpeg'
type QualityLevel = 'high' | 'balanced' | 'small'
type CleanMime = 'image/png' | 'image/jpeg'

const FORMAT_OPTIONS: { value: OutputFormat; label: string }[] = [
  { value: 'auto', label: 'Same as input' },
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPEG' },
]

const QUALITY_OPTIONS: { value: QualityLevel; label: string }[] = [
  { value: 'high', label: 'High' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'small', label: 'Small' },
]

const QUALITY_VALUES: Record<QualityLevel, number> = { high: 0.92, balanced: 0.82, small: 0.7 }

function resolveMime(sourceType: string, format: OutputFormat): CleanMime {
  if (format === 'png') return 'image/png'
  if (format === 'jpeg') return 'image/jpeg'
  const type = sourceType.toLowerCase()
  // Canvas re-encoding is only dependable for these; anything else falls back to PNG.
  return type === 'image/png' || type === 'image/jpeg' ? type : 'image/png'
}

function extensionFor(mime: CleanMime): string {
  return mime === 'image/jpeg' ? 'jpg' : 'png'
}

export default function ExifStripperPage() {
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [natural, setNatural] = useState({ width: 0, height: 0 })
  const [format, setFormat] = useState<OutputFormat>('auto')
  const [quality, setQuality] = useState<QualityLevel>('high')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [savedSize, setSavedSize] = useState<number | null>(null)
  const imageRef = useRef<HTMLImageElement | null>(null)
  const previewUrlRef = useRef('')
  const requestTokenRef = useRef(0)

  useEffect(
    () => () => {
      if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
    },
    [],
  )

  async function handleSelect(incoming: File[]) {
    const next = incoming[0]
    if (next === undefined) return
    requestTokenRef.current += 1
    const token = requestTokenRef.current
    setError('')
    try {
      const decoded = await loadImage(next)
      if (requestTokenRef.current !== token) return
      const url = URL.createObjectURL(next)
      if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = url
      imageRef.current = decoded
      setFile(next)
      setPreviewUrl(url)
      setNatural({ width: decoded.naturalWidth, height: decoded.naturalHeight })
      setSavedSize(null)
    } catch (loadError) {
      if (requestTokenRef.current !== token) return
      if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = ''
      imageRef.current = null
      setFile(null)
      setPreviewUrl('')
      setNatural({ width: 0, height: 0 })
      setSavedSize(null)
      setError(loadError instanceof Error ? loadError.message : 'Could not decode this image.')
    }
  }

  function reset() {
    requestTokenRef.current += 1
    if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = ''
    imageRef.current = null
    setFile(null)
    setPreviewUrl('')
    setNatural({ width: 0, height: 0 })
    setSavedSize(null)
    setBusy(false)
    setError('')
  }

  async function cleanAndDownload() {
    const image = imageRef.current
    if (file === null || image === null || busy) return
    const token = requestTokenRef.current
    setBusy(true)
    try {
      const mime = resolveMime(file.type, format)
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('Canvas export failed.')
      if (mime === 'image/jpeg') {
        // JPEG has no alpha channel — flatten onto white instead of rendering black.
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, canvas.width, canvas.height)
      }
      context.drawImage(image, 0, 0)
      const blob = await canvasToBlob(canvas, mime, mime === 'image/jpeg' ? QUALITY_VALUES[quality] : undefined)
      if (requestTokenRef.current !== token) return
      downloadBlob(blob, `${baseName(file.name)}-clean.${extensionFor(mime)}`)
      setSavedSize(blob.size)
    } catch (cleanError) {
      if (requestTokenRef.current === token) {
        setError(cleanError instanceof Error ? cleanError.message : 'Could not create the clean copy.')
      }
    } finally {
      if (requestTokenRef.current === token) setBusy(false)
    }
  }

  return (
    <ToolLayout slug="exif-stripper" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept="image/*" title="Drop an image here" hint="JPG, PNG, WebP and more" onSelect={(files) => void handleSelect(files)} />

        {error !== '' ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-danger">
            {error}
          </p>
        ) : null}

        {file !== null && previewUrl !== '' ? (
          <>
            <figure className="mt-4 flex flex-col items-center rounded-[12px] border border-line bg-soft p-4">
              <img src={previewUrl} alt={file.name} className="max-h-[240px] w-auto max-w-full rounded-[8px]" />
              <figcaption className="mt-2 text-xs text-muted">
                {file.name} · {formatBytes(file.size)} · {natural.width} × {natural.height} px
              </figcaption>
            </figure>

            <div className="mt-5 space-y-4">
              <SegmentedControl label="Output format" value={format} onChange={setFormat} options={FORMAT_OPTIONS} />
              {format === 'jpeg' ? <SegmentedControl label="Quality" value={quality} onChange={setQuality} options={QUALITY_OPTIONS} /> : null}
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => void cleanAndDownload()} disabled={busy} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <ArrowDownToLine size={16} aria-hidden="true" />}
                {busy ? 'Cleaning…' : 'Remove metadata & download'}
              </button>
              <button type="button" onClick={reset} className={secondaryButton}>
                <RefreshCw size={15} aria-hidden="true" /> Reset
              </button>
            </div>

            {savedSize !== null ? (
              <div data-result aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
                <p>
                  <span className="font-semibold text-ink">Clean copy saved — metadata cannot survive a re-encode</span>
                  <span className="text-muted"> · {formatBytes(savedSize)}</span>
                </p>
              </div>
            ) : null}

            <p className="mt-4 text-xs leading-relaxed text-muted">
              The image is redrawn pixel-by-pixel onto a blank canvas, so EXIF, GPS coordinates and camera data cannot survive.
            </p>
            <p className="mt-2 text-xs text-muted">Processed locally in your browser — the image never leaves your device.</p>
          </>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
