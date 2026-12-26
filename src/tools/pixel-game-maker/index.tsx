import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { Eraser, MapPin, Save, Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { downloadBlob } from '../../lib/files'

type TileId = 'wall' | 'floor' | 'spike' | 'coin'
type ToolId = TileId | 'spawn' | 'erase'
type NoticeTone = 'info' | 'error' | 'success'

interface GameMap {
  width: number
  height: number
  tiles: (TileId | '')[][]
  spawn: { x: number; y: number } | null
}

interface SpawnPoint {
  x: number
  y: number
}

const MIN_WIDTH = 8
const MAX_WIDTH = 32
const MIN_HEIGHT = 8
const MAX_HEIGHT = 24
const CELL = 22

const TILE_COLORS: Record<TileId, string> = {
  wall: '#64748b',
  floor: '#b08954',
  spike: '#a52a3d',
  coin: '#d9a514',
}

/** Parses a number input; falls back instead of storing NaN (React warns on value={NaN}). */
function parseInput(raw: string, fallback: number): number {
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

const TOOLS: { id: ToolId; label: string }[] = [
  { id: 'wall', label: 'Wall' },
  { id: 'floor', label: 'Floor' },
  { id: 'spike', label: 'Spike' },
  { id: 'coin', label: 'Coin' },
  { id: 'spawn', label: 'Spawn' },
  { id: 'erase', label: 'Erase' },
]

function isTileValue(value: unknown): value is TileId | '' {
  return value === '' || value === 'wall' || value === 'floor' || value === 'spike' || value === 'coin'
}

function emptyTiles(width: number, height: number): (TileId | '')[][] {
  return Array.from({ length: height }, () => Array.from({ length: width }, () => '' as const))
}

/** Parses and validates an exported map JSON. Throws with a human-readable message. */
function parseMap(raw: string): GameMap {
  let data: unknown
  try {
    data = JSON.parse(raw) as unknown
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  if (typeof data !== 'object' || data === null) throw new Error('Map JSON must be an object.')
  const record = data as Record<string, unknown>
  const width = record['width']
  const height = record['height']
  if (typeof width !== 'number' || !Number.isInteger(width)) throw new Error('Map needs an integer "width".')
  if (typeof height !== 'number' || !Number.isInteger(height)) throw new Error('Map needs an integer "height".')
  if (width < MIN_WIDTH || width > MAX_WIDTH) throw new Error(`Map width must be ${MIN_WIDTH}-${MAX_WIDTH}.`)
  if (height < MIN_HEIGHT || height > MAX_HEIGHT) throw new Error(`Map height must be ${MIN_HEIGHT}-${MAX_HEIGHT}.`)
  if (!Array.isArray(record['tiles']) || record['tiles'].length !== height) {
    throw new Error(`"tiles" must be an array with ${height} rows.`)
  }
  const tiles: (TileId | '')[][] = []
  for (const row of record['tiles'] as unknown[]) {
    if (!Array.isArray(row) || row.length !== width) throw new Error(`Every tile row must contain exactly ${width} entries.`)
    const typedRow: (TileId | '')[] = []
    for (const cell of row) {
      if (!isTileValue(cell)) throw new Error('Unknown tile id — expected wall, floor, spike, coin or "" for empty.')
      typedRow.push(cell)
    }
    tiles.push(typedRow)
  }
  const spawnRaw = record['spawn']
  let spawn: SpawnPoint | null = null
  if (spawnRaw !== null && spawnRaw !== undefined) {
    if (typeof spawnRaw !== 'object' || spawnRaw === null) throw new Error('"spawn" must be an object or null.')
    const spawnRecord = spawnRaw as Record<string, unknown>
    const x = spawnRecord['x']
    const y = spawnRecord['y']
    if (
      typeof x !== 'number' || typeof y !== 'number' ||
      !Number.isInteger(x) || !Number.isInteger(y) ||
      x < 0 || x >= width || y < 0 || y >= height
    ) {
      throw new Error('"spawn" must be { x, y } inside the grid, or null.')
    }
    spawn = { x, y }
  }
  return { width, height, tiles, spawn }
}

export default function PixelGameMakerPage() {
  const [width, setWidth] = useState(16)
  const [height, setHeight] = useState(12)
  const [draftWidth, setDraftWidth] = useState(16)
  const [draftHeight, setDraftHeight] = useState(12)
  const [tiles, setTiles] = useState<(TileId | '')[][]>(() => emptyTiles(16, 12))
  const [spawn, setSpawn] = useState<SpawnPoint | null>(null)
  const [tool, setTool] = useState<ToolId>('wall')
  const [clearArmed, setClearArmed] = useState(false)
  const [notice, setNotice] = useState('Left-click paints, hold and drag to keep painting, right-click erases.')
  const [noticeTone, setNoticeTone] = useState<NoticeTone>('info')
  const paintingRef = useRef(false)
  const strokeErasesRef = useRef(false)

  useEffect(() => {
    const stopPainting = (): void => {
      paintingRef.current = false
    }
    window.addEventListener('pointerup', stopPainting)
    return () => window.removeEventListener('pointerup', stopPainting)
  }, [])

  function setNoticeMessage(message: string, tone: NoticeTone): void {
    setNotice(message)
    setNoticeTone(tone)
  }

  function paintCell(x: number, y: number, erases: boolean): void {
    if (erases || tool === 'erase') {
      setTiles((previous) => previous.map((row, rowY) => row.map((cell, cellX) => (cellX === x && rowY === y ? '' : cell))))
      return
    }
    if (tool === 'spawn') {
      setSpawn({ x, y })
      return
    }
    const tile = tool
    setTiles((previous) => previous.map((row, rowY) => row.map((cell, cellX) => (cellX === x && rowY === y ? tile : cell))))
  }

  function handleCellPointerDown(x: number, y: number, event: ReactPointerEvent<HTMLDivElement>): void {
    const erases = event.button === 2
    paintingRef.current = true
    strokeErasesRef.current = erases
    paintCell(x, y, erases)
  }

  function handleCellPointerEnter(x: number, y: number): void {
    if (paintingRef.current) paintCell(x, y, strokeErasesRef.current)
  }

  function applyResize(): void {
    const nextWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, Math.round(draftWidth) || MIN_WIDTH))
    const nextHeight = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, Math.round(draftHeight) || MIN_HEIGHT))
    setWidth(nextWidth)
    setHeight(nextHeight)
    setTiles((previous) =>
      Array.from({ length: nextHeight }, (_, y) => Array.from({ length: nextWidth }, (_, x) => previous[y]?.[x] ?? '')),
    )
    setSpawn((previous) => (previous !== null && previous.x < nextWidth && previous.y < nextHeight ? previous : null))
    setNoticeMessage(`Grid resized to ${nextWidth}×${nextHeight}.`, 'info')
  }

  function clearAll(): void {
    if (!clearArmed) {
      setClearArmed(true)
      setNoticeMessage('Press "Really clear" again to wipe every tile.', 'info')
      return
    }
    setClearArmed(false)
    setTiles(emptyTiles(width, height))
    setSpawn(null)
    setNoticeMessage('Map cleared.', 'info')
  }

  function exportMap(): void {
    if (spawn === null) {
      setNoticeMessage('Place a spawn point before exporting — players need somewhere to start.', 'error')
      return
    }
    const map = { width, height, tiles, spawn }
    downloadBlob(new Blob([JSON.stringify(map, null, 2)], { type: 'application/json' }), 'pixel-map.json')
    setNoticeMessage('Saved — pixel-map.json.', 'success')
  }

  async function importMap(files: File[]): Promise<void> {
    const file = files[0]
    if (file === undefined) return
    try {
      const map = parseMap(await file.text())
      setWidth(map.width)
      setHeight(map.height)
      setDraftWidth(map.width)
      setDraftHeight(map.height)
      setTiles(map.tiles)
      setSpawn(map.spawn)
      setNoticeMessage(
        `Loaded ${file.name} — ${map.width}×${map.height} map${map.spawn === null ? ' without a spawn point yet' : ''}.`,
        'success',
      )
    } catch (error) {
      setNoticeMessage(error instanceof Error ? error.message : 'That map could not be imported.', 'error')
    }
  }

  const placedCount = tiles.reduce((sum, row) => sum + row.filter((cell) => cell !== '').length, 0)

  return (
    <ToolLayout slug="pixel-game-maker">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-4">
          <div className="w-full sm:w-auto" data-testid="pixel-game-maker-palette" role="group" aria-label="Tile palette">
            <p className="mb-1.5 text-sm font-semibold">Palette</p>
            <div className="flex flex-wrap gap-1.5">
              {TOOLS.map((entry) => {
                const active = tool === entry.id
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setTool(entry.id)}
                    aria-pressed={active}
                    className={`inline-flex min-h-9 items-center gap-2 rounded-[10px] border px-3 text-sm font-semibold transition-colors ${
                      active ? 'border-accent bg-tint text-accent' : 'border-line bg-soft text-muted hover:border-accent hover:text-accent'
                    }`}
                  >
                    {entry.id === 'erase' ? (
                      <Eraser size={14} aria-hidden="true" />
                    ) : entry.id === 'spawn' ? (
                      <MapPin size={14} aria-hidden="true" className="text-[#2f9e63]" />
                    ) : (
                      <span aria-hidden="true" className="h-3.5 w-3.5 rounded-[3px] border border-line" style={{ background: TILE_COLORS[entry.id] }} />
                    )}
                    {entry.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex items-end gap-3">
            <label className="text-sm font-semibold text-ink">
              Width ({MIN_WIDTH}-{MAX_WIDTH})
              <input
                type="number"
                min={MIN_WIDTH}
                max={MAX_WIDTH}
                value={draftWidth}
                onChange={(event) => setDraftWidth(parseInput(event.target.value, draftWidth))}
                className="mt-1 block min-h-11 w-20 rounded-[10px] border border-line bg-surface px-3 text-sm font-normal text-ink"
              />
            </label>
            <label className="text-sm font-semibold text-ink">
              Height ({MIN_HEIGHT}-{MAX_HEIGHT})
              <input
                type="number"
                min={MIN_HEIGHT}
                max={MAX_HEIGHT}
                value={draftHeight}
                onChange={(event) => setDraftHeight(parseInput(event.target.value, draftHeight))}
                className="mt-1 block min-h-11 w-20 rounded-[10px] border border-line bg-surface px-3 text-sm font-normal text-ink"
              />
            </label>
            <button type="button" onClick={applyResize} className={secondaryButton}>
              Resize
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <span>{placedCount} tiles placed</span>
          <span>Spawn: {spawn === null ? 'not set' : `x ${spawn.x}, y ${spawn.y}`}</span>
          <span>
            Pick the Spawn tool and click a tile to move it — required before export.
          </span>
        </div>

        <div className="mt-3 overflow-auto rounded-[12px] bg-soft p-3">
          <div
            data-testid="pixel-game-maker-canvas"
            role="grid"
            aria-label={`${width} by ${height} tile map`}
            className="inline-grid cursor-crosshair gap-[2px]"
            style={{ gridTemplateColumns: `repeat(${width}, ${CELL}px)` }}
            onContextMenu={(event) => event.preventDefault()}
          >
            {tiles.map((row, y) =>
              row.map((cell, x) => {
                const isSpawn = spawn !== null && spawn.x === x && spawn.y === y
                return (
                  <div
                    key={`${x}-${y}`}
                    role="gridcell"
                    aria-label={`tile ${x},${y}${cell === '' ? '' : ` ${cell}`}`}
                    onPointerDown={(event) => handleCellPointerDown(x, y, event)}
                    onPointerEnter={() => handleCellPointerEnter(x, y)}
                    className="relative h-[22px] w-[22px] rounded-[3px]"
                    style={
                      cell === ''
                        ? { background: 'var(--surface)', border: '1px solid var(--line)' }
                        : { background: TILE_COLORS[cell], border: '1px solid var(--line)' }
                    }
                  >
                    {isSpawn ? (
                      <span aria-hidden="true" className="absolute inset-0 m-auto block h-2.5 w-2.5 rounded-full bg-[#2f9e63] shadow-[0_0_0_2px_var(--surface)]" />
                    ) : null}
                  </div>
                )
              }),
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={exportMap} className={primaryButton} data-testid="pixel-game-maker-export">
            <Save size={16} aria-hidden="true" /> Export map JSON
          </button>
          <button
            type="button"
            onClick={clearAll}
            onBlur={() => setClearArmed(false)}
            className={clearArmed ? secondaryButton + ' border-danger text-danger hover:border-danger hover:text-danger' : secondaryButton}
          >
            <Trash2 size={15} aria-hidden="true" /> {clearArmed ? 'Really clear everything?' : 'Clear all'}
          </button>
        </div>

        <div className="mt-6 max-w-xl" data-testid="pixel-game-maker-import">
          <p className="mb-1.5 text-sm font-semibold">Import a map</p>
          <Dropzone
            accept=".json,application/json"
            title="Drop an exported pixel-map.json"
            hint="Validated before it replaces the grid"
            onSelect={(files) => void importMap(files)}
            onError={(message) => setNoticeMessage(message, 'error')}
          />
        </div>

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
