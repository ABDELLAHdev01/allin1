import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type Mode = 'characters' | 'words' | 'lines'

const MODE_OPTIONS: { value: Mode; label: string }[] = [
  { value: 'characters', label: 'Characters' },
  { value: 'words', label: 'Words' },
  { value: 'lines', label: 'Lines' },
]

const MODE_NAMES: Record<Mode, string> = { characters: 'characters', words: 'words', lines: 'lines' }

function reverseText(text: string, mode: Mode): string {
  if (mode === 'characters') return [...text].reverse().join('')
  if (mode === 'words') return text.split(/(\s+)/).reverse().join('')
  return text.split(/\r?\n/).reverse().join('\n')
}

export default function StringReverserPage() {
  const [text, setText] = useState('')
  const [mode, setMode] = useState<Mode>('characters')

  const reversed = useMemo(() => reverseText(text, mode), [text, mode])

  return (
    <ToolLayout slug="string-reverser" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder="Paste the text you want to reverse…"
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-4 max-w-md">
          <SegmentedControl label="Reverse by" value={mode} onChange={setMode} options={MODE_OPTIONS} />
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Reversed text</span>
          <textarea
            readOnly
            data-text-output
            aria-label="Reversed text"
            value={reversed}
            rows={8}
            spellCheck={false}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
          />
        </label>

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {text === '' ? (
            <p className="text-sm text-muted">Everything runs locally in your browser — your text never leaves your device.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">Reversed by {MODE_NAMES[mode]}.</p>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
