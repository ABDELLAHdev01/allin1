import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown, Home, Menu, Moon, Sun, X } from 'lucide-react'
import { categoryAnchor } from './Breadcrumbs'
import CommandPalette from './CommandPalette'
import { categories, findTool, tools } from '../data/tools'
import type { Category, Tool } from '../data/tools'
import { Link, navigate, usePath } from '../lib/router'

export const shell = 'mx-auto w-full max-w-[1144px] px-5 sm:px-8'

const SIDEBAR_WIDTH = 'lg:pl-[260px]'

const THEME_KEY = 'allin1-theme'

const CATEGORY_LIST = categories.filter((item): item is Exclude<Category, 'All'> => item !== 'All')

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
 * Category accordion + tool links shared by the desktop sidebar and the
 * mobile drawer. Every entry is a real <a href> so crawlers keep full link
 * equity; collapsed lists stay in the DOM (hidden with a class, not removed).
 */
function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePath()
  const currentTool = findTool(path.slice(1))
  const [open, setOpen] = useState<Category | null>(
    currentTool && currentTool.category !== 'All' ? currentTool.category : null,
  )

  // Follow the workspace when the user lands on a tool page or jumps to a
  // `/#category-*` breadcrumb/sidebar link.
  useEffect(() => {
    if (currentTool && currentTool.category !== 'All') setOpen(currentTool.category)
  }, [currentTool?.slug])

  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash
      if (!hash.startsWith('#category-')) return
      const cat = CATEGORY_LIST.find((item) => categoryAnchor(item) === hash.slice(1))
      if (cat) setOpen(cat)
    }
    sync()
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  function toggleCategory(cat: Exclude<Category, 'All'>) {
    if (open === cat) {
      setOpen(null)
      return
    }
    setOpen(cat)
    // Selecting a category also filters the homepage workspace (or returns
    // home to it), so the sidebar doubles as the primary navigation.
    navigate(`/#${categoryAnchor(cat)}`)
    onNavigate?.()
  }

  return (
    <nav aria-label="Tool categories" data-testid="app-sidebar" className="flex flex-col">
      <Link
        href="/"
        className="mx-3 flex min-h-11 items-center gap-2 rounded-[10px] px-3 text-sm font-semibold text-ink transition-colors hover:bg-soft hover:text-accent"
      >
        <Home size={16} strokeWidth={1.8} aria-hidden="true" />
        All tools
      </Link>
      <div className="mt-1 flex flex-col gap-0.5 px-3 pb-6">
        {CATEGORY_LIST.map((cat) => {
          const items = tools.filter((tool) => tool.category === cat)
          const expanded = open === cat
          return (
            <div key={cat}>
              <button
                type="button"
                id={categoryAnchor(cat)}
                data-testid={`sidebar-category-${cat.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                aria-expanded={expanded}
                aria-controls={`sidebar-group-${categoryAnchor(cat)}`}
                onClick={() => toggleCategory(cat)}
                className="flex min-h-11 w-full items-center gap-2 rounded-[10px] px-3 text-sm font-semibold text-ink transition-colors hover:bg-soft hover:text-accent"
              >
                <span className="min-w-0 flex-1 truncate text-left">{cat}</span>
                <span className="shrink-0 text-xs font-medium text-muted">{items.length}</span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`shrink-0 text-muted transition-transform ${expanded ? 'rotate-180' : ''}`}
                />
              </button>
              <ul id={`sidebar-group-${categoryAnchor(cat)}`} className={`${expanded ? '' : 'hidden'} ml-3 border-l border-line pl-2`}>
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
  const path = usePath()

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
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-[57px] shrink-0 items-center border-b border-line px-4">
          <Brand />
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain pt-2 [scrollbar-width:thin]">
          <SidebarNav />
        </div>
        <p className="shrink-0 border-t border-line px-5 py-3 text-xs text-muted">100% free · runs in your browser</p>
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
      <div className={`flex min-h-screen flex-col ${SIDEBAR_WIDTH}`}>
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
