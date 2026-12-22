import { lazy, Suspense, useEffect } from 'react'
import type { ComponentType, LazyExoticComponent } from 'react'
import Layout from './components/Layout'
import { findTool, tools } from './data/tools'
import { recordVisit } from './lib/favorites'
import { usePath } from './lib/router'
import { useDocumentMeta } from './lib/seo'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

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
  // state — the tool components themselves stay unaware of it).
  useEffect(() => {
    const tool = findTool(path.slice(1))
    if (tool) recordVisit(tool.slug)
  }, [path])

  if (path === '/') {
    return (
      <Layout>
        <Home />
      </Layout>
    )
  }

  const tool = findTool(path.slice(1))
  if (!tool) {
    return (
      <Layout>
        <NotFound />
      </Layout>
    )
  }

  const Page = lazyPages.get(tool.slug) ?? NotFound
  return (
    <Layout>
      <Suspense fallback={<PageLoader />}>
        <Page />
      </Suspense>
    </Layout>
  )
}
