import { useCallback, useEffect, useRef, useState } from 'react'
import { RotateCcw, Undo2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

type Direction = 'up' | 'down' | 'left' | 'right'

interface Tile {
  id: number
  value: number
  row: number
  col: number
}

let nextId = 1

function spawnTile(tiles: Tile[]): Tile | null {
  const taken = new Set(tiles.map((tile) => `${tile.row},${tile.col}`))
  const free: Array<[number, number]> = []
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      if (!taken.has(`${row},${col}`)) free.push([row, col])
    }
  }
  if (free.length === 0) return null
  const [row, col] = free[Math.floor(Math.random() * free.length)]
  return { id: (nextId += 1), value: Math.random() < 0.9 ? 2 : 4, row, col }
}

function hasMoves(tiles: Tile[]): boolean {
  if (tiles.length < 16) return true
  const grid = new Map<string, number>()
  for (const tile of tiles) grid.set(`${tile.row},${tile.col}`, tile.value)
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const value = grid.get(`${row},${col}`)
      if (value === grid.get(`${row},${col + 1}`) || value === grid.get(`${row + 1},${col}`)) return true
    }
  }
  return false
}

function slide(tiles: Tile[], direction: Direction): { tiles: Tile[]; moved: boolean; gained: number; mergedIds: Set<number> } {
  const vertical = direction === 'up' || direction === 'down'
  const forward = direction === 'left' || direction === 'up'
  const grid: Array<Array<Tile | null>> = [
    [null, null, null, null],
    [null, null, null, null],
    [null, null, null, null],
    [null, null, null, null],
  ]
  for (const tile of tiles) grid[tile.row][tile.col] = tile

  const output: Tile[] = []
  const mergedIds = new Set<number>()
  let gained = 0
  let moved = false

  for (let line = 0; line < 4; line += 1) {
    const lineTiles: Tile[] = []
    for (let cell = 0; cell < 4; cell += 1) {
      const row = vertical ? (forward ? cell : 3 - cell) : line
      const col = vertical ? line : forward ? cell : 3 - cell
      const tile = grid[row][col]
      if (tile !== null) lineTiles.push(tile)
    }

    const stack: Tile[] = []
    for (const tile of lineTiles) {
      const last = stack[stack.length - 1]
      if (last && last.value === tile.value && !mergedIds.has(last.id)) {
        last.value *= 2
        gained += last.value
        mergedIds.add(last.id)
        moved = true
      } else {
        stack.push({ ...tile })
      }
    }
    if (stack.length !== lineTiles.length) moved = true

    stack.forEach((tile, index) => {
      const row = vertical ? index : line
      const col = vertical ? line : index
      if (tile.row !== row || tile.col !== col) moved = true
      output.push({ ...tile, row, col })
    })
  }
  return { tiles: output, moved, gained, mergedIds }
}

function tileTextClass(value: number): string {
  if (value >= 1024) return 'bg-danger text-white'
  if (value >= 128) return 'bg-accent text-white'
  if (value >= 16) return 'bg-tint text-ink'
  return 'bg-surface text-ink'
}

