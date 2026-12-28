import { useEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { Download, FileJson, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { loadImage, canvasToBlob } from '../../lib/imageTools'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type EditorMode = 'slice' | 'pack'
type SliceInput = 'grid' | 'size'
type NoticeTone = 'info' | 'error' | 'success'

interface SpriteImage {
  name: string
  image: HTMLImageElement
  width: number
  height: number
  size: number
}

interface SliceGeometry {
  fw: number
  fh: number
  cols: number
  rows: number
}

interface SpriteFrame {
  name: string
  x: number
  y: number
  w: number
  h: number
}

const MAX_PACK_FILES = 64
const GRID_LINE = 'rgba(104,112,148,0.65)'

function clampInt(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, Math.round(value)))
}

/** Parses a number input; falls back instead of storing NaN (React warns on value={NaN}). */
function parseInput(raw: string, fallback: number): number {
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

/** Derives frame size + grid columns/rows from either input style. */
function sliceGeometry(width: number, height: number, input: SliceInput, a: number, b: number): SliceGeometry {
  if (input === 'grid') {
    const cols = clampInt(a, 1, 64, 1)
    const rows = clampInt(b, 1, 64, 1)
    return { cols, rows, fw: Math.max(1, Math.floor(width / cols)), fh: Math.max(1, Math.floor(height / rows)) }
  }
  const fw = clampInt(a, 1, width, 32)
  const fh = clampInt(b, 1, height, 32)
  return { cols: Math.max(1, Math.floor(width / fw)), rows: Math.max(1, Math.floor(height / fh)), fw, fh }
}

function packLayout(items: SpriteImage[]): { cellW: number; cellH: number; cols: number; rows: number } {
  const cellW = Math.max(1, ...items.map((item) => item.width))
  const cellH = Math.max(1, ...items.map((item) => item.height))
  const cols = Math.max(1, Math.ceil(Math.sqrt(items.length)))
  const rows = Math.max(1, Math.ceil(items.length / cols))
  return { cellW, cellH, cols, rows }
}

function framesFromGeometry(geometry: SliceGeometry): SpriteFrame[] {
  const frames: SpriteFrame[] = []
  for (let index = 0; index < geometry.cols * geometry.rows; index += 1) {
    const col = index % geometry.cols
    const row = Math.floor(index / geometry.cols)
    frames.push({ name: `frame_${index}`, x: col * geometry.fw, y: row * geometry.fh, w: geometry.fw, h: geometry.fh })
  }
  return frames
}

export default function SpriteSheetEditorPage() {
  const [mode, setMode] = useState<EditorMode>('slice')
  const [source, setSource] = useState<SpriteImage | null>(null)
  const [pack, setPack] = useState<SpriteImage[]>([])
  const [sliceInput, setSliceInput] = useState<SliceInput>('grid')
  const [sliceA, setSliceA] = useState(4)
  const [sliceB, setSliceB] = useState(2)
  const [inspectIndex, setInspectIndex] = useState(0)
  const [fps, setFps] = useState(8)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('Everything runs locally — your sprites never leave your device.')
  const [noticeTone, setNoticeTone] = useState<NoticeTone>('info')

  const previewRef = useRef<HTMLCanvasElement | null>(null)
  const inspectRef = useRef<HTMLCanvasElement | null>(null)
  const animRef = useRef<HTMLCanvasElement | null>(null)

  const geometry = useMemo(() => {
    if (source === null) return null
    return sliceGeometry(source.width, source.height, sliceInput, sliceA, sliceB)
  }, [source, sliceInput, sliceA, sliceB])

  function setNoticeMessage(message: string, tone: NoticeTone): void {
    setNotice(message)
    setNoticeTone(tone)
  }

  function handleDropzoneError(message: string): void {
    if (!busy) setNoticeMessage(message, 'error')
  }

  async function loadSliceFile(files: File[]): Promise<void> {
    const file = files[0]
    if (file === undefined || busy) return
    setBusy(true)
    try {
      const image = await loadImage(file)
      setSource({ name: file.name, image, width: image.naturalWidth, height: image.naturalHeight, size: file.size })
      setInspectIndex(0)
      setNoticeMessage(`Loaded ${file.name} — ${image.naturalWidth}×${image.naturalHeight}px.`, 'success')
    } catch {
      setNoticeMessage('That image could not be decoded. Try exporting it as PNG first.', 'error')
    } finally {
      setBusy(false)
    }
  }

  async function loadPackFiles(files: File[]): Promise<void> {
    if (busy) return
    if (files.length > MAX_PACK_FILES) {
      setNoticeMessage(`Packing is capped at ${MAX_PACK_FILES} sprites — extra files were ignored.`, 'error')
    }
    const selected = files.slice(0, MAX_PACK_FILES)
    setBusy(true)
    try {
      const loaded = await Promise.all(
        selected.map(async (file) => {
          const image = await loadImage(file)
          return { name: file.name, image, width: image.naturalWidth, height: image.naturalHeight, size: file.size }
        }),
      )
      setPack(loaded)
      const totalSize = loaded.reduce((sum, item) => sum + item.size, 0)
      setNoticeMessage(`Loaded ${loaded.length} sprite${loaded.length === 1 ? '' : 's'} · ${formatBytes(totalSize)}.`, 'success')
    } catch {
      setNoticeMessage('One of those files could not be decoded — PNG only for packing.', 'error')
    } finally {
      setBusy(false)
    }
  }

  // Slice preview: the sheet plus cell outlines.
  useEffect(() => {
    const canvas = previewRef.current
    if (mode !== 'slice' || source === null || canvas === null || geometry === null) return
    canvas.width = source.width
    canvas.height = source.height
    const context = canvas.getContext('2d')
    if (context === null) return
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.drawImage(source.image, 0, 0)
    context.strokeStyle = GRID_LINE
    context.lineWidth = 1
    for (let col = 1; col < geometry.cols; col += 1) {
      const x = col * geometry.fw + 0.5
      context.beginPath()
      context.moveTo(x, 0)
      context.lineTo(x, canvas.height)
      context.stroke()
    }
    for (let row = 1; row < geometry.rows; row += 1) {
      const y = row * geometry.fh + 0.5
      context.beginPath()
      context.moveTo(0, y)
      context.lineTo(canvas.width, y)
      context.stroke()
    }
  }, [mode, source, geometry])

  // Enlarged inspection of the clicked frame.
  useEffect(() => {
    const canvas = inspectRef.current
    if (source === null || canvas === null || geometry === null) return
    const frameCount = geometry.cols * geometry.rows
    const index = Math.min(inspectIndex, frameCount - 1)
    const col = index % geometry.cols
    const row = Math.floor(index / geometry.cols)
    const scale = Math.max(1, Math.floor(320 / Math.max(geometry.fw, geometry.fh)))
    canvas.width = geometry.fw * scale
    canvas.height = geometry.fh * scale
    const context = canvas.getContext('2d')
    if (context === null) return
    context.imageSmoothingEnabled = false
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.drawImage(source.image, col * geometry.fw, row * geometry.fh, geometry.fw, geometry.fh, 0, 0, canvas.width, canvas.height)
  }, [inspectIndex, source, geometry])

  // Looping playback of the sliced frames.
  useEffect(() => {
    const canvas = animRef.current
    if (mode !== 'slice' || source === null || canvas === null || geometry === null) return
    const frameCount = geometry.cols * geometry.rows
    const scale = Math.max(1, Math.floor(96 / Math.max(geometry.fw, geometry.fh)))
    canvas.width = geometry.fw * scale
    canvas.height = geometry.fh * scale
    const context = canvas.getContext('2d')
    if (context === null) return
    context.imageSmoothingEnabled = false
    let frame = 0
    const drawFrame = (): void => {
      const col = frame % geometry.cols
      const row = Math.floor(frame / geometry.cols)
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawImage(source.image, col * geometry.fw, row * geometry.fh, geometry.fw, geometry.fh, 0, 0, canvas.width, canvas.height)
    }
    drawFrame()
    if (frameCount <= 1) return
    const timer = window.setInterval(() => {
      frame = (frame + 1) % frameCount
      drawFrame()
    }, Math.round(1000 / fps))
    return () => window.clearInterval(timer)
  }, [mode, source, geometry, fps])

  // Pack preview: compact grid with uniform cells.
  useEffect(() => {
    const canvas = previewRef.current
    if (mode !== 'pack' || pack.length === 0 || canvas === null) return
    const { cellW, cellH, cols, rows } = packLayout(pack)
    canvas.width = cols * cellW
    canvas.height = rows * cellH
    const context = canvas.getContext('2d')
    if (context === null) return
    context.clearRect(0, 0, canvas.width, canvas.height)
    pack.forEach((item, index) => {
      const col = index % cols
      const row = Math.floor(index / cols)
      const x = col * cellW + Math.floor((cellW - item.width) / 2)
      const y = row * cellH + Math.floor((cellH - item.height) / 2)
      context.drawImage(item.image, x, y)
    })
  }, [mode, pack])

  function handlePreviewClick(event: MouseEvent<HTMLCanvasElement>): void {
    const canvas = previewRef.current
    if (canvas === null || source === null || geometry === null) return
    const rect = canvas.getBoundingClientRect()
    const x = (event.clientX - rect.left) * (canvas.width / rect.width)
    const y = (event.clientY - rect.top) * (canvas.height / rect.height)
    const col = clampInt(Math.floor(x / geometry.fw), 0, geometry.cols - 1, 0)
    const row = clampInt(Math.floor(y / geometry.fh), 0, geometry.rows - 1, 0)
    setInspectIndex(row * geometry.cols + col)
  }

  function exportSliceManifest(): void {
    if (source === null || geometry === null) return
    const manifest = {
      image: source.name,
      frameWidth: geometry.fw,
      frameHeight: geometry.fh,
      columns: geometry.cols,
      rows: geometry.rows,
      frames: framesFromGeometry(geometry),
    }
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' })
    const fileName = `${baseName(source.name) || 'sprite'}-manifest.json`
    downloadBlob(blob, fileName)
    setNoticeMessage(`Saved — ${fileName} · ${geometry.cols * geometry.rows} frames.`, 'success')
  }

  async function exportPack(): Promise<void> {
    const canvas = previewRef.current
    if (canvas === null || pack.length === 0) return
    setBusy(true)
    try {
      const blob = await canvasToBlob(canvas, 'image/png')
      const { cellW, cellH, cols } = packLayout(pack)
      const frames: SpriteFrame[] = pack.map((item, index) => {
        const col = index % cols
        const row = Math.floor(index / cols)
        return {
          name: baseName(item.name) || `sprite_${index}`,
          x: col * cellW + Math.floor((cellW - item.width) / 2),
          y: row * cellH + Math.floor((cellH - item.height) / 2),
          w: item.width,
          h: item.height,
        }
      })
      downloadBlob(blob, 'sprite-sheet-packed.png')
      const manifest = { image: 'sprite-sheet-packed.png', cellWidth: cellW, cellHeight: cellH, columns: cols, frames }
      downloadBlob(new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' }), 'sprite-sheet-manifest.json')
      setNoticeMessage(`Saved packed sheet (${canvas.width}×${canvas.height}px) plus manifest.`, 'success')
    } catch {
      setNoticeMessage('Export failed in this browser — try fewer or smaller sprites.', 'error')
    } finally {
      setBusy(false)
    }
  }

  function reset(): void {
    if (busy) return
    setSource(null)
    setPack([])
    setInspectIndex(0)
    setSliceInput('grid')
    setSliceA(4)
    setSliceB(2)
    setNoticeMessage('Everything runs locally — your sprites never leave your device.', 'info')
  }

  const frameCount = geometry === null ? 0 : geometry.cols * geometry.rows

  return (
    <ToolLayout slug="sprite-sheet-editor" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="w-full sm:w-72" data-testid="sprite-sheet-editor-mode">
            <SegmentedControl<EditorMode>
              label="Mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'slice', label: 'Slice a sheet' },
                { value: 'pack', label: 'Pack sprites' },
              ]}
            />
          </div>
          <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        {mode === 'slice' ? (
          source === null ? (
            <div className="mt-4" data-testid="sprite-sheet-editor-upload">
              <Dropzone
                accept="image/png"
                title="Drop a sprite sheet PNG"
                hint="Frames arranged in a grid"
                onSelect={(files) => void loadSliceFile(files)}
                onError={handleDropzoneError}
              />
            </div>
          ) : (
            <>
              <div className="mt-4 flex flex-wrap items-end gap-4">
                <div className="w-full sm:w-64">
                  <SegmentedControl<SliceInput>
                    label="Slice by"
                    value={sliceInput}
                    onChange={setSliceInput}
                    options={[
                      { value: 'grid', label: 'Columns × rows' },
                      { value: 'size', label: 'Frame size' },
                    ]}
                  />
                </div>
                <label className="text-sm font-semibold text-ink">
                  {sliceInput === 'grid' ? 'Columns' : 'Frame width (px)'}
                  <input
                    type="number"
                    min={1}
                    max={sliceInput === 'grid' ? 64 : source.width}
                    value={sliceA}
                    onChange={(event) => setSliceA(parseInput(event.target.value, sliceA))}
                    className="mt-1 block min-h-11 w-28 rounded-[10px] border border-line bg-surface px-3 text-sm font-normal text-ink"
                  />
                </label>
                <label className="text-sm font-semibold text-ink">
                  {sliceInput === 'grid' ? 'Rows' : 'Frame height (px)'}
                  <input
                    type="number"
                    min={1}
                    max={sliceInput === 'grid' ? 64 : source.height}
                    value={sliceB}
                    onChange={(event) => setSliceB(parseInput(event.target.value, sliceB))}
                    className="mt-1 block min-h-11 w-28 rounded-[10px] border border-line bg-surface px-3 text-sm font-normal text-ink"
                  />
                </label>
                <p className="text-xs text-muted">
                  {frameCount} frame{frameCount === 1 ? '' : 's'} · {geometry?.fw ?? 0}×{geometry?.fh ?? 0}px each
                </p>
              </div>

              <div className="mt-4 flex justify-center overflow-auto rounded-[12px] bg-soft p-3">
                <canvas
                  ref={previewRef}
                  data-testid="sprite-sheet-editor-preview"
                  onClick={handlePreviewClick}
                  role="img"
                  aria-label="Sprite sheet with frame grid"
                  className="h-auto max-h-[420px] w-auto max-w-full cursor-pointer"
                />
              </div>
              <p className="mt-2 text-xs text-muted">Click any frame in the grid to inspect it enlarged below.</p>

              <div className="mt-4 grid items-start gap-4 sm:grid-cols-[auto_auto]">
                <figure className="rounded-[12px] border border-line bg-soft p-3">
                  <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                    Frame {Math.min(inspectIndex, Math.max(0, frameCount - 1))}
                  </figcaption>
                  <canvas ref={inspectRef} role="img" aria-label="Enlarged frame" className="[image-rendering:pixelated] h-auto max-h-[320px] w-auto max-w-full" />
                </figure>
                <figure className="rounded-[12px] border border-line bg-soft p-3">
                  <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                    Animated preview
                  </figcaption>
                  <canvas ref={animRef} role="img" aria-label="Animated frames" className="[image-rendering:pixelated] h-auto max-h-[320px] w-auto max-w-full" />
                  <label htmlFor="sprite-fps" className="mt-3 block text-xs font-semibold text-muted">
                    {fps} FPS
                  </label>
                  <input
                    id="sprite-fps"
                    data-testid="sprite-sheet-editor-fps"
                    type="range"
                    min={2}
                    max={24}
                    step={1}
                    value={fps}
                    onChange={(event) => setFps(parseInput(event.target.value, fps))}
                    className="mt-1 w-full accent-[var(--accent)]"
                  />
                </figure>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={exportSliceManifest} disabled={busy} className={primaryButton} data-testid="sprite-sheet-editor-export">
                  <FileJson size={16} aria-hidden="true" /> Export frame manifest (JSON)
                </button>
              </div>
            </>
          )
        ) : pack.length === 0 ? (
          <div className="mt-4" data-testid="sprite-sheet-editor-upload">
            <Dropzone
              accept="image/png"
              multiple
              title="Drop sprite PNGs to pack"
              hint={`Up to ${MAX_PACK_FILES} frames, any sizes`}
              onSelect={(files) => void loadPackFiles(files)}
              onError={handleDropzoneError}
            />
          </div>
        ) : (
          <>
            <p className="mt-4 text-xs text-muted">
              {pack.length} sprite{pack.length === 1 ? '' : 's'} laid out on a uniform
              {' '}{packLayout(pack).cellW}×{packLayout(pack).cellH}px cell grid — {packLayout(pack).cols} columns.
            </p>
            <div className="mt-3 flex justify-center overflow-auto rounded-[12px] bg-soft p-3">
              <canvas
                ref={previewRef}
                data-testid="sprite-sheet-editor-preview"
                role="img"
                aria-label="Packed sprite sheet"
                className="h-auto w-auto max-w-full"
              />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => void exportPack()} disabled={busy} className={primaryButton} data-testid="sprite-sheet-editor-export">
                {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
                Export packed PNG + manifest
              </button>
            </div>
          </>
        )}

        {source !== null ? (
          <p className="mt-3 text-xs text-muted">
            {source.name} · {formatBytes(source.size)} · {source.width}×{source.height}px
          </p>
        ) : null}

        <div aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
          {noticeTone === 'error' ? (
            <span role="alert" className="text-danger">{notice}</span>
          ) : (
            <span className={noticeTone === 'success' ? 'font-semibold text-[var(--green)]' : 'text-muted'}>{notice}</span>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
