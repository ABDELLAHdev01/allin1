import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowRight, Check, Eye, RotateCcw, Trophy } from 'lucide-react'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import AdSlot from '../../components/AdSlot'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { buildCrossword, CROSSWORD_PATTERNS } from './puzzles'
import type { BuiltCrossword, CrosswordDirection, CrosswordPattern, CrosswordSlot } from './puzzles'

const COLUMN_CLASSES: Record<number, string> = {
  5: 'grid-cols-5',
  6: 'grid-cols-6',
  7: 'grid-cols-7',
}

function blankLetters(size: number): string[] {
  return Array.from({ length: size }, () => '')
}

export default function CrosswordPuzzlePage() {
  const [patternId, setPatternId] = useState(CROSSWORD_PATTERNS[0].id)
  const [built, setBuilt] = useState<BuiltCrossword | null>(() => buildCrossword(CROSSWORD_PATTERNS[0]))
  const [letters, setLetters] = useState<string[]>(() =>
    built ? blankLetters(built.width * built.height) : [],
  )
  const [wrong, setWrong] = useState<Set<number>>(() => new Set())
  const [selected, setSelected] = useState<number | null>(() => {
    if (!built) return null
    const first = built.slots[0]
    return first ? first.cells[0] : null
  })
  const [direction, setDirection] = useState<CrosswordDirection>('across')
  const [message, setMessage] = useState('Tap any white cell and type — Space flips direction.')

  const pattern = CROSSWORD_PATTERNS.find((item) => item.id === patternId) ?? CROSSWORD_PATTERNS[0]

  const slotMap = useMemo(() => {
    const map = new Map<number, CrosswordSlot[]>()
    if (built) {
      for (const slot of built.slots) {
        for (const cell of slot.cells) {
          const existing = map.get(cell)
          if (existing) existing.push(slot)
          else map.set(cell, [slot])
        }
      }
    }
    return map
  }, [built])

  const currentSlot = useMemo<CrosswordSlot | null>(() => {
    if (!built || selected === null) return null
    const options = slotMap.get(selected) ?? []
    const preferred = options.find((slot) => slot.direction === direction)
    if (preferred) return preferred
    return options[0] ?? null
  }, [built, selected, slotMap, direction])

  const solved = useMemo(() => {
    if (!built) return false
    return built.solution.every((cell, index) => cell === null || letters[index] === cell)
  }, [built, letters])

  const whiteTotal = built ? built.solution.filter((cell) => cell !== null).length : 0
  const filledTotal = built
    ? built.solution.reduce(
        (count, cell, index) => (cell !== null && letters[index] !== '' ? count + 1 : count),
        0,
      )
    : 0

  const startPuzzle = (nextPattern: CrosswordPattern) => {
    setPatternId(nextPattern.id)
    const next = buildCrossword(nextPattern)
    setBuilt(next)
    setLetters(next ? blankLetters(next.width * next.height) : [])
    setWrong(new Set())
    setDirection('across')
    const firstSlot = next ? next.slots[0] : undefined
    setSelected(firstSlot ? firstSlot.cells[0] : null)
    setMessage(next ? 'Fresh grid ready — tap a cell and type.' : 'Could not build that grid, try again.')
  }

  const focusSlot = (slot: CrosswordSlot) => {
    setSelected(slot.cells[0])
    setDirection(slot.direction)
  }

  const handleCellClick = (index: number) => {
    const options = slotMap.get(index) ?? []
    if (options.length === 0) return
    setSelected(index)
    const preferred = options.find((slot) => slot.direction === direction)
    if (!preferred) {
      const fallback = options[0]
      if (fallback) setDirection(fallback.direction)
    }
  }

  const typeLetter = (letter: string) => {
    if (!built || !currentSlot || selected === null || solved) return
    const target = selected
    setLetters((prev) => {
      const next = prev.slice()
      next[target] = letter
      return next
    })
    if (wrong.has(target)) {
      setWrong((prev) => {
        const nextWrong = new Set(prev)
        nextWrong.delete(target)
        return nextWrong
      })
    }
    const cells = currentSlot.cells
    const position = cells.indexOf(target)
    if (position >= 0 && position < cells.length - 1) setSelected(cells[position + 1])
  }

  const backspace = () => {
    if (!built || !currentSlot || selected === null || solved) return
    const cell = selected
    if (letters[cell] !== '') {
      setLetters((prev) => {
        const next = prev.slice()
        next[cell] = ''
        return next
      })
      return
    }
    const cells = currentSlot.cells
    const position = cells.indexOf(cell)
    if (position <= 0) return
    const previousCell = cells[position - 1]
    setLetters((prev) => {
      const next = prev.slice()
      next[previousCell] = ''
      return next
    })
    setSelected(previousCell)
  }

  const advanceSlot = () => {
    if (!built || !currentSlot) return
    const siblings = built.slots.filter((slot) => slot.direction === currentSlot.direction)
    const position = siblings.findIndex((slot) => slot.number === currentSlot.number)
    if (position < 0) return
    const next = siblings[(position + 1) % siblings.length]
    setSelected(next.cells[0])
    setDirection(next.direction)
  }

  const revealLetter = () => {
    if (!built || selected === null) return
    const answer = built.solution[selected]
    if (answer === null) return
    setLetters((prev) => {
      const next = prev.slice()
      next[selected] = answer
      return next
    })
    setWrong((prev) => {
      const nextWrong = new Set(prev)
      nextWrong.delete(selected)
      return nextWrong
    })
  }

  const revealWord = () => {
    if (!built || !currentSlot) return
    const target = currentSlot
    setLetters((prev) => {
      const next = prev.slice()
      target.cells.forEach((cell, position) => {
        next[cell] = target.answer.charAt(position)
      })
      return next
    })
  }

  const checkAnswers = () => {
    if (!built) return
    const mismatches = new Set<number>()
    built.solution.forEach((cell, index) => {
      if (cell !== null && letters[index] !== '' && letters[index] !== cell) mismatches.add(index)
    })
    setWrong(mismatches)
    setMessage(
      mismatches.size === 0
        ? 'No wrong letters so far — keep going!'
        : `${mismatches.size} wrong letter${mismatches.size === 1 ? '' : 's'} flagged in red.`,
    )
  }

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === 'Backspace') {
        backspace()
        event.preventDefault()
        return
      }
      if (event.key === 'Enter') {
        advanceSlot()
        event.preventDefault()
        return
      }
      if (event.key === ' ') {
        setDirection((prev) => (prev === 'across' ? 'down' : 'across'))
        event.preventDefault()
        return
      }
      if (/^[a-zA-Z]$/.test(event.key)) {
        typeLetter(event.key.toUpperCase())
        event.preventDefault()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [backspace, advanceSlot, typeLetter])

  const acrossSlots = built ? built.slots.filter((slot) => slot.direction === 'across') : []
  const downSlots = built ? built.slots.filter((slot) => slot.direction === 'down') : []

  const renderClue = (slot: CrosswordSlot) => {
    const done = slot.cells.every((cell, position) => letters[cell] === slot.answer.charAt(position))
    const active = currentSlot !== null && currentSlot.number === slot.number && currentSlot.direction === slot.direction
    return (
      <li key={`${slot.direction}-${slot.number}`}>
        <button
          type="button"
          onClick={() => focusSlot(slot)}
          className={`w-full rounded-xl px-2 py-1 text-left text-sm transition ${
            active ? 'bg-tint font-bold text-accent' : done ? 'text-muted line-through' : 'text-ink hover:bg-tint'
          }`}
        >
          {slot.number}. {slot.clue}
        </button>
      </li>
    )
  }

  return (
    <ToolLayout slug="crossword-puzzle">
      <div className={toolPanel}>
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-muted">
            Three mini crosswords with hand-built grids run entirely in your browser — each one ships with numbered
            across and down clues, and New puzzle swaps in a fresh arrangement. Type letters, check yourself, reveal
            when stuck, and stay fully offline.
          </p>

          {solved ? (
            <div className="flex items-center gap-2 rounded-2xl border border-line bg-tint px-4 py-3">
              <Trophy aria-hidden="true" className="h-5 w-5 text-accent" />
              <p className="text-sm font-bold text-accent">Solved! Every word fits — nicely done.</p>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-center gap-2">
            {CROSSWORD_PATTERNS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => startPuzzle(item)}
                aria-pressed={patternId === item.id}
                className={patternId === item.id ? primaryButton : secondaryButton}
              >
                {item.label}
              </button>
            ))}
            <button type="button" onClick={() => startPuzzle(pattern)} className={secondaryButton}>
              <RotateCcw aria-hidden="true" className="h-4 w-4" />
              New puzzle
            </button>
          </div>

          <div className="rounded-2xl border border-line bg-soft px-4 py-3 text-sm">
            {currentSlot ? (
              <p className="flex flex-wrap items-center gap-1.5 font-bold text-ink">
                {currentSlot.direction === 'across' ? (
                  <ArrowRight aria-hidden="true" className="h-4 w-4 text-accent" />
                ) : (
                  <ArrowDown aria-hidden="true" className="h-4 w-4 text-accent" />
                )}
                {currentSlot.number}. {currentSlot.clue}
                <span className="font-normal text-muted">({currentSlot.answer.length} letters)</span>
              </p>
            ) : (
              <p className="text-muted">Select a cell to see its clue.</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p data-testid="crossword-puzzle-status" className="text-sm text-muted">
              {solved ? 'Solved!' : `${filledTotal}/${whiteTotal} letters placed · ${message}`}
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
            <div>
              {built ? (
                <div
                  data-testid="crossword-puzzle-grid"
                  className={`mx-auto grid w-fit gap-0.5 rounded-2xl border-2 border-line bg-surface p-1.5 ${COLUMN_CLASSES[built.width] ?? 'grid-cols-5'}`}
                >
                  {built.solution.map((answer, index) =>
                    answer === null ? (
                      <div
                        key={index}
                        data-testid="crossword-puzzle-cell"
                        aria-hidden="true"
                        className="h-10 w-10 rounded-lg bg-ink sm:h-11 sm:w-11"
                      />
                    ) : (
                      <button
                        key={index}
                        type="button"
                        data-testid="crossword-puzzle-cell"
                        aria-pressed={selected === index}
                        onClick={() => handleCellClick(index)}
                        className={`relative flex h-10 w-10 items-center justify-center rounded-lg border text-lg font-bold uppercase transition sm:h-11 sm:w-11 ${
                          selected === index
                            ? 'border-accent bg-tint text-accent'
                            : wrong.has(index)
                              ? 'border-line text-danger'
                              : 'border-line bg-surface text-ink'
                        }`}
                      >
                        {built.cellNumbers[index] > 0 ? (
                          <span className="absolute left-1 top-0.5 text-[9px] font-semibold text-muted">
                            {built.cellNumbers[index]}
                          </span>
                        ) : null}
                        <span>{letters[index]}</span>
                      </button>
                    ),
                  )}
                </div>
              ) : (
                <p className="text-sm text-danger">Could not build a grid — press New puzzle to retry.</p>
              )}
            </div>

            <div data-testid="crossword-puzzle-clues" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <h3 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-ink">
                  <ArrowRight aria-hidden="true" className="h-4 w-4 text-accent" />
                  Across
                </h3>
                <ul className="space-y-0.5">{acrossSlots.map(renderClue)}</ul>
              </div>
              <div>
                <h3 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-ink">
                  <ArrowDown aria-hidden="true" className="h-4 w-4 text-accent" />
                  Down
                </h3>
                <ul className="space-y-0.5">{downSlots.map(renderClue)}</ul>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="crossword-puzzle-check"
              onClick={checkAnswers}
              disabled={!built || solved}
              className={primaryButton}
            >
              <Check aria-hidden="true" className="h-4 w-4" />
              Check
            </button>
            <span data-testid="crossword-puzzle-reveal" className="inline-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={revealLetter}
                disabled={!built || solved || selected === null}
                className={secondaryButton}
              >
                <Eye aria-hidden="true" className="h-4 w-4" />
                Reveal letter
              </button>
              <button
                type="button"
                onClick={revealWord}
                disabled={!built || solved || !currentSlot}
                className={secondaryButton}
              >
                <Eye aria-hidden="true" className="h-4 w-4" />
                Reveal word
              </button>
            </span>
          </div>

          <p className="text-center text-xs text-muted">
            Keyboard: letters type, Backspace erases, Enter jumps to the next clue, Space flips direction.
          </p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
