import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { MediaPick } from '../lib/mediaTypes'

export interface ArtworkState {
  status: 'idle' | 'loading' | 'ready'
  url: string | null
}

/** Fixed gradient class strings so the Tailwind JIT keeps every palette. */
const PALETTES = [
  'from-rose-500/80 via-red-500/60 to-orange-400/50',
  'from-sky-500/80 via-blue-500/60 to-indigo-400/50',
  'from-emerald-500/80 via-teal-500/60 to-cyan-400/50',
  'from-violet-500/80 via-purple-500/60 to-fuchsia-400/50',
  'from-amber-500/80 via-orange-500/60 to-yellow-400/50',
  'from-pink-500/80 via-rose-500/60 to-red-400/50',
  'from-cyan-500/80 via-sky-500/60 to-blue-400/50',
  'from-lime-500/80 via-green-500/60 to-emerald-400/50',
]

function paletteIndex(id: string): number {
  let hash = 5381
  for (let i = 0; i < id.length; i += 1) hash = ((hash << 5) - hash + id.charCodeAt(i)) | 0
  return Math.abs(hash) % PALETTES.length
}

interface MediaCoverProps {
  pick: MediaPick
  shape: 'poster' | 'square'
  icon: LucideIcon
  art: ArtworkState
}

/**
 * Deterministic genre-themed fallback cover with the live artwork layered on
 * top when a lookup succeeds. The fallback is always rendered underneath, so
 * broken images, aborted lookups and offline usage all degrade seamlessly.
 */
export default function MediaCover({ pick, shape, icon: Icon, art }: MediaCoverProps) {
  const [broken, setBroken] = useState(false)
  const liveUrl = art.status === 'ready' && art.url !== null && !broken ? art.url : null
  return (
    <div
      data-testid="media-cover"
      className={`relative w-40 shrink-0 overflow-hidden rounded-2xl border border-line shadow-sm sm:w-48 ${
        shape === 'poster' ? 'aspect-[2/3]' : 'aspect-square'
      }`}
    >
      <div
        className={`absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br p-3 text-center ${
          PALETTES[paletteIndex(pick.id)]
        }`}
      >
        <Icon className="h-10 w-10 text-white/90" aria-hidden="true" />
        <span className="text-sm font-semibold leading-snug text-white">{pick.title}</span>
        <span className="text-xs text-white/80">
          {pick.year} · {pick.creator}
        </span>
      </div>
      {liveUrl ? (
        <img
          src={liveUrl}
          alt={pick.title}
          onError={() => setBroken(true)}
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
      ) : null}
    </div>
  )
}
