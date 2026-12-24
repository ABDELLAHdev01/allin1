/**
 * Fisher-Yates shuffle bag with crypto-grade randomness and a persistent
 * seen history. Every item is drawn once per cycle; the bag reshuffles
 * cleanly when exhausted and never repeats back-to-back, even across a
 * reshuffle. Seen history is stored per tool and per active genre filter.
 */

export interface ShuffleItem {
  id: string
  genres: string[]
}

interface FilterState {
  seen: string[]
  bag: string[]
  last: string | null
}

type BagStore = Record<string, FilterState>

const STORAGE_PREFIX = 'allin1-shufflebag-'

/** Uniform integer in [0, max) — rejection sampling over crypto.getRandomValues. */
function randomInt(max: number): number {
  if (max <= 1) return 0
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const limit = Math.floor(0x100000000 / max) * max
    const buffer = new Uint32Array(1)
    let value = 0
    do {
      crypto.getRandomValues(buffer)
      value = buffer[0]
    } while (value >= limit)
    return value % max
  }
  return Math.floor(Math.random() * max)
}

function shuffle(ids: readonly string[]): string[] {
  const out = ids.slice()
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function readStore(storageKey: string): BagStore {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + storageKey)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return {}
    return parsed as BagStore
  } catch {
    return {}
  }
}

export class ShuffleBag<T extends ShuffleItem> {
  private readonly items: readonly T[]
  private readonly byId: Map<string, T>
  private readonly allIds: string[]
  private readonly storageKey: string
  private store: BagStore
  private filterKey = ''

  constructor(items: readonly T[], storageKey: string) {
    this.items = items
    this.byId = new Map(items.map((item) => [item.id, item]))
    this.allIds = items.map((item) => item.id)
    this.storageKey = storageKey
    this.store = readStore(storageKey)
    this.prune()
  }

  private poolIds(filterKey: string): string[] {
    if (filterKey === '') return this.allIds
    const genres = filterKey.split('|').filter(Boolean)
    return this.items
      .filter((item) => genres.every((genre) => item.genres.includes(genre)))
      .map((item) => item.id)
  }

  private state(): FilterState {
    let state = this.store[this.filterKey]
    if (!state || !Array.isArray(state.seen) || !Array.isArray(state.bag)) {
      state = { seen: [], bag: [], last: null }
      this.store[this.filterKey] = state
    }
    return state
  }

  /** Drop persisted ids that no longer exist in the dataset or active pool. */
  private prune(): void {
    for (const key of Object.keys(this.store)) {
      const raw = this.store[key]
      if (!raw) {
        delete this.store[key]
        continue
      }
      const pool = new Set(this.poolIds(key))
      const seen = Array.isArray(raw.seen) ? raw.seen.filter((id) => pool.has(id)) : []
      const bag = Array.isArray(raw.bag) ? raw.bag.filter((id) => pool.has(id)) : []
      const last = typeof raw.last === 'string' && pool.has(raw.last) ? raw.last : null
      if (seen.length === 0 && bag.length === 0) delete this.store[key]
      else this.store[key] = { seen, bag, last }
    }
  }

  private persist(): void {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(STORAGE_PREFIX + this.storageKey, JSON.stringify(this.store))
    } catch {
      // Storage unavailable (private mode / quota) — picking keeps working in memory.
    }
  }

  setFilter(filterKey: string): void {
    this.filterKey = filterKey
    this.state()
  }

  /** Draw the next unseen item; reshuffles the full pool when the bag empties. */
  draw(): T | null {
    if (this.allIds.length === 0) return null
    const state = this.state()
    if (state.bag.length === 0) {
      const fresh = shuffle(this.poolIds(this.filterKey))
      const tail = fresh.length - 1
      if (state.last && fresh.length > 1 && fresh[tail] === state.last) {
        const swap = randomInt(tail)
        ;[fresh[tail], fresh[swap]] = [fresh[swap], fresh[tail]]
      }
      state.bag = fresh
      state.seen = []
    }
    const id = state.bag.pop()
    if (id === undefined) return null
    state.seen.push(id)
    state.last = id
    this.persist()
    return this.byId.get(id) ?? null
  }

  /** Fold a deep-linked pick into the current cycle without disturbing the bag order. */
  hydrate(id: string): void {
    if (!this.byId.has(id)) return
    const state = this.state()
    const index = state.bag.indexOf(id)
    if (index !== -1) state.bag.splice(index, 1)
    if (!state.seen.includes(id)) state.seen.push(id)
    state.last = id
    this.persist()
  }

  unseenCount(): number {
    // The bag is populated lazily on first draw, so "unseen" is the pool
    // minus what has already been drawn — not the raw bag length.
    return Math.max(0, this.poolIds(this.filterKey).length - this.state().seen.length)
  }

  poolSize(): number {
    return this.poolIds(this.filterKey).length
  }

  /** Clears the seen history for every genre filter of this tool. */
  resetHistory(): void {
    this.store = {}
    this.state()
    this.persist()
  }
}
