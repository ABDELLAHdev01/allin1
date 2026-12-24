import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Download, ExternalLink, ImageOff, RefreshCw, Search, X } from 'lucide-react'
import SegmentedControl from './SegmentedControl'
import { primaryButton } from './Layout'
import { toolPanel } from './ToolLayout'

type Device = 'pc' | 'phone'
type SortId = 'views' | 'toplist' | 'date_added' | 'random'
type Status = 'loading' | 'ready' | 'error' | 'rate-limit' | 'empty'

const DEVICES = {
  pc: { label: 'PC (Widescreen)', ratios: '16x9,16x10,21x9', atleast: '1920x1080', fallbackRatio: '16 / 9' },
  phone: { label: 'Phone (Portrait)', ratios: '9x16,9x19.5,10x16', atleast: '1080x1920', fallbackRatio: '9 / 16' },
} as const

const SORTS: { id: SortId; label: string }[] = [
  { id: 'views', label: 'Popular' },
  { id: 'toplist', label: 'Top' },
  { id: 'date_added', label: 'Newest' },
  { id: 'random', label: 'Random' },
]

const CHIPS: { id: string; label: string; categories: string; q?: string }[] = [
  { id: 'all', label: 'All', categories: '111' },
  { id: 'anime', label: 'Anime', categories: '010' },
  { id: 'nature', label: 'Nature', categories: '100', q: 'nature' },
  { id: 'space', label: 'Space', categories: '100', q: 'space' },
  { id: 'animals', label: 'Animals', categories: '100', q: 'animals' },
  { id: 'abstract', label: 'Abstract', categories: '100', q: 'abstract' },
  { id: 'architecture', label: 'Architecture', categories: '100', q: 'architecture' },
  { id: 'cars', label: 'Cars', categories: '100', q: 'car' },
  { id: 'motorcycles', label: 'Motorcycles', categories: '100', q: 'motorcycle' },
  { id: 'football', label: 'Football', categories: '100', q: 'football' },
  { id: 'gaming', label: 'Gaming', categories: '100', q: 'gaming' },
  { id: 'movies', label: 'Movies', categories: '100', q: 'movie' },
  { id: 'music', label: 'Music', categories: '100', q: 'music' },
  { id: 'technology', label: 'Technology', categories: '100', q: 'technology' },
  { id: 'cartoon', label: 'Cartoon', categories: '100', q: 'cartoon' },
  { id: 'dark-minimal', label: 'Dark/Minimal', categories: '100', q: 'minimal' },
]

interface WallpaperImage {
  id: string
  pageUrl: string
  path: string
  thumb: string
  resolution: string
  ratio: string
  tags: string[]
}

const QUERY_DEBOUNCE_MS = 400

export interface WallpaperGalleryProps {
  /** Pre-applied device orientation (SEO spokes default to PC). */
  initialDevice?: 'pc' | 'phone'
  /** Pre-applied category chip id (SEO spokes) — must match a CHIPS entry. */
  initialChipId?: string
}

