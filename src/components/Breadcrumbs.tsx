import { ChevronRight } from 'lucide-react'
import { Link } from '../lib/router'

const SITE = 'https://allin1place.app'

/** Deterministic anchor id for a category pill on the homepage directory. */
export function categoryAnchor(category: string): string {
  return `category-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
}

/** BreadcrumbList JSON-LD — exact site URLs, zero query strings. */
export function breadcrumbJsonLd(tool: { name: string; slug: string; category: string }): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: tool.category, item: `${SITE}/#${categoryAnchor(tool.category)}` },
      { '@type': 'ListItem', position: 3, name: tool.name, item: `${SITE}/${tool.slug}` },
    ],
  })
}

/**
 * Visible `Home › Category › Tool` trail for every tool page. The matching
 * BreadcrumbList JSON-LD is inlined into prerendered shells by the build
 * (id `ld-breadcrumbs`); the runtime script below only renders when that
 * static copy is absent (dev server), so crawlers never see duplicates.
 */
export default function Breadcrumbs({ tool }: { tool: { name: string; slug: string; category: string } }) {
  const shellHasLd = typeof document !== 'undefined' && document.getElementById('ld-breadcrumbs') !== null
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-muted" data-testid="breadcrumbs">
      <Link href="/" className="min-h-11 rounded-md py-2 font-medium transition-colors hover:text-accent">
        Home
      </Link>
      <ChevronRight size={13} strokeWidth={1.7} aria-hidden="true" />
      <Link
        href={`/#${categoryAnchor(tool.category)}`}
        className="min-h-11 rounded-md py-2 font-medium transition-colors hover:text-accent"
      >
        {tool.category}
      </Link>
      <ChevronRight size={13} strokeWidth={1.7} aria-hidden="true" />
      <span aria-current="page" className="truncate font-semibold text-ink">
        {tool.name}
      </span>
      {shellHasLd ? null : (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJsonLd(tool) }} />
      )}
    </nav>
  )
}
