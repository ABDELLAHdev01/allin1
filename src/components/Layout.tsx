import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Moon, Sun } from 'lucide-react'
import { Link } from '../lib/router'
import CommandPalette from './CommandPalette'

export const shell = 'mx-auto w-full max-w-[1144px] px-5 sm:px-8'

export const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-[#454bd6] px-5 font-semibold text-white transition-colors hover:bg-[#383db4] disabled:cursor-not-allowed disabled:bg-soft disabled:text-muted'

export const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50'

const THEME_KEY = 'allin1-theme'

function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-11 items-center gap-2.5 text-[21px] font-extrabold tracking-[-0.06em]"
      aria-label="allin1place.app home"
    >
      <span className="grid size-[36px] place-items-center">
        <img src="/logo.png" alt="AllIn1Place" className="h-9 w-9 object-contain" />
      </span>
      <span>
        allin1place<span className="text-accent">.app</span>
      </span>
    </Link>
  )
}

export default function Layout({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState<boolean>(() => document.documentElement.dataset.theme === 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light')
    } catch {
      // Storage can be unavailable (private mode); theming still works for the session.
    }
  }, [dark])

  return (
    <div className="flex min-h-screen flex-col">
      <header className="relative z-10 border-b border-line bg-surface">
        <div className={`${shell} relative flex h-[67px] items-center justify-between`}>
          <Brand />
          <span className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-line bg-soft px-3 py-1.5 text-sm font-medium text-muted sm:inline-flex">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            100% Free <span aria-hidden="true">·</span> No Login
          </span>
          <div className="flex items-center gap-2">
            <CommandPalette />
            <button
              type="button"
              onClick={() => setDark((value) => !value)}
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
          </div>
        </div>
      </header>
      {children}
      <footer className="mt-auto border-t border-line">
        <div className={`${shell} flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4`}>
          <Brand />
          <p className="text-sm text-muted">Free everyday utilities. No account needed.</p>
        </div>
      </footer>
    </div>
  )
}
