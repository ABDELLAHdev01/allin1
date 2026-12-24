import { useMemo, useState } from 'react'
import { Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

const MAX_ROWS = 2000

interface CharRow {
  character: string
  codePoint: number
  category: string
}

/** Best-effort human-readable class per character, checked from most to least specific. */
function categorize(character: string): string {
  if (character === '\n') return 'newline'
  if (character === '\r') return 'carriage return'
  if (character === '\t') return 'tab'
  if (/\s/u.test(character)) return 'space'
  if (/[\p{Cc}]/u.test(character)) return 'control'
  if (/[\p{Extended_Pictographic}]/u.test(character)) return 'emoji'
  if (/[\p{L}]/u.test(character)) return 'letter'
  if (/[\p{N}]/u.test(character)) return 'digit'
  if (/[\p{P}]/u.test(character)) return 'punctuation'
  if (/[\p{S}]/u.test(character)) return 'symbol'
  return 'other'
}

function toCodePoint(character: string): number {
  const first = character.codePointAt(0)
  return first === undefined ? 0 : first
}

function formatCodePoint(code: number): string {
  return `U+${code.toString(16).toUpperCase().padStart(4, '0')}`
}

function displayCharacter(character: string, category: string): string {
  if (category === 'space') return '(space)'
  if (category === 'newline') return '(newline)'
  if (category === 'carriage return') return '(cr)'
  if (category === 'tab') return '(tab)'
  return character
}

export default function UnicodeInspectorPage() {
  const [text, setText] = useState('')

  const { rows, codePointCount, truncated } = useMemo(() => {
    const all: CharRow[] = Array.from(text).map((character) => ({
      character,
      codePoint: toCodePoint(character),
      category: categorize(character),
    }))
    return {
      rows: all.slice(0, MAX_ROWS),
      codePointCount: all.length,
      truncated: all.length > MAX_ROWS,
    }
  }, [text])

  const hasText = text !== ''
  const utf16Units = text.length

  return (
    <ToolLayout slug="unicode-inspector" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={6}
            spellCheck={false}
            placeholder="Paste any text — letters, digits, symbols, emoji…"
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted">
            Each code point is listed as U+XXXX with its closest category — letters, digits, spaces, punctuation and emoji are detected locally.
          </p>
          <button
            type="button"
            onClick={() => setText('')}
            disabled={!hasText}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear text
          </button>
        </div>

        {rows.length > 0 ? (
          <div className="mt-4 overflow-hidden rounded-[10px] border border-line">
            <div className="max-h-[420px] overflow-y-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      #
                    </th>
                    <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      Character
                    </th>
                    <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      Code point
                    </th>
                    <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      Category
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={`${row.codePoint}-${index}`} className="border-t border-line">
                      <td className="px-3 py-2 tabular-nums text-muted">{index + 1}</td>
                      <td className="px-3 py-2 font-mono font-semibold break-all">{displayCharacter(row.character, row.category)}</td>
                      <td className="px-3 py-2 font-mono tabular-nums">{formatCodePoint(row.codePoint)}</td>
                      <td className="px-3 py-2">{row.category}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {truncated ? (
              <p className="border-t border-line bg-soft px-3 py-2 text-xs text-muted">
                Showing the first {MAX_ROWS.toLocaleString()} characters — the rest are counted in the totals but not listed.
              </p>
            ) : null}
          </div>
        ) : null}

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {!hasText ? (
            <p className="text-sm text-muted">Paste text to inspect it — everything runs locally in your browser, your text never leaves your device.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">
              Ready — {codePointCount.toLocaleString()} code point{codePointCount === 1 ? '' : 's'}
              {utf16Units !== codePointCount ? ` · ${utf16Units.toLocaleString()} UTF-16 units (emoji and rare symbols use surrogate pairs)` : ''}
              {truncated ? ` · table capped at ${MAX_ROWS.toLocaleString()}` : ''}.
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
