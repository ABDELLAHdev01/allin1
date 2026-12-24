import { useEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { History, Pin, Search } from 'lucide-react'
import { findTool, tools } from '../data/tools'
import type { Tool } from '../data/tools'
import { useFavorites, useRecentTools } from '../lib/favorites'
import { navigate, usePath } from '../lib/router'

/**
 * App-wide quick tool switcher (Ctrl+K / Cmd+K). One instance lives in the
 * navbar: it renders the trigger button, owns the global Ctrl+K/Cmd+K binding
 * and the dialog. Everything is client-side — registry search plus localStorage
 * favorites, no network calls, CSP-safe (no inline scripts, no external assets).
 */

const GROUP_PINNED = 'Pinned'
const GROUP_RECENT = 'Recently used'
const GROUP_RESULTS = 'Results'
const GROUP_ALL = 'All tools'

interface Row {
  tool: Tool
  group: string
}

/** Lightweight match rank: name/slug prefix beats keyword haystack hit. */
function weight(tool: Tool, needle: string): number {
  const haystack = `${tool.name} ${tool.slug} ${tool.category} ${tool.keywords.join(' ')}`.toLowerCase()
  const glued = haystack.replace(/[^a-z0-9]+/g, '')
  if (tool.name.toLowerCase().startsWith(needle) || tool.slug.startsWith(needle)) return 2
  if (haystack.includes(needle) || glued.includes(needle)) return 1
  return 0
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const favorites = useFavorites()
  const recentTools = useRecentTools()
  // On the homepage the hero already owns a big search field above the fold —
  // soften the navbar trigger to an icon-only button there to avoid two
  // competing search affordances. Ctrl+K keeps working everywhere.
  const onHome = usePath() === '/'

  const needle = query.trim().toLowerCase()
  const rows = useMemo<Row[]>(() => {
    if (!needle) {
      // Empty query: pinned favorites first, then recently used, then everything.
      const seen = new Set<string>()
      const initial: Row[] = []
      for (const slug of favorites) {
        const tool = findTool(slug)
        if (tool) {
          seen.add(tool.slug)
          initial.push({ tool, group: GROUP_PINNED })
        }
      }
      for (const slug of recentTools) {
        const tool = findTool(slug)
        if (tool && !seen.has(tool.slug)) {
          seen.add(tool.slug)
          initial.push({ tool, group: GROUP_RECENT })
        }
      }
      for (const tool of tools) {
        if (!seen.has(tool.slug)) initial.push({ tool, group: GROUP_ALL })
      }
      return initial
    }
    return tools
      .map((tool) => {
        const haystack = `${tool.name} ${tool.slug} ${tool.category} ${tool.keywords.join(' ')}`.toLowerCase()
        const gluedNeedle = needle.replace(/[^a-z0-9]+/g, '')
        const gluedHaystack = haystack.replace(/[^a-z0-9]+/g, '')
        const matched = haystack.includes(needle) || (gluedNeedle.length > 2 && gluedHaystack.includes(gluedNeedle))
        return matched ? { tool, group: GROUP_RESULTS, rank: weight(tool, needle) } : null
      })
      .filter((row): row is { tool: Tool; group: string; rank: number } => row !== null)
      .sort((a, b) => b.rank - a.rank)
      .map(({ tool, group }) => ({ tool, group }))
  }, [favorites, recentTools, needle])

  const activeRow = rows[active]
  const optionId = (slug: string) => `cmdk-opt-${slug}`

  function close() {
    setOpen(false)
    setQuery('')
    setActive(0)
  }

  function select(tool: Tool) {
    close()
    navigate(`/${tool.slug}`)
  }

  // Global Ctrl+K / Cmd+K binding — toggles the palette from any page.
  useEffect(() => {
    function onShortcut(event: globalThis.KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener('keydown', onShortcut)
    return () => window.removeEventListener('keydown', onShortcut)
  }, [])

  // Lock page scroll while open; the input auto-focuses on every open.
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    inputRef.current?.focus()
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Keep the highlighted option inside the scroll viewport.
  useEffect(() => {
    if (activeRow) document.getElementById(optionId(activeRow.tool.slug))?.scrollIntoView({ block: 'nearest' })
  })

  // Grouped headers render only at group boundaries; options stay flat in `rows`.
  const grouped: { label: string; rows: Row[] }[] = []
  for (const row of rows) {
    const last = grouped[grouped.length - 1]
    if (last && last.label === row.group) last.rows.push(row)
    else grouped.push({ label: row.group, rows: [row] })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open command palette"
        aria-haspopup="dialog"
        aria-expanded={open}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-soft px-3 text-sm font-medium text-muted transition-colors hover:border-accent hover:text-accent"
      >
        <Search size={15} aria-hidden="true" />
        <span className={onHome ? 'hidden' : 'hidden lg:inline'}>Search tools…</span>
        <kbd className={`shrink-0 rounded-md border border-line bg-surface px-1.5 py-0.5 font-sans text-[11px] font-semibold text-muted ${onHome ? 'hidden' : 'hidden lg:block'}`}>
          Ctrl K
        </kbd>
      </button>
      {open && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-[#171b3366]" aria-hidden="true" onClick={() => close()} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="absolute left-1/2 top-[13%] w-[min(580px,92vw)] -translate-x-1/2 overflow-hidden rounded-[14px] border border-line bg-surface shadow-[0_18px_50px_#171b3326]"
          >
            <div className="flex items-center gap-2 border-b border-line px-3.5">
              <Search size={16} className="shrink-0 text-muted" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                autoFocus
                role="combobox"
                aria-expanded="true"
                aria-controls="command-palette-listbox"
                aria-activedescendant={activeRow ? optionId(activeRow.tool.slug) : undefined}
                aria-autocomplete="list"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActive(0)
                }}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown' && rows.length) {
                    event.preventDefault()
                    setActive((index) => (index + 1) % rows.length)
                  } else if (event.key === 'ArrowUp' && rows.length) {
                    event.preventDefault()
                    setActive((index) => (index - 1 + rows.length) % rows.length)
                  } else if (event.key === 'Enter') {
                    event.preventDefault()
                    if (activeRow) select(activeRow.tool)
                  } else if (event.key === 'Escape') {
                    event.preventDefault()
                    close()
                  }
                }}
                placeholder="Jump to a tool…"
                aria-label="Quick switcher search"
                className="h-12 w-full min-w-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted"
              />
              <kbd className="shrink-0 rounded-md border border-line bg-soft px-1.5 py-0.5 font-sans text-[11px] font-semibold text-muted">
                esc
              </kbd>
            </div>
            <div
              id="command-palette-listbox"
              role="listbox"
              aria-label="Tools"
              className="max-h-[min(62vh,440px)] overflow-y-auto overscroll-contain p-2"
            >
              {grouped.map((group) => (
                <div key={group.label}>
                  <div className="flex items-center gap-1.5 px-2.5 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
                    {group.label === GROUP_PINNED && <Pin size={12} aria-hidden="true" />}
                    {group.label === GROUP_RECENT && <History size={13} aria-hidden="true" />}
                    <span>{group.label}</span>
                  </div>
                  {group.rows.map((row) => {
                    const index = rows.indexOf(row)
                    const Icon = row.tool.icon
                    return (
                      <div
                        key={row.tool.slug}
                        id={optionId(row.tool.slug)}
                        role="option"
                        aria-selected={index === active}
                        onMouseEnter={() => setActive(index)}
                        onMouseDown={(event: MouseEvent) => event.preventDefault()}
                        onClick={() => select(row.tool)}
                        className={`flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 ${
                          index === active ? 'bg-tint text-accent' : 'text-ink'
                        }`}
                      >
                        <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-line bg-surface text-accent">
                          <Icon size={15} strokeWidth={1.7} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                          {row.tool.name}
                          <span className="ml-2 font-normal text-muted">{row.tool.category}</span>
                        </span>
                        <span className="hidden shrink-0 text-xs text-muted sm:block">{row.tool.shortDescription}</span>
                      </div>
                    )
                  })}
                </div>
              ))}
              {!rows.length && (
                <p className="p-6 text-center text-sm text-muted" role="status">
                  No tools match “{query}”.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
