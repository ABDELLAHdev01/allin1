import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eraser, Pencil, RotateCcw, Timer, Trophy } from 'lucide-react'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import AdSlot from '../../components/AdSlot'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { readPersonalBest, savePersonalBest } from '../../lib/typingEngine'
import { findConflicts, formatTime, generatePuzzle, DIFFICULTIES } from './engine'
import type { Difficulty, Grid } from './engine'

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
}

const BEST_KEYS: Record<Difficulty, string> = {
  easy: 'sudoku-best-easy',
  medium: 'sudoku-best-medium',
  hard: 'sudoku-best-hard',
}

interface GameState {
  puzzle: Grid
  solution: Grid
  board: Grid
  notes: number[]
}

function createGame(level: Difficulty): GameState {
  const generated = generatePuzzle(level)
  return {
    puzzle: generated.puzzle,
    solution: generated.solution,
    board: generated.puzzle.slice(),
    notes: Array.from({ length: 81 }, () => 0),
  }
}

export default function SudokuPage() {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [game, setGame] = useState<GameState>(() => createGame('easy'))
  const [selected, setSelected] = useState<number | null>(null)
  const [notesMode, setNotesMode] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [newRecord, setNewRecord] = useState(false)
  const [bests, setBests] = useState<Record<Difficulty, number | null>>(() => ({
    easy: readPersonalBest(BEST_KEYS.easy),
    medium: readPersonalBest(BEST_KEYS.medium),
    hard: readPersonalBest(BEST_KEYS.hard),
  }))

  const conflicts = useMemo(() => findConflicts(game.board), [game])
  const solved = useMemo(
    () => game.board.every((value, index) => value === game.solution[index]),
    [game],
  )

  useEffect(() => {
    if (solved) return
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(id)
  }, [solved])

  useEffect(() => {
    if (!solved) return
    const key = BEST_KEYS[difficulty]
    const previous = readPersonalBest(key)
    if (previous === null || seconds < previous) setNewRecord(true)
    savePersonalBest(key, seconds, 'low')
    setBests((prev) => ({ ...prev, [difficulty]: readPersonalBest(key) }))
  }, [solved, difficulty, seconds])

  const newGame = useCallback((nextDifficulty: Difficulty) => {
    setDifficulty(nextDifficulty)
    setGame(createGame(nextDifficulty))
    setSelected(null)
    setNotesMode(false)
    setSeconds(0)
    setMistakes(0)
    setNewRecord(false)
  }, [])

  const applyDigit = useCallback(
    (index: number, digit: number) => {
      if (game.puzzle[index] !== 0) return
      if (game.board[index] !== 0) return
      if (notesMode) {
        setGame((prev) => {
          const notes = prev.notes.slice()
          notes[index] ^= 1 << digit
          return { ...prev, notes }
        })
        return
      }
      if (game.solution[index] !== digit) setMistakes((count) => count + 1)
      setGame((prev) => {
        const board = prev.board.slice()
        board[index] = digit
        return { ...prev, board }
      })
    },
    [game, notesMode],
  )

  const eraseCell = useCallback(
    (index: number) => {
      if (game.puzzle[index] !== 0) return
      if (game.board[index] !== 0) {
        setGame((prev) => {
          const board = prev.board.slice()
          board[index] = 0
          return { ...prev, board }
        })
        return
      }
      if (game.notes[index] !== 0) {
        setGame((prev) => {
          const notes = prev.notes.slice()
          notes[index] = 0
          return { ...prev, notes }
        })
      }
    },
    [game],
  )

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const key = event.key
      if (key >= '1' && key <= '9') {
        if (selected !== null && !solved) applyDigit(selected, Number(key))
        event.preventDefault()
        return
      }
      if (key === 'Backspace' || key === 'Delete' || key === '0') {
        if (selected !== null && !solved) eraseCell(selected)
        event.preventDefault()
        return
      }
      if (key === 'n' || key === 'N') {
        if (!solved) setNotesMode((mode) => !mode)
        return
      }
      if (selected === null) return
      const row = Math.floor(selected / 9)
      const col = selected % 9
      let next: number | null = null
      if (key === 'ArrowUp' && row > 0) next = selected - 9
      if (key === 'ArrowDown' && row < 8) next = selected + 9
      if (key === 'ArrowLeft' && col > 0) next = selected - 1
      if (key === 'ArrowRight' && col < 8) next = selected + 1
      if (next !== null) {
        setSelected(next)
        event.preventDefault()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [applyDigit, eraseCell, selected, solved])

  const selectedValue = selected !== null ? game.board[selected] : 0

  return (
    <ToolLayout slug="sudoku">
      <div className={toolPanel}>
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-muted">
            A fresh sudoku grid is generated right in your browser on every round. Fill the 81 cells with digits 1-9 —
            each row, column and 3×3 box needs every digit exactly once. Use pencil marks, conflict highlighting and a
            running timer to crack it; nothing ever leaves your device.
          </p>

          {solved ? (
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-tint px-4 py-3">
              <Trophy aria-hidden="true" className="h-5 w-5 text-accent" />
              <p className="text-sm font-bold text-accent">
                Solved in {formatTime(seconds)}{newRecord ? ' — new best time!' : ''}
              </p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-center gap-2">
            {DIFFICULTIES.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => newGame(level)}
                aria-pressed={difficulty === level}
                className={difficulty === level ? primaryButton : secondaryButton}
              >
                {DIFFICULTY_LABELS[level]}
              </button>
            ))}
            <button type="button" data-testid="sudoku-restart" onClick={() => newGame(difficulty)} className={secondaryButton}>
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              New game
            </button>
            <button
              type="button"
              data-testid="sudoku-notes"
              onClick={() => setNotesMode((mode) => !mode)}
              aria-pressed={notesMode}
              disabled={solved}
              className={notesMode ? primaryButton : secondaryButton}
            >
              <Pencil aria-hidden="true" className="h-4 w-4" />
              Notes {notesMode ? 'on' : 'off'}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p data-testid="sudoku-status" className="text-sm text-muted">
              {solved
                ? 'Solved — every row, column and box checks out.'
                : `${DIFFICULTY_LABELS[difficulty]} • ${mistakes} mistake${mistakes === 1 ? '' : 's'}${notesMode ? ' • notes on' : ''}`}
            </p>
            <p data-testid="sudoku-timer" className="inline-flex items-center gap-1.5 text-sm font-bold text-accent">
              <Timer aria-hidden="true" className="h-4 w-4" />
              {formatTime(seconds)}
            </p>
          </div>

          <div className="flex justify-center">
            <div
              data-testid="sudoku-board"
              className="inline-grid grid-cols-9 overflow-hidden rounded-2xl border-2 border-line bg-surface"
            >
              {game.board.map((value, index) => {
                const row = Math.floor(index / 9)
                const col = index % 9
                const isGiven = game.puzzle[index] !== 0
                const isSelected = selected === index
                const isConflict = conflicts.has(index)
                const sameDigit = value !== 0 && value === selectedValue && !isSelected
                const notesMask = game.notes[index]
                const borders = `${row % 3 === 0 ? 'border-t-2' : 'border-t'} ${col % 3 === 0 ? 'border-l-2' : 'border-l'}`
                const background = isSelected || sameDigit ? 'bg-tint' : 'bg-surface'
                const textColor = isConflict
                  ? 'text-danger'
                  : isGiven
                    ? 'font-bold text-ink'
                    : 'font-semibold text-accent'
                return (
                  <button
                    key={index}
                    type="button"
                    data-testid="sudoku-cell"
                    aria-pressed={isSelected}
                    aria-label={`Row ${row + 1} column ${col + 1}`}
                    onClick={() => setSelected(index)}
                    className={`flex h-9 w-9 items-center justify-center border-line text-sm transition-colors sm:h-11 sm:w-11 sm:text-base ${borders} ${background} ${textColor}`}
                  >
                    {value !== 0 ? (
                      value
                    ) : notesMask !== 0 ? (
                      <span className="grid h-full w-full grid-cols-3 grid-rows-3 p-0.5 text-[7px] font-semibold leading-none text-accent sm:text-[9px]">
                        {DIGITS.map((digit) => (
                          <span key={digit}>{(notesMask & (1 << digit)) !== 0 ? digit : ''}</span>
                        ))}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <div data-testid="sudoku-pad" className="grid w-full max-w-[280px] grid-cols-5 gap-2">
              {DIGITS.map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => {
                    if (selected !== null) applyDigit(selected, digit)
                  }}
                  disabled={solved || selected === null}
                  className={`${secondaryButton} disabled:opacity-40`}
                >
                  {digit}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  if (selected !== null) eraseCell(selected)
                }}
                disabled={solved || selected === null}
                className={`${secondaryButton} disabled:opacity-40`}
              >
                <Eraser aria-hidden="true" className="h-4 w-4" />
                Erase
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-muted">
            Best {DIFFICULTY_LABELS[difficulty]} time:{' '}
            {bests[difficulty] === null ? 'no record yet' : formatTime(bests[difficulty])}
            {' · '}Keyboard: arrows move, 1-9 enters a digit, N toggles notes, Backspace erases.
          </p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
