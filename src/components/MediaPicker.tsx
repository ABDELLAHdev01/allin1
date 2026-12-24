import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Check, Copy, Dices, RotateCcw, Share2 } from 'lucide-react'
import { primaryButton, secondaryButton } from './Layout'
import MediaCover, { type ArtworkState } from './MediaCover'
import { fetchArtwork, type ArtworkProvider } from '../lib/mediaArtwork'
import type { MediaPick } from '../lib/mediaTypes'
import { ShuffleBag } from '../lib/shuffleBag'

const IDLE_ART: ArtworkState = { status: 'idle', url: null }

interface MediaPickerProps {
  slug: string
  dataset: MediaPick[]
  provider: ArtworkProvider
  shape: 'poster' | 'square'
  icon: LucideIcon
  /** Genre filter pre-applied on load (SEO spokes) — exact dataset genre strings. */
  initialGenres?: string[]
}

function chipClass(active: boolean): string {
  return active
    ? 'rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-medium text-accent transition'
    : 'rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted transition hover:border-accent/30 hover:text-ink'
}

/**
 * Shared client-side picker engine for the random entertainment tools:
 * multi-select genre chips, a crypto shuffle bag with per-filter seen
 * history, optional live cover art with a guaranteed offline fallback,
 * and ?pick=<id> share deep links. No uploads, no accounts, no tracking.
 */
