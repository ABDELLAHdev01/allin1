import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Focus, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'
import {
  accuracyPct,
  consistencyPct,
  netWpm,
  randomQuote,
  randomWords,
  readPersonalBest,
  savePersonalBest,
  type TypingSnapshot,
} from '../../lib/typingEngine'

type Mode = 'time' | 'words' | 'quote'
type Phase = 'idle' | 'running' | 'done'

const TIME_OPTIONS = [15, 30, 60, 120]
const WORD_OPTIONS = [10, 25, 50, 100]
const LINE_HEIGHT_PX = 48
const TIME_BUFFER_WORDS = 220

interface CharTally {
  correct: number
  incorrect: number
  extra: number
  missed: number
}

interface FinalStats {
  wpm: number
  raw: number
  accuracy: number
  consistency: number
  tally: CharTally
}

interface RenderWord {
  target: string
  typed: string
  extra: string
}

function renderWords(prompt: string, input: string): { words: RenderWord[]; extraWords: string[] } {
  const targets = prompt.split(' ')
  const inputs = input.split(' ')
  const words: RenderWord[] = targets.map((targetWord, index) => {
    const typedWord = inputs[index] ?? ''
    return { target: targetWord, typed: typedWord.slice(0, targetWord.length), extra: typedWord.slice(targetWord.length) }
  })
  return { words, extraWords: inputs.slice(targets.length) }
}

function analyze(prompt: string, input: string): { tally: CharTally; complete: boolean } {
  const targets = prompt.split(' ')
  const inputs = input.split(' ')
  let correct = 0
  let incorrect = 0
  let extra = 0
  let missed = 0
  for (let index = 0; index < targets.length; index += 1) {
    const targetWord = targets[index]
    const typedWord = inputs[index] ?? ''
    for (let charIndex = 0; charIndex < targetWord.length; charIndex += 1) {
      const typedChar = typedWord[charIndex]
      if (typedChar === undefined) missed += 1
      else if (typedChar === targetWord[charIndex]) correct += 1
      else incorrect += 1
    }
    extra += Math.max(0, typedWord.length - targetWord.length)
    // A separator space counts as correct only when the word was typed exactly.
    if (index < inputs.length - 1) {
      if (typedWord === targetWord) correct += 1
      else missed += 1
    }
  }
  for (let index = targets.length; index < inputs.length; index += 1) extra += (inputs[index]?.length ?? 0) + 1
  return { tally: { correct, incorrect, extra, missed }, complete: prompt.length > 0 && input.length >= prompt.length }
}

const pillIdle =
  'min-h-9 rounded-full border border-line bg-soft px-3.5 text-sm font-semibold text-muted transition-colors hover:border-accent hover:text-accent'
const pillActive = 'min-h-9 rounded-full border border-accent bg-tint px-4 text-sm font-semibold text-accent'

function WpmChart({ snapshots }: { snapshots: TypingSnapshot[] }) {
  if (snapshots.length < 2) return null
  const width = 320
  const height = 96
  const maxWpm = Math.max(...snapshots.map((sample) => sample.wpm), 10)
  const stepX = width / (snapshots.length - 1)
  const points = snapshots
    .map((sample, index) => `${(index * stepX).toFixed(1)},${(height - (sample.wpm / maxWpm) * (height - 12) - 6).toFixed(1)}`)
    .join(' ')
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mt-4 w-full max-w-md text-accent" role="img" aria-label="WPM over time" data-testid="wpm-chart">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function buildPrompt(mode: Mode, wordsValue: number, punctuation: boolean, numbers: boolean): string {
  if (mode === 'quote') return randomQuote().text
  return randomWords(mode === 'words' ? wordsValue : TIME_BUFFER_WORDS, '200', { punctuation, numbers }).join(' ')
}

function pbKey(mode: Mode, value: number, punctuation: boolean, numbers: boolean): string {
  const flags = `${punctuation ? '-punct' : ''}${numbers ? '-num' : ''}`
  return `speed-${mode}${mode === 'quote' ? '' : `-${value}`}${flags}`
}

