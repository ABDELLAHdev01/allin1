import { useEffect, useRef, useState } from 'react'
import { Check, Loader2, TriangleAlert, X } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type OutputFormat = 'png' | 'jpeg' | 'webp' | 'avif'

const FORMATS: { value: OutputFormat; label: string; mime: string; extension: string }[] = [
  { value: 'png', label: 'PNG', mime: 'image/png', extension: 'png' },
  { value: 'jpeg', label: 'JPG', mime: 'image/jpeg', extension: 'jpg' },
  { value: 'webp', label: 'WebP', mime: 'image/webp', extension: 'webp' },
  { value: 'avif', label: 'AVIF', mime: 'image/avif', extension: 'avif' },
]

interface QueuedFile {
  id: number
  file: File
  previewUrl: string
  status: 'queued' | 'converting' | 'done' | 'failed'
  outputName?: string
  outputUrl?: string
  outputSize?: number
  error?: string
}

const encodeSupportCache = new Map<string, Promise<boolean>>()

/** Some canvas targets (notably AVIF) are missing in several browsers — probe once per mime type. */
function canvasEncodes(mime: string): Promise<boolean> {
  let probe = encodeSupportCache.get(mime)
  if (probe === undefined) {
    probe = new Promise<boolean>((resolve) => {
      const canvas = document.createElement('canvas')
      canvas.width = 1
      canvas.height = 1
      canvas.toBlob((blob) => resolve(blob !== null && blob.size > 0 && blob.type === mime), mime, 0.8)
    })
    encodeSupportCache.set(mime, probe)
  }
  return probe
}

async function convertFile(
  item: QueuedFile,
  spec: { value: OutputFormat; label: string; mime: string; extension: string },
  quality: number | undefined,
): Promise<{ blob: Blob; name: string }> {
  const bitmap = await createImageBitmap(item.file)
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const context = canvas.getContext('2d')
  if (context === null) {
    bitmap.close()
    throw new Error('Canvas is unavailable in this browser.')
  }
  if (spec.value === 'jpeg') {
    // JPEG has no alpha channel — flatten onto white instead of rendering black.
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, canvas.width, canvas.height)
  }
  context.drawImage(bitmap, 0, 0)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, spec.mime, quality))
  if (blob === null || blob.size === 0) {
    throw new Error(`${spec.label} export failed in this browser — try PNG, JPG or WebP.`)
  }
  if (blob.type !== spec.mime) {
    throw new Error(`${spec.label} export is not supported by this browser — try PNG, JPG or WebP.`)
  }
  return { blob, name: `${baseName(item.file.name)}.${spec.extension}` }
}

function FileRow({ item, onRemove }: { item: QueuedFile; onRemove: (id: number) => void }) {
  return (
    <li className="flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
      <img src={item.previewUrl} alt="" className="size-10 shrink-0 rounded-[8px] border border-line object-cover" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{item.file.name}</span>
        <span className="mt-0.5 block text-xs text-muted">
          {formatBytes(item.file.size)}
          {item.status === 'done' && item.outputSize !== undefined ? (
            <> → <span className="font-semibold text-[var(--green)]">{formatBytes(item.outputSize)}</span></>
          ) : null}
          {item.error !== undefined ? <span className="text-danger"> · {item.error}</span> : null}
        </span>
      </span>
      {item.status === 'converting' ? <Loader2 size={16} className="shrink-0 animate-spin text-accent" aria-hidden="true" /> : null}
      {item.status === 'done' ? <Check size={16} className="shrink-0 text-[var(--green)]" aria-hidden="true" /> : null}
      {item.status === 'failed' ? <TriangleAlert size={16} className="shrink-0 text-danger" aria-hidden="true" /> : null}
      <button
        type="button"
        onClick={() => onRemove(item.id)}
        aria-label={`Remove ${item.file.name}`}
        className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-danger hover:text-danger"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </li>
  )
}

