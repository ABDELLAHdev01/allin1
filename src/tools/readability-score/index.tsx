import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

function countSyllables(word: string): number {
  const letters = word.toLowerCase().replace(/[^a-z]/g, '')
  if (letters === '') return 0
  const groups = letters.match(/[aeiouy]+/g)
  let count = groups === null ? 0 : groups.length
  if (letters.length > 2 && letters.endsWith('e') && !/[aeiouy]/.test(letters.charAt(letters.length - 2))) count -= 1
  if (letters.length > 3 && letters.endsWith('le') && !/[aeiouy]/.test(letters.charAt(letters.length - 3))) count += 1
  return Math.max(1, count)
}

function easeLabel(score: number): string {
  if (score >= 90) return 'Very easy'
  if (score >= 80) return 'Easy'
  if (score >= 70) return 'Fairly easy'
  if (score >= 60) return 'Standard'
  if (score >= 50) return 'Fairly difficult'
  if (score >= 30) return 'Difficult'
  return 'Very confusing'
}

export default function ReadabilityScorePage() {
  const [text, setText] = useState('')

  const stats = useMemo(() => {
    const trimmed = text.trim()
    const words = trimmed === '' ? [] : trimmed.split(/\s+/)
    const sentences = trimmed === '' ? [] : trimmed.split(/[.!?]+/).filter((part) => part.trim() !== '')
    const wordCount = words.length
    const sentenceCount = sentences.length
    const syllableCount = words.reduce((sum, word) => sum + countSyllables(word), 0)
    const ease =
      wordCount === 0 || sentenceCount === 0
        ? 0
        : 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllableCount / wordCount)
    const grade =
      wordCount === 0 || sentenceCount === 0
        ? 0
        : 0.39 * (wordCount / sentenceCount) + 11.8 * (syllableCount / wordCount) - 15.59
    return { wordCount, sentenceCount, syllableCount, ease, grade }
  }, [text])

  return (
    <ToolLayout slug="readability-score" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={10}
            spellCheck={false}
            placeholder="Paste an article, an essay or a blog post to score its readability…"
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div data-result="" aria-live="polite" className="mt-4 rounded-[10px] border border-line bg-soft p-4">
          {text.trim() === '' ? (
            <p className="text-sm text-muted">Everything runs locally in your browser — your text never leaves your device.</p>
          ) : (
            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <div>
                <dt className="font-semibold text-accent">{stats.ease.toFixed(1)}</dt>
                <dd className="text-muted">Flesch reading ease — {easeLabel(stats.ease)}</dd>
              </div>
              <div>
                <dt className="font-semibold text-accent">{stats.grade.toFixed(1)}</dt>
                <dd className="text-muted">Flesch–Kincaid grade level</dd>
              </div>
              <div>
                <dt className="font-semibold text-accent">{stats.wordCount.toLocaleString('en-US')}</dt>
                <dd className="text-muted">Words</dd>
              </div>
              <div>
                <dt className="font-semibold text-accent">{stats.sentenceCount.toLocaleString('en-US')}</dt>
                <dd className="text-muted">Sentences</dd>
              </div>
              <div>
                <dt className="font-semibold text-accent">{stats.syllableCount.toLocaleString('en-US')}</dt>
                <dd className="text-muted">Syllables (est.)</dd>
              </div>
            </dl>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
