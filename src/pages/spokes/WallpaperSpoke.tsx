import WallpaperGallery from '../../components/WallpaperGallery'
import type { WallpaperGalleryProps } from '../../components/WallpaperGallery'

/** Client for /wallpapers/* spokes — the hub gallery with pre-applied defaults. */
export default function WallpaperSpoke(props: WallpaperGalleryProps) {
  return <WallpaperGallery {...props} />
}
