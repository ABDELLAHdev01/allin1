import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Search } from 'lucide-react'
import AdSlot from '../components/AdSlot'
import { categoryAnchor } from '../components/Breadcrumbs'
import FavoriteStar from '../components/FavoriteStar'
import { shell } from '../components/Layout'
import { categories, findTool, tools } from '../data/tools'
import type { Category, Tool, ToolMode } from '../data/tools'
import { useFavorites, useRecentTools } from '../lib/favorites'
import { Link } from '../lib/router'

const cardClasses =
  'group relative flex min-h-[112px] w-full cursor-pointer flex-col gap-2.5 rounded-[14px] border border-line bg-surface p-4 text-left shadow-[0_1px_2px_#171b3310] transition hover:-translate-y-0.5 hover:border-accent/55 hover:bg-soft hover:shadow-[0_10px_28px_#171b331f]'

/** Where a tool runs, with a colour-coded dot for quick scanning. */
const RUN_MODE: Record<ToolMode, { label: string; chip: string; dot: string }> = {
  client: { label: 'Browser', chip: 'bg-[var(--green-bg)] text-[var(--green)]', dot: 'bg-emerald-500' },
  local: { label: 'Local', chip: 'bg-tint text-accent', dot: 'bg-accent' },
  edge: { label: 'Edge', chip: 'bg-soft text-muted ring-1 ring-inset ring-line', dot: 'bg-sky-500' },
}

