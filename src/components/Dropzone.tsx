import { useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'

export interface DropzoneProps {
  /** File input accept filter, e.g. "image/*"; also validates dropped files. */
  accept: string
  /** Bold headline shown in the empty state. */
  title: string
  /** Secondary hint, e.g. "Up to 25 MB". */
  hint: string
  /** Allow picking several files at once; every valid file is passed to onSelect. */
  multiple?: boolean
  /** Called with the validated file(s) after a successful drop or pick. */
  onSelect: (files: File[]) => void
  /** Called when a rejected file is dropped or picked. */
  onError?: (message: string) => void
}

function matchesAccept(file: File, accept: string): boolean {
  const patterns = accept.split(',').map((part) => part.trim().toLowerCase()).filter(Boolean)
  if (patterns.length === 0) return true
  const type = file.type.toLowerCase()
  const name = file.name.toLowerCase()
  return patterns.some((pattern) => {
    if (pattern.startsWith('.')) return name.endsWith(pattern)
    if (pattern.endsWith('/*')) return type.startsWith(pattern.slice(0, -1))
    return type === pattern
  })
}

export default function Dropzone({ accept, title, hint, multiple = false, onSelect, onError }: DropzoneProps) {
  const [dragging, setDragging] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const input = useRef<HTMLInputElement>(null)

  function handleFiles(candidates: File[]) {
    if (candidates.length === 0) return
    const pool = multiple ? candidates : candidates.slice(0, 1)
    const valid = pool.filter((file) => matchesAccept(file, accept))
    if (valid.length > 0) {
      setError('')
      onSelect(valid)
    }
    const rejected = pool.length - valid.length
    if (rejected > 0) {
      const message = `Unsupported file type — expected ${accept}.`
      setError(message)
      onError?.(message)
    }
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    handleFiles(Array.from(event.target.files ?? []))
    event.target.value = ''
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault()
    setDragging(false)
    handleFiles(Array.from(event.dataTransfer.files))
  }

  return (
    <div>
      <input ref={input} type="file" accept={accept} multiple={multiple} className="hidden" onChange={handleChange} />
      <button
        type="button"
        aria-label={title}
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        aria-invalid={Boolean(error)}
        className={`flex min-h-[178px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-5 text-center transition-colors hover:border-accent hover:bg-tint ${
          dragging ? 'border-accent bg-tint' : error ? 'border-danger bg-[var(--danger-bg)]' : 'border-line bg-soft'
        }`}
      >
        {error ? (
          <span className="text-sm font-semibold text-danger" role="alert">
            {error}
          </span>
        ) : (
          <>
            <span className="text-base font-bold">{title}</span>
            <span className="text-sm text-muted">
              or <span className="font-semibold text-accent">browse files</span>
              {hint ? <> · {hint}</> : null}
            </span>
          </>
        )}
      </button>
    </div>
  )
}
