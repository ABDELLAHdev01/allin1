import { parse as parseYaml } from 'yaml'

export type PaneFormat = 'auto' | 'json' | 'yaml'

export type ParseResult =
  | { ok: true; format: 'JSON' | 'YAML'; value: unknown; lines: string[] }
  | { ok: false; message: string }

export type DiffOp = 'equal' | 'add' | 'remove'

export interface DiffRow {
  op: DiffOp
  text: string
}

const MAX_DIFF_CELLS = 30_000_000

/** Sorts object keys recursively so key order and formatting never affect the diff. */
function normalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalize)
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([key, item]) => [key, normalize(item)]),
    )
  }
  return value
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

/** V8 JSON.parse errors often only report a character position — upgrade it to line/column. */
function withJsonPosition(raw: string, error: unknown): string {
  const message = errorMessage(error)
  if (/line \d+ column \d+/.test(message)) return message
  const position = /position (\d+)/.exec(message)
  if (position === null) return message
  const index = Math.min(Number(position[1]), raw.length)
  const before = raw.slice(0, index)
  const line = (before.match(/\n/g) ?? []).length + 1
  const column = index - (before.lastIndexOf('\n') + 1) + 1
  return `${message.replace(/\s*\(line \d+ column \d+\)/, '').trim()} (line ${line}, column ${column})`
}

function canonicalLines(value: unknown, format: 'JSON' | 'YAML'): ParseResult {
  try {
    return { ok: true, format, value, lines: JSON.stringify(normalize(value), null, 2).split('\n') }
  } catch {
    return { ok: false, message: 'The input parses but cannot be represented as plain JSON data.' }
  }
}

export function parsePane(text: string, format: PaneFormat): ParseResult {
  if (text.trim() === '') return { ok: true, format: 'JSON', value: undefined, lines: [] }

  let jsonFailure = ''
  if (format !== 'yaml') {
    try {
      const value: unknown = JSON.parse(text)
      return canonicalLines(value, 'JSON')
    } catch (error) {
      jsonFailure = `Invalid JSON — ${withJsonPosition(text, error)}`
      if (format === 'json') return { ok: false, message: jsonFailure }
    }
  }

  try {
    const value: unknown = parseYaml(text)
    return canonicalLines(value, 'YAML')
  } catch (error) {
    const yamlFailure = `Invalid YAML — ${errorMessage(error)}`
    if (format === 'yaml') return { ok: false, message: yamlFailure }
    // Auto: report whichever syntax the text looks like most.
    return { ok: false, message: /^[{[]/.test(text.trim()) ? jsonFailure : yamlFailure }
  }
}

/** Longest-common-subsequence line diff. Throws when the inputs exceed the render cap. */
export function diffLines(before: string[], after: string[]): DiffRow[] {
  const n = before.length
  const m = after.length
  if ((n + 1) * (m + 1) > MAX_DIFF_CELLS) {
    throw new Error('too-large')
  }
  const width = m + 1
  const moves = new Uint8Array((n + 1) * width)
  let previous = new Int32Array(width)
  let current = new Int32Array(width)
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      if (before[i - 1] === after[j - 1]) {
        current[j] = previous[j - 1] + 1
        moves[i * width + j] = 1
      } else if (previous[j] >= current[j - 1]) {
        current[j] = previous[j]
        moves[i * width + j] = 2
      } else {
        current[j] = current[j - 1]
        moves[i * width + j] = 3
      }
    }
    const swap = previous
    previous = current
    current = swap
  }
  const rows: DiffRow[] = []
  let i = n
  let j = m
  while (i > 0 || j > 0) {
    const move = i > 0 && j > 0 ? moves[i * width + j] : i > 0 ? 2 : 3
    if (move === 1) {
      rows.push({ op: 'equal', text: before[i - 1] })
      i -= 1
      j -= 1
    } else if (move === 2) {
      rows.push({ op: 'remove', text: before[i - 1] })
      i -= 1
    } else {
      rows.push({ op: 'add', text: after[j - 1] })
      j -= 1
    }
  }
  return rows.reverse()
}

/** Unified-diff-style text export. */
export function diffToText(rows: DiffRow[]): string {
  const body = rows.map((row) => `${row.op === 'add' ? '+' : row.op === 'remove' ? '-' : ' '} ${row.text}`)
  return ['--- input A', '+++ input B', ...body].join('\n')
}
