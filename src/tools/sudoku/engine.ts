export type Difficulty = 'easy' | 'medium' | 'hard'
export type Grid = number[]

export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard']

const GIVENS: Record<Difficulty, number> = { easy: 40, medium: 32, hard: 26 }

const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

const UNITS: number[][] = buildUnits()

function buildUnits(): number[][] {
  const units: number[][] = []
  for (let row = 0; row < 9; row += 1) {
    const cells: number[] = []
    for (let col = 0; col < 9; col += 1) cells.push(row * 9 + col)
    units.push(cells)
  }
  for (let col = 0; col < 9; col += 1) {
    const cells: number[] = []
    for (let row = 0; row < 9; row += 1) cells.push(row * 9 + col)
    units.push(cells)
  }
  for (let boxRow = 0; boxRow < 3; boxRow += 1) {
    for (let boxCol = 0; boxCol < 3; boxCol += 1) {
      const cells: number[] = []
      for (let dr = 0; dr < 3; dr += 1) {
        for (let dc = 0; dc < 3; dc += 1) {
          cells.push((boxRow * 3 + dr) * 9 + (boxCol * 3 + dc))
        }
      }
      units.push(cells)
    }
  }
  return units
}

export function digitOk(grid: Grid, index: number, digit: number): boolean {
  const row = Math.floor(index / 9)
  const col = index % 9
  for (let step = 0; step < 9; step += 1) {
    if (grid[row * 9 + step] === digit) return false
    if (grid[step * 9 + col] === digit) return false
  }
  const boxRow = Math.floor(row / 3) * 3
  const boxCol = Math.floor(col / 3) * 3
  for (let dr = 0; dr < 3; dr += 1) {
    for (let dc = 0; dc < 3; dc += 1) {
      if (grid[(boxRow + dr) * 9 + (boxCol + dc)] === digit) return false
    }
  }
  return true
}

function shuffled<T>(items: readonly T[]): T[] {
  const copy = items.slice()
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = copy[i]
    copy[i] = copy[j]
    copy[j] = swap
  }
  return copy
}

export function generateSolvedGrid(): Grid {
  const grid: Grid = Array.from({ length: 81 }, () => 0)
  const fill = (index: number): boolean => {
    if (index === 81) return true
    for (const digit of shuffled(DIGITS)) {
      if (!digitOk(grid, index, digit)) continue
      grid[index] = digit
      if (fill(index + 1)) return true
      grid[index] = 0
    }
    return false
  }
  fill(0)
  return grid
}

export function countSolutions(grid: Grid, limit: number): number {
  let bestIndex = -1
  let bestCandidates: number[] = []
  for (let index = 0; index < 81; index += 1) {
    if (grid[index] !== 0) continue
    const candidates: number[] = []
    for (let digit = 1; digit <= 9; digit += 1) {
      if (digitOk(grid, index, digit)) candidates.push(digit)
    }
    if (candidates.length === 0) return 0
    if (bestIndex === -1 || candidates.length < bestCandidates.length) {
      bestIndex = index
      bestCandidates = candidates
    }
    if (bestCandidates.length === 1) break
  }
  if (bestIndex === -1) return 1
  let total = 0
  for (const digit of bestCandidates) {
    grid[bestIndex] = digit
    total += countSolutions(grid, limit - total)
    grid[bestIndex] = 0
    if (total >= limit) return total
  }
  return total
}

export interface GeneratedPuzzle {
  puzzle: Grid
  solution: Grid
  givens: number
}

export function generatePuzzle(difficulty: Difficulty): GeneratedPuzzle {
  const solution = generateSolvedGrid()
  const puzzle = solution.slice()
  const target = GIVENS[difficulty]
  let givens = 81
  const order = shuffled(Array.from({ length: 81 }, (_, index) => index))
  for (const index of order) {
    if (givens <= target) break
    const removed = puzzle[index]
    puzzle[index] = 0
    if (countSolutions(puzzle.slice(), 2) === 1) {
      givens -= 1
    } else {
      puzzle[index] = removed
    }
  }
  return { puzzle, solution, givens }
}

export function findConflicts(board: Grid): Set<number> {
  const conflicts = new Set<number>()
  for (const unit of UNITS) {
    const seen = new Map<number, number>()
    for (const index of unit) {
      const value = board[index]
      if (value === 0) continue
      const first = seen.get(value)
      if (first === undefined) {
        seen.set(value, index)
      } else {
        conflicts.add(first)
        conflicts.add(index)
      }
    }
  }
  return conflicts
}

export function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
