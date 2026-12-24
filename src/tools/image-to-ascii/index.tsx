import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Download, Loader2, RotateCcw, Wand } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { drawToCanvas, loadImage } from '../../lib/imageTools'
import { downloadBlob } from '../../lib/files'

type Phase = 'empty' | 'busy' | 'ready' | 'error'
type DensityChoice = 'fine' | 'normal' | 'chunky'
type ColorMode = 'mono' | 'color'

interface SourceImage {
  name: string
  image: HTMLImageElement
  width: number
  height: number
}

interface AsciiOutput {
  columns: number
  rows: number
  text: string
  html: string
  colored: boolean
}

/** Darkest → lightest: high luminance maps to the trailing space, shadows stay visible. */
const CHARSET = '@%#*+=-:. '
const DENSITY_COLUMNS: Record<DensityChoice, number> = { fine: 160, normal: 100, chunky: 60 }

const DENSITY_OPTIONS: { value: DensityChoice; label: string }[] = [
  { value: 'fine', label: 'Fine' },
  { value: 'normal', label: 'Normal' },
  { value: 'chunky', label: 'Chunky' },
]

const COLOR_OPTIONS: { value: ColorMode; label: string }[] = [
  { value: 'mono', label: 'Mono ASCII' },
  { value: 'color', label: 'Colored HTML' },
]

function CopyButton({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current)
  }, [])

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      if (timer.current !== null) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard blocked — the text stays selectable in the textarea.
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => void copy()}
      className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-line bg-surface px-2 text-muted transition-colors hover:border-accent hover:text-accent"
    >
      {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
    </button>
  )
}

/** Standalone page for the downloaded .html artifact — dark backdrop so colored glyphs pop. */
function asciiHtmlDocument(body: string): string {
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    '<title>ASCII art</title>',
    '<style>body{margin:0;background:#0d0f17;color:#e9ebf5}pre{margin:0;padding:24px;font:14px/1.05 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;white-space:pre}</style>',
    '</head>',
    `<body><pre>${body}</pre></body>`,
    '</html>',
  ].join('\n')
}

