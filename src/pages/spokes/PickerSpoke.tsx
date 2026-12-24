import { Clapperboard, Sparkles } from 'lucide-react'
import MediaPicker from '../../components/MediaPicker'
import { ANIME_PICKS } from '../../tools/random-anime-picker/dataset'
import { MOVIE_PICKS } from '../../tools/random-movie-picker/dataset'

interface PickerSpokeProps {
  kind: 'movie' | 'anime'
  genres?: string[]
}

/** Client for /random-*-picker spokes — the hub picker with a pre-applied genre filter. */
export default function PickerSpoke({ kind, genres = [] }: PickerSpokeProps) {
  return kind === 'movie' ? (
    <MediaPicker
      slug="random-movie-picker"
      dataset={MOVIE_PICKS}
      provider="wikipedia"
      shape="poster"
      icon={Clapperboard}
      initialGenres={genres}
    />
  ) : (
    <MediaPicker
      slug="random-anime-picker"
      dataset={ANIME_PICKS}
      provider="anilist"
      shape="poster"
      icon={Sparkles}
      initialGenres={genres}
    />
  )
}
