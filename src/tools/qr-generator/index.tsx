import { useEffect, useRef, useState } from 'react'
import { FileCode2, Image as ImageIcon, QrCode, Trash2 } from 'lucide-react'
import { toCanvas, toString as qrToString } from 'qrcode'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { downloadBlob } from '../../lib/files'

type Ecc = 'L' | 'M' | 'Q' | 'H'

const ECC_OPTIONS: { value: Ecc; label: string }[] = [
  { value: 'L', label: 'L · 7%' },
  { value: 'M', label: 'M · 15%' },
  { value: 'Q', label: 'Q · 25%' },
  { value: 'H', label: 'H · 30%' },
]

const SIZE_OPTIONS: { value: string; label: string }[] = [
  { value: '256', label: '256 px' },
  { value: '384', label: '384 px' },
  { value: '512', label: '512 px' },
]

export default function QrGeneratorPage() {
  const [content, setContent] = useState('')
  const [ecc, setEcc] = useState<Ecc>('M')
  const [size, setSize] = useState('256')
  const [dark, setDark] = useState('#111827')
  const [light, setLight] = useState('#ffffff')
  const [renderError, setRenderError] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const isEmpty = content.trim() === ''

  useEffect(() => {
    if (isEmpty) return
    const canvas = canvasRef.current
    if (canvas === null) return
    let stale = false
    setRenderError(null)
    toCanvas(canvas, content, {
      errorCorrectionLevel: ecc,
      width: Number(size),
      margin: 2,
      color: { dark, light },
    }).catch((error: unknown) => {
      if (!stale) setRenderError(error instanceof Error ? error.message : 'Failed to render the QR code.')
    })
    return () => {
      stale = true
    }
  }, [content, ecc, size, dark, light, isEmpty])

  function downloadPng() {
    const canvas = canvasRef.current
    if (canvas === null || isEmpty) return
    canvas.toBlob((blob) => {
      if (blob !== null) downloadBlob(blob, 'allin1place-qr.png')
    }, 'image/png')
  }

  async function downloadSvg() {
    if (isEmpty) return
    try {
      const svg = await qrToString(content, {
        type: 'svg',
        errorCorrectionLevel: ecc,
        width: Number(size),
        margin: 2,
        color: { dark, light },
      })
      downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'allin1place-qr.svg')
    } catch (error) {
      setRenderError(error instanceof Error ? error.message : 'Could not generate the SVG.')
    }
  }

  return (
    <ToolLayout slug="qr-generator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Text or URL</span>
          <input
            type="text"
            value={content}
            onChange={(event) => {
              setContent(event.target.value)
              setRenderError(null)
            }}
            placeholder="https://allin1place.app"
            spellCheck={false}
            className="w-full rounded-[10px] border border-line bg-soft px-3 py-2.5 font-mono text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
          />
        </label>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <SegmentedControl label="Error correction" value={ecc} onChange={setEcc} options={ECC_OPTIONS.map((option) => ({ ...option }))} />
          <SegmentedControl label="Size" value={size} onChange={setSize} options={SIZE_OPTIONS.map((option) => ({ ...option }))} />
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-4">
          <label className="text-sm">
            <span className="mb-1.5 block font-semibold">Dark</span>
            <input type="color" value={dark} onChange={(event) => setDark(event.target.value)} className="h-10 w-14 cursor-pointer rounded-[8px] border border-line bg-surface" aria-label="Foreground color" />
          </label>
          <label className="text-sm">
            <span className="mb-1.5 block font-semibold">Light</span>
            <input type="color" value={light} onChange={(event) => setLight(event.target.value)} className="h-10 w-14 cursor-pointer rounded-[8px] border border-line bg-surface" aria-label="Background color" />
          </label>
          <button
            type="button"
            onClick={() => {
              setContent('')
              setRenderError(null)
            }}
            disabled={isEmpty}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger self-end`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        <div className="mt-5">
          {isEmpty ? (
            <div className="rounded-[14px] border border-line bg-soft p-8 text-center">
              <QrCode size={26} className="mx-auto text-muted" aria-hidden="true" />
              <p className="mt-3 text-sm text-muted">Enter text or a link above — the QR code renders instantly, entirely in your browser.</p>
            </div>
          ) : (
            <div className="flex justify-center">
              <canvas ref={canvasRef} className="max-w-full rounded-[10px] border border-line" />
            </div>
          )}
        </div>

        {renderError !== null ? (
          <p role="alert" className="mt-3 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {renderError}
          </p>
        ) : null}

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={downloadPng} disabled={isEmpty || renderError !== null} className={primaryButton}>
            <ImageIcon size={16} aria-hidden="true" /> Download PNG
          </button>
          <button type="button" onClick={() => void downloadSvg()} disabled={isEmpty || renderError !== null} className={secondaryButton}>
            <FileCode2 size={15} aria-hidden="true" /> Download SVG
          </button>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
