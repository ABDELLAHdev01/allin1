import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import AdSlot from './AdSlot'
import ToolLayout, { toolPanel } from './ToolLayout'
import { secondaryButton } from './Layout'

export interface CalcField {
  key: string
  label: string
  type?: 'number' | 'text' | 'date' | 'select'
  placeholder?: string
  hint?: string
  options?: Array<{ value: string; label: string }>
  defaultValue?: string
  /** Tailwind width class, e.g. "w-40". Defaults to flexible width. */
  width?: string
}

export interface CalcResult {
  /** Primary answer shown large, e.g. "1,842.50" or "3 years 2 months". */
  result: string
  /** Optional unit rendered next to the primary result. */
  unit?: string
  /** Secondary breakdown rows under the primary result. */
  lines?: Array<{ label: string; value: string }>
  /** Methodology or assumption note rendered under the result. */
  note?: string
  /** `warn` renders the result in warning tone (e.g. negative outcomes). */
  tone?: 'ok' | 'warn'
}

export type CalcCompute = (values: Record<string, string>, num: (key: string) => number) => CalcResult | null

const inputClass =
  'min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent'

/**
 * Shared calculator engine: declarative fields + a pure compute function.
 * Computes live, shows an empty state until inputs are complete, and renders
 * the primary answer inside a stable `[data-result]` hook used by E2E tests.
 */
export default function CalcTool({
  slug,
  fields,
  compute,
  controls,
  sample,
}: {
  slug: string
  fields: CalcField[]
  compute: CalcCompute
  /** Optional custom controls rendered between the fields and the result. */
  controls?: ReactNode
  /** Example input set wired to the "Load sample" button. */
  sample?: Record<string, string>
}) {
  const initial = useMemo(() => Object.fromEntries(fields.map((field) => [field.key, field.defaultValue ?? ''])), [fields])
  const [values, setValues] = useState<Record<string, string>>(initial)

  const outcome = useMemo(() => {
    const num = (key: string): number => {
      const cleaned = (values[key] ?? '').trim().replace(',', '.')
      const parsed = Number(cleaned)
      return Number.isFinite(parsed) ? parsed : Number.NaN
    }
    try {
      return compute(values, num)
    } catch (error) {
      return { result: '', note: error instanceof Error ? error.message : 'Check your input.', tone: 'warn' as const } satisfies CalcResult
    }
  }, [compute, values])

  return (
    <ToolLayout slug={slug} sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          {fields.map((field) => {
            const width = field.width ?? 'w-40'
            const value = values[field.key] ?? ''
            return (
              <div key={field.key} className={width}>
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold">{field.label}</span>
                  {field.type === 'select' ? (
                    <select
                      value={value}
                      onChange={(event) => setValues((previous) => ({ ...previous, [field.key]: event.target.value }))}
                      className={inputClass}
                    >
                      {field.options?.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                      value={value}
                      onChange={(event) => setValues((previous) => ({ ...previous, [field.key]: event.target.value }))}
                      placeholder={field.placeholder}
                      className={inputClass}
                    />
                  )}
                  {field.hint ? <span className="mt-1 block text-xs text-muted">{field.hint}</span> : null}
                </label>
              </div>
            )
          })}
          {controls}
        </div>

        {outcome === null ? (
          <div className="mt-4 rounded-[12px] border border-line bg-soft p-8 text-center">
            <p className="text-sm font-semibold">Fill in the fields to see the result</p>
            {sample ? <p className="mt-1 text-xs text-muted">Not sure what to enter? Load the sample below.</p> : null}
          </div>
        ) : (
          <div className="mt-4 rounded-[12px] border border-line bg-surface p-5 shadow-[0_1px_2px_#171b3310]">
            <div data-result className="flex flex-wrap items-baseline gap-2">
              <span className={`text-3xl font-extrabold tracking-tight ${outcome.tone === 'warn' ? 'text-danger' : 'text-ink'}`}>
                {outcome.result}
              </span>
              {outcome.unit ? <span className="text-sm font-semibold text-muted">{outcome.unit}</span> : null}
            </div>
            {outcome.lines && outcome.lines.length > 0 ? (
              <dl className="mt-3 space-y-1.5 text-sm">
                {outcome.lines.map((line) => (
                  <div key={line.label} className="flex items-baseline justify-between gap-4 border-b border-line/60 pb-1.5">
                    <dt className="text-muted">{line.label}</dt>
                    <dd className="font-semibold text-ink">{line.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {outcome.note ? <p className="mt-3 text-xs text-muted">{outcome.note}</p> : null}
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {sample ? (
            <button type="button" onClick={() => setValues(sample)} className={secondaryButton}>
              Load sample
            </button>
          ) : null}
          <button type="button" onClick={() => setValues(initial)} className={secondaryButton}>
            Reset
          </button>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