export default function MediaPicker({ slug, dataset, provider, shape, icon, initialGenres = [] }: MediaPickerProps) {
  const [selectedGenres, setSelectedGenres] = useState<string[]>(initialGenres)
  const [current, setCurrent] = useState<MediaPick | null>(null)
  const [art, setArt] = useState<ArtworkState>(IDLE_ART)
  const [unseen, setUnseen] = useState(dataset.length)
  const [copied, setCopied] = useState(false)
  const [canShare, setCanShare] = useState(false)

  const bagRef = useRef<ShuffleBag<MediaPick> | null>(null)
  const hydratedRef = useRef(false)

  const getBag = useCallback((): ShuffleBag<MediaPick> => {
    if (bagRef.current === null) bagRef.current = new ShuffleBag(dataset, slug)
    return bagRef.current
  }, [dataset, slug])

  const genres = useMemo(() => {
    const ordered: string[] = []
    for (const pick of dataset) {
      for (const genre of pick.genres) if (!ordered.includes(genre)) ordered.push(genre)
    }
    return ordered
  }, [dataset])

  const filtered = useMemo(() => {
    if (selectedGenres.length === 0) return dataset
    return dataset.filter((item) => selectedGenres.every((genre) => item.genres.includes(genre)))
  }, [dataset, selectedGenres])

  const filterKey = useMemo(() => [...selectedGenres].sort().join('|'), [selectedGenres])

  // Switch the bag to the active genre filter and sync the unseen counter.
  useEffect(() => {
    const bag = getBag()
    bag.setFilter(filterKey)
    setUnseen(bag.unseenCount())
  }, [getBag, filterKey])

  // Deep-link hydration: ?pick=<id> shows that pick immediately on load.
  useEffect(() => {
    if (hydratedRef.current) return
    hydratedRef.current = true
    const pickId = new URLSearchParams(window.location.search).get('pick')
    if (pickId === null) return
    const pick = dataset.find((item) => item.id === pickId)
    if (pick === undefined) return
    const bag = getBag()
    bag.hydrate(pick.id)
    setUnseen(bag.unseenCount())
    setCurrent(pick)
  }, [dataset, getBag])

  useEffect(() => {
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
  }, [])

  // Live cover art — abortable, timeout-guarded, seamless fallback on failure.
  useEffect(() => {
    if (current === null || provider === 'none') {
      setArt(IDLE_ART)
      return undefined
    }
    const controller = new AbortController()
    setArt({ status: 'loading', url: null })
    fetchArtwork(current, provider, controller.signal)
      .then((url) => {
        if (controller.signal.aborted) return
        setArt(url === null ? IDLE_ART : { status: 'ready', url })
      })
      .catch(() => {
        if (!controller.signal.aborted) setArt(IDLE_ART)
      })
    return () => controller.abort()
  }, [current, provider])

  const pickAnother = useCallback(() => {
    const bag = getBag()
    const next = bag.draw()
    if (next === null) return
    setCopied(false)
    setCurrent(next)
    setUnseen(bag.unseenCount())
    if (window.location.search !== '') window.history.replaceState(null, '', window.location.pathname)
  }, [getBag])

  const resetHistory = useCallback(() => {
    const bag = getBag()
    bag.resetHistory()
    setUnseen(bag.unseenCount())
  }, [getBag])

  const toggleGenre = useCallback((genre: string) => {
    const next = selectedGenres.includes(genre)
      ? selectedGenres.filter((g) => g !== genre)
      : [...selectedGenres, genre]
    setSelectedGenres(next)
    // Keep the bag and the unseen counter in step with this render — no stale frame.
    const bag = getBag()
    bag.setFilter([...next].sort().join('|'))
    setUnseen(bag.unseenCount())
  }, [selectedGenres, getBag])

  const shareUrl = current === null ? null : `${window.location.origin}${window.location.pathname}?pick=${current.id}`

  const copyShare = useCallback(() => {
    if (shareUrl === null) return
    const url = shareUrl
    try {
      void navigator.clipboard.writeText(url).then(
        () => {
          setCopied(true)
          window.setTimeout(() => setCopied(false), 2000)
        },
        () => undefined,
      )
    } catch {
      // Clipboard unavailable — the share link stays visible in the address bar.
    }
  }, [shareUrl])

  const nativeShare = useCallback(() => {
    if (current === null || typeof navigator.share !== 'function') return
    void navigator.share({ title: current.title, url: shareUrl ?? undefined }).catch(() => undefined)
  }, [current, shareUrl])

  const allActive = selectedGenres.length === 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by genre">
        <button type="button" aria-pressed={allActive} className={chipClass(allActive)} onClick={() => setSelectedGenres([])}>
          All genres
        </button>
        {genres.map((genre) => (
          <button
            key={genre}
            type="button"
            aria-pressed={selectedGenres.includes(genre)}
            className={chipClass(selectedGenres.includes(genre))}
            onClick={() => toggleGenre(genre)}
          >
            {genre}
          </button>
        ))}
      </div>

      {current === null ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-soft px-6 py-12 text-center">
          <Dices className="h-10 w-10 text-accent" aria-hidden="true" />
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Spin the shuffle bag for a surprise {shape === 'poster' ? 'watch' : 'listen'} — every option shows up once
            before anything repeats, even across filters.
          </p>
          <button type="button" onClick={pickAnother} className={primaryButton}>
            <Dices className="h-4 w-4" aria-hidden="true" />
            Pick one
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6" aria-live="polite">
          <div className="flex flex-col gap-5 sm:flex-row">
            <MediaCover key={current.id} pick={current} shape={shape} icon={icon} art={art} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-2xl font-semibold text-ink">{current.title}</h2>
                <span className="text-sm text-muted">{current.year}</span>
              </div>
              <p className="mt-1 text-sm text-accent">{current.creator}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{current.description}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {current.genres.map((genre) => (
                  <span key={genre} className="rounded-full bg-tint px-3 py-1 text-xs text-ink">
                    {genre}
                  </span>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" onClick={pickAnother} className={primaryButton}>
                  <Dices className="h-4 w-4" aria-hidden="true" />
                  Pick another
                </button>
                <button type="button" onClick={copyShare} className={secondaryButton}>
                  {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                  {copied ? 'Copied' : 'Copy share link'}
                </button>
                {canShare ? (
                  <button type="button" onClick={nativeShare} className={secondaryButton}>
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                    Share
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          {unseen} / {filtered.length} unseen
        </p>
        <button type="button" onClick={resetHistory} className={secondaryButton}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset seen history
        </button>
      </div>
    </div>
  )
}
