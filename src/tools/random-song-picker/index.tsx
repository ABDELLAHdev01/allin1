import { Music } from 'lucide-react'
import MediaPicker from '../../components/MediaPicker'
import ToolLayout from '../../components/ToolLayout'
import { SONG_PICKS } from './dataset'

export default function RandomSongPicker() {
  return (
    <ToolLayout slug="random-song-picker">
      <MediaPicker slug="random-song-picker" dataset={SONG_PICKS} provider="itunes" shape="square" icon={Music} />
    </ToolLayout>
  )
}
