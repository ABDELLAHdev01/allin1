import { useState } from 'react'
import { FileImage, Info, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { formatBytes } from '../../lib/files'

const ACCEPT = 'image/*'
const PNG_CHUNK_LIMIT = 32

interface PngChunkRow {
  index: number
  name: string
  dataBytes: number
}

interface PngInfo {
  width: number
  height: number
  bitDepth: number
  colorType: number
  colorTypeName: string
  chunks: PngChunkRow[]
  chunksTruncated: boolean
}

interface JpegInfo {
  sofMarkerHex: string | null
  precision: number | null
  width: number | null
  height: number | null
  components: number | null
  progressive: boolean
  exifPresent: boolean
}

interface ImageMeta {
  fileName: string
  reportedType: string
  sizeBytes: number
  lastModified: string
  png: PngInfo | null
  jpeg: JpegInfo | null
}

const UNSUPPORTED_MESSAGE = 'Unsupported image format — byte-level inspection covers PNG and JPEG files only.'

const COLOR_TYPE_NAMES: Record<number, string> = {
  0: 'Grayscale',
  2: 'Truecolour (RGB)',
  3: 'Indexed (palette)',
  4: 'Grayscale + alpha',
  6: 'Truecolour + alpha (RGBA)',
}

function isSofMarker(marker: number): boolean {
  return marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc
}

/** Four chunk-type bytes must be ASCII letters, otherwise the stream is malformed. */
function chunkName(view: DataView, offset: number): string {
  let name = ''
  for (let index = 0; index < 4; index += 1) {
    const code = view.getUint8(offset + index)
    if ((code < 65 || code > 90) && (code < 97 || code > 122)) return '?'
    name += String.fromCharCode(code)
  }
  return name
}

function parsePng(view: DataView): PngInfo {
  const width = view.getUint32(16)
  const height = view.getUint32(20)
  const bitDepth = view.getUint8(24)
  const colorType = view.getUint8(25)
  const chunks: PngChunkRow[] = []
  let offset = 8
  while (offset + 12 <= view.byteLength && chunks.length < PNG_CHUNK_LIMIT) {
    const dataBytes = view.getUint32(offset)
    const name = chunkName(view, offset + 4)
    chunks.push({ index: chunks.length + 1, name, dataBytes })
    if (name === 'IEND') break
    if (dataBytes > view.byteLength) break
    offset += 12 + dataBytes
  }
  return {
    width,
    height,
    bitDepth,
    colorType,
    colorTypeName: COLOR_TYPE_NAMES[colorType] ?? `Type ${colorType}`,
    chunks,
    chunksTruncated: chunks.length >= PNG_CHUNK_LIMIT && offset + 12 <= view.byteLength,
  }
}

function parseJpeg(view: DataView): JpegInfo {
  const info: JpegInfo = {
    sofMarkerHex: null,
    precision: null,
    width: null,
    height: null,
    components: null,
    progressive: false,
    exifPresent: false,
  }
  let offset = 2
  while (offset + 4 <= view.byteLength) {
    if (view.getUint8(offset) !== 0xff) break
    const marker = view.getUint8(offset + 1)
    if (marker === 0xd9 || marker === 0xda) break
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2
      continue
    }
    if (isSofMarker(marker)) {
      info.sofMarkerHex = `0x${marker.toString(16).toUpperCase().padStart(2, '0')}`
      info.precision = view.getUint8(offset + 4)
      info.height = view.getUint16(offset + 5)
      info.width = view.getUint16(offset + 7)
      info.components = view.getUint8(offset + 9)
      info.progressive = marker === 0xc2
      break
    }
    const segmentLength = view.getUint16(offset + 2)
    if (marker === 0xe1 && segmentLength >= 4 && offset + 8 <= view.byteLength) {
      const isExif =
        view.getUint8(offset + 4) === 0x45 &&
        view.getUint8(offset + 5) === 0x78 &&
        view.getUint8(offset + 6) === 0x69 &&
        view.getUint8(offset + 7) === 0x66
      if (isExif) info.exifPresent = true
    }
    if (segmentLength < 2) break
    offset += 2 + segmentLength
  }
  return info
}

function inspectImage(file: File, view: DataView): ImageMeta {
  const isPng =
    view.byteLength >= 26 &&
    view.getUint32(0) === 0x89504e47 &&
    view.getUint32(4) === 0x0d0a1a0a
  const isJpeg = view.byteLength >= 4 && view.getUint16(0) === 0xffd8
  if (!isPng && !isJpeg) {
    throw new Error(UNSUPPORTED_MESSAGE)
  }
  return {
    fileName: file.name,
    reportedType: file.type === '' ? '(not reported by the browser)' : file.type,
    sizeBytes: file.size,
    lastModified: new Date(file.lastModified).toLocaleString('en-US'),
    png: isPng ? parsePng(view) : null,
    jpeg: isJpeg ? parseJpeg(view) : null,
  }
}

interface MetaRow {
  label: string
  value: string
}

function metaRows(meta: ImageMeta): MetaRow[] {
  const rows: MetaRow[] = [
    { label: 'File name', value: meta.fileName },
    { label: 'Reported type', value: meta.reportedType },
    { label: 'File size', value: `${formatBytes(meta.sizeBytes)} (${meta.sizeBytes.toLocaleString('en-US')} bytes)` },
    { label: 'Last modified', value: meta.lastModified },
  ]
  if (meta.png !== null) {
    rows.push({
      label: 'Detected format',
      value: `PNG (IHDR ${meta.png.width} × ${meta.png.height}, ${meta.png.bitDepth}-bit, ${meta.png.colorTypeName})`,
    })
  } else if (meta.jpeg !== null) {
    const dims = meta.jpeg.width !== null && meta.jpeg.height !== null ? `${meta.jpeg.width} × ${meta.jpeg.height}` : 'dimensions not found'
    rows.push({ label: 'Detected format', value: `JPEG (${dims})` })
  }
  return rows
}

