import { Star } from 'lucide-react'
import { findTool } from '../data/tools'
import { toggleFavorite, useFavorites } from '../lib/favorites'

export interface FavoriteStarProps {
  slug: string
  /** Extra positioning classes from the host card or heading row. */
  className?: string
}

/**
 * Pin/unpin toggle shared by tool cards and the tool heading. State lives in
 * the localStorage-backed favorites store, so the button re-renders whenever
 * the slug is pinned or unpinned anywhere in the app.
 */
export default function FavoriteStar({ slug, className = '' }: FavoriteStarProps) {
  const pinned = useFavorites().includes(slug)
  const toolName = findTool(slug)?.name ?? slug
  return (
    <button
      type="button"
      aria-pressed={pinned}
      aria-label={`Pin ${toolName}`}
      title={pinned ? 'Pinned' : 'Pin this tool'}
      onClick={() => toggleFavorite(slug)}
      className={`grid size-8 shrink-0 place-items-center rounded-full border transition-colors ${
        pinned ? 'border-accent bg-tint text-accent' : 'border-line bg-surface text-muted hover:text-accent'
      } ${className}`}
    >
      <Star size={16} strokeWidth={1.7} fill={pinned ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  )
}
