import { Clapperboard } from 'lucide-react'
import MediaPicker from '../../components/MediaPicker'
import ToolLayout from '../../components/ToolLayout'
import { MOVIE_PICKS } from './dataset'

/** Live posters come from Wikipedia's page-image API; failures fall back to the themed cover. */
export default function RandomMoviePicker() {
  return (
    <ToolLayout slug="random-movie-picker">
      <MediaPicker slug="random-movie-picker" dataset={MOVIE_PICKS} provider="wikipedia" shape="poster" icon={Clapperboard} />
    </ToolLayout>
  )
}