export default function ImageToAsciiPage() {
  const [source, setSource] = useState<SourceImage | null>(null)
  const [density, setDensity] = useState<DensityChoice>('normal')
  const [colorMode, setColorMode] = useState<ColorMode>('mono')
  const [output, setOutput] = useState<AsciiOutput | null>(null)
  const [phase, setPhase] = useState<Phase>('empty')
  const [errorMessage, setErrorMessage] = useState('')
  const loadToken = useRef(0)

  const busy = phase === 'busy'

  async function loadFile(files: File[]): Promise<void> {
    const file = files[0]
    if (file === undefined || busy) return
    const token = loadToken.current + 1
    loadToken.current = token
    setPhase('busy')
    setErrorMessage('')
    setOutput(null)
    try {
      const image = await loadImage(file)
      if (loadToken.current !== token) return
      setSource({ name: file.name, image, width: image.naturalWidth, height: image.naturalHeight })
      setPhase('empty')
    } catch (error) {
      if (loadToken.current !== token) return
      setErrorMessage(error instanceof Error ? error.message : 'That image could not be loaded.')
      setPhase('error')
    }
  }

  function generate(): void {
    if (source === null || busy) return
    setPhase('busy')
    setErrorMessage('')
    try {
      const columns = DENSITY_COLUMNS[density]
      // Terminal character cells are roughly twice as tall as they are wide.
      const rows = Math.max(1, Math.round((source.height / source.width) * columns * 0.5))
      const canvas = drawToCanvas(source.image, columns, rows)
      const context = canvas.getContext('2d')
      if (context === null) throw new Error('Canvas 2D context unavailable.')
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
      const colored = colorMode === 'color'
      const text: string[] = []
      const spans: string[] = []
      for (let y = 0; y < canvas.height; y += 1) {
        for (let x = 0; x < canvas.width; x += 1) {
          const offset = (y * canvas.width + x) * 4
          const red = pixels[offset]
          const green = pixels[offset + 1]
          const blue = pixels[offset + 2]
          const alpha = pixels[offset + 3]
          // Alpha-composited luminance so transparent PNGs keep their shape.
          const luminance = ((0.2126 * red + 0.7152 * green + 0.0722 * blue) * alpha) / 255
          const index = Math.min(CHARSET.length - 1, Math.floor((luminance / 255) * CHARSET.length))
          const glyph = CHARSET[index]
          text.push(glyph)
          if (colored) spans.push(`<span style="color:rgb(${red},${green},${blue})">${glyph}</span>`)
        }
        text.push('\n')
        if (colored) spans.push('\n')
      }
      setOutput({ columns: canvas.width, rows: canvas.height, text: text.join(''), html: colored ? spans.join('') : '', colored })
      setPhase('ready')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'ASCII conversion failed in this browser.')
      setPhase('error')
    }
  }

  function reset(): void {
    if (busy) return
    loadToken.current += 1
    setSource(null)
    setOutput(null)
    setDensity('normal')
    setColorMode('mono')
    setErrorMessage('')
    setPhase('empty')
  }

  function downloadHtml(): void {
    if (output === null || !output.colored) return
    downloadBlob(new Blob([asciiHtmlDocument(output.html)], { type: 'text/html;charset=utf-8' }), 'ascii-art.html')
  }

  return (
    <ToolLayout slug="image-to-ascii" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone
          accept="image/*"
          title="Drop an image here"
          hint="JPG, PNG, WebP and more"
          onSelect={(files) => void loadFile(files)}
        />

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <SegmentedControl label="Character density" value={density} onChange={setDensity} options={DENSITY_OPTIONS.map((option) => ({ ...option, disabled: busy }))} />
          <SegmentedControl label="Color mode" value={colorMode} onChange={setColorMode} options={COLOR_OPTIONS.map((option) => ({ ...option, disabled: busy }))} />
        </div>
        <p className="mt-2 text-xs text-muted">
          Density picks the sampling width — Fine 160, Normal 100, Chunky 60 columns; height follows the image aspect ratio.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={generate} disabled={source === null || busy} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Wand size={15} aria-hidden="true" />}
            {busy ? 'Generating…' : 'Generate'}
          </button>
          <button type="button" onClick={reset} disabled={busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        {output !== null && output.colored ? (
          <div className="mt-4 overflow-auto rounded-[12px] border border-line bg-[#0d0f17] p-4">
            <pre
              aria-label="ASCII art preview"
              className="w-max font-mono text-[7px] leading-[7px] sm:text-[9px] sm:leading-[9px]"
              dangerouslySetInnerHTML={{ __html: output.html }}
            />
          </div>
        ) : null}

        {output !== null && !output.colored ? (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <span className="text-sm font-semibold">ASCII art</span>
              <CopyButton label="Copy ASCII art" value={output.text} />
            </div>
            <textarea
              readOnly
              data-text-output=""
              aria-label="ASCII art"
              value={output.text}
              spellCheck={false}
              className="min-h-[240px] w-full resize-y rounded-[12px] border border-line bg-soft p-4 font-mono text-[10px] leading-[12px] outline-none"
            />
          </div>
        ) : null}

        <div data-result="" aria-live="polite" className="mt-4 rounded-[12px] border border-line bg-soft px-4 py-3 text-sm">
          {phase === 'error' ? (
            <span role="alert" className="text-danger">
              {errorMessage}
            </span>
          ) : phase === 'busy' ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={15} className="animate-spin text-accent" aria-hidden="true" />
              Generating ASCII art…
            </span>
          ) : phase === 'ready' && output !== null ? (
            <span className="font-semibold text-[var(--green)]">
              Ready — source {source?.width ?? 0}×{source?.height ?? 0}px → {output.columns} × {output.rows} character grid
              {output.colored ? ' · colored HTML' : ' · plain text'}.
            </span>
          ) : source !== null ? (
            <span className="text-muted">
              Image loaded ({source.width}×{source.height}px) — press Generate to render{' '}
              {DENSITY_COLUMNS[density]} columns of text art.
            </span>
          ) : (
            <span className="text-muted">Drop an image above to turn it into text art — processed locally, nothing is uploaded.</span>
          )}
        </div>

        {output !== null && output.colored ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={downloadHtml} className={primaryButton}>
              <Download size={16} aria-hidden="true" /> Download .html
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
