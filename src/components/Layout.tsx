/**
 * Shared layout constants. The app chrome (sidebar + top bar) lives in
 * `AppShell.tsx`; these class strings are imported by every tool page.
 */

export const shell = 'mx-auto w-full max-w-[1144px] px-5 sm:px-8'

export const primaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-[#454bd6] px-5 font-semibold text-white transition-colors hover:bg-[#383db4] disabled:cursor-not-allowed disabled:bg-soft disabled:text-muted'

export const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50'
