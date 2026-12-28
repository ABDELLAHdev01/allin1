import { useEffect, useState } from 'react'
import type { AnchorHTMLAttributes, MouseEvent } from 'react'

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
  const [toPath, toHash] = to.split('#')
  const samePath = normalizePath(toPath) === normalizePath(window.location.pathname)
  const currentHash = window.location.hash ? window.location.hash.slice(1) : ''
  // Same page but a different #hash (e.g. sidebar category → homepage filter):
  // still push history + notify so hash-driven UI can react.
  if (!samePath || (toHash ?? '') !== currentHash) {
    history.pushState({}, '', to)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }
  window.scrollTo(0, 0)
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

export function Link({ href, className, children, onClick, ...rest }: LinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(href)
  }
  return (
    <a href={href} className={className} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}

export default Link
