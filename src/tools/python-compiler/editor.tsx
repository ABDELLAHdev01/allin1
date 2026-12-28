import type { KeyboardEvent } from 'react'
import { useRef } from 'react'

interface CodeEditorProps {
  label: string
  value: string
  onChange: (value: string) => void
  /** Slug-prefixed test id, e.g. "python-compiler-editor". */
  testId: string
  hint?: string
}

export default function CodeEditor({ label, value, onChange, testId, hint }: CodeEditorProps) {
  const areaRef = useRef<HTMLTextAreaElement>(null)

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Tab' || event.shiftKey) return
    event.preventDefault()
    const area = areaRef.current
    if (area === null) return
    const start = area.selectionStart
    const end = area.selectionEnd
    onChange(value.slice(0, start) + '  ' + value.slice(end))
    window.requestAnimationFrame(() => {
      area.selectionStart = start + 2
      area.selectionEnd = start + 2
    })
  }

  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <textarea
        ref={areaRef}
        data-testid={testId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={12}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        className="block h-72 w-full resize-y rounded-[10px] border border-line bg-soft px-3 py-3 font-mono text-xs leading-relaxed outline-none transition-colors focus:border-accent"
      />
      {hint !== undefined && hint !== '' ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  )
}
