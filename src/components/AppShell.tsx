import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  AudioLines,
  BookOpenCheck,
  CalendarClock,
  CaseSensitive,
  ChevronDown,
  Clapperboard,
  CodeXml,
  Coins,
  Dices,
  FileText,
  Film,
  Gamepad2,
  HeartPulse,
  Home,
  Image as ImageIcon,
  Keyboard,
  Menu,
  Moon,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  Sun,
  Terminal,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { categoryAnchor } from './Breadcrumbs'
import CommandPalette from './CommandPalette'
import { categories, findTool, tools } from '../data/tools'
import type { Category, Tool } from '../data/tools'
import { Link, normalizePath, usePath } from '../lib/router'

export const shell = 'mx-auto w-full max-w-[1144px] px-5 sm:px-8'

const THEME_KEY = 'allin1-theme'
const SIDEBAR_COLLAPSED_KEY = 'allin1-sidebar-collapsed'

const CATEGORY_LIST = categories.filter((item): item is Exclude<Category, 'All'> => item !== 'All')

/** Consistent icon per category, used by both the expanded sidebar and the collapsed rail. */
const CATEGORY_ICONS: Record<Exclude<Category, 'All'>, LucideIcon> = {
  'PDF Tools': FileText,
  'Images & Design': ImageIcon,
  'Video Tools': Film,
  'Audio Tools': AudioLines,
  'Typing Speed': Keyboard,
  Entertainment: Clapperboard,
  'Games & Randomizers': Dices,
  'Games & Arcade': Gamepad2,
  'Word & Geography Quizzes': BookOpenCheck,
  'Finance & Money': Coins,
  'Health & Fitness': HeartPulse,
  'Date, Time & Study': CalendarClock,
  'Text & Converters': CaseSensitive,
  'Developer Tools': CodeXml,
  'Online Compilers & Playgrounds': Terminal,
  'Network & Domain': Network,
  'Security & Auth': ShieldCheck,
}

const catId = (cat: string) => cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')

function Brand({ compact }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      className={`inline-flex min-h-11 items-center gap-2.5 font-extrabold tracking-[-0.06em] ${compact ? 'text-[17px]' : 'text-[19px]'}`}
      aria-label="allin1place.app home"
    >
      <img src="/logo.png" alt="" className="h-8 w-8 shrink-0 object-contain" />
      <span className="truncate">
        allin1place<span className="text-accent">.app</span>
      </span>
    </Link>
  )
}

function ThemeToggle({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={dark}
      aria-label="Toggle dark mode"
      className="flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-soft px-2 text-muted hover:border-accent"
    >
      <span className={`grid size-7 place-items-center rounded-full ${dark ? '' : 'bg-surface text-accent shadow-sm ring-1 ring-line'}`}>
        <Sun size={15} aria-hidden="true" />
      </span>
      <span className={`grid size-7 place-items-center rounded-full ${dark ? 'bg-surface text-accent shadow-sm ring-1 ring-line' : ''}`}>
        <Moon size={15} aria-hidden="true" />
      </span>
    </button>
  )
}

/**
 * Tracks which category is "active" — the category of the tool page being
 * viewed, or the `/#category-*` filter selected from the homepage workspace.
 */
function useActiveCategory(): Exclude<Category, 'All'> | null {
  const path = usePath()
  const currentTool = findTool(path.slice(1))
  const [active, setActive] = useState<Exclude<Category, 'All'> | null>(
    currentTool && currentTool.category !== 'All' ? currentTool.category : null,
  )

  useEffect(() => {
    if (currentTool && currentTool.category !== 'All') setActive(currentTool.category)
  }, [currentTool?.slug])

  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash
      if (!hash.startsWith('#category-')) {
        // On the homepage a cleared/foreign hash means no category is active
        // (tool pages keep their category highlighted via the route effect).
        if (normalizePath(window.location.pathname) === '/') setActive(null)
        return
      }
      const cat = CATEGORY_LIST.find((item) => categoryAnchor(item) === hash.slice(1))
      if (cat) setActive(cat)
    }
    sync()
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  return active
}

/**
 * Expanded category navigation shared by the desktop sidebar and the mobile
 * drawer. Every category is expanded by default so the full tool map is
 * visible at a glance; the chevron collapses it. Every entry is a real
 * <a href> so crawlers keep full link equity.
 */