export default function TypingSpeedTestPage() {
  const [mode, setMode] = useState<Mode>('time')
  const [timeValue, setTimeValue] = useState(30)
  const [wordsValue, setWordsValue] = useState(25)
  const [punctuation, setPunctuation] = useState(false)
  const [numbers, setNumbers] = useState(false)

  const [prompt, setPrompt] = useState('')
  const [input, setInput] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [focused, setFocused] = useState(false)
  const [remaining, setRemaining] = useState(30)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [snapshots, setSnapshots] = useState<TypingSnapshot[]>([])
  const [tabArmed, setTabArmed] = useState(false)
  const [newPb, setNewPb] = useState(false)
  const [final, setFinal] = useState<FinalStats | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const activeCharRef = useRef<HTMLSpanElement>(null)
  const promptMirror = useRef('')
  const inputMirror = useRef('')
  const snapshotsMirror = useRef<TypingSnapshot[]>([])
  const baseElapsedRef = useRef(0)
  const runStartRef = useRef(0)

  useEffect(() => {
    promptMirror.current = prompt
  }, [prompt])
  useEffect(() => {
    inputMirror.current = input
  }, [input])
  useEffect(() => {
    snapshotsMirror.current = snapshots
  }, [snapshots])

  const reset = useCallback(() => {
    setPrompt(buildPrompt(mode, wordsValue, punctuation, numbers))
    setInput('')
    setPhase('idle')
    setRemaining(timeValue)
    setElapsedMs(0)
    setSnapshots([])
    setTabArmed(false)
    setNewPb(false)
    setFinal(null)
    baseElapsedRef.current = 0
    runStartRef.current = 0
    window.setTimeout(() => inputRef.current?.focus(), 0)
  }, [mode, wordsValue, punctuation, numbers, timeValue])

  // Rebuild the prompt whenever the mode or any option changes (and on mount).
  useEffect(() => {
    reset()
  }, [reset])

  const finish = useCallback(() => {
    const elapsed = Math.max(baseElapsedRef.current + (runStartRef.current !== 0 ? Date.now() - runStartRef.current : 0), 800)
    const { tally } = analyze(promptMirror.current, inputMirror.current)
    const seconds = elapsed / 1000
    setFinal({
      wpm: Math.round(netWpm(tally.correct, seconds * 1000)),
      raw: Math.round(netWpm(inputMirror.current.length, seconds * 1000)),
      accuracy: accuracyPct(tally.correct, tally.correct + tally.incorrect + tally.extra),
      consistency: consistencyPct(snapshotsMirror.current),
      tally,
    })
    setPhase('done')
  }, [])

  const elapsedNow = (): number => baseElapsedRef.current + (runStartRef.current !== 0 ? Date.now() - runStartRef.current : 0)

  // Sampler + countdown while running. Ticks 4x/s so the countdown is smooth.
  useEffect(() => {
    if (phase !== 'running') return
    if (runStartRef.current === 0) runStartRef.current = Date.now()
    let lastSample = Math.floor(elapsedNow() / 1000)
    const interval = window.setInterval(() => {
      const elapsed = elapsedNow()
      setElapsedMs(elapsed)
      const seconds = elapsed / 1000
      if (Math.floor(seconds) > lastSample) {
        lastSample = Math.floor(seconds)
        const { tally } = analyze(promptMirror.current, inputMirror.current)
        setSnapshots((current) => [
          ...current,
          { time: Math.floor(seconds), wpm: Math.round(netWpm(tally.correct, Math.max(elapsed, 500))) },
        ])
      }
      if (mode === 'time') {
        const left = timeValue * 1000 - elapsed
        if (left <= 0) {
          setRemaining(0)
          finish()
        } else {
          setRemaining(Math.ceil(left / 1000))
        }
      }
    }, 250)
    return () => window.clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- elapsedNow is ref-driven; finish is stable
  }, [phase, focused, mode, timeValue, finish])

  // Word-goal and quote modes finish once the whole prompt is typed.
  useEffect(() => {
    if (phase !== 'running' || mode === 'time') return
    if (prompt.length > 0 && input.length >= prompt.length) finish()
  }, [input, prompt, phase, mode, finish])

  // Global shortcuts: Esc restarts; Tab arms Enter-to-restart.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setTabArmed(false)
        reset()
      } else if (event.key === 'Tab') {
        event.preventDefault()
        setTabArmed(true)
      } else if (event.key === 'Enter' && tabArmed) {
        event.preventDefault()
        reset()
      } else if (event.key !== 'Enter' && event.key !== 'Shift') {
        setTabArmed(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [reset, tabArmed])

  // Personal best read for the current configuration.
  const pb = useMemo(() => {
    const key = pbKey(mode, mode === 'quote' ? 0 : mode === 'time' ? timeValue : wordsValue, punctuation, numbers)
    return readPersonalBest(key)
  }, [phase, mode, timeValue, wordsValue, punctuation, numbers])

  useEffect(() => {
    if (phase !== 'done' || final === null) return
    const key = pbKey(mode, mode === 'quote' ? 0 : mode === 'time' ? timeValue : wordsValue, punctuation, numbers)
    setNewPb(savePersonalBest(key, final.wpm))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- write once per finished test
  }, [phase])

  function onChange(value: string): void {
    if (phase === 'done') return
    if (phase === 'idle' && value.length > 0) {
      baseElapsedRef.current = 0
      runStartRef.current = Date.now()
      setPhase('running')
    }
    setInput(value)
  }

  const { words } = useMemo(() => renderWords(prompt, input), [prompt, input])
  const activeIndex = Math.min(input.split(' ').length - 1, Math.max(words.length - 1, 0))

  const live = useMemo(() => {
    const { tally } = analyze(prompt, input)
    const seconds = phase === 'idle' ? 1 : Math.max(elapsedMs, 500) / 1000
    return {
      wpm: input.length === 0 ? 0 : Math.round(netWpm(tally.correct, seconds * 1000)),
      accuracy: accuracyPct(tally.correct, tally.correct + tally.incorrect + tally.extra),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recomputed per render tick
  }, [prompt, input, elapsedMs, phase])

  // Caret position + 3-line scrolling, measured from the DOM.
  const [caret, setCaret] = useState<{ left: number; top: number } | null>(null)
  const [lineOffset, setLineOffset] = useState(0)
  useEffect(() => {
    const node = activeCharRef.current
    if (!node) return
    setCaret({ left: node.offsetLeft, top: node.offsetTop })
    setLineOffset(Math.max(0, Math.round(node.offsetTop / LINE_HEIGHT_PX) - 1) * LINE_HEIGHT_PX)
  }, [input, prompt, phase, focused])

  return (
    <ToolLayout slug="typing-speed-test">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-center gap-2" data-testid="mode-pills" role="group" aria-label="Test mode">
          {(['time', 'words', 'quote'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setMode(option)}
              aria-pressed={mode === option}
              className={mode === option ? pillActive : pillIdle}
            >
              {option}
            </button>
          ))}
          {mode === 'time' &&
            TIME_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setTimeValue(option)}
                aria-pressed={timeValue === option}
                className={timeValue === option ? pillActive : pillIdle}
              >
                {option}s
              </button>
            ))}
          {mode === 'words' &&
            WORD_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setWordsValue(option)}
                aria-pressed={wordsValue === option}
                className={wordsValue === option ? pillActive : pillIdle}
              >
                {option}w
              </button>
            ))}
          <button type="button" onClick={() => setPunctuation((value) => !value)} aria-pressed={punctuation} className={punctuation ? pillActive : pillIdle}>
            @ punctuation
          </button>
          <button type="button" onClick={() => setNumbers((value) => !value)} aria-pressed={numbers} className={numbers ? pillActive : pillIdle}>
            # numbers
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-baseline gap-x-8 gap-y-2 text-sm text-muted" data-testid="live-stats">
          <p>
            wpm <span className="ml-1 text-2xl font-extrabold tabular-nums text-ink">{phase === 'idle' && input.length === 0 ? '—' : live.wpm}</span>
          </p>
          <p>
            acc <span className="ml-1 font-bold tabular-nums text-ink">{phase === 'idle' && input.length === 0 ? '—' : `${live.accuracy}%`}</span>
          </p>
          {mode === 'time' && phase === 'running' && (
            <p className="ml-auto font-mono text-xl font-bold tabular-nums text-accent" data-testid="countdown">
              {remaining}s
            </p>
          )}
        </div>

        <div className="relative mt-4" data-testid="word-display">
          <div className="h-[144px] cursor-text overflow-hidden" onClick={() => inputRef.current?.focus()}>
            <div
              ref={scrollRef}
              className="relative font-mono text-[26px] leading-[48px] tracking-tight transition-transform duration-200 ease-out"
              style={{ transform: `translateY(-${lineOffset}px)` }}
            >
              {words.map((word, index) => {
                const active = index === activeIndex
                return (
                  <span key={`${prompt.slice(0, 32)}-${index}`} data-word-index={index} className="mr-[0.55em] inline-block whitespace-nowrap">
                    {[...word.target].map((char, charIndex) => {
                      const typedChar = word.typed[charIndex]
                      const ref = active && charIndex === word.typed.length ? activeCharRef : undefined
                      let cls = 'text-muted'
                      if (typedChar !== undefined) cls = typedChar === char ? 'text-ink' : 'text-danger underline decoration-danger/50'
                      else if (index < activeIndex) cls = 'text-muted/60'
                      return (
                        <span key={charIndex} ref={ref} className={cls}>
                          {char}
                        </span>
                      )
                    })}
                    {word.extra.length > 0 && (
                      <span ref={active ? activeCharRef : undefined} className="text-danger/75 line-through">
                        {word.extra}
                      </span>
                    )}
                  </span>
                )
              })}
            </div>
          </div>
          {caret !== null && focused && phase !== 'done' && (
            <span
              aria-hidden="true"
              data-testid="caret"
              className="pointer-events-none absolute z-10 h-[34px] w-[2px] rounded-full bg-accent transition-[left,top] duration-100 ease-out"
              style={{ left: caret.left - 1, top: caret.top + 7, animation: 'typing-caret 1.1s steps(1) infinite' }}
            />
          )}
          {!focused && (
            <button
              type="button"
              onClick={() => inputRef.current?.focus()}
              className="absolute inset-0 grid place-items-center rounded-[12px] text-sm font-semibold text-muted backdrop-blur-[3px]"
              data-testid="focus-overlay"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 shadow-sm">
                <Focus size={15} aria-hidden="true" /> Click here or start typing to focus
              </span>
            </button>
          )}
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(event) => onChange(event.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            disabled={phase === 'done'}
            aria-label="Typing prompt"
            aria-describedby="typing-hint"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="absolute left-0 top-0 h-px w-px opacity-0"
          />
        </div>

        <p id="typing-hint" className="mt-2 text-xs text-muted">
          Tab+Enter or Esc restarts · everything runs locally, nothing is uploaded
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={reset} className={secondaryButton} data-testid="restart-button">
            <RotateCcw size={15} aria-hidden="true" /> Restart
          </button>
          {tabArmed && <span className="text-sm font-semibold text-accent">Press Enter to restart</span>}
        </div>

        {phase === 'done' && final !== null && (
          <div className="mt-8 rounded-[14px] border border-line bg-soft p-6" role="status" data-testid="results">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-muted">wpm</p>
                <p className="text-7xl font-extrabold leading-none tracking-tighter tabular-nums text-ink">{final.wpm}</p>
                <p className="mt-1 text-sm text-muted">
                  accuracy <span className="font-bold tabular-nums text-ink">{final.accuracy}%</span>
                </p>
              </div>
              <dl className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-muted">Raw WPM</dt>
                  <dd className="text-xl font-bold tabular-nums text-ink">{final.raw}</dd>
                </div>
                <div>
                  <dt className="text-muted">Consistency</dt>
                  <dd className="text-xl font-bold tabular-nums text-ink">{final.consistency}%</dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-muted">Characters</dt>
                  <dd className="mt-0.5 text-sm font-semibold" data-testid="char-tally">
                    <span className="text-accent">{final.tally.correct} correct</span>
                    <span className="text-danger"> · {final.tally.incorrect} incorrect</span>
                    <span className="text-danger"> · {final.tally.extra} extra</span>
                    <span className="text-muted"> · {final.tally.missed} missed</span>
                  </dd>
                </div>
              </dl>
            </div>
            <WpmChart snapshots={snapshots} />
            <p className="mt-3 text-sm" data-testid="pb-badge">
              {newPb ? <span className="font-bold text-accent">New personal best — </span> : <span className="text-muted">Personal best — </span>}
              <span className="font-bold tabular-nums text-ink">{pb !== null ? `${pb} WPM` : '—'}</span>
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
