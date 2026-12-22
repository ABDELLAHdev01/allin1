import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type DiffKind = 'same' | 'added' | 'removed'

interface DiffToken {
  kind: DiffKind
  /** Whitespace that preceded this word in its source text. */
  gap: string
  word: string
}

interface DiffResult {
  tokens: DiffToken[]
  added: number
  removed: number
  unchanged: number
  capped: boolean
}

interface Word {
  gap: string
  text: string
}

/** LCS runs only on the differing middle; anything larger skips word matching. */
const MAX_MIDDLE_WORDS = 2500

const REMOVED_CLASS = 'rounded bg-[var(--danger-bg)] px-0.5 text-danger line-through'
const ADDED_CLASS = 'rounded bg-[var(--green-bg)] px-0.5 text-[var(--green)]'

const textareaClass =
  'w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent'

function toWords(text: string): Word[] {
  const words: Word[] = []
  let gap = ''
  for (const unit of text.split(/(\s+)/)) {
    if (unit === '') continue
    if (unit.trim() === '') {
      gap += unit
    } else {
      words.push({ gap, text: unit })
      gap = ''
    }
  }
  return words
}

/** Word-level diff (case-sensitive LCS) that keeps each word's original spacing. */
function diffWords(original: string, changed: string): DiffResult {
  const sourceWords = toWords(original)
  const targetWords = toWords(changed)
  const tokens: DiffToken[] = []

  let start = 0
  while (
    start < sourceWords.length &&
    start < targetWords.length &&
    sourceWords[start].text === targetWords[start].text
  ) {
    start += 1
  }
  let endSource = sourceWords.length
  let endTarget = targetWords.length
  while (
    endSource > start &&
    endTarget > start &&
    sourceWords[endSource - 1].text === targetWords[endTarget - 1].text
  ) {
    endSource -= 1
    endTarget -= 1
  }

  for (let index = 0; index < start; index += 1) {
    tokens.push({ kind: 'same', gap: sourceWords[index].gap, word: sourceWords[index].text })
  }

  const middleSource = sourceWords.slice(start, endSource)
  const middleTarget = targetWords.slice(start, endTarget)
  const rows = middleSource.length
  const cols = middleTarget.length

  if (rows > MAX_MIDDLE_WORDS || cols > MAX_MIDDLE_WORDS) {
    for (const word of middleSource) tokens.push({ kind: 'removed', gap: word.gap, word: word.text })
    for (const word of middleTarget) tokens.push({ kind: 'added', gap: word.gap, word: word.text })
  } else {
    const stride = cols + 1
    const table = new Int32Array((rows + 1) * stride)
    for (let i = rows - 1; i >= 0; i -= 1) {
      for (let j = cols - 1; j >= 0; j -= 1) {
        table[i * stride + j] =
          middleSource[i].text === middleTarget[j].text
            ? table[(i + 1) * stride + j + 1] + 1
            : Math.max(table[(i + 1) * stride + j], table[i * stride + j + 1])
      }
    }
    let i = 0
    let j = 0
    while (i < rows && j < cols) {
      if (middleSource[i].text === middleTarget[j].text) {
        tokens.push({ kind: 'same', gap: middleSource[i].gap, word: middleSource[i].text })
        i += 1
        j += 1
      } else if (table[(i + 1) * stride + j] >= table[i * stride + j + 1]) {
        tokens.push({ kind: 'removed', gap: middleSource[i].gap, word: middleSource[i].text })
        i += 1
      } else {
        tokens.push({ kind: 'added', gap: middleTarget[j].gap, word: middleTarget[j].text })
        j += 1
      }
    }
    while (i < rows) {
      tokens.push({ kind: 'removed', gap: middleSource[i].gap, word: middleSource[i].text })
      i += 1
    }
    while (j < cols) {
      tokens.push({ kind: 'added', gap: middleTarget[j].gap, word: middleTarget[j].text })
      j += 1
    }
  }

  for (let k = endSource; k < sourceWords.length; k += 1) {
    tokens.push({ kind: 'same', gap: sourceWords[k].gap, word: sourceWords[k].text })
  }

  let added = 0
  let removed = 0
  let unchanged = 0
  for (const token of tokens) {
    if (token.kind === 'added') added += 1
    else if (token.kind === 'removed') removed += 1
    else unchanged += 1
  }
  return {
    tokens,
    added,
    removed,
    unchanged,
    capped: rows > MAX_MIDDLE_WORDS || cols > MAX_MIDDLE_WORDS,
  }
}

export default function TextDiffPage() {
  const [original, setOriginal] = useState('')
  const [changed, setChanged] = useState('')

  const diff = useMemo(() => diffWords(original, changed), [original, changed])
  const bothEmpty = original === '' && changed === ''

  return (
    <ToolLayout slug="text-diff" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Original text</span>
          <textarea
            aria-label="Original text"
            value={original}
            onChange={(event) => setOriginal(event.target.value)}
            rows={6}
            spellCheck={false}
            placeholder="Paste the original version…"
            className={textareaClass}
          />
        </label>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Changed text</span>
          <textarea
            aria-label="Changed text"
            value={changed}
            onChange={(event) => setChanged(event.target.value)}
            rows={6}
            spellCheck={false}
            placeholder="Paste the changed version…"
            className={textareaClass}
          />
        </label>

        <div data-result="" aria-live="polite" className="mt-4 rounded-[10px] border border-line bg-soft p-4">
          {bothEmpty ? (
            <p className="text-sm text-muted">Paste two texts to compare — nothing leaves your browser.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">
              {diff.added} added · {diff.removed} removed · {diff.unchanged} unchanged
            </p>
          )}
          {diff.capped ? (
            <p className="mt-1 text-xs text-muted">
              Over 2500 differing words — word matching is skipped and the texts show as fully replaced.
            </p>
          ) : null}
        </div>

        {diff.tokens.length > 0 ? (
          <section aria-label="Inline word diff" className="mt-4">
            <p className="text-xs font-bold text-muted">Word-by-word diff</p>
            <div className="mt-1.5 whitespace-pre-wrap break-words rounded-[10px] border border-line bg-soft p-3 font-mono text-sm leading-relaxed text-ink">
              {diff.tokens.map((token, index) => (
                <span
                  key={`token-${index}`}
                  className={
                    token.kind === 'removed' ? REMOVED_CLASS : token.kind === 'added' ? ADDED_CLASS : undefined
                  }
                >
                  {token.gap}
                  {token.word}
                </span>
              ))}
            </div>
          </section>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
