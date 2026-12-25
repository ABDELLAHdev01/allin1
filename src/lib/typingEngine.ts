/**
 * Pure typing-metric helpers shared by the Typing Speed tools.
 * No DOM, no network, no inline scripts — safe for strict CSP and 100% local.
 */

export interface TypingSnapshot {
  /** Seconds since the test started. */
  time: number
  /** Net WPM at that instant. */
  wpm: number
}

export interface CharTally {
  correct: number
  incorrect: number
  extra: number
  missed: number
}

export interface TypingStats {
  /** Net WPM — correct characters only. */
  wpm: number
  /** Raw WPM — every typed character. */
  rawWpm: number
  /** Correct / total typed, 0-100. */
  accuracy: number
  /** Steadiness of per-second WPM samples, 0-100. */
  consistency: number
  tally: CharTally
  snapshots: TypingSnapshot[]
}

const STANDARD_WORD = 5
const MS_PER_MINUTE = 60_000

/** Net WPM: (correctChars / 5) per minute. Elapsed must be > 0. */
export function netWpm(correctChars: number, elapsedMs: number): number {
  if (elapsedMs <= 0) return 0
  return (correctChars / STANDARD_WORD) * (MS_PER_MINUTE / elapsedMs)
}

/** Raw WPM: (allTypedChars / 5) per minute, mistakes included. */
export function rawWpm(typedChars: number, elapsedMs: number): number {
  return netWpm(typedChars, elapsedMs)
}

/** Accuracy % from correct vs total typed characters (rounded, 0-100). */
export function accuracyPct(correct: number, typed: number): number {
  if (typed <= 0) return 0
  return Math.max(0, Math.round((correct / typed) * 100))
}

/**
 * Consistency from per-second WPM samples: 100 minus the coefficient of
 * variation, clamped to 0-100. Fewer than two samples counts as perfectly
 * steady (nothing meaningful to vary yet).
 */
export function consistencyPct(snapshots: TypingSnapshot[]): number {
  const speeds = snapshots.map((sample) => sample.wpm).filter((wpm) => wpm >= 0)
  if (speeds.length < 2) return 100
  const mean = speeds.reduce((sum, wpm) => sum + wpm, 0) / speeds.length
  if (mean <= 0) return 0
  const variance = speeds.reduce((sum, wpm) => sum + (wpm - mean) ** 2, 0) / speeds.length
  const cv = Math.sqrt(variance) / mean
  return Math.max(0, Math.min(100, Math.round(100 - cv * 100)))
}

/** Sample a snapshot of net WPM at a given second for the progress chart. */
export function snapshotAt(time: number, correctChars: number, elapsedMs: number): TypingSnapshot {
  return { time, wpm: Math.round(netWpm(correctChars, elapsedMs)) }
}

/** Collapse a tally into engine stats (used by the speed test summary). */
export function finalStats(
  tally: CharTally,
  elapsedMs: number,
  snapshots: TypingSnapshot[],
): TypingStats {
  const typed = tally.correct + tally.incorrect + tally.extra
  return {
    wpm: Math.round(netWpm(tally.correct, elapsedMs)),
    rawWpm: Math.round(netWpm(typed, elapsedMs)),
    accuracy: accuracyPct(tally.correct, typed),
    consistency: consistencyPct(snapshots),
    tally,
    snapshots,
  }
}

/* ------------------------------------------------------------------ */
/* Word pools                                                          */
/* ------------------------------------------------------------------ */

/** The 200 most common English words — the default practice pool. */
export const COMMON_WORDS_200: string[] =
  ('the be to of and a in that have I it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us is are was were been has had did having may should must might shall can could will would')
    .split(' ')
    .filter((word) => word !== '')

/** Extended pool (towards 1k) — high-frequency words beyond the core 200. */
const WORDS_EXTENDED: string[] =
  ('government important always interest society nature enough simple leave system bring question while during before between under never both house world school study state point take find made still through small large next early young important few public bad same able hand eye run tell order general become become part high really something united health low black show often together asked law several usually money service room friend began nothing course idea end perhaps sure used war history north love south receive department control meet east account manager help west legal customer air force already college news art paint dark pass language attention sky reach tree feet race table stock market sense nation plan college writer trade step general top join science toward respond company director race add fish pleasure director section gas expert farm district define shape eight inch occur support silver bus increase reason clear discover move doctor trust television bring audience card suffer dream wear product snow either solve evidence success fact clean share quickly picture edge detail beyond modern pattern statement quality question allow record tax street although sit determine level box receive road moment entire sister strong village court energy female window situation practice five usually century everything student voice process industry action flight difference dream building newspaper behind ocean glass body smile create rely performance opinion charge space music wedding newspaper natural understand quickly free chair cash waste')
    .split(' ')
    .filter((word) => word !== '')

