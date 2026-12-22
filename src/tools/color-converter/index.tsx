import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

interface Rgb {
  r: number
  g: number
  b: number
}

interface Hsl {
  h: number
  s: number
  l: number
}

type ColorParse =
  | { kind: 'empty' }
  | { kind: 'invalid'; message: string }
  | { kind: 'ok'; hex: string; rgb: Rgb; hsl: Hsl }

const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
const RGB_RE = /^rgb\(([^()]*)\)$/i
const HSL_RE = /^hsl\(([^()]*)\)$/i
const CHANNEL_RE = /^(\d+(?:\.\d+)?)(%?)$/
const NUMBER_RE = /^(-?\d+(?:\.\d+)?)%?$/
const COMPONENT_SPLIT = /[\s,]+/

function clamp255(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)))
}

function clamp100(value: number): number {
  return Math.min(100, Math.max(0, value))
}

function normalizeHue(value: number): number {
  return ((value % 360) + 360) % 360
}

function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const delta = max - min
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1))
    if (max === rn) h = 60 * (((gn - bn) / delta) % 6)
    else if (max === gn) h = 60 * ((bn - rn) / delta + 2)
    else h = 60 * ((rn - gn) / delta + 4)
  }
  if (h < 0) h += 360
  return { h: Math.round(h) % 360, s: Math.round(s * 100), l: Math.round(l * 100) }
}

function hslToRgb({ h, s, l }: Hsl): Rgb {
  const sn = s / 100
  const ln = l / 100
  const chroma = (1 - Math.abs(2 * ln - 1)) * sn
  const huePortion = h / 60
  const x = chroma * (1 - Math.abs((huePortion % 2) - 1))
  let r = 0
  let g = 0
  let b = 0
  if (huePortion < 1) {
    r = chroma
    g = x
  } else if (huePortion < 2) {
    r = x
    g = chroma
  } else if (huePortion < 3) {
    g = chroma
    b = x
  } else if (huePortion < 4) {
    g = x
    b = chroma
  } else if (huePortion < 5) {
    r = x
    b = chroma
  } else {
    r = chroma
    b = x
  }
  const m = l / 100 - chroma / 2
  return {
    r: clamp255((r + m) * 255),
    g: clamp255((g + m) * 255),
    b: clamp255((b + m) * 255),
  }
}

function makeResult(rgb: Rgb, hsl: Hsl): ColorParse {
  const toPart = (channel: number) => channel.toString(16).padStart(2, '0').toUpperCase()
  const hex = `#${toPart(rgb.r)}${toPart(rgb.g)}${toPart(rgb.b)}`
  return { kind: 'ok', hex, rgb, hsl }
}

function parseColor(raw: string): ColorParse {
  const trimmed = raw.trim()
  if (trimmed === '') return { kind: 'empty' }
  const hex = HEX_RE.exec(trimmed)
  if (hex !== null) {
    const digits = hex[1]
    const expanded = digits.length === 3 ? digits.split('').map((c) => c + c).join('') : digits
    const rgb: Rgb = {
      r: parseInt(expanded.slice(0, 2), 16),
      g: parseInt(expanded.slice(2, 4), 16),
      b: parseInt(expanded.slice(4, 6), 16),
    }
    return makeResult(rgb, rgbToHsl(rgb))
  }
  const rgbMatch = RGB_RE.exec(trimmed)
  if (rgbMatch !== null) {
    const parts = rgbMatch[1].split(COMPONENT_SPLIT).filter((part) => part !== '')
    if (parts.length !== 3) {
      return {
        kind: 'invalid',
        message: `Could not parse "${trimmed}" — expected rgb(r, g, b) with three numeric channels.`,
      }
    }
    const channels: number[] = []
    for (const part of parts) {
      const channel = CHANNEL_RE.exec(part)
      if (channel === null) {
        return {
          kind: 'invalid',
          message: `Could not parse "${trimmed}" — rgb channels must be numbers (optionally percentages).`,
        }
      }
      const value = Number(channel[1])
      const scaled = channel[2] === '%' ? (value / 100) * 255 : value
      channels.push(clamp255(scaled))
    }
    const rgb: Rgb = { r: channels[0], g: channels[1], b: channels[2] }
    return makeResult(rgb, rgbToHsl(rgb))
  }
  const hslMatch = HSL_RE.exec(trimmed)
  if (hslMatch !== null) {
    const parts = hslMatch[1].split(COMPONENT_SPLIT).filter((part) => part !== '')
    if (parts.length !== 3) {
      return {
        kind: 'invalid',
        message: `Could not parse "${trimmed}" — expected hsl(h, s%, l%) with three numeric components.`,
      }
    }
    const components: number[] = []
    for (const part of parts) {
      const number = NUMBER_RE.exec(part)
      if (number === null) {
        return {
          kind: 'invalid',
          message: `Could not parse "${trimmed}" — hsl components must be numbers (optionally percentages).`,
        }
      }
      components.push(Number(number[1]))
    }
    const hsl: Hsl = {
      h: Math.round(normalizeHue(components[0])) % 360,
      s: Math.round(clamp100(components[1])),
      l: Math.round(clamp100(components[2])),
    }
    return makeResult(hslToRgb(hsl), hsl)
  }
  return {
    kind: 'invalid',
    message: `Could not parse "${trimmed}" — try #3B82F6, rgb(59, 130, 246) or hsl(217, 91%, 60%).`,
  }
}

export default function ColorConverterPage() {
  const [color, setColor] = useState('#3b82f6')
  const parsed = useMemo(() => parseColor(color), [color])

  return (
    <ToolLayout slug="color-converter" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <TextField label="Color value" value={color} onChange={setColor} placeholder="#3b82f6" />
        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {parsed.kind === 'empty' ? (
            <p className="text-sm text-muted">Paste a color to convert it — computed locally in your browser.</p>
          ) : parsed.kind === 'invalid' ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              {parsed.message}
            </p>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <div
                aria-label="Color preview"
                role="img"
                style={{ backgroundColor: parsed.hex }}
                className="size-14 shrink-0 rounded-[12px] border border-line"
              />
              <div className="font-mono text-sm leading-relaxed text-ink">
                <p>{`HEX: ${parsed.hex}`}</p>
                <p>{`RGB: rgb(${parsed.rgb.r}, ${parsed.rgb.g}, ${parsed.rgb.b})`}</p>
                <p>{`HSL: hsl(${parsed.hsl.h}, ${parsed.hsl.s}%, ${parsed.hsl.l}%)`}</p>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
