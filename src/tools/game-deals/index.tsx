import { useEffect, useState } from 'react'
import { Gamepad2, RotateCcw, Search } from 'lucide-react'
import { primaryButton, secondaryButton } from '../../components/Layout'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { ApiError, requestJson } from '../../lib/api'

const QUERY_KEY = 'allin1:game-deals:query'
const MAX_ROWS = 30

interface Store {
  storeID: string
  storeName: string
}

interface Deal {
  title: string
  storeID: string
  storeName: string
  price: number
  retailPrice: number
  savings: number
  dealRating: string | null
  steamAppID: string | null
  thumb: string | null
}

interface StoresResponse {
  stores: Store[]
}

interface DealsResponse {
  deals: Deal[]
}

type Phase = 'idle' | 'loading' | 'done' | 'error'

/** Store list is small and static — fetch once per session, module-level cache. */
let storesPromise: Promise<Store[]> | null = null

function loadStores(): Promise<Store[]> {
  if (storesPromise === null) {
    storesPromise = requestJson<StoresResponse>('/api/deals/stores')
      .then((data) => data.stores)
      .catch((error: unknown) => {
        storesPromise = null
        throw error
      })
  }
  return storesPromise
}

function readLastQuery(): string {
  try {
    return window.localStorage.getItem(QUERY_KEY) ?? ''
  } catch {
    return ''
  }
}

function writeLastQuery(value: string): void {
  try {
    if (value === '') window.localStorage.removeItem(QUERY_KEY)
    else window.localStorage.setItem(QUERY_KEY, value)
  } catch {
    // storage unavailable (private mode etc.) — persistence is best-effort
  }
}

function formatUsd(value: number): string {
  return `$${Math.round(value * 100) / 100}`
}

/** Indexes of the cheapest row per exact title (cheap editions of the same game can mix in). */
function cheapestRowIndexes(rows: Deal[]): Set<number> {
  const cheapest = new Map<string, { index: number; price: number }>()
  rows.forEach((deal, index) => {
    const current = cheapest.get(deal.title)
    if (current === undefined || deal.price < current.price) cheapest.set(deal.title, { index, price: deal.price })
  })
  return new Set(Array.from(cheapest.values(), (entry) => entry.index))
}