function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon
  const run = RUN_MODE[tool.mode]
  return (
    <div className="relative">
      <Link href={`/${tool.slug}`} className={cardClasses}>
        <span className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-[11px] bg-tint text-accent">
            <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
          </span>
          <span className="min-w-0 text-[10px] font-bold uppercase tracking-[0.13em] text-muted">{tool.category}</span>
        </span>
        <span data-testid="card-title" className="line-clamp-1 text-[15px] font-bold tracking-[-0.025em] text-ink">
          {tool.name}
        </span>
        <span title={tool.shortDescription} className="truncate text-sm leading-[1.45] text-muted">
          {tool.shortDescription}
        </span>
        <span
          data-testid="card-run"
          className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2 py-[3px] text-[11px] font-semibold ${run.chip}`}
        >
          <span className={`size-1.5 rounded-full ${run.dot}`} aria-hidden="true" />
          {run.label}
        </span>
      </Link>
      <FavoriteStar slug={tool.slug} className="absolute right-2 top-2 z-10" />
    </div>
  )
}

const CATEGORY_LIST = categories.filter((item): item is Exclude<Category, 'All'> => item !== 'All')

/** Newest additions first; derived from registry order so it stays current. */
const RECENT_COUNT = 8
const RECENT_TOOLS = [...tools].slice(-RECENT_COUNT).reverse()

const sectionHeading = 'text-[22px] font-[750] tracking-[-0.045em]'

/** Recently added — the 8 newest tools as full cards (newest first). */
function RecentlyAdded() {
  if (!RECENT_TOOLS.length) return null
  return (
    <section aria-labelledby="recent-heading">
      <div className="mb-3.5 flex items-baseline justify-between gap-3">
        <h2 id="recent-heading" className={sectionHeading}>
          Recently added
        </h2>
        <p className="text-sm font-medium text-muted">{tools.length} tools in the directory</p>
      </div>
      <div
        data-testid="recent-grid"
        className="grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {RECENT_TOOLS.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
    </section>
  )
}

/** Compact crawlable directory: every tool as a plain text link, grouped by category. */
function AllToolsDirectory() {
  return (
    <section className={`${shell} pb-12 pt-2`} aria-labelledby="all-tools-heading">
      <h2 id="all-tools-heading" className={sectionHeading}>
        All tools
      </h2>
      <p className="mt-1 text-sm text-muted">Every {tools.length} utilities, grouped by category.</p>
      <div data-testid="seo-directory" className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORY_LIST.map((item) => (
          <div key={item}>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{item}</h3>
            <ul className="mt-1.5">
              {tools
                .filter((tool) => tool.category === item)
                .map((tool) => (
                  <li key={tool.slug}>
                    <Link
                      href={`/${tool.slug}`}
                      className="text-sm leading-[1.7] text-muted transition-colors hover:text-accent hover:underline"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

/** Compact strip of tool shortcuts; hidden entirely when `slugs` resolves to nothing. */
function ToolStrip({ heading, id, slugs }: { heading: string; id: string; slugs: string[] }) {
  const items = slugs.map(findTool).filter((tool): tool is Tool => tool !== undefined)
  if (!items.length) return null
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-xs font-bold uppercase tracking-[0.14em] text-muted">
        {heading}
      </h2>
      <ul className="mt-2 flex flex-wrap gap-2">
        {items.map((tool) => {
          const Icon = tool.icon
          return (
            <li key={tool.slug}>
              <Link
                href={`/${tool.slug}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-semibold transition-colors hover:border-accent hover:text-accent"
              >
                <Icon size={15} strokeWidth={1.7} aria-hidden="true" />
                {tool.name}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Pinned + recently used shortcuts; both strips stay hidden until they have content. */
function QuickAccessStrips() {
  const favorites = useFavorites()
  const recentTools = useRecentTools()
  if (!favorites.length && !recentTools.length) return null
  return (
    <div className={`${shell} flex flex-col gap-4 pt-5`}>
      <ToolStrip heading="Pinned Tools" id="pinned-tools-heading" slugs={favorites} />
      <ToolStrip heading="Recently Used" id="recently-used-heading" slugs={recentTools} />
    </div>
  )
}

export default function Home() {
  const [category, setCategory] = useState<Category>('All')
  const [query, setQuery] = useState('')
  const search = useRef<HTMLInputElement>(null)

  // Overview (featured + category cards) only shows while no filter is active;
  // typing or picking a category swaps straight to the matching tool cards.
  const isOverview = category === 'All' && query.trim() === ''

  const visible = tools.filter((tool) => {
    if (category !== 'All' && tool.category !== category) return false
    const haystack = `${tool.name} ${tool.shortDescription} ${tool.keywords.join(' ')}`.toLowerCase()
    return haystack.includes(query.trim().toLowerCase())
  })

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      // Ctrl+K / ⌘K is owned by the global <CommandPalette /> in the navbar;
      // the homepage keeps the "/" directory-search shortcut.
      if (event.key !== '/') return
      const target = event.target as HTMLElement | null
      const inField = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable === true
      if (!inField) {
        event.preventDefault()
        search.current?.focus()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  // Sync the category filter from `/#category-*` URLs (sidebar accordions and
  // breadcrumb category links navigate here to filter the workspace).
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash
      if (!hash.startsWith('#category-')) return
      const cat = CATEGORY_LIST.find((item) => categoryAnchor(item) === hash.slice(1))
      if (cat) {
        setCategory(cat)
        setQuery('')
      }
    }
    sync()
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
    }
  }, [])

  function reset() {
    setCategory('All')
    setQuery('')
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search)
      window.dispatchEvent(new PopStateEvent('popstate'))
    }
  }

  return (
    <main>
      <section className="relative isolate border-b border-line bg-[linear-gradient(180deg,var(--hero),var(--page))]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle,var(--dots)_1px,transparent_1px)] [background-size:19px_19px] [mask-image:radial-gradient(ellipse_at_50%_13%,black,transparent_72%)]"
        />
        <div className={`${shell} flex flex-col items-center pb-10 pt-10 text-center sm:pb-[39px] sm:pt-[42px]`}>
          <h1 className="mt-[18px] text-[clamp(2.65rem,6.2vw,4.25rem)] font-extrabold leading-[1.025] tracking-[-0.073em]">
            Every everyday tool,
            <br />
            <span className="text-accent">in one place.</span>
          </h1>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2" aria-label="Why allin1place">
            {['100% free', 'No sign-up', 'Runs locally in your browser'].map((pill) => (
              <span key={pill} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-muted">
                <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                {pill}
              </span>
            ))}
          </div>
          <p className="mt-[18px] max-w-xl text-base leading-relaxed text-muted sm:text-[17px]">
            Quick, free utilities for the little things you do online.
            <br className="hidden sm:block" /> No installs, no sign-ups, just tools that work.
          </p>
          <div className="mt-7 flex h-[54px] w-full max-w-[520px] items-center gap-3 rounded-[12px] border border-line bg-surface px-4 text-left text-muted shadow-[0_4px_14px_#25275912] focus-within:border-accent">
            <Search size={19} aria-hidden="true" />
            <input
              ref={search}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-full min-w-0 flex-1 rounded text-[15px] text-ink placeholder:text-muted"
              aria-label="Search tools"
              placeholder={`Search ${tools.length} tools...`}
            />
            <kbd className="hidden shrink-0 rounded-md border border-line bg-soft px-2 py-1 font-sans text-xs font-semibold text-muted sm:block">
              /
            </kbd>
          </div>
        </div>
      </section>
      <QuickAccessStrips />
      <section className={`${shell} pb-8 pt-[26px]`} aria-label="Tool directory">
        {isOverview ? (
          <div className="flex flex-col gap-9">
            <RecentlyAdded />
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full text-sm font-semibold text-muted transition-colors hover:text-accent"
            >
              <ArrowLeft size={14} aria-hidden="true" /> All categories
            </button>
            <div className="mb-3.5 mt-4 flex items-baseline justify-between gap-3">
              <h2 id="directory-heading" className={sectionHeading}>
                {category === 'All' ? 'Matching tools' : category}
              </h2>
              <p className="text-sm font-medium text-muted" aria-live="polite">
                {visible.length} {visible.length === 1 ? 'tool' : 'tools'}
              </p>
            </div>
            <div
              className="-m-1 flex gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden motion-safe:scroll-smooth lg:flex-wrap"
              role="group"
              aria-label="Filter tools by category"
            >
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={category === item}
                  onClick={() => setCategory(item)}
                  className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border px-[15px] text-sm font-semibold transition-colors ${
                    category === item ? 'border-[#454bd6] bg-[#454bd6] text-white' : 'border-line bg-surface text-muted hover:border-accent hover:text-accent'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            {visible.length ? (
              <div
                data-testid="tool-grid"
                className="mt-6 grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {visible.map((tool) => (
                  <ToolCard key={tool.slug} tool={tool} />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-[14px] border border-line bg-soft p-8 text-center">
                <p className="text-base font-semibold">No tools found</p>
                <p className="mt-1 text-sm text-muted">Try another search or category.</p>
                <button type="button" onClick={reset} className="mt-2 min-h-11 px-3 text-sm font-semibold text-accent underline underline-offset-4">
                  Clear filters
                </button>
              </div>
            )}
          </>
        )}
        <div className="mt-8">
          <AdSlot />
        </div>
      </section>
      <AllToolsDirectory />
    </main>
  )
}
