import { useEffect, useRef, useState } from 'react'
import { Download, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { canvasToBlob, loadImage } from '../../lib/imageTools'
import { baseName, downloadBlob } from '../../lib/files'

type Phase = 'empty' | 'loading' | 'ready' | 'exporting' | 'saved' | 'error'

interface SourceImage {
  name: string
  image: HTMLImageElement
  width: number
  height: number
}

const MEME_FONT = '"Arial Black", Arial, sans-serif'

/** Wraps text into centered lines; a single word wider than the canvas keeps its own line. */
function wrapLines(context: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter((word) => word !== '')
  const lines: string[] = []
  let current = ''
  for (const word of words) {
    const candidate = current === '' ? word : `${current} ${word}`
    if (current === '' || context.measureText(candidate).width <= maxWidth) {
      current = candidate
    } else {
      lines.push(current)
      current = word
    }
  }
  if (current !== '') lines.push(current)
  return lines
}

/** Classic meme caption: white fill, black stroke, sized from the canvas width, hugging the edge. */
function paintCaption(
  context: CanvasRenderingContext2D,
  text: string,
  baseSize: number,
  canvasWidth: number,
  canvasHeight: number,
  anchor: 'top' | 'bottom',
): void {
  const upper = text.toUpperCase()
  if (upper.trim() === '') return
  let size = baseSize
  for (;;) {
    context.font = `900 ${size}px ${MEME_FONT}`
    const pad = Math.round(size * 0.15)
    const lines = wrapLines(context, upper, canvasWidth - pad * 2)
    const lineHeight = size * 1.15
    const blockHeight = lines.length * lineHeight
    if (blockHeight <= canvasHeight * 0.6 || size <= 14) {
      context.textAlign = 'center'
      context.textBaseline = 'top'
      context.lineJoin = 'round'
      context.strokeStyle = '#000000'
      context.lineWidth = Math.max(2, size / 9)
      context.fillStyle = '#ffffff'
      lines.forEach((line, index) => {
        const y = anchor === 'top'
          ? pad + index * lineHeight
          : canvasHeight - pad - blockHeight + index * lineHeight
        context.strokeText(line, canvasWidth / 2, y)
        context.fillText(line, canvasWidth / 2, y)
      })
      return
    }
    size *= 0.9
  }
}

export default function ImageMemePage() {
  const [source, setSource] = useState<SourceImage | null>(null)
  const [phase, setPhase] = useState<Phase>('empty')
  const [topText, setTopText] = useState('')
  const [bottomText, setBottomText] = useState('')
  const [fontScale, setFontScale] = useState(100)
  const [busy, setBusy] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [savedLine, setSavedLine] = useState('')
  const loadToken = useRef(0)
  const previewRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = previewRef.current
    if (source === null || canvas === null) return
    canvas.width = source.width
    canvas.height = source.height
    const context = canvas.getContext('2d')
    if (context === null) return
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.drawImage(source.image, 0, 0)
    const baseSize = (canvas.width / 10) * (fontScale / 100)
    paintCaption(context, topText, baseSize, canvas.width, canvas.height, 'top')
    paintCaption(context, bottomText, baseSize, canvas.width, canvas.height, 'bottom')
    setPhase((current) => (current === 'saved' || current === 'error' ? 'ready' : current))
  }, [source, topText, bottomText, fontScale])

  async function loadFile(files: File[]): Promise<void> {
    const file = files[0]
    if (file === undefined) return
    const token = loadToken.current + 1
    loadToken.current = token
    setPhase('loading')
    try {
      const image = await loadImage(file)
      if (loadToken.current !== token) return
      setSource({ name: file.name, image, width: image.naturalWidth, height: image.naturalHeight })
      setPhase('ready')
    } catch (error) {
      if (loadToken.current !== token) return
      setErrorMessage(error instanceof Error ? error.message : 'That image could not be loaded.')
      setPhase('error')
    }
  }

  function reset(): void {
    loadToken.current += 1
    setSource(null)
    setTopText('')
    setBottomText('')
    setFontScale(100)
    setPhase('empty')
    setErrorMessage('')
    setSavedLine('')
    setBusy(false)
  }

  async function downloadPng(): Promise<void> {
    const canvas = previewRef.current
    if (source === null || busy || canvas === null) return
    setBusy(true)
    setPhase('exporting')
    try {
      const blob = await canvasToBlob(canvas, 'image/png')
      downloadBlob(blob, `${baseName(source.name)}-meme.png`)
      setSavedLine(`Saved — ${canvas.width}×${canvas.height}px PNG`)
      setPhase('saved')
    } catch {
      setErrorMessage('The PNG export failed in this browser — try a smaller image.')
      setPhase('error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolLayout slug="image-meme" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          title="Drop an image here"
          hint="JPG, PNG, WebP and more"
          onSelect={(files) => void loadFile(files)}
        />

        {source !== null ? (
          <>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <TextField label="Top text" value={topText} onChange={setTopText} placeholder="TOP TEXT" />
              <TextField label="Bottom text" value={bottomText} onChange={setBottomText} placeholder="BOTTOM TEXT" />
              <div>
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>Font size</span>
                  <span className="text-accent">{fontScale}%</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={150}
                  step={1}
                  value={fontScale}
                  onChange={(event) => setFontScale(Number(event.target.value))}
                  aria-label="Font size adjustment"
                  className="mt-2 w-full accent-accent"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-center rounded-[12px] bg-soft p-3">
              <canvas
                ref={previewRef}
                role="img"
                aria-label="Meme preview"
                className="h-auto max-h-[420px] w-auto max-w-full"
              />
            </div>
          </>
        ) : null}

        <div data-result aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
          {phase === 'empty' ? (
            <span className="text-muted">
              Drop an image above to add classic meme captions — everything stays on your device.
            </span>
          ) : phase === 'loading' || phase === 'exporting' ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" />
              {phase === 'loading' ? 'Loading image…' : 'Exporting PNG…'}
            </span>
          ) : phase === 'error' ? (
            <span role="alert" className="text-danger">
              {errorMessage}
            </span>
          ) : phase === 'saved' ? (
            <span className="font-semibold text-[var(--green)]">{savedLine}</span>
          ) : (
            <span className="text-muted">
              Ready — type the captions and press Download PNG to save the {source === null ? '' : `${source.width}×${source.height}px `}image.
            </span>
          )}
        </div>

        {source !== null ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => void downloadPng()} disabled={busy} className={primaryButton}>
              {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
              Download PNG
            </button>
            <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
              <RotateCcw size={15} aria-hidden="true" />
              Reset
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
