import { useCallback, useState, useSyncExternalStore } from 'react'

/**
 * localStorage-backed tool preferences: pinned favorites, recently used tools
 * and the one-time "bookmark this tool" hint. Everything stays in the browser;
 * every read/write is guarded so disabled storage (private mode, SSR) degrades
 * to in-memory or no-op instead of crashing.
 */

const FAVORITES_KEY = 'allin1-favorites'
const RECENT_KEY = 'allin1-recent-tools'
const HINT_KEY = 'allin1-bookmark-hint'

/** Number of entries kept in the recently-used list. */
export const RECENT_LIMIT = 5

type Listener = () => void
const listeners = new Set<Listener>()

let favorites: string[] = readList(FAVORITES_KEY)
let recentTools: string[] = readList(RECENT_KEY)

function storageAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function readList(key: string): string[] {
  if (!storageAvailable()) return []
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((entry): entry is string => typeof entry === 'string' && entry.length > 0)
  } catch {
    // Corrupt JSON or blocked storage — degrade to an empty list.
    return []
  }
}

function writeList(key: string, value: string[]): void {
  if (!storageAvailable()) return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Quota exceeded or storage disabled — keep the in-memory value only.
  }
}

function readFlag(key: string): boolean {
  if (!storageAvailable()) return false
  try {
    return window.localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function writeFlag(key: string, value: boolean): void {
  if (!storageAvailable()) return
  try {
    if (value) window.localStorage.setItem(key, '1')
    else window.localStorage.removeItem(key)
  } catch {
    // Ignore — the flag is cosmetic.
  }
}

function emit(): void {
  for (const listener of listeners) listener()
}

/** Stable subscribe handle for useSyncExternalStore. */
function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getFavorites(): string[] {
  return favorites
}

function getRecentTools(): string[] {
  return recentTools
}

export function isFavorite(slug: string): boolean {
  return favorites.includes(slug)
}

export function toggleFavorite(slug: string): void {
  const next = favorites.includes(slug) ? favorites.filter((entry) => entry !== slug) : [...favorites, slug]
  favorites = next
  writeList(FAVORITES_KEY, next)
  emit()
}

/**
 * Moves `slug` to the front of the recently-used list (deduped, capped at
 * RECENT_LIMIT). No-op when the order would not change.
 */
export function recordVisit(slug: string): void {
  if (!slug) return
  const next = [slug, ...recentTools.filter((entry) => entry !== slug)].slice(0, RECENT_LIMIT)
  if (next.length === recentTools.length && next.every((entry, index) => entry === recentTools[index])) return
  recentTools = next
  writeList(RECENT_KEY, recentTools)
  emit()
}

/** Reactive list of pinned tool slugs. */
export function useFavorites(): string[] {
  return useSyncExternalStore(subscribe, getFavorites)
}

/** Recently used tool slugs — deduped, newest first, at most RECENT_LIMIT. */
export function useRecentTools(): string[] {
  return useSyncExternalStore(subscribe, getRecentTools)
}

/** Dismissal state for the "bookmark this tool" hint, persisted locally. */
export function useBookmarkHint(): { dismissed: boolean; dismiss: () => void } {
  const [dismissed, setDismissed] = useState(() => readFlag(HINT_KEY))
  const dismiss = useCallback(() => {
    writeFlag(HINT_KEY, true)
    setDismissed(true)
  }, [])
  return { dismissed, dismiss }
}
