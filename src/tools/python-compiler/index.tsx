import { useEffect, useRef, useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import CodeEditor from './editor'
import {
  acquireRuntimeWorker,
  isPyRuntimeEvent,
  isRuntimeReady,
  noteRuntimeReady,
  releaseRuntimeWorker,
  STARTER_CODE,
} from './runtime'

const RUN_TIMEOUT_MS = 60_000

type Phase = 'idle' | 'loading-runtime' | 'running' | 'done' | 'error'
type OutputTone = 'log' | 'error'

interface OutputLine {
  id: number
  tone: OutputTone
  text: string
}

export default function PythonCompilerPage() {
  const [code, setCode] = useState(STARTER_CODE)
  const [phase, setPhase] = useState<Phase>('idle')
  const [lines, setLines] = useState<OutputLine[]>([])
  const [summary, setSummary] = useState('')
  const [fatal, setFatal] = useState('')
  const startedAtRef = useRef(0)
  const timerRef = useRef<number | null>(null)
  const phaseRef = useRef<Phase>('idle')
  const lineSeqRef = useRef(0)

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  useEffect(() => {
    const releaseRuntime = () => releaseRuntimeWorker()
    window.addEventListener('pagehide', releaseRuntime)
    return () => {
      window.removeEventListener('pagehide', releaseRuntime)
      releaseRuntimeWorker()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- teardown only; releaseRuntimeWorker is module-level
  }, [])

  function stopTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  function appendLine(tone: OutputTone, text: string) {
    lineSeqRef.current += 1
    const id = lineSeqRef.current
    setLines((current) => [...current, { id, tone, text }])
  }

  function handleRuntimeMessage(event: MessageEvent<unknown>) {
    const data: unknown = event.data
    if (!isPyRuntimeEvent(data)) return
    if (data.type === 'ready') {
      noteRuntimeReady()
      setPhase((current) => (current === 'loading-runtime' ? 'running' : current))
      return
    }
    if (data.type === 'log') {
      appendLine('log', data.text)
      return
    }
    if (data.type === 'error') {
      appendLine('error', data.message)
      if (phaseRef.current === 'loading-runtime') {
        // Runtime never became ready — the cached worker is useless, drop it.
        releaseRuntimeWorker()
        setPhase('error')
      }
      return
    }
    stopTimer()
    const elapsed = Math.max(1, Math.round(performance.now() - startedAtRef.current))
    setSummary(`Run completed in ${elapsed} ms`)
    setPhase('done')
  }

  function handleWorkerError(event: ErrorEvent) {
    releaseRuntimeWorker()
    stopTimer()
    setFatal(
      event.message === ''
        ? 'The Python sandbox failed to start.'
        : `The Python sandbox failed to start: ${event.message}`,
    )
    setPhase('error')
  }

  function handleRuntimeTimeout() {
    timerRef.current = null
    releaseRuntimeWorker()
    if (phaseRef.current === 'loading-runtime') {
      setFatal('Timed out while loading the Python runtime. Check your connection and press Run to retry.')
      setPhase('error')
      return
    }
    appendLine('error', 'Timed out after 60 s — the Python sandbox was terminated.')
    setSummary('Run stopped at the 60 s limit')
    setPhase('done')
  }

  function run() {
    if (phase === 'loading-runtime' || phase === 'running') return
    if (code.trim() === '') {
      setFatal('Type some Python to run first.')
      setPhase('error')
      return
    }
    stopTimer()
    setLines([])
    setSummary('')
    setFatal('')
    const worker = acquireRuntimeWorker()
    if (worker === null) {
      setFatal(
        'This browser cannot host the Python sandbox — it needs blob URLs and module Web Workers. Try a current version of Chrome, Edge, Firefox or Safari.',
      )
      setPhase('error')
      return
    }
    setPhase(isRuntimeReady() ? 'running' : 'loading-runtime')
    startedAtRef.current = performance.now()
    worker.onmessage = (event) => handleRuntimeMessage(event)
    worker.onerror = handleWorkerError
    timerRef.current = window.setTimeout(handleRuntimeTimeout, RUN_TIMEOUT_MS)
    worker.postMessage({ type: 'run', code })
  }

  function reset() {
    stopTimer()
    setCode(STARTER_CODE)
    setLines([])
    setSummary('')
    setFatal('')
    setPhase('idle')
  }

  const busy = phase === 'loading-runtime' || phase === 'running'

  return (
    <ToolLayout slug="python-compiler" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <CodeEditor
          label="Python"
          value={code}
          onChange={setCode}
          testId="python-compiler-editor"
          hint="The first run downloads the Pyodide runtime from cdn.jsdelivr.net once; execution itself is 100% local. Tab inserts two spaces."
        />
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" data-testid="python-compiler-run" onClick={run} disabled={busy} className={primaryButton}>
            <Play size={16} aria-hidden="true" /> {phase === 'loading-runtime' ? 'Loading runtime…' : phase === 'running' ? 'Running…' : 'Run'}
          </button>
          <button
            type="button"
            data-testid="python-compiler-reset"
            onClick={reset}
            disabled={phase === 'idle' && code === STARTER_CODE && lines.length === 0 && summary === '' && fatal === ''}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        {busy ? (
          <p
            data-testid="python-compiler-status"
            className="mt-4 animate-pulse rounded-[10px] border border-line bg-soft px-3 py-2 text-sm text-muted"
          >
            {phase === 'loading-runtime'
              ? 'Loading the Python runtime (~10 MB, first run only)...'
              : 'Running your Python code...'}
          </p>
        ) : null}

        {phase === 'error' && fatal !== '' ? (
          <p role="alert" className="mt-4 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {fatal}
          </p>
        ) : null}

        <section aria-label="Python output" className="mt-5">
          <p className="mb-1.5 text-sm font-semibold">Output</p>
          <div
            data-testid="python-compiler-output"
            role="log"
            aria-live="polite"
            className="min-h-[120px] rounded-[10px] border border-line bg-soft p-3 font-mono text-xs leading-relaxed"
          >
            {lines.length > 0 ? (
              <ol className="space-y-1">
                {lines.map((line) => (
                  <li key={line.id} className={`whitespace-pre-wrap ${line.tone === 'error' ? 'text-danger' : 'text-ink'}`}>
                    {line.text}
                  </li>
                ))}
              </ol>
            ) : phase === 'idle' ? (
              <p className="text-muted">
                Press Run — the first run fetches the Pyodide runtime (~10 MB) from cdn.jsdelivr.net once, then your
                Python executes locally via WebAssembly. stdout appears here line by line, and errors or tracebacks are
                shown in red.
              </p>
            ) : phase === 'done' ? (
              <p className="text-muted">The snippet produced no output.</p>
            ) : phase === 'error' ? null : (
              <p className="animate-pulse text-muted">Working…</p>
            )}
            {summary !== '' ? (
              <p data-testid="python-compiler-summary" className="mt-2 border-t border-line pt-2 text-muted">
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
