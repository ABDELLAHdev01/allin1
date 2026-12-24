import { Clapperboard } from 'lucide-react'
import MediaPicker from '../../components/MediaPicker'
import ToolLayout from '../../components/ToolLayout'
import { MOVIE_PICKS } from './dataset'

/** Movies have no reliable keyless CORS artwork source, so we go straight to the offline cover. */
export default function RandomMoviePicker() {
  return (
    <ToolLayout slug="random-movie-picker">
      <MediaPicker slug="random-movie-picker" dataset={MOVIE_PICKS} provider="none" shape="poster" icon={Clapperboard} />
    </ToolLayout>
  )
}
