import { useEffect, useRef, useState } from 'react'
import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { Crosshair, MoveHorizontal, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

type Unit = 'px' | 'cm' | 'in'

interface Point {
  x: number
  y: number
}

interface TickMark {
  position: number
  label: string
  height: number
}

const DEFAULT_PX_PER_MM = 96 / 25.4
const CARD_WIDTH_MM = 85.6
const CARD_HEIGHT_MM = 53.98
const STORAGE_KEY = 'screen-ruler-dpi'
const VERTICAL_LENGTH = 440

function readStoredPxPerMm(): number | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === null) return null
    const value = Number.parseFloat(raw)
    return Number.isFinite(value) && value > 0 ? value : null
  } catch {
    return null
  }
}

function storePxPerMm(value: number): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(value))
  } catch {
    // Storage unavailable (private mode etc.) — calibration just won't persist.
  }
}

function clearStoredPxPerMm(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore — nothing persisted to clear.
  }
}

/**
 * Boundary ticks for the active unit. px labels every 10px; cm every
 * centimetre; inches at half-inch ticks with whole-inch labels. Positions are
 * derived from the calibration factor, so re-calibrating re-scales the labels.
 */
function axisTicks(length: number, unit: Unit, pxPerMm: number): TickMark[] {
  const marks: TickMark[] = []
  if (unit === 'px') {
    for (let position = 0; position <= length; position += 10) {
      const major = position % 50 === 0
      marks.push({ position, label: String(position), height: major ? 18 : 11 })
    }
    return marks
  }
  if (unit === 'cm') {
    const step = pxPerMm * 10
    for (let cm = 0; cm * step <= length; cm += 1) {
      const major = cm % 5 === 0
      marks.push({ position: cm * step, label: String(cm), height: major ? 18 : 11 })
    }
    return marks
  }
  const halfInch = (pxPerMm * 25.4) / 2
  for (let index = 0; index * halfInch <= length; index += 1) {
    const whole = index % 2 === 0
    marks.push({ position: index * halfInch, label: whole ? String(index / 2) : '', height: whole ? 18 : 10 })
  }
  return marks
}

function formatDistance(px: number, unit: Unit, pxPerMm: number): string {
  if (unit === 'px') return `${Math.round(px)} px`
  const cm = px / pxPerMm / 10
  return unit === 'cm' ? `${cm.toFixed(2)} cm` : `${(cm / 2.54).toFixed(2)} in`
}

function RulerTicks({ marks, orientation }: { marks: TickMark[]; orientation: 'horizontal' | 'vertical' }): ReactNode {
  return (
    <>
      {marks.map((mark, index) => {
        const position = Math.round(mark.position) + (orientation === 'horizontal' ? 0.5 : 0)
        const style =
          orientation === 'horizontal'
            ? { left: position, height: mark.height, width: 1 }
            : { top: position, width: mark.height, height: 1 }
        return <div key={index} className={orientation === 'horizontal' ? 'absolute bottom-0' : 'absolute right-0'} style={{ ...style, background: mark.label === '' ? 'var(--line)' : 'var(--muted)' }} />
      })}
      {marks.map((mark, index) =>
        mark.label === '' ? null : orientation === 'horizontal' ? (
          <span
            key={`label-${index}`}
            className="absolute bottom-0.5 text-[9px] leading-none tabular-nums text-muted"
            style={{ left: Math.round(mark.position) + 3 }}
          >
            {mark.label}
          </span>
        ) : (
          <span
            key={`label-${index}`}
            className="absolute left-1 text-[9px] leading-none tabular-nums text-muted"
            style={{ top: Math.round(mark.position) + 2 }}
          >
            {mark.label}
          </span>
        ),
      )}
    </>
  )
}

function HorizontalRuler({ unit, pxPerMm }: { unit: Unit; pxPerMm: number }): ReactNode {
  const stripRef = useRef<HTMLDivElement | null>(null)
  const [length, setLength] = useState(1000)

  useEffect(() => {
    const element = stripRef.current
    if (element === null) return
    const update = (): void => setLength(element.clientWidth)
    update()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update)
      return () => window.removeEventListener('resize', update)
    }
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={stripRef}
      data-testid="screen-ruler-ruler"
      role="img"
      aria-label={`Horizontal ruler in ${unit}`}
      className="relative h-11 overflow-hidden rounded-[10px] border border-line bg-surface"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, var(--line) 0 1px, transparent 1px 2px), repeating-linear-gradient(90deg, var(--line) 0 1px, transparent 1px 5px)',
          backgroundSize: '100% 5px, 100% 9px',
          backgroundPosition: 'left bottom, left bottom',
          backgroundRepeat: 'no-repeat, no-repeat',
        }}
      />
      <RulerTicks marks={axisTicks(length, unit, pxPerMm)} orientation="horizontal" />
    </div>
  )
}

