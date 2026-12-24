export interface AdSlotProps {
  /** "horizontal" renders the in-content banner; "sidebar" the tall right-rail variant. */
  variant?: 'horizontal' | 'sidebar'
}

/** Fixed min-heights prevent layout shift while the slot is empty. */
export default function AdSlot({ variant = 'horizontal' }: AdSlotProps) {
  const isSidebar = variant === 'sidebar'
  // No live ad unit configured: render nothing at all — no placeholder box,
  // no reserved space. Fixed min-heights only apply once a real unit serves.
  const adHtml = isSidebar ? import.meta.env.VITE_AD_SIDEBAR_HTML : import.meta.env.VITE_AD_HORIZONTAL_HTML
  if (adHtml === undefined || adHtml === '') return null
  const sizing = isSidebar ? 'min-h-[250px] max-w-[300px]' : 'min-h-[50px] max-w-[320px] sm:min-h-[90px] sm:max-w-[728px]'
  return (
    <aside
      aria-label={isSidebar ? 'Sponsored placement' : 'Advertisement'}
      className={`mx-auto flex w-full flex-col items-center justify-center gap-1 overflow-hidden rounded-[12px] border border-line bg-soft ${sizing}`}
    >
      <div className="flex h-full w-full items-center justify-center" dangerouslySetInnerHTML={{ __html: adHtml }} />
    </aside>
  )
}