function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePath()
  const currentTool = findTool(path.slice(1))
  const active = useActiveCategory()
  const [open, setOpen] = useState<Set<Exclude<Category, 'All'>>>(() => new Set(CATEGORY_LIST))

  // Follow the workspace when the user lands on a tool page or jumps to a
  // `/#category-*` breadcrumb/sidebar link (expand, never re-collapse).
  useEffect(() => {
    if (currentTool && currentTool.category !== 'All') {
      const cat = currentTool.category
      setOpen((prev) => (prev.has(cat) ? prev : new Set(prev).add(cat)))
    }
  }, [currentTool?.slug])

  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash
      if (!hash.startsWith('#category-')) return
      const cat = CATEGORY_LIST.find((item) => categoryAnchor(item) === hash.slice(1))
      if (cat) setOpen((prev) => (prev.has(cat) ? prev : new Set(prev).add(cat)))
    }
    sync()
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  function toggleExpanded(cat: Exclude<Category, 'All'>) {
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  return (
    <nav aria-label="Tool categories" data-testid="app-sidebar" className="flex flex-col">
      <Link
        href="/"
        aria-current={active === null ? 'page' : undefined}
        onClick={() => onNavigate?.()}
        className={`mx-3 flex min-h-11 items-center gap-2 rounded-[10px] px-3 text-sm font-semibold transition-colors hover:bg-soft hover:text-accent ${
          active === null ? 'bg-tint text-accent' : 'text-ink'
        }`}
      >
        <Home size={16} strokeWidth={1.8} aria-hidden="true" />
        All tools
      </Link>
      <p className="px-6 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Categories</p>
      <div className="flex flex-col gap-0.5 px-3 pb-6">
        {CATEGORY_LIST.map((cat) => {
          const items = tools.filter((tool) => tool.category === cat)
          const CatIcon = CATEGORY_ICONS[cat]
          const expanded = open.has(cat)
          const isActive = active === cat
          return (
            <div key={cat}>
              <div
                id={categoryAnchor(cat)}
                className={`flex items-center rounded-[10px] transition-colors ${isActive ? 'bg-tint' : 'hover:bg-soft'}`}
              >
                <Link
                  href={`/#${categoryAnchor(cat)}`}
                  data-testid={`sidebar-category-${catId(cat)}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => onNavigate?.()}
                  className="flex min-h-11 min-w-0 flex-1 items-center gap-2 py-2 pl-3 pr-1 text-sm font-semibold text-ink transition-colors hover:text-accent"
                >
                  <CatIcon
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                    className={`shrink-0 ${isActive ? 'text-accent' : 'text-muted'}`}
                  />
                  <span className="min-w-0 flex-1 truncate text-left">{cat}</span>
                  <span className="shrink-0 pr-1 text-xs font-medium text-muted">{items.length}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => toggleExpanded(cat)}
                  aria-expanded={expanded}
                  aria-controls={`sidebar-group-${categoryAnchor(cat)}`}
                  data-testid={`sidebar-toggle-${catId(cat)}`}
                  className="flex h-11 w-8 shrink-0 items-center justify-center rounded-[10px] text-muted transition-colors hover:text-accent"
                >
                  <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
                  />
                  <span className="sr-only">{expanded ? 'Hide' : 'Show'} {cat} tools</span>
                </button>
              </div>
              <ul
                id={`sidebar-group-${categoryAnchor(cat)}`}
                className={`${expanded ? '' : 'hidden'} ml-3 border-l border-line pl-2`}
              >
                {items.map((tool) => (
                  <li key={tool.slug}>
                    <SidebarToolLink tool={tool} active={tool.slug === currentTool?.slug} />
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </nav>
  )
}

/**
 * Icon-only rail for the collapsed desktop sidebar. Tooltips surface the
 * category name and count on hover/keyboard focus.
 */
function SidebarRail() {
  const active = useActiveCategory()
  return (
    <nav aria-label="Tool categories" data-testid="app-sidebar" className="flex flex-col items-center pb-2">
      <div className="flex flex-col items-center gap-1">
        {CATEGORY_LIST.map((cat) => {
          const CatIcon = CATEGORY_ICONS[cat]
          const count = tools.filter((tool) => tool.category === cat).length
          const isActive = active === cat
          return (
            <Link
              key={cat}
              href={`/#${categoryAnchor(cat)}`}
              aria-current={isActive ? 'true' : undefined}
              aria-label={`${cat} — ${count} tools`}
              data-testid={`sidebar-rail-${catId(cat)}`}
              className={`group relative flex size-8 items-center justify-center rounded-[10px] transition-colors ${
                isActive ? 'bg-tint text-accent' : 'text-muted hover:bg-soft hover:text-accent'
              }`}
            >
              <CatIcon size={16} strokeWidth={1.8} aria-hidden="true" />
              <RailTooltip>
                {cat} · {count}
              </RailTooltip>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

function RailTooltip({ children }: { children: ReactNode }) {
  return (
    <span
      role="tooltip"
      data-testid="rail-tooltip"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-2 -translate-y-1/2 whitespace-nowrap rounded-md border border-line bg-surface px-2 py-1 text-xs font-semibold text-ink opacity-0 shadow-md transition-opacity group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100 invisible"
    >
      {children}
    </span>
  )
}

function SidebarToolLink({ tool, active }: { tool: Tool; active: boolean }) {
  const Icon = tool.icon
  return (
    <Link
      href={`/${tool.slug}`}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-9 items-center gap-2 rounded-[8px] px-2.5 text-[13px] transition-colors hover:text-accent ${
        active ? 'bg-tint font-semibold text-accent' : 'text-muted'
      }`}
    >
      <Icon size={13} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
      <span className="min-w-0 truncate">{tool.name}</span>
    </Link>
  )
}

export default function AppShell({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState<boolean>(() => document.documentElement.dataset.theme === 'dark')
  const [menuOpen, setMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === '1'
    } catch {
      return false
    }
  })
  const path = usePath()

  function toggleCollapsed() {
    setCollapsed((value) => {
      const next = !value
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? '1' : '0')
      } catch {
        // Storage can be unavailable (private mode); the toggle still works for the session.
      }
      return next
    })
  }

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
    } catch {
      // Storage can be unavailable (private mode); theming still works for the session.
    }
  }, [dark])

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setMenuOpen(false)
  }, [path])

  // Lock scroll while the drawer is open; Escape closes it.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside
        data-collapsed={collapsed}
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-surface transition-[width] lg:flex ${
          collapsed ? 'w-[68px]' : 'w-[220px]'
        }`}
      >
        <div
          className={`flex h-[57px] shrink-0 items-center border-b border-line ${
            collapsed ? 'justify-center' : 'justify-between pl-4 pr-2'
          }`}
        >
          {collapsed ? (
            <Link href="/" aria-label="allin1place.app home" className="flex size-10 items-center justify-center">
              <img src="/logo.png" alt="" className="h-7 w-7 object-contain" />
            </Link>
          ) : (
            <Brand />
          )}
        </div>
        <div className={`flex-1 pt-2 ${collapsed ? 'min-h-0 overflow-visible' : 'overflow-y-auto overscroll-contain [scrollbar-width:thin]'}`}>
          {collapsed ? <SidebarRail /> : <SidebarNav />}
        </div>
        {collapsed ? (
          <div className="flex shrink-0 justify-center border-t border-line py-2">
            <button
              type="button"
              onClick={toggleCollapsed}
              data-testid="sidebar-expand"
              aria-label="Show sidebar"
              aria-expanded={false}
              className="group relative flex size-9 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-soft hover:text-accent"
            >
              <PanelLeftOpen size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex shrink-0 items-center justify-between border-t border-line py-2 pl-5 pr-2">
            <p className="text-xs text-muted">100% free · in your browser</p>
            <button
              type="button"
              onClick={toggleCollapsed}
              data-testid="sidebar-collapse"
              aria-label="Hide sidebar"
              aria-expanded={true}
              className="flex size-8 items-center justify-center rounded-[10px] text-muted transition-colors hover:bg-soft hover:text-accent"
            >
              <PanelLeftClose size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
        )}
      </aside>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-[#171b3366]" aria-hidden="true" onClick={() => setMenuOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="absolute inset-y-0 left-0 flex w-[280px] max-w-[86vw] flex-col border-r border-line bg-surface shadow-[0_18px_50px_#171b3326]"
          >
            <div className="flex h-[57px] shrink-0 items-center justify-between border-b border-line px-4">
              <Brand compact />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex size-10 items-center justify-center rounded-full text-muted hover:text-accent"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain pt-2">
              <SidebarNav onNavigate={() => setMenuOpen(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Content column with slim top bar */}
      <div className={`flex min-h-screen flex-col ${collapsed ? 'lg:pl-[68px]' : 'lg:pl-[220px]'}`}>
        <header className="sticky top-0 z-30 border-b border-line bg-surface">
          <div className={`${shell} flex h-14 items-center justify-between gap-2`}>
            <div className="flex min-w-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={menuOpen}
                className="flex size-10 items-center justify-center rounded-full text-muted hover:text-accent lg:hidden"
              >
                <Menu size={19} aria-hidden="true" />
              </button>
              <span className="lg:hidden">
                <Brand compact />
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CommandPalette />
              <ThemeToggle dark={dark} onToggle={() => setDark((value) => !value)} />
            </div>
          </div>
        </header>
        {children}
        <footer className="mt-auto border-t border-line">
          <div className={`${shell} flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4`}>
            <Brand compact />
            <p className="text-sm text-muted">Free everyday utilities. No account needed.</p>
          </div>
        </footer>
      </div>
    </div>
  )
}