/** Deduplicated ~1k pool: core 200 first, then extended words not already present. */
export const COMMON_WORDS_1K: string[] = (() => {
  const seen = new Set<string>()
  const pool: string[] = []
  for (const word of [...COMMON_WORDS_200, ...WORDS_EXTENDED]) {
    const key = word.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    pool.push(word)
  }
  return pool
})()

export type WordPool = '200' | '1k'

export function wordPool(pool: WordPool): string[] {
  return pool === '1k' ? COMMON_WORDS_1K : COMMON_WORDS_200
}

const PUNCTUATION_WRAPS = [',', '.', '!', '?', ';', ':'] as const
const PUNCTUATION_QUOTES = ['"', '(', "'"] as const

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

/**
 * Decorate a word list for realism: punctuation adds sentence markers and
 * capitalisation, numbers injects the occasional numeral.
 */
export function decorateWords(words: string[], options: { punctuation?: boolean; numbers?: boolean } = {}): string[] {
  return words.map((word) => {
    if (options.numbers === true && Math.random() < 0.1) return String(Math.floor(Math.random() * 1000))
    let decorated = word
    if (options.punctuation === true) {
      if (Math.random() < 0.12) decorated = capitalize(decorated)
      if (Math.random() < 0.08) decorated = `${pick(PUNCTUATION_QUOTES)}${decorated}`
      if (Math.random() < 0.12) decorated = `${decorated}${pick(PUNCTUATION_WRAPS)}`
    }
    return decorated
  })
}

/** Draw `count` random words from a pool and decorate them. */
export function randomWords(count: number, pool: WordPool = '200', options: { punctuation?: boolean; numbers?: boolean } = {}): string[] {
  const source = wordPool(pool)
  const picked: string[] = []
  for (let index = 0; index < count; index += 1) {
    picked.push(source[Math.floor(Math.random() * source.length)])
  }
  return decorateWords(picked, options)
}

/* ------------------------------------------------------------------ */
/* Quotes                                                              */
/* ------------------------------------------------------------------ */

export interface Quote {
  text: string
  source: string
}

/** Short curated quotes (original one-liners, kept license-free). */
export const QUOTES: Quote[] = [
  { text: 'Speed is a byproduct of accuracy.', source: 'Typing proverb' },
  { text: 'The keyboard rewards patience more than panic.', source: 'Typing proverb' },
  { text: 'Every keystroke is a small decision made quickly.', source: 'On craft' },
  { text: 'Practice does not make perfect; it makes permanent.', source: 'Training wisdom' },
  { text: 'Slow is smooth, and smooth becomes fast.', source: 'Training wisdom' },
  { text: 'Rhythm beats raw pace over a full minute of typing.', source: 'Typing proverb' },
  { text: 'Muscle memory is built one correct character at a time.', source: 'On craft' },
  { text: 'A steady pace finishes before a frantic sprint.', source: 'Typing proverb' },
  { text: 'Look at the screen, not at your hands.', source: 'Training wisdom' },
  { text: 'The best typists miss less, not just move faster.', source: 'On craft' },
]

export function randomQuote(): Quote {
  return pick(QUOTES)
}

/* ------------------------------------------------------------------ */
/* Personal bests (localStorage, fail-soft)                            */
/* ------------------------------------------------------------------ */

const PB_PREFIX = 'allin1-typing-pb'

function pbKey(key: string): string {
  return `${PB_PREFIX}-${key}`
}

/** Read a stored personal best; null when absent or storage unavailable. */
export function readPersonalBest(key: string): number | null {
  try {
    const raw = window.localStorage.getItem(pbKey(key))
    if (raw === null) return null
    const value = Number.parseFloat(raw)
    return Number.isFinite(value) ? value : null
  } catch {
    return null
  }
}

/**
 * Store a personal best when `value` beats the previous one.
 * Returns true when a new record was written.
 */
export function savePersonalBest(key: string, value: number, mode: 'high' | 'low' = 'high'): boolean {
  try {
    const previous = readPersonalBest(key)
    const beats = previous === null || (mode === 'high' ? value > previous : value < previous)
    if (!beats) return false
    window.localStorage.setItem(pbKey(key), String(value))
    return true
  } catch {
    return false
  }
}
