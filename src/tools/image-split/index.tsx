import { useEffect, useRef, useState } from 'react'
import { Download, FileImage, Loader2, RotateCcw, Scissors } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { loadImage } from '../../lib/imageTools'
import { downloadBlob } from '../../lib/files'

type Phase = 'idle' | 'busy' | 'ready' | 'error'
type GridChoice = '2' | '3' | '4'

interface SourceImage {
  name: string
  image: HTMLImageElement
  width: number
  height: number
}

interface Tile {
  name: string
  url: string
  blob: Blob
  row: number
  col: number
}

const GRID_OPTIONS: { value: GridChoice; label: string }[] = [
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
]

/** Browsers throttle rapid programmatic downloads, so pieces are saved one by one. */
const DOWNLOAD_GAP_MS = 300

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function canvasToTilePng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Canvas export failed.'))), 'image/png')
  })
}

export default function ImageSplitPage() {
  const [source, setSource] = useState<SourceImage | null>(null)
  const [colsChoice, setColsChoice] = useState<GridChoice>('3')
  const [rowsChoice, setRowsChoice] = useState<GridChoice>('3')
  const [tiles, setTiles] = useState<Tile[]>([])
  const [tileSize, setTileSize] = useState<{ width: number; height: number } | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [downloadingAll, setDownloadingAll] = useState(false)
  const loadToken = useRef(0)
  const tilesRef = useRef<Tile[]>([])
  tilesRef.current = tiles

  const busy = phase === 'busy'

  function releaseTiles(list: Tile[]): void {
    for (const tile of list) URL.revokeObjectURL(tile.url)
  }

  useEffect(() => () => releaseTiles(tilesRef.current), [])

  async function loadFile(files: File[]): Promise<void> {
    const file = files[0]
    if (file === undefined || busy) return
    const token = loadToken.current + 1
    loadToken.current = token
    releaseTiles(tilesRef.current)
    setTiles([])
    setTileSize(null)
    setErrorMessage('')
    try {
      const image = await loadImage(file)
      if (loadToken.current !== token) return
      setSource({ name: file.name, image, width: image.naturalWidth, height: image.naturalHeight })
      setPhase('idle')
    } catch (error) {
      if (loadToken.current !== token) return
      setErrorMessage(error instanceof Error ? error.message : 'That image could not be loaded.')
      setPhase('error')
    }
  }

  async function split(): Promise<void> {
    if (source === null || busy) return
    setPhase('busy')
    setErrorMessage('')
    const sliced: Tile[] = []
    try {
      const cols = Number.parseInt(colsChoice, 10)
      const rows = Number.parseInt(rowsChoice, 10)
      // Clamped so very small images still split; the leftover edge strip is dropped.
      const tileWidth = Math.max(1, Math.floor(source.width / cols))
      const tileHeight = Math.max(1, Math.floor(source.height / rows))
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const canvas = document.createElement('canvas')
          canvas.width = tileWidth
          canvas.height = tileHeight
          const context = canvas.getContext('2d')
          if (context === null) throw new Error('Canvas 2D context unavailable.')
          context.drawImage(
            source.image,
            col * tileWidth,
            row * tileHeight,
            tileWidth,
            tileHeight,
            0,
            0,
            tileWidth,
            tileHeight,
          )
          const blob = await canvasToTilePng(canvas)
          sliced.push({
            name: `image-split-r${row + 1}-c${col + 1}.png`,
            url: URL.createObjectURL(blob),
            blob,
            row: row + 1,
            col: col + 1,
          })
        }
      }
      setTiles(sliced)
      setTileSize({ width: tileWidth, height: tileHeight })
      setPhase('ready')
    } catch (error) {
      releaseTiles(sliced)
      setErrorMessage(error instanceof Error ? error.message : 'Splitting failed — try a different image.')
      setPhase('error')
    }
  }

  async function downloadAll(): Promise<void> {
    if (busy || downloadingAll) return
    setDownloadingAll(true)
    try {
      for (const tile of tilesRef.current) {
        downloadBlob(tile.blob, tile.name)
        await delay(DOWNLOAD_GAP_MS)
      }
    } finally {
      setDownloadingAll(false)
    }
  }

  function reset(): void {
    if (busy) return
    loadToken.current += 1
    releaseTiles(tilesRef.current)
    setTiles([])
    setTileSize(null)
    setSource(null)
    setColsChoice('3')
    setRowsChoice('3')
    setErrorMessage('')
    setPhase('idle')
  }

  function handleDropzoneError(message: string): void {
    if (busy) return
    setErrorMessage(message)
    setPhase('error')
  }

  return (
    <ToolLayout slug="image-split" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          title="Drop an image here"
          hint="JPG, PNG, WebP and more"
          onSelect={(files) => void loadFile(files)}
          onError={handleDropzoneError}
        />

        {source !== null ? (
          <div className="mt-3 flex items-center gap-3 rounded-[12px] border border-line bg-surface p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[8px] bg-tint text-accent">
              <FileImage size={16} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{source.name}</span>
              <span className="mt-0.5 block text-xs text-muted">
                {source.width} × {source.height}px
              </span>
            </span>
          </div>
        ) : null}

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SegmentedControl
            label="Columns"
            value={colsChoice}
            onChange={setColsChoice}
            options={GRID_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
          />
          <SegmentedControl
            label="Rows"
            value={rowsChoice}
            onChange={setRowsChoice}
            options={GRID_OPTIONS.map((option) => ({ ...option, disabled: busy }))}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={() => void split()} disabled={source === null || busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Scissors size={15} aria-hidden="true" />}
            {busy ? 'Splitting…' : 'Split image'}
          </button>
          <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
          {phase === 'error' ? (
            <span role="alert" className="text-danger">
              {errorMessage}
            </span>
          ) : phase === 'busy' ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" />
              Splitting image…
            </span>
          ) : phase === 'ready' && source !== null && tileSize !== null ? (
            <span className="font-semibold text-[var(--green)]">
              {source.width} × {source.height} → {tiles.length} tiles of {tileSize.width} × {tileSize.height} — download any tile below.
            </span>
          ) : (
            <span className="text-muted">
              Drop an image above to slice it into a grid of tiles — cut locally in your browser, nothing is uploaded.
            </span>
          )}

          {tiles.length > 0 ? (
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tiles.map((tile) => (
                <li key={tile.name} className="overflow-hidden rounded-[12px] border border-line bg-surface">
                  <img
                    src={tile.url}
                    alt={`Tile row ${tile.row}, column ${tile.col} of the split image`}
                    className="aspect-video w-full object-contain"
                    loading="lazy"
                  />
                  <div className="flex items-center justify-between gap-2 border-t border-line px-2.5 py-2">
                    <span className="min-w-0 truncate text-xs font-semibold text-muted">{tile.name}</span>
                    <button
                      type="button"
                      onClick={() => downloadBlob(tile.blob, tile.name)}
                      aria-label={`Download ${tile.name}`}
                      className="grid size-8 shrink-0 place-items-center rounded-[8px] border border-line bg-surface text-muted transition-colors hover:border-accent hover:text-accent"
                    >
                      <Download size={14} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {tiles.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => void downloadAll()} disabled={busy || downloadingAll} className={primaryButton}>
              {downloadingAll ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
              {downloadingAll ? 'Downloading…' : 'Download all'}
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
