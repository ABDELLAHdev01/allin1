import { ArrowLeft, Bookmark, ShieldCheck, X, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import Badge from './Badge'
import FavoriteStar from './FavoriteStar'
import { shell } from './Layout'
import { findTool, tools } from '../data/tools'
import { TOOL_SEO } from '../data/tool-seo'
import { useBookmarkHint } from '../lib/favorites'
import { Link } from '../lib/router'

function relatedTools(slug: string, count = 3) {
  const current = findTool(slug)
  if (!current) return []
  const sameCategory = tools.filter((tool) => tool.slug !== slug && tool.category === current.category)
  const rest = tools.filter((tool) => tool.slug !== slug && tool.category !== current.category)
  return [...sameCategory, ...rest].slice(0, count)
}

export interface ToolLayoutProps {
  slug: string
  children: ReactNode
  /** Optional right rail; rendered sticky on lg screens (e.g. sidebar ad). */
  sidebar?: ReactNode
}

/** Shared workspace card that every tool renders its controls and output in. */
export const toolPanel = 'mt-6 rounded-[14px] border border-line bg-surface p-5 shadow-[0_1px_2px_#171b3310] sm:p-6'

export default function ToolLayout({ slug, children, sidebar }: ToolLayoutProps) {
  const tool = findTool(slug)
  if (!tool) throw new Error(`ToolLayout: no tool registered for slug "${slug}"`)
  const seoEntry = TOOL_SEO[slug]
  const related = relatedTools(slug)
  const hint = useBookmarkHint()
  return (
    <main className={`${shell} pb-12 pt-5`}>
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-muted hover:text-accent">
        <ArrowLeft size={17} strokeWidth={1.7} aria-hidden="true" /> Back to tools
      </Link>
      <div className={sidebar ? 'mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(230px,1fr)]' : 'mt-4'}>
        <div>
          <div className="flex flex-wrap items-center gap-x-3">
            <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] font-extrabold leading-tight tracking-[-0.065em]">{tool.name}</h1>
            <FavoriteStar slug={slug} />
          </div>
          <p className="mb-3 mt-2 text-base text-muted">{tool.shortDescription}</p>
          {tool.mode === 'client' ? (
            <Badge tone="green">
              <ShieldCheck size={14} aria-hidden="true" /> Runs 100% in your browser
            </Badge>
          ) : (
            <Badge tone="accent">
              <Zap size={13} aria-hidden="true" /> Runs on Cloudflare edge
            </Badge>
          )}
          {seoEntry?.intro ? <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{seoEntry.intro}</p> : null}
          {children}
          {seoEntry && seoEntry.faqs.length > 0 ? (
            <section aria-labelledby={`${slug}-faq-heading`} className="mt-10">
              <h2 id={`${slug}-faq-heading`} className="text-lg font-bold text-ink">
                Frequently asked questions
              </h2>
              <div className="mt-3 space-y-4">
                {seoEntry.faqs.map((faq) => (
                  <div key={faq.question}>
                    <h3 className="text-sm font-semibold text-ink">{faq.question}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
          {related.length > 0 ? (
            <section aria-labelledby={`${slug}-related-heading`} className="mt-10">
              <h2 id={`${slug}-related-heading`} className="text-lg font-bold text-ink">
                Related tools
              </h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-3">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/${item.slug}`}
                      className="group block rounded-[12px] border border-line bg-surface p-3 transition-colors hover:border-accent"
                    >
                      <span className="text-sm font-semibold text-ink group-hover:text-accent">{item.name}</span>
                      <span className="mt-0.5 block text-xs text-muted">{item.shortDescription}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {hint.dismissed ? null : (
            <footer className="mt-10">
              <p className="flex items-center justify-between gap-3 rounded-[12px] border border-line bg-soft px-4 py-2.5 text-sm leading-relaxed text-muted">
                <span className="inline-flex items-center gap-2">
                  <Bookmark size={14} strokeWidth={1.7} aria-hidden="true" />
                  <span>
                    Press <kbd className="font-semibold">Ctrl+D</kbd> (or <kbd className="font-semibold">⌘+D</kbd>) to bookmark this tool
                  </span>
                </span>
                <button
                  type="button"
                  onClick={hint.dismiss}
                  aria-label="Dismiss bookmark hint"
                  className="flex min-h-11 items-center rounded-md px-2 text-muted transition-colors hover:text-accent"
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </p>
            </footer>
          )}
        </div>
        {sidebar ? <div className="lg:sticky lg:top-6 lg:pt-3">{sidebar}</div> : null}
      </div>
    </main>
  )
}
