import { ArrowLeft, ShieldCheck, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import Badge from './Badge'
import { shell } from './Layout'
import { findTool } from '../data/tools'
import { Link } from '../lib/router'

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
  return (
    <main className={`${shell} pb-12 pt-5`}>
      <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-muted hover:text-accent">
        <ArrowLeft size={17} strokeWidth={1.7} aria-hidden="true" /> Back to tools
      </Link>
      <div className={sidebar ? 'mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(230px,1fr)]' : 'mt-4'}>
        <div>
          <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] font-extrabold leading-tight tracking-[-0.065em]">{tool.name}</h1>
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
          {children}
        </div>
        {sidebar ? <div className="lg:sticky lg:top-6 lg:pt-3">{sidebar}</div> : null}
      </div>
    </main>
  )
}
