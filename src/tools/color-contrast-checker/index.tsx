import { useMemo, useState } from 'react'
import { Check, Contrast, X } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

const HEX_RE = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

interface ColorParse {
  hex: string
  r: number
  g: number
  b: number
}

function expandHex(digits: string): string {
  const full = digits.length === 3 ? digits.split('').map((c) => c + c).join('') : digits
  return `#${full.toLowerCase()}`
}

function parseHex(raw: string): ColorParse | null {
  const match = HEX_RE.exec(raw.trim())
  if (match === null) return null
  const hex = expandHex(match[1])
  return {
    hex,
    r: Number.parseInt(hex.slice(1, 3), 16),
    g: Number.parseInt(hex.slice(3, 5), 16),
    b: Number.parseInt(hex.slice(5, 7), 16),
  }
}

/** WCAG 2.x relative luminance from sRGB channels. */
function luminance(color: ColorParse): number {
  const linear = (channel: number) => {
    const c = channel / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(color.r) + 0.7152 * linear(color.g) + 0.0722 * linear(color.b)
}

function contrastRatio(foreground: ColorParse, background: ColorParse): number {
  const lighter = Math.max(luminance(foreground), luminance(background))
  const darker = Math.min(luminance(foreground), luminance(background))
  return (lighter + 0.05) / (darker + 0.05)
}

const THRESHOLDS = [
  { label: 'AA normal text', min: 4.5 },
  { label: 'AA large text', min: 3 },
  { label: 'AAA normal text', min: 7 },
  { label: 'AAA large text', min: 4.5 },
] as const

interface ColorFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
}

function ColorField({ label, value, onChange }: ColorFieldProps) {
  return (
    <div className="flex items-end gap-2">
      <div className="min-w-0 flex-1">
        <TextField label={label} value={value} onChange={onChange} placeholder="#000000" />
      </div>
      <input
        type="color"
        value={parseHex(value)?.hex ?? '#000000'}
        onChange={(event) => onChange(event.target.value)}
        aria-label={`${label} picker`}
        className="min-h-11 w-12 shrink-0 cursor-pointer rounded-[10px] border border-line bg-soft p-1"
      />
    </div>
  )
}

export default function ColorContrastCheckerPage() {
  const [foregroundText, setForegroundText] = useState('#3b82f6')
  const [backgroundText, setBackgroundText] = useState('#ffffff')
  const foreground = useMemo(() => parseHex(foregroundText), [foregroundText])
  const background = useMemo(() => parseHex(backgroundText), [backgroundText])
  const valid = foreground !== null && background !== null
  const ratio = valid ? contrastRatio(foreground, background) : 0

  return (
    <ToolLayout slug="color-contrast-checker" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="grid gap-3 sm:grid-cols-2">
          <ColorField label="Text color" value={foregroundText} onChange={setForegroundText} />
          <ColorField label="Background color" value={backgroundText} onChange={setBackgroundText} />
        </div>

        <div data-result aria-live="polite" className="mt-4">
          {!valid ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              Enter two colors as hex — e.g. #3B82F6 or #fff.
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <div
                role="img"
                aria-label="Sample text preview in the chosen colors"
                style={{ backgroundColor: background.hex, color: foreground.hex }}
                className="grid h-20 min-w-40 place-items-center rounded-[12px] border border-line px-4"
              >
                <span className="text-2xl font-bold leading-none">Aa</span>
              </div>
              <div>
                <p className="font-mono text-3xl font-extrabold tabular-nums text-ink">{ratio.toFixed(2)}:1</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                  <Contrast size={13} aria-hidden="true" /> WCAG contrast ratio
                </p>
              </div>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {THRESHOLDS.map((threshold) => {
                  const pass = ratio >= threshold.min
                  return (
                    <li
                      key={threshold.label}
                      className={`flex items-center gap-1.5 rounded-[8px] border border-line px-2.5 py-1.5 text-sm font-semibold ${
                        pass ? 'bg-[var(--green-bg)] text-[var(--green)]' : 'bg-soft text-muted'
                      }`}
                    >
                      {pass ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                      {threshold.label}: {pass ? 'Pass' : 'Fail'}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        <p className="mt-4 text-center text-xs text-muted">Contrast is computed locally in your browser — nothing is sent or stored.</p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
