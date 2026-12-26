export type CrosswordDirection = 'across' | 'down'

export interface CrosswordPattern {
  id: string
  label: string
  width: number
  height: number
  blocks: number[]
}

export interface CrosswordSlot {
  number: number
  direction: CrosswordDirection
  row: number
  col: number
  cells: number[]
  answer: string
  clue: string
}

export interface BuiltCrossword {
  width: number
  height: number
  solution: (string | null)[]
  slots: CrosswordSlot[]
  cellNumbers: number[]
}

export const CROSSWORD_PATTERNS: CrosswordPattern[] = [
  { id: 'small', label: '5×5', width: 5, height: 5, blocks: [0, 12, 24] },
  { id: 'medium', label: '6×6', width: 6, height: 6, blocks: [0, 5, 14, 21, 30, 35] },
  { id: 'large', label: '7×7', width: 7, height: 7, blocks: [0, 6, 7, 14, 15, 18, 24, 30, 33, 34, 41, 42, 48] },
]

// Hand-checked full grids ('#' = blocked cell). Two fills per pattern are picked at random.
const CURATED: Record<string, string[][]> = {
  small: [
    ['#PAST', 'LATTE', 'AS#OR', 'STORM', 'TAKE#'],
    ['#CASE', 'GAMMA', 'ON#IS', 'ADULT', 'TYPE#'],
  ],
  medium: [
    ['#DATA#', 'GAMING', 'IT#EYE', 'VIA#ON', 'ENGINE', '#GONE#'],
    ['#GAVE#', 'DATING', 'AM#AGO', 'TIE#IN', 'ANYONE', '#GENE#'],
  ],
  large: [
    ['#UNTIL#', '#SEASON', '##AX#GO', 'JAR#FOR', 'AT#ME##', 'MODELS#', '#MOTTO#'],
    ['#ADMIN#', '#SEASON', '##BY#NO', 'EST#NEW', 'AT#SO##', 'TOMATO#', '#PETER#'],
  ],
}

const CLUES: Record<string, string> = {
  ADMIN: 'Site boss, informally',
  ADULT: 'Grown-up',
  AGO: 'Back in time',
  AM: 'First-person present',
  ANYONE: 'Whomever',
  AS: 'In the role of',
  AT: 'Located by',
  ATOM: 'Tiny physics unit',
  AX: "Woodsman's tool",
  BY: 'Beside',
  CANDY: 'Sweet treats',
  CASE: "Detective's project",
  DATA: 'Facts and figures',
  DATING: 'Seeing someone',
  DEBT: 'Money owed',
  DO: 'Perform',
  EAST: 'Sunrise direction',
  EAT: 'Have a meal',
  ENGINE: 'Motor',
  EST: 'Winter hrs. in D.C.',
  EYE: "Needle's threader",
  FELT: 'Squishy craft fabric',
  FOR: 'In favor of',
  GAMMA: 'Third Greek letter',
  GAMING: 'Playing video games',
  GAVE: 'Handed over',
  GENE: 'Heredity unit',
  GIVE: 'Hand over',
  GONE: 'Already left',
  GO: 'Get moving',
  GOAT: 'Barnyard climber',
  IN: 'Not out',
  IS: 'Exists',
  IT: 'That thing',
  JAM: 'Toast topper',
  JAR: 'Pickle keeper',
  LAST: 'Final',
  LATTE: 'Milky coffee order',
  LOGO: 'Corporate emblem',
  MAY: 'Might',
  ME: 'This person',
  MET: 'Encountered',
  MODELS: 'Runway walkers',
  MOTTO: 'Guiding slogan',
  NEAR: 'Close by',
  NEW: 'Fresh',
  NO: 'Negative vote',
  NONE: 'Not any',
  NOR: '"Neither" partner',
  NOTE: 'Short letter',
  NOW: 'At present',
  OK: 'Fine, informally',
  ON: 'Resting atop',
  OR: 'Choice word',
  PAST: 'Bygone time',
  PASTA: 'Rigatoni, e.g.',
  PETER: '___ out (fade away)',
  SAT: 'Rested',
  SEASON: 'Summer, for one',
  SMILE: 'Grin',
  SO: 'Therefore',
  STOP: 'Halt',
  STORE: 'Shopping spot',
  STORM: 'Thunderous weather',
  TAX: 'Income levy',
  TAKE: 'Grab',
  TERM: 'School stretch',
  TIE: 'Neckwear',
  TOMATO: 'Ketchup source',
  TYPE: 'Variety',
  UNTIL: 'Up to',
  UP: 'Skyward',
  US: 'You and me',
  VIA: 'By way of',
}

