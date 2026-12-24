import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton } from '../../components/Layout'

const MIN_PARAGRAPHS = 1
const MAX_PARAGRAPHS = 20
const SENTENCE_MIN_WORDS = 8
const SENTENCE_MAX_WORDS = 16
const SENTENCES_MIN = 4
const SENTENCES_MAX = 7

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et',
  'dolore', 'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis',
  'nostrud', 'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea',
  'commodo', 'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'eu', 'fugiat', 'nulla', 'pariatur', 'excepteur',
  'sint', 'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui',
  'officia', 'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum',
]

interface GenerationSummary {
  paragraphs: number
  characters: number
}

function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1))
}

function randomWord(): string {
  return LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]
}

function buildSentence(opener?: string[]): string {
  const words = opener !== undefined ? [...opener] : []
  const target = randomInt(SENTENCE_MIN_WORDS, SENTENCE_MAX_WORDS)
  while (words.length < target) words.push(randomWord())
  for (let index = words.length - 2; index >= 1; index -= 1) {
    if (Math.random() < 0.18) words[index] = `${words[index]},`
  }
  const sentence = words.join(' ')
  return sentence.charAt(0).toUpperCase() + sentence.slice(1) + '.'
}

function buildParagraph(startsWithLorem: boolean): string {
  const sentenceCount = randomInt(SENTENCES_MIN, SENTENCES_MAX)
  const sentences: string[] = []
  for (let index = 0; index < sentenceCount; index += 1) {
    sentences.push(index === 0 && startsWithLorem ? buildSentence(['Lorem', 'ipsum', 'dolor']) : buildSentence())
  }
  return sentences.join(' ')
  return sentences.join(' ')
}

function parseParagraphCount(raw: string): number {
  const parsed = Number.parseInt(raw, 10)
  if (Number.isNaN(parsed)) return 3
  return Math.min(MAX_PARAGRAPHS, Math.max(MIN_PARAGRAPHS, parsed))
}

export default function LoremIpsumGeneratorPage() {
  const [paragraphs, setParagraphs] = useState('3')
  const [startsWithLorem, setStartsWithLorem] = useState(true)
  const [output, setOutput] = useState('')
  const [summary, setSummary] = useState<GenerationSummary | null>(null)

  function generate() {
    const count = parseParagraphCount(paragraphs)
    const built: string[] = []
    for (let index = 0; index < count; index += 1) {
      built.push(buildParagraph(startsWithLorem && index === 0))
    }
    const text = built.join('\n\n')
    setOutput(text)
    setSummary({ paragraphs: count, characters: text.length })
  }

  return (
    <ToolLayout slug="lorem-ipsum-generator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-44">
            <TextField label="Paragraphs" value={paragraphs} onChange={setParagraphs} placeholder="3" hint="Between 1 and 20." />
          </div>
          <button type="button" onClick={generate} className={primaryButton}>
            <Sparkles size={16} aria-hidden="true" /> Generate
          </button>
        </div>

        <label className="mt-3 inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={startsWithLorem}
            onChange={() => setStartsWithLorem((value) => !value)}
            className="size-4 accent-[#454bd6]"
          />
          Start with 'Lorem ipsum dolor'
        </label>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Generated lorem ipsum</span>
          <textarea
            readOnly
            data-text-output
            aria-label="Generated lorem ipsum"
            value={output}
            rows={12}
            placeholder="Press Generate to fill this with placeholder paragraphs…"
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
          />
        </label>

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          {summary === null ? (
            <p className="text-sm text-muted">Press Generate to create placeholder text — it is created locally in your browser.</p>
          ) : (
            <p className="text-sm font-semibold text-ink">
              {summary.paragraphs} paragraphs · {summary.characters} characters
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
