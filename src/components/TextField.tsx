export interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  hint?: string
  onEnter?: () => void
}

export default function TextField({ label, value, onChange, placeholder, hint, onEnter }: TextFieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (onEnter !== undefined && event.key === 'Enter') onEnter()
        }}
        placeholder={placeholder}
        spellCheck={false}
        autoComplete="off"
        className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
      />
      {hint !== undefined && hint !== '' ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  )
}
