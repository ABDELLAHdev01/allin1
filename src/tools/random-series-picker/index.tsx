import { Tv } from 'lucide-react'
import MediaPicker from '../../components/MediaPicker'
import ToolLayout from '../../components/ToolLayout'
import { SERIES_PICKS } from './dataset'

export default function RandomSeriesPicker() {
  return (
    <ToolLayout slug="random-series-picker">
      <MediaPicker slug="random-series-picker" dataset={SERIES_PICKS} provider="tvmaze" shape="poster" icon={Tv} />
    </ToolLayout>
  )
}
