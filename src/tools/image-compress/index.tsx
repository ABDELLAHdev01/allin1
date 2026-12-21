import { useEffect, useRef, useState } from 'react'
import imageCompression from 'browser-image-compression'
import { ArrowDownToLine, Loader2, X } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type OutputFormat = 'original' | 'image/webp' | 'image/jpeg'

const OUTPUT_OPTIONS: { value: OutputFormat; label: string }[] = [
  { value: 'original', label: 'Original' },
  { value: 'image/webp', label: 'WebP' },
  { value: 'image/jpeg', label: 'JPG' },
]

interface QueuedFile {
  id: number
  file: File
  previewUrl: string
  status: 'queued' | 'working' | 'done' | 'failed'
  result?: { blob: Blob; name: string }
  error?: string
}

function extensionFor(file: File, format: OutputFormat): string {
  if (format === 'image/webp') return 'webp'
  if (format === 'image/jpeg') return 'jpg'
  const match = /\.([a-z0-9]+)$/i.exec(file.name)
  return match !== null ? match[1].toLowerCase() : 'bin'
}

async function compressOne(
  item: QueuedFile,
  format: OutputFormat,
  quality: number,
  maxDimension: number | undefined,
): Promise<{ blob: Blob; name: string }> {
  const blob = await imageCompression(item.file, {
    initialQuality: quality,
    maxWidthOrHeight: maxDimension,
    fileType: format === 'original' ? undefined : format,
    useWebWorker: true,
  })
  return { blob, name: `${baseName(item.file.name)}-compressed.${extensionFor(item.file, format)}` }
}

function FileRow({ item, onRemove }: { item: QueuedFile; onRemove: (id: number) => void }) {
  const saved = item.result === undefined ? 0 : Math.round((1 - item.result.blob.size / item.file.size) * 100)
  return (
    <li className="flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
      <img src={item.previewUrl} alt="" className="size-10 shrink-0 rounded-[8px] border border-line object-cover" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{item.file.name}</span>
        <span className="mt-0.5 block text-xs text-muted">
          {formatBytes(item.file.size)}
          {item.status === 'done' && item.result !== undefined ? (
            <>
              {' '}→ <span className="font-semibold text-[var(--green)]">{formatBytes(item.result.blob.size)}</span>
              {saved >= 1 ? <span className="font-semibold text-[var(--green)]"> · {saved}% smaller</span> : null}
              {saved <= -1 ? <span className="text-danger"> · {saved * -1}% bigger</span> : null}
              {saved === 0 ? ' · no change' : null}
            </>
          ) : null}
          {item.error !== undefined ? <span className="text-danger"> · {item.error}</span> : null}
        </span>
      </span>
      {item.status === 'working' ? <Loader2 size={16} className="shrink-0 animate-spin text-accent" aria-hidden="true" /> : null}
      <button
        type="button"
        disabled={item.status !== 'done' || item.result === undefined}
        onClick={() => {
          if (item.result !== undefined) downloadBlob(item.result.blob, item.result.name)
        }}
        aria-label={`Download compressed ${item.file.name}`}
        className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ArrowDownToLine size={15} aria-hidden="true" />
      </button>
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

export default function ImageCompressorPage() {
  const [format, setFormat] = useState<OutputFormat>('original')
  const [quality, setQuality] = useState(0.75)
  const [maxDimension, setMaxDimension] = useState('')
  const [files, setFiles] = useState<QueuedFile[]>([])
  const [busy, setBusy] = useState(false)
  const nextId = useRef(1)
  const filesRef = useRef<QueuedFile[]>([])
  filesRef.current = files

  const parsedDimension = Number.parseInt(maxDimension, 10)
  const dimensionInvalid = maxDimension.trim() !== '' && (!Number.isFinite(parsedDimension) || parsedDimension < 16)

  useEffect(
    () => () => {
      for (const item of filesRef.current) URL.revokeObjectURL(item.previewUrl)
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
      if (target !== undefined) URL.revokeObjectURL(target.previewUrl)
      return current.filter((item) => item.id !== id)
    })
  }

  function clearAll() {
    for (const item of filesRef.current) URL.revokeObjectURL(item.previewUrl)
    setFiles([])
  }

  async function compressAll() {
    const queue = filesRef.current
    if (busy || queue.length === 0 || dimensionInvalid) return
    const queuedIds = new Set(queue.map((item) => item.id))
    const cap = Number.parseInt(maxDimension, 10)
    const capValue = maxDimension.trim() !== '' && Number.isFinite(cap) ? cap : undefined
    setBusy(true)
    setFiles((current) =>
      current.map((item) => (queuedIds.has(item.id) ? { ...item, status: 'working', result: undefined, error: undefined } : item)),
    )
    for (const item of queue) {
      try {
        const { blob, name } = await compressOne(item, format, quality, capValue)
        setFiles((current) =>
          current.map((entry) => (entry.id === item.id ? { ...entry, status: 'done', result: { blob, name } } : entry)),
        )
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Compression failed.'
        setFiles((current) => current.map((entry) => (entry.id === item.id ? { ...entry, status: 'failed', error: message } : entry)))
      }
    }
    setBusy(false)
  }

  return (
    <ToolLayout slug="image-compress" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept="image/*" multiple title="Drop images here" hint="Queues any common image format" onSelect={addFiles} />

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
              className="mt-2 w-full accent-accent"
              aria-label="Target quality"
            />
          </div>
          <div>
            <label htmlFor="max-dimension" className="mb-1.5 block text-sm font-semibold">
              Max width / height (px)
            </label>
            <input
              id="max-dimension"
              type="number"
              min={16}
              placeholder="No cap"
              value={maxDimension}
              onChange={(event) => setMaxDimension(event.target.value)}
              className="min-h-10 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
            />
            {dimensionInvalid ? <p className="mt-1 text-xs text-danger">Enter a number of 16 or more.</p> : null}
          </div>
          <SegmentedControl
            label="Output format"
            value={format}
            onChange={setFormat}
            options={OUTPUT_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
          />
        </div>
        {format === 'original' ? (
          <p className="mt-3 text-xs text-muted">PNG stays lossless, so savings can be small — convert to WebP or JPG for bigger wins.</p>
        ) : null}

        {files.length > 0 ? (
          <>
            <ul className="mt-4 space-y-2">{files.map((item) => <FileRow key={item.id} item={item} onRemove={removeFile} />)}</ul>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={compressAll} disabled={busy || dimensionInvalid} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
                {busy ? 'Compressing…' : 'Compress all'}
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
