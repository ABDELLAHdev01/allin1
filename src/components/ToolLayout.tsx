import { ArrowLeft, Bookmark, ShieldCheck, X, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import Badge from './Badge'
import Breadcrumbs from './Breadcrumbs'
import FavoriteStar from './FavoriteStar'
import RelatedTools from './RelatedTools'
import { shell } from './Layout'
import { findTool } from '../data/tools'
import { TOOL_SEO } from '../data/tool-seo'
import { useBookmarkHint } from '../lib/favorites'
import { Link } from '../lib/router'

export interface ToolSpokeContext {
  /** Spoke path without leading/trailing slash, e.g. "wallpapers/anime". */
  path: string
  /** Unique spoke h1 — replaces the hub tool's name as the page heading. */
  h1: string
  /** Unique intro copy — replaces the hub tool's SEO intro. */
  intro: string
  /** Spoke-specific FAQs — replace the hub tool's FAQ block. */
  faqs: { question: string; answer: string }[]
}

export interface ToolLayoutProps {
  slug: string
  children: ReactNode
  /** Optional right rail; rendered sticky on lg screens (e.g. sidebar ad). */
  sidebar?: ReactNode
  /** Present on SEO spoke landing pages: swaps h1/intro/FAQ + breadcrumb trail. */
  spoke?: ToolSpokeContext
}

/** Shared workspace card that every tool renders its controls and output in. */
export const toolPanel = 'mt-6 rounded-[14px] border border-line bg-surface p-5 shadow-[0_1px_2px_#171b3310] sm:p-6'

export default function ToolLayout({ slug, children, sidebar, spoke }: ToolLayoutProps) {
  const tool = findTool(slug)
  if (!tool) throw new Error(`ToolLayout: no tool registered for slug "${slug}"`)
  const seoEntry = TOOL_SEO[slug]
  const faqs = spoke ? spoke.faqs : seoEntry?.faqs
  const faqHeadingId = spoke ? `${slug}-${spoke.path.replace(/\//g, '-')}-faq` : `${slug}-faq-heading`
  const hint = useBookmarkHint()
  return (
    <main className={`${shell} pb-12 pt-5`}>
      <Breadcrumbs tool={tool} spoke={spoke ? { path: spoke.path, label: spoke.h1 } : undefined} />
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-muted hover:text-accent">
        <ArrowLeft size={17} strokeWidth={1.7} aria-hidden="true" /> Back to tools
      </Link>
      <div className={sidebar ? 'mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(230px,1fr)]' : 'mt-4'}>
        <div>
          <div className="flex flex-wrap items-center gap-x-3">
            <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] font-extrabold leading-tight tracking-[-0.065em]">
              {spoke ? spoke.h1 : tool.name}
            </h1>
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
          {spoke ? (
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{spoke.intro}</p>
          ) : (
            seoEntry?.intro || null
          )}
          {children}
          {faqs && faqs.length > 0 ? (
            <section aria-labelledby={faqHeadingId} className="mt-10">
              <h2 id={faqHeadingId} className="text-lg font-bold text-ink">
                Frequently asked questions
              </h2>
              <div className="mt-3 space-y-4">
                {faqs.map((faq) => (
                  <div key={faq.question}>
                    <h3 className="text-sm font-semibold text-ink">{faq.question}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
          <RelatedTools slug={slug} />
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
