import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

interface FieldSpec {
  min: number
  max: number
  label: string
  wrapSeven: boolean
}

const FIELD_SPECS: FieldSpec[] = [
  { min: 0, max: 59, label: 'minute', wrapSeven: false },
  { min: 0, max: 23, label: 'hour', wrapSeven: false },
  { min: 1, max: 31, label: 'day-of-month', wrapSeven: false },
  { min: 1, max: 12, label: 'month', wrapSeven: false },
  { min: 0, max: 7, label: 'day-of-week', wrapSeven: true },
]

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

type FieldShape =
  | { type: 'all' }
  | { type: 'step'; step: number; values: number[] }
  | { type: 'single'; value: number }
  | { type: 'set'; values: number[] }

type ItemParse =
  | { kind: 'star' }
  | { kind: 'starStep'; step: number; values: number[] }
  | { kind: 'values'; values: number[] }
  | { kind: 'invalid'; message: string }

type FieldParse =
  | { kind: 'ok'; shape: FieldShape }
  | { kind: 'invalid'; message: string }

type CronParse =
  | { kind: 'empty' }
  | { kind: 'invalid'; message: string }
  | { kind: 'ok'; description: string }

function normalizeValue(spec: FieldSpec, value: number): number {
  return spec.wrapSeven && value === 7 ? 0 : value
}

function expandRange(start: number, end: number, step: number): number[] {
  const values: number[] = []
  for (let value = start; value <= end; value += step) values.push(value)
  return values
}

const STAR_STEP_RE = /^\*\/(\d+)$/
const RANGE_STEP_RE = /^(\d+)-(\d+)\/(\d+)$/
const RANGE_RE = /^(\d+)-(\d+)$/
const VALUE_RE = /^(\d+)$/

function parseItem(item: string, spec: FieldSpec): ItemParse {
  if (item === '*') return { kind: 'star' }
  const starStep = STAR_STEP_RE.exec(item)
  if (starStep !== null) {
    const step = Number(starStep[1])
    if (step < 1) {
      return { kind: 'invalid', message: `The step in "${item}" must be 1 or greater for the ${spec.label} field.` }
    }
    return { kind: 'starStep', step, values: expandRange(spec.min, spec.max, step) }
  }
  const rangeStep = RANGE_STEP_RE.exec(item)
  if (rangeStep !== null) {
    const start = Number(rangeStep[1])
    const end = Number(rangeStep[2])
    const step = Number(rangeStep[3])
    if (step < 1) {
      return { kind: 'invalid', message: `The step in "${item}" must be 1 or greater for the ${spec.label} field.` }
    }
    if (start > end || start < spec.min || end > spec.max) {
      return {
        kind: 'invalid',
        message: `The range in "${item}" must stay between ${spec.min} and ${spec.max} for the ${spec.label} field.`,
      }
    }
    return { kind: 'values', values: expandRange(start, end, step).map((value) => normalizeValue(spec, value)) }
  }
  const range = RANGE_RE.exec(item)
  if (range !== null) {
    const start = Number(range[1])
    const end = Number(range[2])
    if (start > end || start < spec.min || end > spec.max) {
      return {
        kind: 'invalid',
        message: `The range in "${item}" must stay between ${spec.min} and ${spec.max} for the ${spec.label} field.`,
      }
    }
    return { kind: 'values', values: expandRange(start, end, 1).map((value) => normalizeValue(spec, value)) }
  }
  const value = VALUE_RE.exec(item)
  if (value !== null) {
    const parsed = Number(value[1])
    if (parsed < spec.min || parsed > spec.max) {
      return {
        kind: 'invalid',
        message: `Value ${parsed} is out of range for the ${spec.label} field (allowed ${spec.min}-${spec.max}).`,
      }
    }
    return { kind: 'values', values: [normalizeValue(spec, parsed)] }
  }
  return {
    kind: 'invalid',
    message: `"${item}" is not valid for the ${spec.label} field — allowed values are ${spec.min}-${spec.max}, * or */n.`,
  }
}

function parseField(token: string, spec: FieldSpec): FieldParse {
  const compact = token.replace(/\s+/g, '')
  if (compact === '') return { kind: 'invalid', message: `The ${spec.label} field is empty.` }
  const items = compact.split(',')
  const collected = new Set<number>()
  for (const item of items) {
    const parsed = parseItem(item, spec)
    if (parsed.kind === 'invalid') return parsed
    if (parsed.kind === 'star' || parsed.kind === 'starStep') {
      if (items.length > 1) {
        return { kind: 'invalid', message: `"*" cannot be combined with a list in the ${spec.label} field.` }
      }
      if (parsed.kind === 'star') return { kind: 'ok', shape: { type: 'all' } }
      return { kind: 'ok', shape: { type: 'step', step: parsed.step, values: parsed.values } }
    }
    for (const value of parsed.values) collected.add(value)
  }
  const values = [...collected].sort((a, b) => a - b)
  if (values.length === 1) return { kind: 'ok', shape: { type: 'single', value: values[0] } }
  return { kind: 'ok', shape: { type: 'set', values } }
}

