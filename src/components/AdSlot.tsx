export interface AdSlotProps {
  /** "horizontal" renders the in-content banner; "sidebar" the tall right-rail variant. */
  variant?: 'horizontal' | 'sidebar'
}

/** Fixed min-heights prevent layout shift while the slot is empty. */
export default function AdSlot({ variant = 'horizontal' }: AdSlotProps) {
  const isSidebar = variant === 'sidebar'
  const sizing = isSidebar ? 'min-h-[250px] max-w-[300px]' : 'min-h-[50px] max-w-[320px] sm:min-h-[90px] sm:max-w-[728px]'
  return (
    <aside
      aria-label={isSidebar ? 'Sponsored placement' : 'Advertisement placeholder'}
      className={`mx-auto flex w-full flex-col items-center justify-center gap-1 rounded-[12px] border border-dashed border-line bg-[repeating-linear-gradient(135deg,var(--soft)_0,var(--soft)_7px,var(--stripe)_7px,var(--stripe)_8px)] ${sizing}`}
    >
      <span className="rounded border border-line bg-surface px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
        {isSidebar ? 'Sponsored' : 'Ad'}
      </span>
      <span className={`text-sm text-muted ${isSidebar ? '' : 'hidden sm:block'}`}>Advertisement space</span>
    </aside>
  )
}
