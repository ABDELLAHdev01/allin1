import { useRef, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'
import { accuracyPct, netWpm, readPersonalBest, savePersonalBest } from '../../lib/typingEngine'

type Phase = 'idle' | 'running' | 'done'

interface Language {
  id: string
  label: string
  lines: string[]
}

const LANGUAGES: Language[] = [
  {
    id: 'typescript',
    label: 'TypeScript',
    lines: [
      'type User = { id: number; name: string }',
      '',
      'function greet(user: User): string {',
      '  return `Hello, ${user.name}!`',
      '}',
    ],
  },
  {
    id: 'python',
    label: 'Python',
    lines: [
      'def fib(n: int) -> int:',
      '    a, b = 0, 1',
      '    for _ in range(n):',
      '        a, b = b, a + b',
      '    return a',
    ],
  },
  {
    id: 'java',
    label: 'Java',
    lines: [
      'public class Main {',
      '    public static void main(String[] args) {',
      '        System.out.println("Hello, allin1!");',
      '    }',
      '}',
    ],
  },
  {
    id: 'sql',
    label: 'SQL',
    lines: [
      'SELECT c.name, COUNT(o.id) AS orders',
      'FROM customers c',
      'JOIN orders o ON o.customer_id = c.id',
      'GROUP BY c.name',
      'ORDER BY orders DESC;',
    ],
  },
  {
    id: 'bash',
    label: 'Bash',
    lines: ['#!/usr/bin/env bash', 'set -euo pipefail', '', 'for file in *.log; do', '  gzip -9 "$file"', 'done'],
  },
]

function countCorrect(target: string, typed: string): number {
  let correct = 0
  for (let index = 0; index < typed.length; index += 1) {
    if (typed[index] === target[index]) correct += 1
  }
  return correct
}

function symbolAccuracy(target: string, typed: string): number {
  let correct = 0
  let total = 0
  for (let index = 0; index < target.length; index += 1) {
    if (/[^a-zA-Z0-9\s]/.test(target[index])) {
      total += 1
      if (typed[index] === target[index]) correct += 1
    }
  }
  return total === 0 ? 100 : Math.round((correct / total) * 100)
}

const pillIdle =
  'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted transition-colors hover:border-accent hover:text-accent'
const pillActive = 'min-h-9 rounded-full border border-accent bg-tint px-4 text-sm font-semibold text-accent'

export default function CodeTypingPracticePage() {
  const [langId, setLangId] = useState('typescript')
  const lang = LANGUAGES.find((option) => option.id === langId) ?? LANGUAGES[0]
  const snippet = lang.lines.join('\n')

  const [typed, setTyped] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [result, setResult] = useState<{ wpm: number; accuracy: number; symbolAccuracy: number } | null>(null)
  const [best, setBest] = useState<number | null>(() => readPersonalBest('code-wpm-typescript'))
  const startRef = useRef(0)

  function switchLang(nextId: string): void {
    setLangId(nextId)
    setBest(readPersonalBest(`code-wpm-${nextId}`))
    setTyped('')
    setPhase('idle')
    setResult(null)
    startRef.current = 0
  }

  function onType(value: string): void {
    if (phase === 'done') return
    if (value.length < typed.length) {
      setTyped(value)
      return
    }
    if (value.length > snippet.length) return
    if (phase === 'idle') {
      startRef.current = Date.now()
      setPhase('running')
    }
    setTyped(value)
    if (value === snippet) {
      const elapsed = Math.max(Date.now() - startRef.current, 500)
      const wpm = Math.round(netWpm(countCorrect(snippet, value), elapsed))
      const stats = {
        wpm,
        accuracy: accuracyPct(countCorrect(snippet, value), value.length),
        symbolAccuracy: symbolAccuracy(snippet, value),
      }
      setResult(stats)
      setPhase('done')
      if (savePersonalBest(`code-wpm-${lang.id}`, wpm)) setBest(wpm)
    }
  }

  const progress = Math.min(100, Math.round((typed.length / snippet.length) * 100))

  return (
    <ToolLayout slug="typing-code-practice">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-2" data-testid="code-lang-pills" role="group" aria-label="Snippet language">
          {LANGUAGES.map((option) => (
            <button key={option.id} type="button" onClick={() => switchLang(option.id)} aria-pressed={option.id === langId} className={option.id === langId ? pillActive : pillIdle}>
              {option.label}
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-baseline gap-x-8 gap-y-2 text-sm text-muted">
          <p>
            Progress <span className="ml-1 font-bold tabular-nums text-ink">{progress}%</span>
          </p>
          <p className="ml-auto inline-flex items-center gap-1">
            Best WPM <span className="ml-1 font-bold tabular-nums text-ink">{best ?? '—'}</span>
          </p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-soft">
          <div className="h-full rounded-full bg-accent transition-[width] duration-150" style={{ width: `${progress}%` }} />
        </div>

        <div className="relative mt-4 rounded-[12px] border border-line bg-page p-4" data-testid="code-display">
          <pre className="overflow-x-auto font-mono text-sm leading-6 whitespace-pre">
            {[...snippet].map((char, index) => {
              const typedChar = typed[index]
              let cls = 'text-muted'
              if (typedChar !== undefined) cls = typedChar === char ? 'text-ink' : 'text-danger underline decoration-danger/50'
              else if (index === typed.length) cls = 'bg-tint text-ink'
              return (
                <span key={index} className={cls}>
                  {char}
                </span>
              )
            })}
          </pre>
          {phase !== 'done' && (
            <p className="mt-2 text-xs text-muted">
              Type the snippet above — spaces, quotes and indentation all count. The timer starts on your first keystroke.
            </p>
          )}
        </div>

        <label className="mt-4 block text-sm font-semibold text-ink" htmlFor="code-input">
          Code editor
        </label>
        <textarea
          id="code-input"
          value={typed}
          onChange={(event) => onType(event.target.value)}
          disabled={phase === 'done'}
          rows={Math.max(lang.lines.length + 1, 5)}
          aria-label="Code snippet typing area"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          data-testid="code-input"
          className="mt-1 w-full resize-y rounded-[12px] border border-line bg-surface px-4 py-3 font-mono text-sm leading-6 text-ink outline-none transition-colors focus:border-accent disabled:opacity-60"
        />

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => switchLang(langId)} className={secondaryButton}>
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
          {phase === 'idle' && <p className="text-xs text-muted">Tip: newlines and indentation are part of the exercise — practice them deliberately</p>}
        </div>

        {phase === 'done' && result !== null && (
          <div className="mt-6 rounded-[14px] border border-line bg-soft p-6" role="status" data-testid="code-results">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted">wpm</p>
                <p className="text-6xl font-extrabold leading-none tracking-tighter tabular-nums text-ink">{result.wpm}</p>
              </div>
              <dl className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm">
                <div>
                  <dt className="text-muted">Accuracy</dt>
                  <dd className="text-xl font-bold tabular-nums text-ink">{result.accuracy}%</dd>
                </div>
                <div>
                  <dt className="text-muted">Symbol accuracy</dt>
                  <dd className="text-xl font-bold tabular-nums text-ink">{result.symbolAccuracy}%</dd>
                </div>
              </dl>
            </div>
            <p className="mt-3 text-sm">
              <span className="font-bold text-accent">{best === result.wpm ? 'New personal best' : 'Personal best'} — </span>
              <span className="font-bold tabular-nums text-ink">{best !== null ? `${best} WPM` : '—'}</span>
            </p>
          </div>
        )}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