function VerticalRuler({ unit, pxPerMm }: { unit: Unit; pxPerMm: number }): ReactNode {
  return (
    <div
      role="img"
      aria-label={`Vertical ruler in ${unit}`}
      className="relative w-9 shrink-0 overflow-hidden rounded-[10px] border border-line bg-surface"
      style={{ height: VERTICAL_LENGTH }}
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(180deg, var(--line) 0 1px, transparent 1px 2px), repeating-linear-gradient(180deg, var(--line) 0 1px, transparent 1px 5px)',
          backgroundSize: '5px 100%, 9px 100%',
          backgroundPosition: 'right top, right top',
          backgroundRepeat: 'no-repeat, no-repeat',
        }}
      />
      <RulerTicks marks={axisTicks(VERTICAL_LENGTH, unit, pxPerMm)} orientation="vertical" />
    </div>
  )
}

export default function ScreenRulerPage() {
  const [unit, setUnit] = useState<Unit>('px')
  const [storedPxPerMm, setStoredPxPerMm] = useState<number | null>(() => readStoredPxPerMm())
  const [cardWidth, setCardWidth] = useState(340)
  const [dpiText, setDpiText] = useState('96')
  const [showVertical, setShowVertical] = useState(false)
  const [pointA, setPointA] = useState<Point | null>(null)
  const [pointB, setPointB] = useState<Point | null>(null)
  const [hover, setHover] = useState<Point | null>(null)

  const scratchRef = useRef<HTMLDivElement | null>(null)
  const dragStart = useRef<{ x: number; width: number } | null>(null)

  const pxPerMm = storedPxPerMm ?? DEFAULT_PX_PER_MM
  const calibrated = storedPxPerMm !== null

  function applyCardCalibration(): void {
    const value = cardWidth / CARD_WIDTH_MM
    setStoredPxPerMm(value)
    storePxPerMm(value)
  }

  function applyDpi(): void {
    const dpi = Number.parseFloat(dpiText)
    if (!Number.isFinite(dpi) || dpi <= 0) return
    const value = dpi / 25.4
    setStoredPxPerMm(value)
    storePxPerMm(value)
  }

  function resetCalibration(): void {
    setStoredPxPerMm(null)
    setDpiText('96')
    clearStoredPxPerMm()
  }

  function handleCardPointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    dragStart.current = { x: event.clientX, width: cardWidth }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handleCardPointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    const start = dragStart.current
    if (start === null) return
    setCardWidth(Math.min(700, Math.max(160, Math.round(start.width + event.clientX - start.x))))
  }

  function handleCardPointerUp(): void {
    dragStart.current = null
  }

  function relativePoint(event: ReactMouseEvent<HTMLDivElement>): Point {
    const rect = scratchRef.current?.getBoundingClientRect()
    if (rect === undefined) return { x: 0, y: 0 }
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  function handleMeasureClick(event: ReactMouseEvent<HTMLDivElement>): void {
    const point = relativePoint(event)
    if (pointA === null || pointB !== null) {
      setPointA(point)
      setPointB(null)
      return
    }
    setPointB(point)
  }

  const target = pointB ?? hover
  const distancePx = pointA !== null && target !== null ? Math.hypot(target.x - pointA.x, target.y - pointA.y) : null

  return (
    <ToolLayout slug="screen-ruler">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="w-full sm:w-72" data-testid="screen-ruler-unit">
            <SegmentedControl<Unit>
              label="Units"
              value={unit}
              onChange={setUnit}
              options={[
                { value: 'px', label: 'Pixels' },
                { value: 'cm', label: 'Centimetres' },
                { value: 'in', label: 'Inches' },
              ]}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowVertical((value) => !value)}
            aria-pressed={showVertical}
            className={
              showVertical
                ? 'inline-flex min-h-11 items-center gap-2 rounded-[10px] border border-accent bg-tint px-4 text-sm font-semibold text-accent'
                : secondaryButton
            }
          >
            <MoveHorizontal size={15} aria-hidden="true" /> Vertical ruler {showVertical ? 'on' : 'off'}
          </button>
        </div>

        <div className="mt-4 flex items-start gap-3">
          {showVertical ? <VerticalRuler unit={unit} pxPerMm={pxPerMm} /> : null}
          <div className="min-w-0 flex-1">
            <HorizontalRuler unit={unit} pxPerMm={pxPerMm} />

            <div className="mt-2 flex items-center gap-2 text-xs text-muted">
              <Crosshair size={13} aria-hidden="true" />
              {pointA === null
                ? 'Click a start point in the scratch area below.'
                : pointB === null
                  ? 'Now click an end point — the line follows your cursor.'
                  : 'Measured. Click again to start a new measurement.'}
            </div>

            <div
              ref={scratchRef}
              onClick={handleMeasureClick}
              onMouseMove={(event) => setHover(relativePoint(event))}
              onMouseLeave={() => setHover(null)}
              role="application"
              aria-label="Measurement scratch area — click two points to measure the distance"
              className="relative mt-2 h-64 cursor-crosshair select-none rounded-[12px] border border-line bg-soft"
            >
              <svg className="pointer-events-none absolute inset-0 h-full w-full">
                {pointA !== null && target !== null ? (
                  <>
                    <line
                      x1={pointA.x}
                      y1={pointA.y}
                      x2={target.x}
                      y2={target.y}
                      stroke="var(--accent)"
                      strokeWidth={2}
                      strokeDasharray={pointB === null ? '6 4' : undefined}
                    />
                    <circle cx={pointA.x} cy={pointA.y} r={5} fill="var(--accent)" />
                    {pointB !== null ? <circle cx={pointB.x} cy={pointB.y} r={5} fill="var(--accent)" /> : null}
                  </>
                ) : null}
              </svg>
              {distancePx !== null && pointA !== null && target !== null ? (
                <p className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-line bg-surface px-3 py-1 text-sm font-bold text-ink">
                  {formatDistance(distancePx, unit, pxPerMm)}
                  <span className="ml-2 text-xs font-normal text-muted">
                    {(['px', 'cm', 'in'] as Unit[])
                      .filter((unitOption) => unitOption !== unit)
                      .map((unitOption) => formatDistance(distancePx, unitOption, pxPerMm))
                      .join(' · ')}
                  </span>
                </p>
              ) : null}
            </div>

            {(pointA !== null || pointB !== null) && (
              <button
                type="button"
                onClick={() => {
                  setPointA(null)
                  setPointB(null)
                }}
                className={secondaryButton + ' mt-3'}
              >
                <RotateCcw size={15} aria-hidden="true" /> Clear measurement
              </button>
            )}
          </div>
        </div>

        <div data-testid="screen-ruler-dpi" className="mt-6 rounded-[12px] border border-line bg-soft p-4">
          <p className="text-sm font-semibold text-ink">Calibration</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Currently using {pxPerMm.toFixed(2)} px/mm (≈{Math.round(pxPerMm * 25.4)} DPI)
            {calibrated ? ' — calibrated for this display and remembered locally.' : ' — a 96 DPI guess. Calibrate below for real accuracy.'}
          </p>

          <div className="mt-4 grid items-start gap-6 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-ink">Credit card method</p>
              <p className="mt-1 text-xs text-muted">
                Hold a bank card against the screen and drag the handle until the outline matches its short edge (85.60 mm wide). Then apply.
              </p>
              <div className="relative mt-3 select-none" style={{ width: cardWidth, height: (cardWidth * CARD_HEIGHT_MM) / CARD_WIDTH_MM }}>
                <div className="absolute inset-0 rounded-[10px] border-2 border-dashed border-accent bg-tint" />
                <p className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-accent">
                  {cardWidth} px ≈ {(cardWidth / pxPerMm / 10).toFixed(1)} cm
                </p>
                <div
                  role="slider"
                  aria-label="Card outline width"
                  aria-valuenow={cardWidth}
                  aria-valuemin={160}
                  aria-valuemax={700}
                  tabIndex={0}
                  onPointerDown={handleCardPointerDown}
                  onPointerMove={handleCardPointerMove}
                  onPointerUp={handleCardPointerUp}
                  onPointerCancel={handleCardPointerUp}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowLeft') setCardWidth((value) => Math.max(160, value - 5))
                    if (event.key === 'ArrowRight') setCardWidth((value) => Math.min(700, value + 5))
                  }}
                  className="absolute inset-y-0 right-[-4px] w-4 cursor-ew-resize"
                >
                  <span aria-hidden="true" className="absolute right-0 top-1/2 h-10 w-1.5 -translate-y-1/2 rounded-full bg-accent" />
                </div>
              </div>
              <p className="mt-2 text-xs text-muted">
                Outline = {(cardWidth / CARD_WIDTH_MM).toFixed(2)} px/mm
              </p>
              <button type="button" onClick={applyCardCalibration} className={primaryButton + ' mt-3'}>
                Use card calibration
              </button>
            </div>

            <div>
              <p className="text-sm font-semibold text-ink">Manual DPI</p>
              <p className="mt-1 text-xs text-muted">Know your exact pixel density? Enter DPI (pixels per inch) directly.</p>
              <div className="mt-3 flex items-end gap-3">
                <label className="text-sm font-semibold text-ink">
                  DPI
                  <input
                    type="number"
                    min={24}
                    max={1000}
                    step={1}
                    value={dpiText}
                    onChange={(event) => setDpiText(event.target.value)}
                    className="mt-1 block min-h-11 w-28 rounded-[10px] border border-line bg-surface px-3 text-sm font-normal text-ink"
                  />
                </label>
                <button type="button" onClick={applyDpi} className={primaryButton}>
                  Apply DPI
                </button>
              </div>
              <button type="button" onClick={resetCalibration} className={secondaryButton + ' mt-3'}>
                <RotateCcw size={15} aria-hidden="true" /> Reset to 96 DPI guess
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
