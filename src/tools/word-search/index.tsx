import { useCallback, useEffect, useRef, useState } from 'react'
import { RotateCcw, Timer, Trophy } from 'lucide-react'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import AdSlot from '../../components/AdSlot'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

interface Theme {
  id: string
  label: string
  words: string[]
}

interface PlacedWord {
  word: string
  cells: number[]
}

interface BuiltGrid {
  size: number
  letters: string[]
  placed: PlacedWord[]
}

const THEMES: Theme[] = [
  {
    id: 'animals',
    label: 'Animals',
    words: ['ELEPHANT', 'DOLPHIN', 'GIRAFFE', 'PENGUIN', 'LEOPARD', 'RABBIT', 'FALCON', 'TURTLE'],
  },
  {
    id: 'space',
    label: 'Space',
    words: ['GALAXY', 'NEBULA', 'COMET', 'ORBIT', 'ROCKET', 'METEOR', 'ECLIPSE', 'CRATER'],
  },
  {
    id: 'food',
    label: 'Food',
    words: ['AVOCADO', 'PANCAKE', 'NOODLE', 'PRETZEL', 'MUFFIN', 'BANANA', 'WAFFLE', 'CHEESE'],
  },
]

const BEST_KEY = 'word-search-best'

const DIRECTIONS: Array<[number, number]> = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
]

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

function tryBuild(size: number, words: string[]): BuiltGrid | null {
  const letters: Array<string | null> = Array.from({ length: size * size }, () => null)
  const placed: PlacedWord[] = []
  for (const word of [...words].sort((a, b) => b.length - a.length)) {
    let done = false
    for (let attempt = 0; attempt < 250 && !done; attempt += 1) {
      const [dr, dc] = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)]
      const rowMin = dr < 0 ? word.length - 1 : 0
      const rowMax = dr > 0 ? size - word.length : size - 1
      const colMin = dc < 0 ? word.length - 1 : 0
      const colMax = dc > 0 ? size - word.length : size - 1
      if (rowMin > rowMax || colMin > colMax) continue
      const row0 = rowMin + Math.floor(Math.random() * (rowMax - rowMin + 1))
      const col0 = colMin + Math.floor(Math.random() * (colMax - colMin + 1))
      let fits = true
      const cells: number[] = []
      for (let position = 0; position < word.length; position += 1) {
        const cell = (row0 + dr * position) * size + (col0 + dc * position)
        const existing = letters[cell]
        if (existing !== null && existing !== word[position]) {
          fits = false
          break
        }
        cells.push(cell)
      }
      if (!fits) continue
      cells.forEach((cell, position) => {
        letters[cell] = word[position]
      })
      placed.push({ word, cells })
      done = true
    }
    if (!done) return null
  }
  const finalLetters = letters.map((letter) => letter ?? ALPHABET[Math.floor(Math.random() * 26)])
  return { size, letters: finalLetters, placed }
}

function buildGrid(size: number, words: string[]): BuiltGrid | null {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const built = tryBuild(size, words)
    if (built) return built
  }
  return null
}

function lineBetween(start: number, end: number, size: number): number[] | null {
  const startRow = Math.floor(start / size)
  const startCol = start % size
  const endRow = Math.floor(end / size)
  const endCol = end % size
  const rowDelta = endRow - startRow
  const colDelta = endCol - startCol
  const straight = rowDelta === 0 || colDelta === 0 || Math.abs(rowDelta) === Math.abs(colDelta)
  if (!straight) return null
  const steps = Math.max(Math.abs(rowDelta), Math.abs(colDelta))
  const rowStep = steps === 0 ? 0 : rowDelta / steps
  const colStep = steps === 0 ? 0 : colDelta / steps
  const cells: number[] = []
  for (let step = 0; step <= steps; step += 1) {
    cells.push((startRow + rowStep * step) * size + (startCol + colStep * step))
  }
  return cells
}

