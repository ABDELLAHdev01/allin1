import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

type Mode = 'encode' | 'decode'

const MODE_OPTIONS: { value: Mode; label: string }[] = [
  { value: 'encode', label: 'Encode' },
  { value: 'decode', label: 'Decode' },
]

const inputTextarea =
  'w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent'
const outputTextarea =
  'w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none'

type ConvertResult = { kind: 'ok'; text: string } | { kind: 'error'; message: string }

function convert(text: string, mode: Mode): ConvertResult {
  if (mode === 'encode') return { kind: 'ok', text: encodeURIComponent(text) }
  try {
    return { kind: 'ok', text: decodeURIComponent(text) }
  } catch {
    return { kind: 'error', message: 'Cannot decode — the text contains an invalid percent (%) sequence.' }
  }
}

export default function UrlEncoderPage() {
  const [text, setText] = useState('')
  const [mode, setMode] = useState<Mode>('encode')

  const result = convert(text, mode)
  const empty = text === ''

  return (
    <ToolLayout slug="url-encoder" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            placeholder="Paste text or a URL with query parameters here…"
            className={inputTextarea}
          />
        </label>

        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={() => setText('')}
            disabled={empty}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        <div className="mt-2">
          <SegmentedControl label="Mode" value={mode} onChange={setMode} options={MODE_OPTIONS} />
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Result</span>
          <textarea
            readOnly
            data-text-output
            aria-label="Result"
            value={result.kind === 'ok' ? result.text : ''}
            rows={4}
            className={outputTextarea}
          />
        </label>

        <div data-result aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {result.kind === 'error' ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              {result.message}
            </p>
          ) : empty ? (
            <p className="text-sm text-muted">Encoded locally in your browser — nothing is sent anywhere.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">
              Ready — {text.length} characters in, {result.text.length} out, processed locally in your browser.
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