export default function GameDealsPage() {
  const [query, setQuery] = useState('')
  const [submittedTitle, setSubmittedTitle] = useState('')
  const [storeID, setStoreID] = useState('')
  const [stores, setStores] = useState<Store[]>([])
  const [storesFailed, setStoresFailed] = useState(false)
  const [phase, setPhase] = useState<Phase>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [deals, setDeals] = useState<Deal[]>([])
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(false)

  useEffect(() => {
    setQuery(readLastQuery())
    let cancelled = false
    loadStores()
      .then((list) => {
        if (!cancelled) setStores(list)
      })
      .catch(() => {
        if (!cancelled) setStoresFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  async function search(nextPage = 0, storeOverride?: string): Promise<void> {
    const title = query.trim()
    if (title === '') {
      setErrorMessage('Enter a game title to compare prices.')
      setPhase('error')
      return
    }
    if (nextPage === 0) {
      setDeals([])
      writeLastQuery(title)
      setSubmittedTitle(title)
    }
    setPhase('loading')
    setErrorMessage('')
    try {
      const params = new URLSearchParams({ title, pageNumber: String(nextPage) })
      const activeStore = storeOverride ?? storeID
      if (activeStore !== '') params.set('storeID', activeStore)
      const data = await requestJson<DealsResponse>(`/api/deals?${params.toString()}`)
      const fetched = data.deals
      const merged = nextPage === 0 ? fetched : [...deals, ...fetched]
      setDeals(merged)
      setPage(nextPage)
      setHasMore(fetched.length > 0 && merged.length < MAX_ROWS)
      setPhase('done')
    } catch (error) {
      setErrorMessage(error instanceof ApiError ? error.message : 'Deal lookup failed — try again.')
      setPhase('error')
    }
  }

  function changeStore(value: string): void {
    setStoreID(value)
    if (query.trim() !== '') void search(0, value)
  }

  function reset(): void {
    setQuery('')
    setSubmittedTitle('')
    setStoreID('')
    setDeals([])
    setPage(0)
    setHasMore(false)
    setErrorMessage('')
    setPhase('idle')
    writeLastQuery('')
  }

  const sorted = [...deals].sort((a, b) => a.price - b.price)
  const visible = sorted.slice(0, MAX_ROWS)
  const cheapestRows = cheapestRowIndexes(visible)
  const busy = phase === 'loading'

  return (
    <ToolLayout slug="game-deals" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <TextField
          label="Game title"
          value={query}
          onChange={(value) => {
            setQuery(value)
            if (phase === 'error') setPhase('idle')
          }}
          placeholder="e.g. Elden Ring, Hades, Rocket League"
          hint="Fuzzy title search via CheapShark through the site's edge worker — different editions may appear together."
          onEnter={() => void search()}
        />
        <label className="mt-4 block max-w-xs">
          <span className="mb-1.5 block text-sm font-semibold">Store filter</span>
          <select
            aria-label="Store filter"
            value={storeID}
            onChange={(event) => void changeStore(event.target.value)}
            className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent"
            data-testid="game-deals-stores"
          >
            <option value="">All stores</option>
            {stores.map((store) => (
              <option key={store.storeID} value={store.storeID}>
                {store.storeName}
              </option>
            ))}
          </select>
          {storesFailed ? (
            <span className="mt-1 block text-xs text-muted">Store list unavailable — results cover every store.</span>
          ) : null}
        </label>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void search()}
            disabled={phase === 'loading'}
            className={primaryButton}
            data-testid="game-deals-search"
          >
            <Search size={16} aria-hidden="true" /> {phase === 'loading' ? 'Comparing…' : 'Compare prices'}
          </button>
          <button
            type="button"
            onClick={reset}
            disabled={phase === 'idle'}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
            data-testid="game-deals-reset"
          >
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        {phase === 'loading' ? (
          <div className="mt-5 space-y-2" data-testid="game-deals-loading" aria-live="polite">
            <div className="h-12 animate-pulse rounded-[10px] bg-soft" />
            <div className="h-12 animate-pulse rounded-[10px] bg-soft" />
            <div className="h-12 animate-pulse rounded-[10px] bg-soft" />
            <p className="text-xs text-muted">Scanning store prices…</p>
          </div>
        ) : null}

        {phase === 'error' && errorMessage !== '' ? (
          <p role="alert" className="mt-5 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {errorMessage}
          </p>
        ) : null}

        {phase === 'done' ? (
          sorted.length > 0 ? (
            <div className="mt-5" data-testid="game-deals-results">
              <p className="text-xs text-muted">
                {sorted.length} deal{sorted.length === 1 ? '' : 's'} · sorted by price · cheapest offer per title marked
              </p>
              <ul className="mt-2 divide-y divide-line/60 rounded-[12px] border border-line">
                {visible.map((deal, index) => (
                  <li key={`${deal.title}-${deal.storeID}-${index}`} className="flex items-center gap-3 px-3 py-2.5">
                    {deal.thumb !== null ? (
                      <img
                        src={deal.thumb}
                        alt=""
                        width={64}
                        height={36}
                        loading="lazy"
                        className="h-9 w-16 shrink-0 rounded-[6px] border border-line object-cover"
                      />
                    ) : (
                      <span className="grid h-9 w-16 shrink-0 place-items-center rounded-[6px] border border-line bg-soft text-muted">
                        <Gamepad2 size={14} aria-hidden="true" />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{deal.title}</p>
                      <p className="truncate text-xs text-muted">
                        {deal.storeName}
                        {deal.dealRating !== null ? ` · ★ ${deal.dealRating}` : ''}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-extrabold tabular-nums text-ink">{formatUsd(deal.price)}</p>
                      <p className="text-xs text-muted">
                        <s>{formatUsd(deal.retailPrice)}</s> · −{Math.round(deal.savings)}%
                      </p>
                    </div>
                    {cheapestRows.has(index) ? (
                      <span className="shrink-0 rounded-full bg-[var(--green-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--green)]">
                        Cheapest
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
              {hasMore && deals.length < MAX_ROWS ? (
                <button
                  type="button"
                  onClick={() => void search(page + 1)}
                  disabled={busy}
                  className={`${secondaryButton} mt-3`}
                  data-testid="game-deals-more"
                >
                  Load more deals
                </button>
              ) : null}
            </div>
          ) : (
            <p className="mt-5 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm text-muted" data-testid="game-deals-empty">
              No deals found for “{submittedTitle}”. Try a shorter title or clear the store filter.
            </p>
          )
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