export default function Game2048Page() {
  const [tiles, setTiles] = useState<Tile[]>([])
  const [score, setScore] = useState(0)
  const [best, setBest] = useState<number | null>(() => readPersonalBest('2048-best'))
  const [over, setOver] = useState(false)
  const [won, setWon] = useState(false)
  const [mergedIds, setMergedIds] = useState<Set<number>>(() => new Set())
  const [canUndo, setCanUndo] = useState(false)

  const tilesRef = useRef<Tile[]>([])
  const scoreRef = useRef(0)
  const overRef = useRef(false)
  const wonRef = useRef(false)
  const undoRef = useRef<{ tiles: Tile[]; score: number } | null>(null)
  const touchRef = useRef<{ x: number; y: number } | null>(null)

  const applyState = useCallback((nextTiles: Tile[], nextScore: number) => {
    tilesRef.current = nextTiles
    scoreRef.current = nextScore
    setTiles(nextTiles)
    setScore(nextScore)
    if (savePersonalBest('2048-best', nextScore)) setBest(nextScore)
  }, [])

  const reset = useCallback(() => {
    const first = spawnTile([])
    const second = spawnTile(first ? [first] : [])
    const start = [first, second].filter((tile): tile is Tile => tile !== null)
    tilesRef.current = start
    scoreRef.current = 0
    overRef.current = false
    wonRef.current = false
    undoRef.current = null
    setTiles(start)
    setScore(0)
    setOver(false)
    setWon(false)
    setMergedIds(new Set())
    setCanUndo(false)
  }, [])

  const move = useCallback(
    (direction: Direction) => {
      if (overRef.current) return
      const snapshot = { tiles: tilesRef.current, score: scoreRef.current }
      const result = slide(tilesRef.current, direction)
      if (!result.moved) return
      const spawned = spawnTile(result.tiles)
      const nextTiles = spawned ? [...result.tiles, spawned] : result.tiles
      const nextScore = snapshot.score + result.gained
      undoRef.current = snapshot
      setCanUndo(true)
      setMergedIds(result.mergedIds)
      applyState(nextTiles, nextScore)
      if (!wonRef.current && nextTiles.some((tile) => tile.value >= 2048)) {
        wonRef.current = true
        setWon(true)
      }
      if (!hasMoves(nextTiles)) {
        overRef.current = true
        setOver(true)
      }
    },
    [applyState],
  )

  const undo = useCallback(() => {
    const snapshot = undoRef.current
    if (snapshot === null) return
    undoRef.current = null
    setCanUndo(false)
    setMergedIds(new Set())
    overRef.current = false
    setOver(false)
    applyState(snapshot.tiles, snapshot.score)
  }, [applyState])

  // Arrow keys and WASD drive the board.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const map: Record<string, Direction> = {
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowUp: 'up',
        ArrowDown: 'down',
        a: 'left',
        d: 'right',
        w: 'up',
        s: 'down',
      }
      const direction = map[event.key]
      if (direction === undefined) return
      event.preventDefault()
      move(direction)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [move])

  function onTouchStart(event: React.TouchEvent): void {
    const touch = event.touches[0]
    touchRef.current = { x: touch.clientX, y: touch.clientY }
  }

  function onTouchEnd(event: React.TouchEvent): void {
    const start = touchRef.current
    if (start === null) return
    const touch = event.changedTouches[0]
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    touchRef.current = null
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left')
    else move(dy > 0 ? 'down' : 'up')
  }

  return (
    <ToolLayout slug="game-2048">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted">
          <p>
            Score <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink" data-testid="game-2048-score">{score}</span>
          </p>
          <p>
            Best <span className="ml-1 font-bold tabular-nums text-ink" data-testid="game-2048-best">{best ?? 0}</span>
          </p>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={undo} disabled={!canUndo} className={secondaryButton}>
              <Undo2 size={15} aria-hidden="true" /> Undo
            </button>
            <button type="button" onClick={reset} className={secondaryButton} data-testid="game-2048-restart">
              <RotateCcw size={15} aria-hidden="true" /> New game
            </button>
          </div>
        </div>

        <div
          className="relative mx-auto mt-4 aspect-square w-full max-w-md touch-none select-none rounded-[12px] bg-soft p-2"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          data-testid="game-2048-board"
        >
          <div className="grid h-full grid-cols-4 grid-rows-4 gap-2">
            {Array.from({ length: 16 }, (_, index) => (
              <div key={index} className="rounded-[10px] bg-surface/60" />
            ))}
          </div>
          {tiles.map((tile) => (
            <div
              key={tile.id}
              className="absolute p-1 transition-[left,top] duration-150 ease-out"
              style={{ left: `${tile.col * 25}%`, top: `${tile.row * 25}%`, width: '25%', height: '25%' }}
            >
              <div className={`grid h-full w-full place-items-center rounded-[10px] font-extrabold tabular-nums ${tileTextClass(tile.value)} ${mergedIds.has(tile.id) ? 'scale-105' : ''}`}>
                <span className={tile.value >= 1024 ? 'text-lg' : tile.value >= 128 ? 'text-2xl' : 'text-3xl'}>{tile.value}</span>
              </div>
            </div>
          ))}
          {(over || won) && (
            <div className="absolute inset-2 grid place-items-center rounded-[8px] bg-surface/85 backdrop-blur-[2px]" data-testid="game-2048-overlay">
              <div className="text-center">
                <p className="text-4xl font-extrabold tracking-tight text-ink">{over ? 'Game over' : '2048!'}</p>
                <p className="mt-1 text-sm text-muted">
                  {over ? `You scored ${score}.` : 'You made the 2048 tile — keep going for a higher score.'}
                </p>
                <div className="mt-3 flex justify-center gap-2">
                  {over && (
                    <button type="button" onClick={undo} className={secondaryButton}>
                      <Undo2 size={15} aria-hidden="true" /> Undo last move
                    </button>
                  )}
                  <button type="button" onClick={reset} className={primaryButton}>
                    <RotateCcw size={15} aria-hidden="true" /> New game
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <p className="mt-3 text-center text-xs text-muted">
          Arrow keys / WASD on desktop, swipe on mobile. Everything runs locally — your best score stays in this browser.
        </p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
