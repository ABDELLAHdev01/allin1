import type { ReactNode } from 'react'

type BadgeTone = 'neutral' | 'accent' | 'green'

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-soft text-muted ring-1 ring-inset ring-line',
  accent: 'bg-tint text-accent',
  green: 'bg-[var(--green-bg)] text-[var(--green)]',
}

export default function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: BadgeTone }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  )
}
