import { lazy, Suspense } from 'react'
import ToolLayout, { type ToolSpokeContext } from '../components/ToolLayout'
import { SEO_SPOKES, type SeoSpoke } from '../data/seo-spokes'
import { Link } from '../lib/router'

const WallpaperSpoke = lazy(() => import('./spokes/WallpaperSpoke'))
const PickerSpoke = lazy(() => import('./spokes/PickerSpoke'))

const FALLBACK = (
  <div className="mt-5 grid min-h-40 place-items-center rounded-[14px] border border-line bg-soft">
    <span className="size-8 animate-spin rounded-full border-2 border-accent border-t-transparent" aria-hidden="true" />
  </div>
)

/** Shared spoke landing page: hub layout + spoke copy + the hub's client, pre-filtered. */
export default function SpokePage({ spoke }: { spoke: SeoSpoke }) {
  const spokeContext: ToolSpokeContext = {
    path: spoke.path,
    h1: spoke.h1,
    intro: spoke.intro,
    faqs: spoke.faqs,
  }
  const siblings = SEO_SPOKES.filter((entry) => entry.hubSlug === spoke.hubSlug && entry.path !== spoke.path)
  return (
    <ToolLayout slug={spoke.hubSlug} spoke={spokeContext}>
      <Suspense fallback={FALLBACK}>
        {spoke.kind === 'wallpaper' ? (
          <WallpaperSpoke initialChipId={spoke.chipId} initialDevice={spoke.device} />
        ) : (
          <PickerSpoke kind={spoke.kind} genres={spoke.genres} />
        )}
      </Suspense>
      {siblings.length > 0 ? (
        <nav aria-label="Related spoke pages" data-testid="spoke-siblings" className="mt-8 rounded-[14px] border border-line bg-soft p-4">
          <h2 className="text-sm font-bold text-ink">More focused picks</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {siblings.map((sibling) => (
              <li key={sibling.path}>
                <Link
                  href={`/${sibling.path}`}
                  className="inline-flex min-h-9 items-center rounded-full border border-line bg-surface px-3 text-xs font-medium text-muted transition-colors hover:border-accent/40 hover:text-accent"
                >
                  {sibling.h1}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </ToolLayout>
  )
}
