import { useEffect, useRef, useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import CodeEditor from './editor'
import { buildWorkerSource, isSandboxEvent, readStoredCode, storeCode, STARTER_CODE } from './sandbox'

const TIMEOUT_KEYS = ['5', '10', '30'] as const
type TimeoutKey = (typeof TIMEOUT_KEYS)[number]

const TIMEOUT_MS: Record<TimeoutKey, number> = { '5': 5_000, '10': 10_000, '30': 30_000 }
const TIMEOUT_LABELS: Record<TimeoutKey, string> = { '5': '5 s', '10': '10 s', '30': '30 s' }

type Phase = 'idle' | 'running' | 'done' | 'error'
type OutputTone = 'log' | 'warn' | 'error'

interface OutputLine {
  id: number
  tone: OutputTone
  text: string
}

const TONE_CLASSES: Record<OutputTone, string> = {
  log: 'text-ink',
  warn: 'rounded bg-tint px-1.5 text-ink',
  error: 'text-danger',
}

export default function JsPlaygroundPage() {
  const [code, setCode] = useState(() => readStoredCode() ?? STARTER_CODE)
  const [timeoutKey, setTimeoutKey] = useState<TimeoutKey>('10')
  const [phase, setPhase] = useState<Phase>('idle')
  const [lines, setLines] = useState<OutputLine[]>([])
  const [summary, setSummary] = useState('')
  const [fatal, setFatal] = useState('')
  const workerRef = useRef<Worker | null>(null)
  const timerRef = useRef<number | null>(null)
  const startedAtRef = useRef(0)
  const finishedRef = useRef(false)
  const lineSeqRef = useRef(0)

  useEffect(() => {
    return () => {
      stopTimer()
      terminateWorker()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- teardown only; helpers are ref-driven
  }, [])

  function stopTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  function terminateWorker() {
    workerRef.current?.terminate()
    workerRef.current = null
  }

  function appendLine(tone: OutputTone, text: string) {
    lineSeqRef.current += 1
    const id = lineSeqRef.current
    setLines((current) => [...current, { id, tone, text }])
  }

  function handleWorkerMessage(event: MessageEvent<unknown>) {
    const data: unknown = event.data
    if (!isSandboxEvent(data)) return
    if (data.type === 'done') {
      finishedRef.current = true
      const elapsed = Math.max(1, Math.round(performance.now() - startedAtRef.current))
      setSummary(`Run completed in ${elapsed} ms`)
      setPhase('done')
      return
    }
    if (data.type === 'error') {
      appendLine('error', data.message)
      return
    }
    appendLine(data.level === 'warn' ? 'warn' : data.level === 'error' ? 'error' : 'log', data.args.join(' '))
  }

  function handleTimeout() {
    timerRef.current = null
    terminateWorker()
    if (finishedRef.current) return
    appendLine('error', `Timed out after ${TIMEOUT_LABELS[timeoutKey]} — the sandbox was terminated.`)
    setSummary(`Run stopped at the ${TIMEOUT_LABELS[timeoutKey]} limit`)
    setPhase('done')
  }

  function run() {
    if (phase === 'running') return
    if (code.trim() === '') {
      setFatal('Type some JavaScript to run first.')
      setPhase('error')
      return
    }
    stopTimer()
    terminateWorker()
    setLines([])
    setSummary('')
    setFatal('')
    finishedRef.current = false
    startedAtRef.current = performance.now()
    setPhase('running')
    try {
      const blob = new Blob([buildWorkerSource(code)], { type: 'text/javascript' })
      const url = URL.createObjectURL(blob)
      const worker = new Worker(url)
      URL.revokeObjectURL(url)
      worker.onmessage = (event) => handleWorkerMessage(event)
      worker.onerror = (event) => {
        finishedRef.current = true
        appendLine('error', event.message === '' ? 'The sandbox failed to start.' : `The sandbox failed: ${event.message}`)
        setSummary('Run failed')
        setPhase('done')
      }
      workerRef.current = worker
      timerRef.current = window.setTimeout(handleTimeout, TIMEOUT_MS[timeoutKey])
    } catch {
      setFatal('This browser blocked the sandboxed worker, so the snippet cannot run. Try a current version of Chrome, Edge, Firefox or Safari.')
      setPhase('error')
    }
  }

  function reset() {
    stopTimer()
    terminateWorker()
    finishedRef.current = false
    setCode(STARTER_CODE)
    storeCode(STARTER_CODE)
    setLines([])
    setSummary('')
    setFatal('')
    setPhase('idle')
  }

  return (
    <ToolLayout slug="js-playground" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <CodeEditor
          label="JavaScript"
          value={code}
          onChange={(value) => {
            setCode(value)
            storeCode(value)
          }}
          testId="js-playground-editor"
          hint="Tab inserts two spaces. The snippet runs in a sandboxed Web Worker with no access to this page — nothing is uploaded."
        />
        <div data-testid="js-playground-timeout" className="mt-4 max-w-md">
          <SegmentedControl
            label="Sandbox timeout"
            value={timeoutKey}
            onChange={setTimeoutKey}
            options={TIMEOUT_KEYS.map((value) => ({ value, label: TIMEOUT_LABELS[value] }))}
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" data-testid="js-playground-run" onClick={run} disabled={phase === 'running'} className={primaryButton}>
            <Play size={16} aria-hidden="true" /> {phase === 'running' ? 'Running…' : 'Run'}
          </button>
          <button
            type="button"
            data-testid="js-playground-reset"
            onClick={reset}
            disabled={phase === 'idle' && code === STARTER_CODE && lines.length === 0 && summary === ''}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        {phase === 'error' && fatal !== '' ? (
          <p role="alert" className="mt-4 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {fatal}
          </p>
        ) : null}

        <section aria-label="Console output" className="mt-5">
          <p className="mb-1.5 text-sm font-semibold">Output</p>
          <div
            data-testid="js-playground-output"
            role="log"
            aria-live="polite"
            className="min-h-[120px] rounded-[10px] border border-line bg-soft p-3 font-mono text-xs leading-relaxed"
          >
            {lines.length > 0 ? (
              <ol className="space-y-1">
                {lines.map((line) => (
                  <li key={line.id} className={`whitespace-pre-wrap ${TONE_CLASSES[line.tone]}`}>
                    {line.text}
                  </li>
                ))}
              </ol>
            ) : phase === 'running' ? (
              <p className="animate-pulse text-muted">Running your snippet…</p>
            ) : phase === 'idle' ? (
              <p className="text-muted">
                Press Run — the snippet above executes in a sandboxed Web Worker and everything it prints with
                console.log, .info, .warn or .error streams back here in order. Runtime errors and unhandled promise
                rejections appear in red, and a run that outlives the timeout is terminated automatically.
              </p>
            ) : phase === 'error' ? null : (
              <p className="text-muted">No console output — the snippet finished without printing anything.</p>
            )}
            {summary !== '' ? (
              <p data-testid="js-playground-summary" className="mt-2 border-t border-line pt-2 text-muted">
                {summary}
              </p>
            ) : null}
          </div>
        </section>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
