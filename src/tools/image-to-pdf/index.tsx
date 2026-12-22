import { useEffect, useRef, useState } from 'react'
import { jsPDF } from 'jspdf'
import { ChevronDown, ChevronUp, Loader2, Trash2, X } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { formatBytes } from '../../lib/files'

type PageSize = 'a4' | 'letter' | 'fit'
type Orientation = 'portrait' | 'landscape'
type Margin = 'none' | 'small' | 'medium'

const MARGIN_PT: Record<Margin, number> = { none: 0, small: 18, medium: 36 }
const PAGE_SIZES: Record<'a4' | 'letter', [number, number]> = { a4: [595.28, 841.89], letter: [612, 792] }
const MAX_CANVAS_SIDE = 4096

interface QueuedImage {
  id: number
  file: File
  previewUrl: string
}

async function fileToCanvas(file: File): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_CANVAS_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const context = canvas.getContext('2d')
  if (context === null) {
    bitmap.close()
    throw new Error('Canvas is unavailable in this browser.')
  }
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas
}

function pageDimensions(
  canvas: HTMLCanvasElement,
  size: PageSize,
  orientation: Orientation,
): [number, number] {
  if (size === 'fit') return [canvas.width, canvas.height]
  const [shortSide, longSide] = PAGE_SIZES[size]
  return orientation === 'landscape' ? [longSide, shortSide] : [shortSide, longSide]
}

function FileRow({
  item,
  index,
  count,
  onMove,
  onRemove,
}: {
  item: QueuedImage
  index: number
  count: number
  onMove: (id: number, direction: -1 | 1) => void
  onRemove: (id: number) => void
}) {
  return (
    <li className="flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
      <img src={item.previewUrl} alt="" className="size-10 shrink-0 rounded-[8px] border border-line object-cover" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{item.file.name}</span>
        <span className="mt-0.5 block text-xs text-muted">
          Page {index + 1} · {formatBytes(item.file.size)}
        </span>
      </span>
      <button
        type="button"
        onClick={() => onMove(item.id, -1)}
        disabled={index === 0}
        aria-label={`Move ${item.file.name} up`}
        className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronUp size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onMove(item.id, 1)}
        disabled={index === count - 1}
        aria-label={`Move ${item.file.name} down`}
        className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronDown size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onRemove(item.id)}
        aria-label={`Remove page ${item.file.name}`}
        className="grid size-9 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-danger hover:text-danger"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </li>
  )
}

export default function ImageToPdfPage() {
  const [pageSize, setPageSize] = useState<PageSize>('a4')
  const [orientation, setOrientation] = useState<Orientation>('portrait')
  const [margin, setMargin] = useState<Margin>('small')
  const [files, setFiles] = useState<QueuedImage[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const nextId = useRef(1)
  const filesRef = useRef<QueuedImage[]>([])
  filesRef.current = files

  useEffect(
    () => () => {
      for (const item of filesRef.current) URL.revokeObjectURL(item.previewUrl)
    },
    [],
  )

  function addFiles(incoming: File[]) {
    const created: QueuedImage[] = incoming.map((file) => {
      const id = nextId.current
      nextId.current += 1
      return { id, file, previewUrl: URL.createObjectURL(file) }
    })
    setFiles((current) => [...current, ...created])
    setError(null)
    setSuccess(null)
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
    setError(null)
    setSuccess(null)
  }

  function moveFile(id: number, direction: -1 | 1) {
    setFiles((current) => {
      const index = current.findIndex((item) => item.id === id)
      const target = index + direction
      if (index < 0 || target < 0 || target >= current.length) return current
      const next = [...current]
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  async function buildPdf() {
    const queue = filesRef.current
    if (busy || queue.length === 0) return
    setBusy(true)
    setError(null)
    setSuccess(null)
    try {
      let pdf: jsPDF | null = null
      for (const item of queue) {
        const canvas = await fileToCanvas(item.file)
        const [pageWidth, pageHeight] = pageDimensions(canvas, pageSize, orientation)
        const pageOrientation = pageWidth > pageHeight ? 'landscape' : 'portrait'
        if (pdf === null) {
          pdf = new jsPDF({ orientation: pageOrientation, unit: 'pt', format: [pageWidth, pageHeight] })
        } else {
          pdf.addPage([pageWidth, pageHeight], pageOrientation)
        }
        const pageMargin = MARGIN_PT[margin]
        const availableWidth = Math.max(pageWidth - pageMargin * 2, 1)
        const availableHeight = Math.max(pageHeight - pageMargin * 2, 1)
        const scale = Math.min(availableWidth / canvas.width, availableHeight / canvas.height)
        const drawWidth = canvas.width * scale
        const drawHeight = canvas.height * scale
        const isPng = item.file.type === 'image/png'
        pdf.addImage(
          canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.92),
          isPng ? 'PNG' : 'JPEG',
          (pageWidth - drawWidth) / 2,
          (pageHeight - drawHeight) / 2,
          drawWidth,
          drawHeight,
        )
      }
      if (pdf === null) throw new Error('No images queued.')
      pdf.save('allin1place-images.pdf')
      setSuccess(`PDF created — ${queue.length} ${queue.length === 1 ? 'page' : 'pages'}. Check your downloads.`)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'PDF creation failed.'
      setError(message.startsWith('The source image') ? `${message} Remove the affected page and try again.` : message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="image-to-pdf" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept="image/*" multiple title="Drop images here" hint="JPG · PNG · WebP — one page each" onSelect={addFiles} />

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <SegmentedControl
            label="Page size"
            value={pageSize}
            onChange={setPageSize}
            options={[
              { value: 'a4', label: 'A4' },
              { value: 'letter', label: 'Letter' },
              { value: 'fit', label: 'Fit to image' },
            ]}
          />
          <SegmentedControl
            label="Orientation"
            value={orientation}
            onChange={setOrientation}
            options={[
              { value: 'portrait' as const, label: 'Portrait', disabled: pageSize === 'fit' },
              { value: 'landscape' as const, label: 'Landscape', disabled: pageSize === 'fit' },
            ]}
          />
          <SegmentedControl
            label="Margin"
            value={margin}
            onChange={setMargin}
            options={[
              { value: 'none' as const, label: 'None' },
              { value: 'small' as const, label: 'Small' },
              { value: 'medium' as const, label: 'Medium' },
            ]}
          />
        </div>
        {pageSize === 'fit' ? <p className="mt-3 text-xs text-muted">Fit to image sizes every page to its picture, so orientation is ignored.</p> : null}

        {files.length > 0 ? (
          <>
            <ul className="mt-4 space-y-2">
              {files.map((item, index) => (
                <FileRow key={item.id} item={item} index={index} count={files.length} onMove={moveFile} onRemove={removeFile} />
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={buildPdf} disabled={busy} className={primaryButton}>
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
                {busy ? 'Building PDF…' : 'Create PDF'}
              </button>
              <button
                type="button"
                onClick={clearAll}
                disabled={busy}
                className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
              >
                <Trash2 size={15} aria-hidden="true" /> Clear all
              </button>
            </div>
          </>
        ) : null}

        {error !== null ? (
          <p role="alert" className="mt-3 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}
        {success !== null ? (
          <p className="mt-3 rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
            {success}
          </p>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
