import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

function CopyButton({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current)
  }, [])

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      if (timer.current !== null) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard blocked — the text stays selectable in the textarea.
    }
  }

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => void copy()}
      className="inline-flex min-h-9 items-center justify-center rounded-[8px] border border-line bg-surface px-2 text-muted transition-colors hover:border-accent hover:text-accent"
    >
      {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
    </button>
  )
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export default function FindAndReplaceTextPage() {
  const [text, setText] = useState('')
  const [find, setFind] = useState('')
  const [replaceWith, setReplaceWith] = useState('')
  const [matchCase, setMatchCase] = useState(false)
  const [wholeWord, setWholeWord] = useState(false)

  const { result, count } = useMemo(() => {
    if (text === '' || find === '') return { result: text, count: 0 }
    const source = wholeWord ? `\\b(?:${escapeRegExp(find)})\\b` : escapeRegExp(find)
    let regex: RegExp
    try {
      regex = new RegExp(source, matchCase ? 'g' : 'gi')
    } catch {
      return { result: text, count: 0 }
    }
    const matches = text.match(regex)
    return { result: text.replace(regex, () => replaceWith), count: matches === null ? 0 : matches.length }
  }, [text, find, replaceWith, matchCase, wholeWord])

  const idle = text === '' || find === ''

  return (
    <ToolLayout slug="find-and-replace-text" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder="Paste the text you want to search and replace in…"
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField label="Find" value={find} onChange={setFind} placeholder="Text or word to find" />
          <TextField label="Replace with" value={replaceWith} onChange={setReplaceWith} placeholder="Replacement text" />
        </div>

        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={matchCase}
              onChange={() => setMatchCase((value) => !value)}
              className="size-4 accent-[#454bd6]"
            />
            Match case
          </label>
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={wholeWord}
              onChange={() => setWholeWord((value) => !value)}
              className="size-4 accent-[#454bd6]"
            />
            Whole words only
          </label>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold">Result</span>
            <CopyButton label="Copy result" value={result} />
          </div>
          <textarea
            readOnly
            data-text-output
            aria-label="Result"
            value={result}
            rows={8}
            spellCheck={false}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
          />
        </div>

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {idle ? (
            <p className="text-sm text-muted">Everything runs locally in your browser — your text never leaves your device.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">
              Replaced {count} {count === 1 ? 'occurrence' : 'occurrences'}.
            </p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
