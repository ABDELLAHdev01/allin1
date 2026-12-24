import { findTool, tools } from '../data/tools'
import { Link } from '../lib/router'

/** Curated cross-category companions, e.g. /wallpapers <-> image & anime tools. */
const CURATED: Record<string, string[]> = {
  wallpapers: ['image-resizer', 'image-cropper', 'image-converter', 'image-compress', 'photo-filters', 'random-anime-picker'],
  'random-anime-picker': ['random-movie-picker', 'random-series-picker', 'random-song-picker', 'wallpapers', 'image-cropper'],
  'random-movie-picker': ['random-series-picker', 'random-anime-picker', 'random-song-picker', 'countdown-timer', 'wheel-spinner'],
  'random-series-picker': ['random-movie-picker', 'random-anime-picker', 'random-song-picker', 'countdown-timer', 'wheel-spinner'],
  'random-song-picker': ['random-movie-picker', 'random-series-picker', 'random-anime-picker', 'countdown-timer', 'wheel-spinner'],
}

const RELATED_COUNT = 6

/** Curated pairings first, then same-category siblings, then other categories - never the current tool. */
export function relatedTools(slug: string): string[] {
  const current = findTool(slug)
  if (!current) return []
  const picked: string[] = []
  const seen = new Set<string>([slug])
  const push = (candidate: unknown) => {
    if (typeof candidate !== 'string' || seen.has(candidate) || picked.length >= RELATED_COUNT) return
    if (!findTool(candidate)) return
    seen.add(candidate)
    picked.push(candidate)
  }
  for (const candidate of CURATED[slug] ?? []) push(candidate)
  for (const tool of tools) {
    if (tool.category === current.category) push(tool.slug)
  }
  for (const tool of tools) push(tool.slug)
  return picked
}

interface RelatedToolsProps {
  slug: string
}

/** 4-6 internal-link cards under every tool page - the site's crawl graph. */
export default function RelatedTools({ slug }: RelatedToolsProps) {
  const slugs = relatedTools(slug)
  if (slugs.length < 4) return null
  return (
    <section aria-labelledby={`${slug}-related-heading`} className="mt-10" data-testid="related-tools">
      <h2 id={`${slug}-related-heading`} className="text-lg font-bold text-ink">
        Related tools
      </h2>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {slugs.map((related) => {
          const tool = findTool(related)
          if (!tool) return null
          return (
            <li key={related}>
              <Link
                href={`/${related}`}
                className="group block h-full rounded-[12px] border border-line bg-surface p-3 transition-colors hover:border-accent"
              >
                <span className="text-sm font-semibold text-ink group-hover:text-accent">{tool.name}</span>
                <span className="mt-0.5 block text-xs text-muted">{tool.shortDescription}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
