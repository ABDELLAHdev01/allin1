import { useEffect, useRef, useState } from 'react'
import { Loader2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'
import { canvasToBlob, loadImage } from '../../lib/imageTools'

type OutputFormat = 'png' | 'jpeg' | 'webp' | 'avif'
type QualityLevel = '90' | '80' | '70' | '50'

const FORMATS: { value: OutputFormat; label: string; mime: string; extension: string }[] = [
  { value: 'png', label: 'PNG', mime: 'image/png', extension: 'png' },
  { value: 'jpeg', label: 'JPEG', mime: 'image/jpeg', extension: 'jpg' },
  { value: 'webp', label: 'WebP', mime: 'image/webp', extension: 'webp' },
  { value: 'avif', label: 'AVIF', mime: 'image/avif', extension: 'avif' },
]

const QUALITY_LEVELS: { value: QualityLevel; label: string }[] = [
  { value: '90', label: '90' },
  { value: '80', label: '80' },
  { value: '70', label: '70' },
  { value: '50', label: '50' },
]

function sourceLabel(file: File): string {
  const byMime = FORMATS.find((entry) => entry.mime === file.type.toLowerCase())
  if (byMime !== undefined) return byMime.label
  const dot = file.name.lastIndexOf('.')
  if (dot > 0) return file.name.slice(dot + 1).toUpperCase()
  return 'Image'
}

export default function ImageConverterPage() {
  const [format, setFormat] = useState<OutputFormat>('png')
  const [quality, setQuality] = useState<QualityLevel>('90')
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [result, setResult] = useState<{ size: number; label: string } | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const previewUrlRef = useRef('')

  const spec = FORMATS.find((entry) => entry.value === format) ?? FORMATS[0]
  const isLossless = spec.value === 'png'

  useEffect(
    () => () => {
      if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
    },
    [],
  )

  function selectFile(incoming: File[]) {
    const picked = incoming[0]
    if (picked === undefined) return
    if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
    const url = URL.createObjectURL(picked)
    previewUrlRef.current = url
    setPreviewUrl(url)
    setFile(picked)
    setResult(null)
    setError('')
  }

  function reset() {
    if (previewUrlRef.current !== '') URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = ''
    setPreviewUrl('')
    setFile(null)
    setResult(null)
    setError('')
  }

  async function convertAndDownload() {
    if (busy || file === null) return
    setBusy(true)
    setResult(null)
    setError('')
    try {
      const image = await loadImage(file)
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('Canvas is unavailable in this browser.')
      if (spec.value === 'jpeg') {
        // JPEG has no alpha channel — flatten onto white instead of rendering black.
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, canvas.width, canvas.height)
      }
      context.drawImage(image, 0, 0)
      const blob = await canvasToBlob(canvas, spec.mime, isLossless ? undefined : Number(quality) / 100)
      if (blob.type !== spec.mime) {
        if (spec.value === 'avif') throw new Error('Your browser cannot encode AVIF — try WebP.')
        throw new Error(`${spec.label} export is not supported by this browser.`)
      }
      const name = `${baseName(file.name)}.${spec.extension}`
      downloadBlob(blob, name)
      setResult({ size: blob.size, label: spec.label })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Conversion failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="image-converter" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept="image/*" title="Drop an image here" hint="PNG · JPG · WebP · AVIF" onSelect={selectFile} />

        {file === null ? (
          <div className="mt-4 rounded-[12px] border border-line bg-soft p-8 text-center">
            <p className="text-sm font-semibold">No image selected</p>
            <p className="mt-1 text-xs text-muted">Drop a PNG, JPG, WebP or AVIF file above to get started.</p>
          </div>
        ) : (
          <>
            <div className="mt-4 flex items-center gap-3 rounded-[12px] border border-line bg-soft p-3">
              <img
                src={previewUrl}
                alt={file.name}
                className="size-12 shrink-0 rounded-[8px] border border-line object-cover"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{file.name}</span>
                <span className="mt-0.5 block text-xs text-muted">
                  {sourceLabel(file)} · {formatBytes(file.size)}
                </span>
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <SegmentedControl
                label="Convert to"
                value={format}
                onChange={setFormat}
                options={FORMATS.map((entry) => ({ value: entry.value, label: entry.label }))}
              />
              {isLossless ? (
                <p className="text-xs text-muted">PNG is lossless — the quality options apply to JPEG, WebP and AVIF only.</p>
              ) : (
                <SegmentedControl label="Quality" value={quality} onChange={setQuality} options={QUALITY_LEVELS} />
              )}
            </div>

            {error !== '' ? (
              <p role="alert" className="mt-4 text-sm font-semibold text-danger">
                {error}
              </p>
            ) : null}
            {result !== null ? (
              <p data-result className="mt-4 text-sm">
                <span className="text-muted">Converted size · </span>
                <span className="font-semibold">
                  {formatBytes(result.size)} {result.label}
                </span>
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => void convertAndDownload()} disabled={busy} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
                {busy ? 'Converting…' : 'Convert & download'}
              </button>
              <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
                Reset
              </button>
            </div>
          </>
        )}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
