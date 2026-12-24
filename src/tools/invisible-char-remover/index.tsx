import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

interface InvisibleType {
  key: string
  label: string
  regex: RegExp
}

const INVISIBLE_TYPES: InvisibleType[] = [
  { key: 'zwsp', label: 'Zero-width space (U+200B)', regex: /\u200B/g },
  { key: 'zwnj', label: 'Zero-width non-joiner (U+200C)', regex: /\u200C/g },
  { key: 'zwj', label: 'Zero-width joiner (U+200D)', regex: /\u200D/g },
  { key: 'bom', label: 'Byte order mark / zero-width no-break space (U+FEFF)', regex: /\uFEFF/g },
  { key: 'nbsp', label: 'Non-breaking space (U+00A0)', regex: /\u00A0/g },
  { key: 'control', label: 'Control characters (U+0000–U+001F, U+007F)', regex: /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g },
]

export default function InvisibleCharRemoverPage() {
  const [text, setText] = useState('')

  const findings = useMemo(
    () =>
      INVISIBLE_TYPES.map((entry) => ({ ...entry, count: (text.match(entry.regex) ?? []).length })).filter(
        (entry) => entry.count > 0,
      ),
    [text],
  )
  const total = findings.reduce((sum, entry) => sum + entry.count, 0)
  const cleaned = useMemo(() => INVISIBLE_TYPES.reduce((acc, entry) => acc.replace(entry.regex, ''), text), [text])

  return (
    <ToolLayout slug="invisible-char-remover" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder="Paste text copied from a website, PDF or chat app…"
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Clean text</span>
          <textarea
            readOnly
            data-text-output
            aria-label="Clean text"
            value={cleaned}
            rows={8}
            spellCheck={false}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
          />
        </label>

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {text === '' ? (
            <p className="text-sm text-muted">Everything runs locally in your browser — your text never leaves your device.</p>
          ) : total === 0 ? (
            <p className="text-sm font-semibold text-[var(--green)]">No invisible characters found — your text is already clean.</p>
          ) : (
            <div>
              <p className="text-sm font-semibold text-ink">
                Removed {total} {total === 1 ? 'invisible character' : 'invisible characters'}.
              </p>
              <ul className="mt-2 space-y-1 text-sm text-muted">
                {findings.map((entry) => (
                  <li key={entry.key}>
                    {entry.label} — {entry.count} found
                  </li>
                ))}
              </ul>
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