function shapeValues(shape: FieldShape): number[] {
  if (shape.type === 'all') return []
  if (shape.type === 'single') return [shape.value]
  return shape.values
}

function ordinal(value: number): string {
  const remainder100 = value % 100
  if (remainder100 >= 11 && remainder100 <= 13) return `${value}th`
  const remainder10 = value % 10
  if (remainder10 === 1) return `${value}st`
  if (remainder10 === 2) return `${value}nd`
  if (remainder10 === 3) return `${value}rd`
  return `${value}th`
}

function formatClock(hour: number, minute: number): string {
  const meridiem = hour < 12 ? 'AM' : 'PM'
  const twelve = hour % 12 === 0 ? 12 : hour % 12
  return `${twelve}:${String(minute).padStart(2, '0')} ${meridiem}`
}

function buildDescription(shapes: FieldShape[]): string {
  const minute = shapes[0]
  const hour = shapes[1]
  const dom = shapes[2]
  const month = shapes[3]
  const dow = shapes[4]

  const domValues = shapeValues(dom)
  const dowValues = shapeValues(dow)
  const monthValues = shapeValues(month)
  const allDays = domValues.length === 0 && dowValues.length === 0

  const dowPhrase = dowValues.map((value) => WEEKDAY_NAMES[value]).join(', ')
  const dayPhrase =
    dowValues.length === 0 && domValues.length === 0
      ? 'every day'
      : dowValues.length === 0
        ? `on day ${domValues.join(', ')} of the month`
        : domValues.length === 0
          ? `on ${dowPhrase}`
          : `on ${dowPhrase} and day ${domValues.join(', ')} of the month`
  const monthPhrase =
    monthValues.length === 0 ? '' : ` in ${monthValues.map((value) => MONTH_NAMES[value - 1]).join(', ')}`

  if (minute.type === 'single' && hour.type === 'single') {
    return `At ${formatClock(hour.value, minute.value)} ${dayPhrase}${monthPhrase}`
  }

  const daySuffix = allDays ? '' : ` ${dayPhrase}`
  if (minute.type === 'all' && hour.type === 'all') return `Every minute${daySuffix}${monthPhrase}`
  if (minute.type === 'step' && hour.type === 'all') {
    return `Every ${minute.step} minutes${daySuffix}${monthPhrase}`
  }

  const minutePhrase =
    minute.type === 'all'
      ? 'Every minute'
      : minute.type === 'step'
        ? `Every ${minute.step} minutes`
        : minute.type === 'single'
          ? `At minute ${minute.value}`
          : `At minute ${minute.values.join(', ')}`
  const hourPhrase =
    hour.type === 'all'
      ? 'past every hour'
      : hour.type === 'step'
        ? `past every ${ordinal(hour.step)} hour`
        : hour.type === 'single'
          ? `past ${formatClock(hour.value, 0)}`
          : `past hour ${hour.values.join(', ')}`

  return `${minutePhrase} ${hourPhrase}${daySuffix}${monthPhrase}`
}

function parseCron(expression: string): CronParse {
  const trimmed = expression.trim()
  if (trimmed === '') return { kind: 'empty' }
  const tokens = trimmed.split(/\s+/)
  if (tokens.length !== 5) {
    return {
      kind: 'invalid',
      message: `Expected 5 fields (minute, hour, day-of-month, month, day-of-week) — got ${tokens.length}.`,
    }
  }
  const shapes: FieldShape[] = []
  for (let index = 0; index < FIELD_SPECS.length; index += 1) {
    const parsed = parseField(tokens[index], FIELD_SPECS[index])
    if (parsed.kind === 'invalid') return parsed
    shapes.push(parsed.shape)
  }
  return { kind: 'ok', description: buildDescription(shapes) }
}

export default function CronExplainerPage() {
  const [expression, setExpression] = useState('*/5 * * * *')
  const parsed = useMemo(() => parseCron(expression), [expression])

  return (
    <ToolLayout slug="cron-explainer" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <TextField label="Cron expression" value={expression} onChange={setExpression} placeholder="*/5 * * * *" />
        <p className="mt-2 text-xs text-muted">
          Supports * , steps (*/5), ranges (9-17), stepped ranges (9-17/2) and comma lists in all five fields.
        </p>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {parsed.kind === 'empty' ? (
            <p className="text-sm text-muted">Type a cron expression to describe it — parsed locally in your browser.</p>
          ) : parsed.kind === 'invalid' ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              {parsed.message}
            </p>
          ) : (
            <p className="text-sm font-semibold text-ink">{parsed.description}</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