export default function ImageMetadataViewerPage() {
  const [file, setFile] = useState<File | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [meta, setMeta] = useState<ImageMeta | null>(null)

  function clearOutcomes(): void {
    setError(null)
    setMeta(null)
  }

  function handleSelect(incoming: File[]): void {
    const chosen = incoming[0]
    if (chosen === undefined) return
    clearOutcomes()
    setFile(chosen)
  }

  async function analyze(): Promise<void> {
    if (analyzing || file === null) return
    clearOutcomes()
    setAnalyzing(true)
    try {
      const view = new DataView(await file.arrayBuffer())
      setMeta(inspectImage(file, view))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : UNSUPPORTED_MESSAGE)
      setFile(null)
    } finally {
      setAnalyzing(false)
    }
  }

  function reset(): void {
    if (analyzing) return
    setFile(null)
    clearOutcomes()
  }

  return (
    <ToolLayout slug="image-metadata-viewer" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept={ACCEPT}
          title="Drop an image here"
          hint="Read locally — nothing is uploaded"
          onSelect={handleSelect}
        />

        {file !== null ? (
          <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
              <FileImage size={16} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{file.name}</span>
              <span className="mt-0.5 block text-xs text-muted">{formatBytes(file.size)}</span>
            </span>
          </div>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void analyze()} disabled={file === null || analyzing} className={primaryButton}>
            {analyzing ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Info size={15} aria-hidden="true" />}
            {analyzing ? 'Reading…' : 'Inspect'}
          </button>
          <button type="button" onClick={reset} disabled={analyzing} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" aria-live="polite" className="mt-4">
          {error !== null ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : meta !== null ? (
            <p className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
              Inspected locally · {meta.reportedType} · {formatBytes(meta.sizeBytes)}
            </p>
          ) : (
            <p className="text-sm text-muted">
              Drop an image above and press Inspect — type, dimensions and byte markers are read locally in your browser.
            </p>
          )}
        </div>

        {meta !== null ? (
          <div className="mt-4 max-w-full overflow-auto rounded-[12px] border border-line">
            <table className="w-full border-collapse text-left text-sm">
              <tbody>
                {metaRows(meta).map((row) => (
                  <tr key={row.label} className="border-b border-line last:border-b-0">
                    <th scope="row" className="w-44 px-3 py-2 align-top text-xs font-bold uppercase tracking-wide text-muted">
                      {row.label}
                    </th>
                    <td className="break-all px-3 py-2 font-mono text-xs">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {meta !== null && meta.png !== null ? (
          <div className="mt-4 rounded-[12px] border border-line bg-surface p-4">
            <h2 className="text-sm font-bold">PNG chunks</h2>
            <p className="mt-1 text-xs text-muted">
              Walked {meta.png.chunks.length} chunk{meta.png.chunks.length === 1 ? '' : 's'}
              {meta.png.chunksTruncated ? ` — list capped at ${PNG_CHUNK_LIMIT}` : ''}.
            </p>
            <div className="mt-2 max-h-[260px] overflow-auto rounded-[10px] border border-line">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      #
                    </th>
                    <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      Chunk
                    </th>
                    <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      Data bytes
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {meta.png.chunks.map((chunk) => (
                    <tr key={chunk.index} className="border-t border-line">
                      <td className="px-3 py-1.5 tabular-nums">{chunk.index}</td>
                      <td className="px-3 py-1.5 font-mono text-xs">{chunk.name}</td>
                      <td className="px-3 py-1.5 tabular-nums">{chunk.dataBytes.toLocaleString('en-US')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}

        {meta !== null && meta.jpeg !== null ? (
          <div className="mt-4 rounded-[12px] border border-line bg-surface p-4">
            <h2 className="text-sm font-bold">JPEG start-of-frame</h2>
            <dl className="mt-2 space-y-1 text-xs text-muted">
              <p>
                SOF marker:{' '}
                {meta.jpeg.sofMarkerHex !== null ? (
                  <span className="font-mono text-ink">{meta.jpeg.sofMarkerHex}</span>
                ) : (
                  'not found before scan data'
                )}
              </p>
              <p>
                Dimensions:{' '}
                {meta.jpeg.width !== null && meta.jpeg.height !== null ? (
                  <span className="font-mono text-ink">
                    {meta.jpeg.width} × {meta.jpeg.height}
                  </span>
                ) : (
                  'not found'
                )}
              </p>
              <p>
                Encoding: <span className="font-mono text-ink">{meta.jpeg.progressive ? 'Progressive' : 'Baseline'}</span>
              </p>
              <p>
                Sample precision:{' '}
                {meta.jpeg.precision !== null ? (
                  <>
                    <span className="font-mono">{meta.jpeg.precision}</span> bits per component
                  </>
                ) : (
                  'unknown'
                )}
              </p>
              <p>Components: {meta.jpeg.components !== null ? meta.jpeg.components : 'unknown'}</p>
              <p>EXIF (APP1): {meta.jpeg.exifPresent ? 'present' : 'not present'}</p>
            </dl>
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