interface RawSlot {
  direction: CrosswordDirection
  cells: number[]
}

function extractSlots(blocks: boolean[], width: number, height: number): RawSlot[] {
  const slots: RawSlot[] = []
  for (let row = 0; row < height; row += 1) {
    let run: number[] = []
    for (let col = 0; col <= width; col += 1) {
      const index = row * width + col
      if (col < width && !blocks[index]) {
        run.push(index)
      } else {
        if (run.length >= 2) slots.push({ direction: 'across', cells: run })
        run = []
      }
    }
  }
  for (let col = 0; col < width; col += 1) {
    let run: number[] = []
    for (let row = 0; row <= height; row += 1) {
      const index = row * width + col
      if (row < height && !blocks[index]) {
        run.push(index)
      } else {
        if (run.length >= 2) slots.push({ direction: 'down', cells: run })
        run = []
      }
    }
  }
  return slots
}

function buildFromFill(pattern: CrosswordPattern, rows: string[]): BuiltCrossword | null {
  const size = pattern.width * pattern.height
  if (rows.length !== pattern.height) return null
  const solution: Array<string | null> = Array.from({ length: size }, () => null)
  rows.forEach((rowText, row) => {
    for (let col = 0; col < pattern.width; col += 1) {
      const ch = rowText.charAt(col)
      if (ch !== '#' && ch !== '') solution[row * pattern.width + col] = ch
    }
  })
  const blocks: boolean[] = Array.from({ length: size }, () => false)
  for (const index of pattern.blocks) {
    blocks[index] = true
    solution[index] = null
  }
  const rawSlots = extractSlots(blocks, pattern.width, pattern.height)
  if (rawSlots.length < 2) return null
  const cellNumbers: number[] = Array.from({ length: size }, () => 0)
  const startCells = new Set<number>()
  for (const slot of rawSlots) startCells.add(slot.cells[0])
  let nextNumber = 0
  for (let index = 0; index < size; index += 1) {
    if (!startCells.has(index)) continue
    nextNumber += 1
    cellNumbers[index] = nextNumber
  }
  const slots: CrosswordSlot[] = []
  for (const raw of rawSlots) {
    const answer = raw.cells.map((cell) => solution[cell] ?? '').join('')
    if (answer.length !== raw.cells.length) return null
    const clue = CLUES[answer] ?? ''
    if (clue === '') return null
    const first = raw.cells[0]
    slots.push({
      number: cellNumbers[first],
      direction: raw.direction,
      row: Math.floor(first / pattern.width),
      col: first % pattern.width,
      cells: raw.cells,
      answer,
      clue,
    })
  }
  slots.sort((a, b) => (a.direction === b.direction ? a.number - b.number : a.direction === 'across' ? -1 : 1))
  return { width: pattern.width, height: pattern.height, solution, slots, cellNumbers }
}

export function buildCrossword(pattern: CrosswordPattern): BuiltCrossword | null {
  const fills = CURATED[pattern.id]
  if (!fills) return null
  const pick = fills[Math.floor(Math.random() * fills.length)]
  if (!pick) return null
  return buildFromFill(pattern, pick)
}
