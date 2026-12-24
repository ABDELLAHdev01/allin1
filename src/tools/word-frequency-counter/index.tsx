import { useMemo, useState } from 'react'
import { Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

/** Common English stop words excluded by the toggle (lowercase). */
const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'for', 'from', 'had', 'has', 'have', 'he', 'her', 'him', 'his',
  'i', 'if', 'in', 'into', 'is', 'it', 'its', 'not', 'of', 'on', 'or', 'our', 'she', 'so', 'than', 'that', 'the', 'their',
  'them', 'then', 'there', 'these', 'they', 'this', 'to', 'was', 'were', 'what', 'when', 'which', 'who', 'will', 'with',
  'you', 'your',
])

interface WordRow {
  word: string
  count: number
  share: number
}

const MAX_ROWS = 50

function analyze(text: string, excludeStopWords: boolean): { rows: WordRow[]; totalWords: number; uniqueWords: number } {
  const matches = text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? []
  const counts = new Map<string, number>()
  for (const word of matches) {
    if (excludeStopWords && STOP_WORDS.has(word)) continue
    counts.set(word, (counts.get(word) ?? 0) + 1)
  }
  const all: WordRow[] = [...counts.entries()]
    .map(([word, count]) => ({ word, count, share: 0 }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word))
  const total = all.reduce((sum, row) => sum + row.count, 0)
  for (const row of all) row.share = total === 0 ? 0 : (row.count / total) * 100
  return { rows: all.slice(0, MAX_ROWS), totalWords: total, uniqueWords: counts.size }
}

export default function WordFrequencyCounterPage() {
  const [text, setText] = useState('')
  const [excludeStopWords, setExcludeStopWords] = useState(false)

  const { rows, totalWords, uniqueWords } = useMemo(() => analyze(text, excludeStopWords), [text, excludeStopWords])
  const hasText = text.trim() !== ''

  return (
    <ToolLayout slug="word-frequency-counter" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder="Paste the text you want to analyse…"
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={excludeStopWords}
              onChange={(event) => setExcludeStopWords(event.target.checked)}
              className="size-4 accent-[#454bd6]"
            />
            Exclude common stop words (the, and, of…)
          </label>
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
                      Word
                    </th>
                    <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      Count
                    </th>
                    <th scope="col" className="sticky top-0 bg-soft px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
                      % share
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.word} className="border-t border-line">
                      <td className="px-3 py-2 font-semibold break-words">{row.word}</td>
                      <td className="px-3 py-2 tabular-nums">{row.count}</td>
                      <td className="px-3 py-2 tabular-nums">{row.share.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {uniqueWords > rows.length ? (
              <p className="border-t border-line bg-soft px-3 py-2 text-xs text-muted">
                Showing the top {rows.length} of {uniqueWords} unique words, sorted by count.
              </p>
            ) : null}
          </div>
        ) : null}

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {!hasText ? (
            <p className="text-sm text-muted">Paste text to count word frequencies — everything runs locally in your browser, your text never leaves your device.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">
              Ready — {totalWords.toLocaleString()} words counted · {uniqueWords.toLocaleString()} unique
              {excludeStopWords ? ' · stop words excluded' : ''} · share is relative to the counted words.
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
