import { lazy, Suspense, useEffect } from 'react'
import type { ComponentType, LazyExoticComponent } from 'react'
import AppShell from './components/AppShell'
import { findTool, tools } from './data/tools'
import { findSpoke } from './data/seo-spokes'
import { recordVisit } from './lib/favorites'
import { usePath } from './lib/router'
import { useDocumentMeta } from './lib/seo'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import SpokePage from './pages/Spoke'

// Built once at module scope so each tool's lazy component stays stable across renders.
const lazyPages = new Map<string, LazyExoticComponent<ComponentType>>(
  tools.map((tool) => [tool.slug, lazy(tool.component)]),
)

function PageLoader() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" aria-hidden="true" />
    </div>
  )
}

export default function App() {
  const path = usePath()
  useDocumentMeta(path)

  // Track recently used tools as soon as a tool route opens (shell-level routing
  // state — the tool components themselves stay unaware of it). Spoke landing
  // pages credit their hub tool.
  useEffect(() => {
    const slug = path.slice(1)
    const tool = findTool(slug)
    if (tool) {
      recordVisit(tool.slug)
      return
    }
    const spoke = findSpoke(slug)
    if (spoke) recordVisit(spoke.hubSlug)
  }, [path])

  if (path === '/') {
    return (
      <AppShell>
        <Home />
      </AppShell>
    )
  }

  const spoke = findSpoke(path.slice(1))
  if (spoke) {
    return (
      <AppShell>
        <SpokePage spoke={spoke} />
      </AppShell>
    )
  }

  const tool = findTool(path.slice(1))
  if (!tool) {
    return (
      <AppShell>
        <NotFound />
      </AppShell>
    )
  }

  const Page = lazyPages.get(tool.slug) ?? NotFound
  return (
    <AppShell>
      <Suspense fallback={<PageLoader />}>
        <Page />
      </Suspense>
    </AppShell>
  )
}
