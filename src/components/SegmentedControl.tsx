import { useId, useRef } from 'react'
import type { KeyboardEvent } from 'react'

interface SegmentedOption<T extends string> {
  value: T
  label: string
  disabled?: boolean
}

interface SegmentedControlProps<T extends string> {
  label: string
  value: T
  options: SegmentedOption<T>[]
  onChange: (value: T) => void
}

/** ARIA radio group with roving tabindex: one tab stop, arrow keys move selection. */
export default function SegmentedControl<T extends string>({ label, value, options, onChange }: SegmentedControlProps<T>) {
  const group = useRef<HTMLDivElement>(null)
  const labelId = `${useId()}-label`

  function move(delta: 1 | -1) {
    const enabled = options.filter((option) => !option.disabled)
    if (enabled.length === 0) return
    const current = enabled.findIndex((option) => option.value === value)
    const next = enabled[(current + delta + enabled.length) % enabled.length]
    onChange(next.value)
    group.current?.querySelector<HTMLButtonElement>(`button[value="${next.value}"]`)?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      move(1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      move(-1)
    }
  }

  return (
    <div>
      <p id={labelId} className="mb-1.5 text-sm font-semibold">{label}</p>
      <div
        ref={group}
        role="radiogroup"
        aria-labelledby={labelId}
        onKeyDown={handleKeyDown}
        className="flex flex-wrap gap-1 rounded-[10px] border border-line bg-soft p-1"
      >
        {options.map((option) => {
          const active = option.value === value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              value={option.value}
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              disabled={option.disabled}
              onClick={() => onChange(option.value)}
              className={`min-h-9 min-w-16 flex-1 rounded-[7px] px-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                active ? 'bg-surface text-accent shadow-sm ring-1 ring-line' : 'text-muted hover:text-ink'
              }`}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
