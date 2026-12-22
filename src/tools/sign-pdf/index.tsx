import { useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { PDFDocument } from 'pdf-lib'
import { Eraser, Loader2, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import Dropzone from '../../components/Dropzone'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import SegmentedControl from '../../components/SegmentedControl'
import TextField from '../../components/TextField'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { downloadBlob, baseName, formatBytes } from '../../lib/files'

type Placement = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'

type Phase = 'idle' | 'busy' | 'error' | 'success'

interface SourcePdf {
  file: File
  pages: number
}

const ACCEPT = 'application/pdf,.pdf'
const CANVAS_WIDTH = 720
const CANVAS_HEIGHT = 240
const INK = '#1f2937'
const INK_WIDTH = 3.5
const MARGIN_PT = 24

const INVALID_PDF = 'That PDF is encrypted, password-protected or corrupt — try another file.'
const NO_FILE = 'Nothing to sign yet — drop a PDF above first; the request is invalid without a file.'
const NO_SIGNATURE = 'Draw your signature first — the request is invalid without a signature.'

function signatureOrigin(
  placement: Placement,
  pageWidth: number,
  pageHeight: number,
  drawWidth: number,
  drawHeight: number,
): { x: number; y: number } {
  const x = placement.endsWith('left') ? MARGIN_PT : pageWidth - drawWidth - MARGIN_PT
  const y = placement.startsWith('top') ? pageHeight - drawHeight - MARGIN_PT : MARGIN_PT
  return { x: Math.max(0, x), y: Math.max(0, y) }
}

export default function SignPdfPage() {
  const [source, setSource] = useState<SourcePdf | null>(null)
  const [placement, setPlacement] = useState<Placement>('bottom-right')
  const [pageNumber, setPageNumber] = useState('1')
  const [widthPct, setWidthPct] = useState(30)
  const [hasInk, setHasInk] = useState(false)
  const [phase, setPhase] = useState<Phase>('idle')
  const [notice, setNotice] = useState('')
  const tokenRef = useRef(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const strokeRef = useRef(false)
  const lastPointRef = useRef<{ x: number; y: number } | null>(null)

  const busy = phase === 'busy'

  function showError(text: string): void {
    setNotice(text)
    setPhase('error')
  }

  function clearSignature(): void {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d') ?? null
    if (canvas !== null && context !== null) {
      context.clearRect(0, 0, canvas.width, canvas.height)
    }
    strokeRef.current = false
    lastPointRef.current = null
    setHasInk(false)
  }

  function toCanvasPoint(event: ReactPointerEvent<HTMLCanvasElement>): { x: number; y: number } {
    const canvas = canvasRef.current
    if (canvas === null) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) * canvas.width) / rect.width,
      y: ((event.clientY - rect.top) * canvas.height) / rect.height,
    }
  }

  function beginStroke(event: ReactPointerEvent<HTMLCanvasElement>): void {
    if (event.button !== 0) return
    const context = canvasRef.current?.getContext('2d')
    if (context === null || context === undefined) return
    event.currentTarget.setPointerCapture(event.pointerId)
    strokeRef.current = true
    const point = toCanvasPoint(event)
    lastPointRef.current = point
    context.fillStyle = INK
    context.beginPath()
    context.arc(point.x, point.y, INK_WIDTH / 2, 0, Math.PI * 2)
    context.fill()
    setHasInk(true)
  }

  function extendStroke(event: ReactPointerEvent<HTMLCanvasElement>): void {
    if (!strokeRef.current) return
    const context = canvasRef.current?.getContext('2d')
    if (context === null || context === undefined) return
    const last = lastPointRef.current
    const point = toCanvasPoint(event)
    if (last !== null) {
      context.strokeStyle = INK
      context.lineWidth = INK_WIDTH
      context.lineCap = 'round'
      context.lineJoin = 'round'
      context.beginPath()
      context.moveTo(last.x, last.y)
      context.lineTo(point.x, point.y)
      context.stroke()
    }
    lastPointRef.current = point
  }

  function endStroke(): void {
    strokeRef.current = false
    lastPointRef.current = null
  }

  function selectPdf(incoming: File[]): void {
    const file = incoming[0]
    if (file === undefined) return
    tokenRef.current += 1
    const token = tokenRef.current
    setSource(null)
    setNotice('Reading PDF…')
    setPhase('busy')
    void (async () => {
      try {
        const pages = (await PDFDocument.load(await file.arrayBuffer())).getPageCount()
        if (tokenRef.current !== token) return
        setSource({ file, pages })
        setPhase('idle')
      } catch {
        if (tokenRef.current !== token) return
        setSource(null)
        showError(INVALID_PDF)
      }
    })()
  }

  async function signAndDownload(): Promise<void> {
    if (busy) return
    if (source === null) {
      showError(NO_FILE)
      return
    }
    if (!hasInk) {
      showError(NO_SIGNATURE)
      return
    }
    const canvas = canvasRef.current
    if (canvas === null) {
      showError(NO_SIGNATURE)
      return
    }
    tokenRef.current += 1
    const token = tokenRef.current
    setNotice('Signing…')
    setPhase('busy')
    try {
      const doc = await PDFDocument.load(await source.file.arrayBuffer())
      if (tokenRef.current !== token) return
      const pageCount = doc.getPageCount()
      const requested = Number.parseInt(pageNumber, 10)
      if (Number.isNaN(requested) || requested < 1 || requested > pageCount) {
        showError(`Page number must be between 1 and ${pageCount}.`)
        return
      }
      const png = await doc.embedPng(canvas.toDataURL('image/png'))
      const page = doc.getPage(requested - 1)
      const size = page.getSize()
      const drawWidth = Math.max(1, (size.width * widthPct) / 100)
      const drawHeight = Math.max(1, (drawWidth * canvas.height) / canvas.width)
      const { x, y } = signatureOrigin(placement, size.width, size.height, drawWidth, drawHeight)
      page.drawImage(png, { x, y, width: drawWidth, height: drawHeight })
      const bytes = await doc.save()
      if (tokenRef.current !== token) return
      const blob = new Blob([bytes.slice()], { type: 'application/pdf' })
      downloadBlob(blob, `${baseName(source.file.name)}-signed.pdf`)
      setNotice(`Signed PDF saved — ${pageCount} ${pageCount === 1 ? 'page' : 'pages'} · ${formatBytes(blob.size)}`)
      setPhase('success')
    } catch {
      if (tokenRef.current !== token) return
      showError(INVALID_PDF)
    }
  }

  function resetTool(): void {
    tokenRef.current += 1
    setSource(null)
    setPlacement('bottom-right')
    setPageNumber('1')
    setWidthPct(30)
    clearSignature()
    setNotice('')
    setPhase('idle')
  }

  return (
    <ToolLayout slug="sign-pdf" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <Dropzone accept={ACCEPT} title="Drop PDF here" hint="Signed locally — the file never leaves your device" onSelect={selectPdf} />

        {source !== null ? (
          <p className="mt-3 text-xs text-muted">
            {source.file.name} · {formatBytes(source.file.size)} · {source.pages} {source.pages === 1 ? 'page' : 'pages'}
          </p>
        ) : null}

        <div className="mt-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Your signature</p>
            <button
              type="button"
              onClick={clearSignature}
              disabled={!hasInk}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-[8px] border border-line bg-surface px-2.5 text-xs font-semibold text-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Eraser size={15} aria-hidden="true" /> Clear
            </button>
          </div>
          <div className="mt-2 overflow-hidden rounded-[10px] border border-line bg-white">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              aria-label="Signature pad"
              onPointerDown={beginStroke}
              onPointerMove={extendStroke}
              onPointerUp={endStroke}
              onPointerCancel={endStroke}
              className="block h-[170px] w-full cursor-crosshair touch-none"
            />
          </div>
          <p className="mt-1 text-xs text-muted">Draw with a mouse, pen or finger — the strokes become a transparent PNG.</p>
        </div>

        <div className="mt-4">
          <SegmentedControl
            label="Placement"
            value={placement}
            onChange={setPlacement}
            options={[
              { value: 'bottom-right', label: 'Bottom right' },
              { value: 'bottom-left', label: 'Bottom left' },
              { value: 'top-right', label: 'Top right' },
              { value: 'top-left', label: 'Top left' },
            ]}
          />
        </div>

        <div className="mt-4 grid items-start gap-4 sm:grid-cols-[150px_minmax(0,1fr)]">
          <TextField
            label="Page number"
            value={pageNumber}
            onChange={setPageNumber}
            placeholder="1"
            hint={source === null ? undefined : `Pages 1–${source.pages} in this PDF`}
          />
          <div>
            <div className="flex items-center justify-between text-sm font-semibold">
              <span>Signature width</span>
              <span className="text-accent">{widthPct}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={80}
              step={5}
              value={widthPct}
              onChange={(event) => setWidthPct(Number(event.target.value))}
              aria-label="Signature width"
              className="mt-1.5 w-full accent-accent"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={signAndDownload} disabled={busy || source === null} className={primaryButton}>
            {busy ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : null}
            {busy ? 'Signing…' : 'Sign & download'}
          </button>
          <button type="button" onClick={resetTool} disabled={busy} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        <div data-result="" className="mt-4">
          {phase === 'idle' ? (
            <p className="text-sm text-muted">
              Drop a PDF above, draw your signature and press Sign &amp; download — nothing leaves your device.
            </p>
          ) : null}
          {phase === 'busy' ? (
            <p className="flex items-center gap-2 text-sm text-muted">
              <Loader2 size={15} className="animate-spin" aria-hidden="true" /> {notice}
            </p>
          ) : null}
          {phase === 'error' ? (
            <p role="alert" className="rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
              {notice}
            </p>
          ) : null}
          {phase === 'success' ? (
            <p className="rounded-[10px] border border-line bg-[var(--green-bg)] px-3 py-2 text-sm font-semibold text-[var(--green)]">
              {notice}
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
