export interface AdSlotProps {
  /** "horizontal" renders the in-content banner; "sidebar" the tall right-rail variant. */
  variant?: 'horizontal' | 'sidebar'
}

/** Fixed min-heights prevent layout shift while the slot is empty. */
export default function AdSlot({ variant = 'horizontal' }: AdSlotProps) {
  const isSidebar = variant === 'sidebar'
  const sizing = isSidebar ? 'min-h-[250px] max-w-[300px]' : 'min-h-[50px] max-w-[320px] sm:min-h-[90px] sm:max-w-[728px]'
  // Deploy-time hook: set VITE_AD_HORIZONTAL_HTML / VITE_AD_SIDEBAR_HTML to swap
  // the placeholder for a real ad snippet. The container keeps its fixed
  // min-height either way, so ads can never cause layout shift.
  const adHtml = isSidebar ? import.meta.env.VITE_AD_SIDEBAR_HTML : import.meta.env.VITE_AD_HORIZONTAL_HTML
  return (
    <aside
      aria-label={isSidebar ? 'Sponsored placement' : 'Advertisement placeholder'}
      className={`mx-auto flex w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-[12px] border border-dashed border-line bg-[repeating-linear-gradient(135deg,var(--soft)_0,var(--soft)_7px,var(--stripe)_7px,var(--stripe)_8px)] ${sizing}`}
    >
      {adHtml !== undefined && adHtml !== '' ? (
        <div className="flex h-full w-full items-center justify-center" dangerouslySetInnerHTML={{ __html: adHtml }} />
      ) : (
        <>
          <span className="rounded border border-line bg-surface px-2 py-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
            {isSidebar ? 'Sponsored' : 'Ad'}
          </span>
          <span className={`text-sm text-muted ${isSidebar ? '' : 'hidden sm:block'}`}>Advertisement space</span>
        </>
      )}
    </aside>
  )
}
