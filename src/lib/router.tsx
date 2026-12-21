import { useEffect, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'

export function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/'
}

export function usePath(): string {
  const [path, setPath] = useState<string>(() => normalizePath(window.location.pathname))
  useEffect(() => {
    const sync = () => setPath(normalizePath(window.location.pathname))
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])
  return path
}

export function navigate(to: string): void {
  if (normalizePath(to) !== normalizePath(window.location.pathname)) {
    history.pushState({}, '', to)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }
  window.scrollTo(0, 0)
}

export function Link({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(href)
  }
  return (
    <a href={href} className={className} onClick={handleClick}>
      {children}
    </a>
  )
}

export default Link