export default function WebpToPngPage() {
  const [format, setFormat] = useState<OutputFormat>('png')
  const [quality, setQuality] = useState(0.92)
  const [files, setFiles] = useState<QueuedFile[]>([])
  const [busy, setBusy] = useState(false)
  const [encodeSupport, setEncodeSupport] = useState<boolean | null>(null)
  const nextId = useRef(1)
  const filesRef = useRef<QueuedFile[]>([])
  filesRef.current = files

  const spec = FORMATS.find((entry) => entry.value === format) ?? FORMATS[0]
  const isLossless = spec.value === 'png'

  useEffect(() => {
    let active = true
    setEncodeSupport(null)
    void canvasEncodes(spec.mime).then((supported) => {
      if (active) setEncodeSupport(supported)
    })
    return () => {
      active = false
    }
  }, [spec.mime])

  useEffect(
    () => () => {
      for (const item of filesRef.current) {
        URL.revokeObjectURL(item.previewUrl)
        if (item.outputUrl !== undefined) URL.revokeObjectURL(item.outputUrl)
      }
    },
    [],
  )

  function addFiles(incoming: File[]) {
    const created: QueuedFile[] = incoming.map((file) => {
      const id = nextId.current
      nextId.current += 1
      return { id, file, previewUrl: URL.createObjectURL(file), status: 'queued' }
    })
    setFiles((current) => [...current, ...created])
  }

  function removeFile(id: number) {
    setFiles((current) => {
      const target = current.find((item) => item.id === id)
      if (target !== undefined) {
        URL.revokeObjectURL(target.previewUrl)
        if (target.outputUrl !== undefined) URL.revokeObjectURL(target.outputUrl)
      }
      return current.filter((item) => item.id !== id)
    })
  }

  function clearAll() {
    for (const item of filesRef.current) {
      URL.revokeObjectURL(item.previewUrl)
      if (item.outputUrl !== undefined) URL.revokeObjectURL(item.outputUrl)
    }
    setFiles([])
  }

  async function convertAndDownload() {
    if (busy || files.length === 0 || encodeSupport === false) return
    const queue = filesRef.current
    const queuedIds = new Set(queue.map((item) => item.id))
    setBusy(true)
    setFiles((current) =>
      current.map((item) => {
        if (!queuedIds.has(item.id)) return item
        if (item.outputUrl !== undefined) URL.revokeObjectURL(item.outputUrl)
        return { ...item, status: 'converting', outputName: undefined, outputUrl: undefined, outputSize: undefined, error: undefined }
      }),
    )
    let completed = 0
    for (const item of queue) {
      try {
        const { blob, name } = await convertFile(item, spec, isLossless ? undefined : quality)
        completed += 1
        const outputUrl = URL.createObjectURL(blob)
        setFiles((current) =>
          current.map((entry) =>
            entry.id === item.id ? { ...entry, status: 'done', outputName: name, outputUrl, outputSize: blob.size } : entry,
          ),
        )
        window.setTimeout(() => downloadBlob(blob, name), (completed - 1) * 350)
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Conversion failed.'
        setFiles((current) =>
          current.map((entry) => (entry.id === item.id ? { ...entry, status: 'failed', error: message } : entry)),
        )
      }
    }
    setBusy(false)
  }

  return (
    <ToolLayout slug="webp-to-png" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept="image/*" multiple title="Drop images here" hint="PNG · JPG · WebP · AVIF" onSelect={addFiles} />

        <div className="mt-5 space-y-4">
          <SegmentedControl
            label="Convert to"
            value={format}
            onChange={setFormat}
            options={FORMATS.map((entry) => ({ value: entry.value, label: entry.label }))}
          />
          {isLossless ? (
            <p className="text-xs text-muted">PNG is always lossless — the quality slider only applies to JPG, WebP and AVIF.</p>
          ) : (
            <div>
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Quality</span>
                <span className="text-accent">{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={quality}
                onChange={(event) => setQuality(Number(event.target.value))}
                className="mt-1.5 w-full accent-accent"
                aria-label="Conversion quality"
              />
            </div>
          )}
          {encodeSupport === false ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              This browser cannot encode {spec.label}. Pick PNG, JPG or WebP instead.
            </p>
          ) : null}
        </div>

        {files.length > 0 ? (
          <>
            <ul className="mt-4 space-y-2">
              {files.map((item) => (
                <FileRow key={item.id} item={item} onRemove={removeFile} />
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={convertAndDownload} disabled={busy || encodeSupport === false} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
                {busy ? 'Converting…' : 'Convert & Download'}
              </button>
              <button type="button" onClick={clearAll} disabled={busy} className={secondaryButton}>
                Clear all
              </button>
            </div>
          </>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