function parseCustomWords(raw: string, size: number): string[] {
  const seen = new Set<string>()
  for (const piece of raw.split(/[^a-zA-Z]+/)) {
    const word = piece.toUpperCase()
    if (word.length < 3 || word.length > size || seen.has(word)) continue
    seen.add(word)
  }
  return [...seen].slice(0, 12)
}

function formatSeconds(total: number): string {
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export default function WordSearchPage() {
  const [themeId, setThemeId] = useState(THEMES[0].id)
  const [size, setSize] = useState(10)
  const [customText, setCustomText] = useState('')
  const [customWords, setCustomWords] = useState<string[] | null>(null)
  const [built, setBuilt] = useState<BuiltGrid | null>(() => buildGrid(10, THEMES[0].words))
  const [foundWords, setFoundWords] = useState<string[]>([])
  const [foundCells, setFoundCells] = useState<Set<number>>(() => new Set())
  const [selected, setSelected] = useState<number | null>(null)
  const [flash, setFlash] = useState<number[]>([])
  const [seconds, setSeconds] = useState(0)
  const [message, setMessage] = useState('Click the first letter of a word, then the last letter to lock it in.')
  const [best, setBest] = useState<number | null>(() => readPersonalBest(BEST_KEY))
  const flashTimer = useRef<number | null>(null)

  const activeTheme = THEMES.find((theme) => theme.id === themeId) ?? THEMES[0]
  const activeWords = customWords ?? activeTheme.words
  const allFound = built !== null && foundWords.length === built.placed.length

  useEffect(() => {
    return () => {
      if (flashTimer.current !== null) window.clearTimeout(flashTimer.current)
    }
  }, [])

  useEffect(() => {
    if (built === null || allFound) return
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(id)
  }, [built, allFound])

  const triggerFlash = useCallback((cells: number[]) => {
    setFlash(cells)
    if (flashTimer.current !== null) window.clearTimeout(flashTimer.current)
    flashTimer.current = window.setTimeout(() => setFlash([]), 600)
  }, [])

  const startRound = (nextSize: number, words: string[]) => {
    setSize(nextSize)
    setBuilt(buildGrid(nextSize, words))
    setFoundWords([])
    setFoundCells(new Set())
    setSelected(null)
    setFlash([])
    setSeconds(0)
    setMessage('Click the first letter of a word, then the last letter to lock it in.')
  }

  const selectTheme = (theme: Theme) => {
    setThemeId(theme.id)
    setCustomWords(null)
    startRound(size, theme.words)
  }

  const applyCustom = () => {
    const words = parseCustomWords(customText, 12)
    if (words.length < 4) {
      setMessage('Enter at least 4 words, 3-12 letters each, separated by spaces or commas.')
      return
    }
    setCustomWords(words)
    startRound(size, words)
  }

  const handleCellClick = (index: number) => {
    if (built === null || allFound) return
    if (selected === null) {
      setSelected(index)
      return
    }
    if (selected === index) {
      setSelected(null)
      return
    }
    const line = lineBetween(selected, index, built.size)
    if (line === null) {
      triggerFlash([selected, index])
      setMessage('Letters must line up in a straight row, column or diagonal.')
      setSelected(null)
      return
    }
    const forward = line.map((cell) => built.letters[cell]).join('')
    const reverse = [...forward].reverse().join('')
    const hit = built.placed.find(
      (entry) => !foundWords.includes(entry.word) && (entry.word === forward || entry.word === reverse),
    )
    if (hit) {
      const nextFound = [...foundWords, hit.word]
      setFoundWords(nextFound)
      setFoundCells((prev) => {
        const next = new Set(prev)
        for (const cell of line) next.add(cell)
        return next
      })
      setSelected(null)
      if (nextFound.length === built.placed.length) {
        setMessage('All words found!')
      } else {
        setMessage(`Found ${hit.word}!`)
      }
      return
    }
    triggerFlash(line)
    setMessage(`"${forward}" is not on the list — try again.`)
    setSelected(null)
  }

  useEffect(() => {
    if (!allFound) return
    const previous = readPersonalBest(BEST_KEY)
    if (previous === null || seconds < previous) {
      savePersonalBest(BEST_KEY, seconds, 'low')
      setBest(seconds)
    }
  }, [allFound, seconds])

  return (
    <ToolLayout slug="word-search">
      <div className={toolPanel}>
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-muted">
            Words hide in every direction — across, down, backwards and diagonally. Pick a theme or paste your own
            words, then click a word's first letter and last letter to circle it. Grids are generated locally, so the
            puzzle works fully offline.
          </p>

          {allFound ? (
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-tint px-4 py-3">
              <Trophy aria-hidden="true" className="h-5 w-5 text-accent" />
              <p className="text-sm font-bold text-accent">Grid cleared in {formatSeconds(seconds)}!</p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-center gap-2">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => selectTheme(theme)}
                aria-pressed={themeId === theme.id && customWords === null}
                className={themeId === theme.id && customWords === null ? primaryButton : secondaryButton}
              >
                {theme.label}
              </button>
            ))}
            {[10, 12].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => startRound(option, activeWords)}
                aria-pressed={size === option}
                className={size === option ? primaryButton : secondaryButton}
              >
                {option}×{option}
              </button>
            ))}
            <button type="button" data-testid="word-search-restart" onClick={() => startRound(size, activeWords)} className={secondaryButton}>
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              New game
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p data-testid="word-search-status" className="text-sm text-muted">
              {message}
            </p>
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-accent">
              <Timer aria-hidden="true" className="h-4 w-4" />
              {foundWords.length}/{built ? built.placed.length : 0} · {formatSeconds(seconds)}
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
            <div>
              {built ? (
                <div
                  data-testid="word-search-grid"
                  className={`mx-auto grid w-fit gap-0.5 rounded-2xl border-2 border-line bg-surface p-1.5 ${
                    built.size === 10 ? 'grid-cols-10' : 'grid-cols-12'
                  }`}
                >
                  {built.letters.map((letter, index) => {
                    const isSelected = selected === index
                    const isFound = foundCells.has(index)
                    const isFlashing = flash.includes(index)
                    return (
                      <button
                        key={index}
                        type="button"
                        data-testid="word-search-cell"
                        aria-pressed={isSelected}
                        aria-label={`Row ${Math.floor(index / built.size) + 1} column ${(index % built.size) + 1}, letter ${letter}`}
                        onClick={() => handleCellClick(index)}
                        className={`flex items-center justify-center rounded-lg border border-line font-bold uppercase transition ${
                          built.size === 10 ? 'h-8 w-8 text-sm sm:h-9 sm:w-9' : 'h-7 w-7 text-xs sm:h-8 sm:w-8'
                        } ${isSelected ? 'border-ink bg-ink text-surface' : isFound ? 'bg-tint text-accent' : isFlashing ? 'text-danger' : 'text-ink'}`}
                      >
                        {letter}
                      </button>
                    )
                  })}
                </div>
              ) : (
                <p className="text-sm text-danger">Could not fit those words — press New game to retry.</p>
              )}
            </div>

            <div data-testid="word-search-words" className="space-y-3">
              <ul className="grid grid-cols-2 gap-1 text-sm">
                {built
                  ? built.placed.map((entry) => (
                      <li
                        key={entry.word}
                        className={foundWords.includes(entry.word) ? 'font-bold text-accent line-through' : 'text-ink'}
                      >
                        {entry.word}
                      </li>
                    ))
                  : null}
              </ul>
              <form
                className="space-y-2"
                onSubmit={(event) => {
                  event.preventDefault()
                  applyCustom()
                }}
              >
                <input
                  value={customText}
                  onChange={(event) => setCustomText(event.target.value)}
                  placeholder="Or paste your own words: tiger, comet, waffle…"
                  className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                />
                <button type="submit" className={secondaryButton}>
                  Use words
                </button>
              </form>
            </div>
          </div>

          <p className="text-center text-xs text-muted">
            Best clear time: {best === null ? 'no record yet' : formatSeconds(best)} · Words run in 8 directions and
            may share letters.
          </p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
