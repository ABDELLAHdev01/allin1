import { Sparkles } from 'lucide-react'
import MediaPicker from '../../components/MediaPicker'
import ToolLayout from '../../components/ToolLayout'
import { ANIME_PICKS } from './dataset'

export default function RandomAnimePicker() {
  return (
    <ToolLayout slug="random-anime-picker">
      <MediaPicker slug="random-anime-picker" dataset={ANIME_PICKS} provider="anilist" shape="poster" icon={Sparkles} />
    </ToolLayout>
  )
}
