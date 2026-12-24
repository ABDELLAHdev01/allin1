/**
 * Optional live cover-art lookups for the random picker tools. Every lookup
 * is best-effort: any failure (network, timeout, rate limit, missing art)
 * resolves to null and the UI keeps its offline fallback cover. Results are
 * cached per session so revisiting a pick does not re-hit the provider.
 *
 * Only the exact hosts below may be contacted — they are allowlisted in
 * public/_headers (connect-src + img-src) and nothing else is requested.
 */
import type { MediaPick } from './mediaTypes'

export type ArtworkProvider = 'anilist' | 'tvmaze' | 'itunes' | 'wikipedia' | 'none'

const TIMEOUT_MS = 2500

const cache = new Map<string, string | null>()

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function httpsUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.startsWith('https://')) return null
  try {
    return new URL(value).toString()
  } catch {
    return null
  }
}

async function anilistArtwork(title: string, signal: AbortSignal): Promise<string | null> {
  const res = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      query: 'query Media($search: String) { Media(search: $search, type: ANIME) { coverImage { extraLarge } } }',
      variables: { search: title },
    }),
    signal,
  })
  if (!res.ok) return null
  const data: unknown = await res.json()
  if (!isRecord(data) || !isRecord(data.data) || !isRecord(data.data.Media)) return null
  const media = data.data.Media
  if (!isRecord(media.coverImage)) return null
  return httpsUrl(media.coverImage.extraLarge)
}

async function tvmazeArtwork(title: string, signal: AbortSignal): Promise<string | null> {
  const res = await fetch(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(title)}`, { signal })
  if (!res.ok) return null
  const data: unknown = await res.json()
  if (!isRecord(data) || !isRecord(data.image)) return null
  return httpsUrl(data.image.original)
}

async function wikipediaArtwork(pick: MediaPick, signal: AbortSignal): Promise<string | null> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    origin: '*',
    generator: 'search',
    gsrsearch: `${pick.title} ${pick.year} film`,
    gsrlimit: '1',
    prop: 'pageimages',
    piprop: 'thumbnail',
    pithumbsize: '600',
    // Film posters are non-free fair-use images — excluded by default.
    pilicense: 'any',
  })
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${params.toString()}`, { signal })
  if (!res.ok) return null
  const data: unknown = await res.json()
  if (!isRecord(data) || !isRecord(data.query) || !Array.isArray(data.query.pages)) return null
  const first = data.query.pages[0]
  if (!isRecord(first) || !isRecord(first.thumbnail)) return null
  const url = httpsUrl(first.thumbnail.source)
  return url === null ? null : url.split('?')[0]
}

async function itunesArtwork(pick: MediaPick, signal: AbortSignal): Promise<string | null> {
  const term = encodeURIComponent(`${pick.creator} ${pick.title}`)
  const res = await fetch(`https://itunes.apple.com/search?term=${term}&entity=song&limit=1`, { signal })
  if (!res.ok) return null
  const data: unknown = await res.json()
  if (!isRecord(data) || !Array.isArray(data.results)) return null
  const first = data.results[0]
  if (!isRecord(first)) return null
  const small = httpsUrl(first.artworkUrl100)
  if (!small) return null
  return small.replace('100x100bb', '600x600bb')
}

/**
 * Look up cover art for a pick. Resolves null when the provider has nothing,
 * fails, or the caller aborts (external signal or the ~2.5s timeout).
 */
export async function fetchArtwork(
  pick: MediaPick,
  provider: ArtworkProvider,
  externalSignal: AbortSignal,
): Promise<string | null> {
  if (provider === 'none') return null
  const key = `${provider}:${pick.id}`
  if (cache.has(key)) return cache.get(key) ?? null

  const controller = new AbortController()
  const onAbort = () => controller.abort()
  externalSignal.addEventListener('abort', onAbort, { once: true })
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    let url: string | null = null
    if (provider === 'anilist') url = await anilistArtwork(pick.title, controller.signal)
    else if (provider === 'tvmaze') url = await tvmazeArtwork(pick.title, controller.signal)
    else if (provider === 'wikipedia') url = await wikipediaArtwork(pick, controller.signal)
    else url = await itunesArtwork(pick, controller.signal)
    if (controller.signal.aborted) return null
    cache.set(key, url)
    return url
  } catch {
    // Rate limits and network failures cache as "no art" so we do not hammer
    // the provider; aborted lookups stay uncached so a retry can succeed.
    if (!controller.signal.aborted) cache.set(key, null)
    return null
  } finally {
    clearTimeout(timer)
    externalSignal.removeEventListener('abort', onAbort)
  }
}
