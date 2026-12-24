import { useRef, useState } from 'react'
import { Download, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { canvasToBlob, loadImage } from '../../lib/imageTools'
import { baseName, downloadBlob, formatBytes } from '../../lib/files'

type Phase = 'empty' | 'loading' | 'ready' | 'saved' | 'error'

interface RenderedFavicon {
  size: number
  url: string
  blob: Blob
}

const FAVICON_SIZES = [16, 32, 48, 180]

/** Square center-crop (cover-fit) of the source, rendered at the requested pixel size. */
function coverCanvas(image: HTMLImageElement, size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context === null) throw new Error('Canvas 2D context unavailable.')
  const side = Math.min(image.naturalWidth, image.naturalHeight)
  const sx = (image.naturalWidth - side) / 2
  const sy = (image.naturalHeight - side) / 2
  context.drawImage(image, sx, sy, side, side, 0, 0, size, size)
  return canvas
}

/** ICONDIR + one ICONDIRENTRY written around raw PNG bytes (PNG-in-ICO, all modern browsers). */
function wrapPngInIco(png: Uint8Array, size: number): Blob {
  const ICONDIR = 6
  const ICONDIRENTRY = 16
  const PNG_OFFSET = ICONDIR + ICONDIRENTRY
  const buffer = new ArrayBuffer(ICONDIR + ICONDIRENTRY + png.length)
  const view = new DataView(buffer)
  const bytes = new Uint8Array(buffer)
  view.setUint16(0, 0, true) // reserved
  view.setUint16(2, 1, true) // type 1 = icon directory
  view.setUint16(4, 1, true) // one image
  bytes[6] = size >= 256 ? 0 : size // width (0 means 256)
  bytes[7] = size >= 256 ? 0 : size // height
  bytes[8] = 0 // no palette
  bytes[9] = 0 // reserved
  view.setUint16(10, 1, true) // color planes
  view.setUint16(12, 32, true) // bits per pixel
  view.setUint32(14, png.length, true) // image byte count
  view.setUint32(18, PNG_OFFSET, true) // PNG starts right after the entry
  bytes.set(png, PNG_OFFSET)
  return new Blob([buffer], { type: 'image/x-icon' })
}

export default function FaviconGeneratorPage() {
  const [favicons, setFavicons] = useState<RenderedFavicon[]>([])
  const [ico, setIco] = useState<Blob | null>(null)
  const [sourceName, setSourceName] = useState('')
  const [phase, setPhase] = useState<Phase>('empty')
  const [errorMessage, setErrorMessage] = useState('')
  const loadToken = useRef(0)

  async function loadFile(files: File[]): Promise<void> {
    const file = files[0]
    if (file === undefined) return
    const token = loadToken.current + 1
    loadToken.current = token
    setPhase('loading')
    try {
      const image = await loadImage(file)
      if (loadToken.current !== token) return
      const rendered: RenderedFavicon[] = []
      for (const size of FAVICON_SIZES) {
        const canvas = coverCanvas(image, size)
        rendered.push({ size, url: canvas.toDataURL('image/png'), blob: await canvasToBlob(canvas, 'image/png') })
        if (loadToken.current !== token) return
      }
      const png32 = await canvasToBlob(coverCanvas(image, 32), 'image/png')
      const icoBlob = wrapPngInIco(new Uint8Array(await png32.arrayBuffer()), 32)
      if (loadToken.current !== token) return
      setFavicons(rendered)
      setIco(icoBlob)
      setSourceName(file.name)
      setPhase('ready')
    } catch (error) {
      if (loadToken.current !== token) return
      setErrorMessage(error instanceof Error ? error.message : 'That image could not be loaded.')
      setPhase('error')
    }
  }

  function reset(): void {
    loadToken.current += 1
    setFavicons([])
    setIco(null)
    setSourceName('')
    setPhase('empty')
    setErrorMessage('')
  }

  function downloadPng(item: RenderedFavicon): void {
    downloadBlob(item.blob, `${baseName(sourceName)}-favicon-${item.size}.png`)
  }

  function downloadIco(): void {
    if (ico === null) return
    downloadBlob(ico, `${baseName(sourceName)}-favicon.ico`)
    setPhase('saved')
  }

  return (
    <ToolLayout slug="favicon-generator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          title="Drop an image here"
          hint="JPG, PNG, WebP and more"
          onSelect={(files) => void loadFile(files)}
        />

        {favicons.length > 0 ? (
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {favicons.map((item) => (
              <li key={item.size} className="flex flex-col items-center gap-3 rounded-[12px] border border-line bg-soft p-4">
                <span className="grid min-h-[112px] place-items-center">
                  <img src={item.url} width={item.size} height={item.size} alt={`${item.size}px favicon preview`} />
                </span>
                <span className="text-sm font-semibold">{item.size}px</span>
                <button type="button" onClick={() => downloadPng(item)} aria-label={`Download ${item.size}px favicon`} className={secondaryButton}>
                  <Download size={15} aria-hidden="true" /> Download
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div data-result aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
          {phase === 'empty' ? (
            <span className="text-muted">
              Drop an image above to cut a square center-crop at 16, 32, 48 and 180px — processed locally, no upload.
            </span>
          ) : phase === 'loading' ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" />
              Rendering favicons…
            </span>
          ) : phase === 'error' ? (
            <span role="alert" className="text-danger">
              {errorMessage}
            </span>
          ) : phase === 'saved' ? (
            <span className="font-semibold text-[var(--green)]">
              Saved — favicon.ico · {ico === null ? '0 B' : `${formatBytes(ico.size)} (${ico.size.toLocaleString()} bytes)`}
            </span>
          ) : (
            <span className="text-muted">
              Favicons ready — favicon.ico holds the 32px PNG ({ico === null ? '0 B' : `${formatBytes(ico.size)} · ${ico.size.toLocaleString()} bytes`}); download any size below.
            </span>
          )}
        </div>

        {favicons.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={downloadIco} disabled={ico === null} className={primaryButton}>
              <Download size={16} aria-hidden="true" /> Download favicon.ico
            </button>
            <button type="button" onClick={reset} className={secondaryButton}>
              <RotateCcw size={15} aria-hidden="true" /> Reset
            </button>
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