/** Searchable SFW wallpaper gallery backed by the same-origin /api/wallpapers edge proxy. */
export default function WallpaperGallery({ initialDevice = 'pc', initialChipId = 'all' }: WallpaperGalleryProps = {}) {
  const [device, setDevice] = useState<Device>(initialDevice)
  const [chipId, setChipId] = useState(() => (CHIPS.some((entry) => entry.id === initialChipId) ? initialChipId : 'all'))
  const [sort, setSort] = useState<SortId>('views')
  const [queryDraft, setQueryDraft] = useState('')
  const [query, setQuery] = useState('')
  const [items, setItems] = useState<WallpaperImage[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [status, setStatus] = useState<Status>('loading')
  const [selected, setSelected] = useState<WallpaperImage | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const abortRef = useRef<AbortController | null>(null)

  const chip = useMemo(() => CHIPS.find((entry) => entry.id === chipId) ?? CHIPS[0], [chipId])

  // Debounced search: the draft commits to the live query after a short pause.
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(queryDraft.trim()), QUERY_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [queryDraft])

  const fetchPage = useCallback(
    async (targetPage: number, mode: 'replace' | 'append') => {
      const deviceParams = DEVICES[device]
      const params = new URLSearchParams({
        ratios: deviceParams.ratios,
        atleast: deviceParams.atleast,
        categories: chip.categories,
        sorting: sort,
        page: String(targetPage),
      })
      const q = query !== '' ? query : (chip.q ?? '')
      if (q !== '') params.set('q', q)

      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller
      if (mode === 'append') setLoadingMore(true)
      else setStatus('loading')

      try {
        const response = await fetch(`/api/wallpapers?${params.toString()}`, { signal: controller.signal })
        if (response.status === 429) {
          setStatus('rate-limit')
          setHasMore(false)
          return
        }
        if (!response.ok) throw new Error(`status ${response.status}`)
        const payload: unknown = await response.json()
        const wallpapers = parseWallpapers(payload)
        const meta = parseMeta(payload)
        let endPage = targetPage
        let endMore = targetPage * meta.perPage < meta.total
        if (mode === 'replace') {
          // Fill at least a 4x4 first screen: filtered queries can legitimately
          // come back short, so append follow-up pages (bounded) until 16 tiles.
          let merged = wallpapers
          let nextPage = targetPage + 1
          let guard = 0
          while (merged.length < 16 && endMore && guard < 3) {
            const nextParams = new URLSearchParams(params)
            nextParams.set('page', String(nextPage))
            const nextRes = await fetch(`/api/wallpapers?${nextParams.toString()}`, { signal: controller.signal })
            if (nextRes.status === 429 || !nextRes.ok) break
            const nextPayload: unknown = await nextRes.json()
            const nextItems = parseWallpapers(nextPayload)
            if (nextItems.length === 0) break
            const nextMeta = parseMeta(nextPayload)
            const seen = new Set(merged.map((item) => item.id))
            merged = [...merged, ...nextItems.filter((item) => !seen.has(item.id))]
            endMore = nextPage * nextMeta.perPage < nextMeta.total
            endPage = nextPage
            nextPage += 1
            guard += 1
          }
          setItems(merged)
        } else {
          setItems((current) => {
            const seen = new Set(current.map((item) => item.id))
            return [...current, ...wallpapers.filter((item) => !seen.has(item.id))]
          })
        }
        setPage(endPage)
        setHasMore(endMore)
        setStatus(wallpapers.length === 0 && mode === 'replace' ? 'empty' : 'ready')
      } catch (error) {
        if (controller.signal.aborted) return
        void error
        setStatus('error')
      } finally {
        setLoadingMore(false)
      }
    },
    [chip, device, query, sort],
  )

  // Any filter change (or a retry) reloads page 1.
  useEffect(() => {
    void fetchPage(1, 'replace')
  }, [fetchPage, reloadKey])

  // Escape closes the lightbox.
  useEffect(() => {
    if (selected === null) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selected])

  const aspectRatio = (item: WallpaperImage) => {
    const parsed = Number.parseFloat(item.ratio)
    return Number.isFinite(parsed) && parsed > 0 ? String(parsed) : DEVICES[device].fallbackRatio
  }

  return (
    <div className={toolPanel}>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <label className="block">
            <span className="sr-only">Search wallpapers</span>
            <span className="relative block">
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={queryDraft}
                onChange={(event) => setQueryDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') setQuery(queryDraft.trim())
                }}
                placeholder='Search wallpapers… e.g. "cyberpunk car", "dragon ball"'
                spellCheck={false}
                autoComplete="off"
                data-testid="wallpaper-search"
                className="min-h-11 w-full rounded-[10px] border border-line bg-soft pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
              />
            </span>
          </label>
          <p className="mt-1 text-xs text-muted">Press Enter to search instantly, or wait for the automatic search.</p>
        </div>
        <div className="w-full sm:w-56">
          <SegmentedControl
            label="Device"
            value={device}
            onChange={(next) => setDevice(next)}
            options={[
              { value: 'pc', label: DEVICES.pc.label },
              { value: 'phone', label: DEVICES.phone.label },
            ]}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2" data-testid="wallpaper-chips">
        {CHIPS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            aria-pressed={entry.id === chipId}
            onClick={() => setChipId(entry.id)}
            className={`min-h-9 rounded-full border px-3.5 text-sm font-semibold transition-colors ${
              entry.id === chipId ? 'border-accent bg-accent/10 text-accent' : 'border-line bg-soft text-muted hover:text-ink'
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div className="mt-4 w-full sm:w-72">
        <SegmentedControl
          label="Sort"
          value={sort}
          onChange={(next) => setSort(next)}
          options={SORTS.map((entry) => ({ value: entry.id, label: entry.label }))}
        />
      </div>

      <div className="mt-5" aria-live="polite">
        {status === 'loading' ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 16 }, (_, index) => (
              <div key={index} className="animate-pulse rounded-[10px] bg-soft" style={{ aspectRatio: '16 / 9' }} />
            ))}
          </div>
        ) : null}

        {status === 'error' || status === 'rate-limit' ? (
          <div className="rounded-[10px] border border-line bg-soft p-4 text-sm">
            <p className="font-semibold text-ink">{status === 'rate-limit' ? 'Rate limit reached' : 'Something went wrong'}</p>
            <p className="mt-1 text-muted">
              {status === 'rate-limit'
                ? 'The wallpaper service is limiting requests right now — wait a minute and try again.'
                : 'The wallpaper service could not be reached. Check your connection and try again.'}
            </p>
            <button type="button" onClick={() => setReloadKey((key) => key + 1)} className={`${primaryButton} mt-3`}>
              <RefreshCw size={15} aria-hidden="true" /> Retry
            </button>
          </div>
        ) : null}

        {status === 'empty' ? (
          <div className="rounded-[10px] border border-line bg-soft p-6 text-center text-sm text-muted">
            <ImageOff size={22} aria-hidden="true" className="mx-auto mb-2 text-muted" />
            <p className="font-semibold text-ink">No wallpapers found</p>
            <p className="mt-1">Try a different search term, category or device.</p>
          </div>
        ) : null}

        {status === 'ready' ? (
          <>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" data-testid="wallpaper-grid">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    aria-label={`Open wallpaper ${item.resolution}${item.tags.length > 0 ? ` — ${item.tags[0]}` : ''}`}
                    className="group relative block w-full overflow-hidden rounded-[10px] border border-line bg-soft focus-visible:outline-2 focus-visible:outline-accent"
                    data-testid="wallpaper-tile"
                  >
                    <img
                      src={item.thumb}
                      alt={`Wallpaper ${item.resolution}`}
                      loading="lazy"
                      decoding="async"
                      style={{ aspectRatio: aspectRatio(item) }}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                      {item.resolution}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {hasMore ? (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={() => void fetchPage(page + 1, 'append')}
                  disabled={loadingMore}
                  className={primaryButton}
                  data-testid="load-more"
                >
                  {loadingMore ? 'Loading…' : 'Load more'}
                </button>
              </div>
            ) : null}
          </>
        ) : null}
      </div>

      {selected !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Wallpaper ${selected.resolution}`}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-black/80 p-4"
          data-testid="wallpaper-lightbox"
        >
          <figure
            className="w-full max-w-3xl rounded-[14px] border border-line bg-surface p-3"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <figcaption className="text-sm font-semibold text-ink">
                {selected.resolution}
                <span className="ml-2 font-normal text-muted">Wallhaven #{selected.id}</span>
              </figcaption>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close preview"
                className="rounded-md p-1.5 text-muted hover:bg-soft hover:text-ink"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <img src={selected.path} alt={`Wallpaper ${selected.resolution}`} className="mt-2 max-h-[65vh] w-full rounded-[8px] object-contain" />
            {selected.tags.length > 0 ? (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {selected.tags.slice(0, 10).map((tag) => (
                  <li key={tag} className="rounded-full border border-line bg-soft px-2.5 py-0.5 text-xs text-muted">
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={selected.path} download={`wallhaven-${selected.id}`} className={primaryButton}>
                <Download size={15} aria-hidden="true" /> Download
              </a>
              <a
                href={selected.pageUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] border border-line bg-soft px-4 text-sm font-semibold text-ink hover:border-accent"
              >
                <ExternalLink size={15} aria-hidden="true" /> Open original
              </a>
            </div>
          </figure>
        </div>
      ) : null}
    </div>
  )
}

function parseWallpapers(payload: unknown): WallpaperImage[] {
  if (typeof payload !== 'object' || payload === null || !Array.isArray((payload as { wallpapers?: unknown }).wallpapers)) return []
  const items: WallpaperImage[] = []
  for (const entry of (payload as { wallpapers: unknown[] }).wallpapers) {
    if (typeof entry !== 'object' || entry === null) continue
    const record = entry as Record<string, unknown>
    const id = typeof record['id'] === 'string' ? record['id'] : ''
    const path = typeof record['path'] === 'string' ? record['path'] : ''
    const thumb = typeof record['thumb'] === 'string' ? record['thumb'] : ''
    if (id === '' || path === '' || thumb === '') continue
    items.push({
      id,
      path,
      thumb,
      pageUrl: typeof record['pageUrl'] === 'string' ? record['pageUrl'] : path,
      resolution: typeof record['resolution'] === 'string' ? record['resolution'] : '',
      ratio: typeof record['ratio'] === 'string' ? record['ratio'] : '',
      tags: Array.isArray(record['tags']) ? record['tags'].filter((tag): tag is string => typeof tag === 'string') : [],
    })
  }
  return items
}

function parseMeta(payload: unknown): { perPage: number; total: number } {
  if (typeof payload !== 'object' || payload === null) return { perPage: 24, total: 0 }
  const meta = (payload as { meta?: unknown }).meta
  if (typeof meta !== 'object' || meta === null) return { perPage: 24, total: 0 }
  const record = meta as Record<string, unknown>
  return {
    perPage: typeof record['perPage'] === 'number' ? record['perPage'] : 24,
    total: typeof record['total'] === 'number' ? record['total'] : 0,
  }
}
