import { useMemo, useState } from 'react'
import ToolLayout from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

export default function WordCounterPage() {
  const [text, setText] = useState('')

  const stats = useMemo(() => {
    const trimmed = text.trim()
    const words = trimmed === '' ? [] : trimmed.split(/\s+/)
    const sentences = trimmed === '' ? [] : trimmed.split(/[.!?]+\s|[.!?]+$/).filter((part) => part.trim() !== '')
    const paragraphs = trimmed === '' ? [] : trimmed.split(/\n\s*\n/).filter((part) => part.trim() !== '')
    return {
      words: words.length,
      characters: text.length,
      charactersNoSpaces: text.replace(/\s/g, '').length,
      sentences: sentences.length,
      paragraphs: paragraphs.length,
      readingMinutes: words.length / 200,
      speakingMinutes: words.length / 130,
      longest: words.reduce((best, word) => (word.length > best.length ? word : best), ''),
    }
  }, [text])

  function formatMinutes(minutes: number): string {
    if (!Number.isFinite(minutes) || minutes <= 0) return '0 sec'
    if (minutes < 1) return `${Math.max(1, Math.round(minutes * 60))} sec`
    return `${Math.floor(minutes)} min ${Math.round((minutes % 1) * 60)} sec`
  }

  return (
    <ToolLayout slug="word-counter">
      <div className="space-y-5">
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={10}
            placeholder="Paste an article, an essay, or a social post to count its words and characters."
            className="w-full rounded-[10px] border border-line bg-surface p-3 text-sm text-ink"
          />
        </label>
        <div data-result aria-live="polite" className="rounded-[10px] border border-line bg-soft p-4">
          {text.trim() === '' ? (
            <p className="text-sm text-muted">Paste some text to see live counts.</p>
          ) : (
            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <div><dt className="font-semibold text-accent">{stats.words.toLocaleString('en-US')}</dt><dd className="text-muted">Words</dd></div>
              <div><dt className="font-semibold text-accent">{stats.characters.toLocaleString('en-US')}</dt><dd className="text-muted">Characters</dd></div>
              <div><dt className="font-semibold text-accent">{stats.charactersNoSpaces.toLocaleString('en-US')}</dt><dd className="text-muted">Without spaces</dd></div>
              <div><dt className="font-semibold text-accent">{stats.sentences.toLocaleString('en-US')}</dt><dd className="text-muted">Sentences</dd></div>
              <div><dt className="font-semibold text-accent">{stats.paragraphs.toLocaleString('en-US')}</dt><dd className="text-muted">Paragraphs</dd></div>
              <div><dt className="font-semibold text-accent">{formatMinutes(stats.readingMinutes)}</dt><dd className="text-muted">Reading time</dd></div>
              <div><dt className="font-semibold text-accent">{formatMinutes(stats.speakingMinutes)}</dt><dd className="text-muted">Speaking time</dd></div>
              {stats.longest !== '' ? (
                <div><dt className="font-semibold text-accent">{stats.longest}</dt><dd className="text-muted">Longest word</dd></div>
              ) : null}
            </dl>
          )}
        </div>
        <button type="button" onClick={() => setText('')} className={secondaryButton} disabled={text === ''}>
          Clear text
        </button>
      </div>
    </ToolLayout>
  )
}
