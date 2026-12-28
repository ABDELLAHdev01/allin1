import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Check, ChevronDown, ChevronUp, Play, RotateCcw, X } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'
import { ApiError, requestJson } from '../../lib/api'
import {
  LANGUAGE_DEFINITIONS,
  isCompilerLanguage,
  languageDefinition,
  loadStoredCode,
  loadStoredLanguage,
  persistCode,
  persistLanguage,
} from './languages'
import type { CompilerLanguage, LanguageDefinition } from './languages'

/** GET /api/compile/runtimes — proxied Piston runtimes (worker contract). */
interface RuntimeInfo {
  language: string
  version: string
  aliases: string[]
}

interface RuntimesResponse {
  runtimes: RuntimeInfo[]
}

/** POST /api/compile body (worker contract). */
interface CompileRequest {
  language: CompilerLanguage
  code: string
  stdin?: string
}

/** POST /api/compile response (worker contract). */
interface CompileResponse {
  status: 'success' | 'error'
  stdout: string
  stderr: string
  output: string
  code: number
  signal: string | null
  compileOutput?: string
}

/** The free runner answers 413 above this size; guard before uploading. */
const MAX_CODE_LENGTH = 60_000

/** Tab inserts two spaces inside the code editor. */
const INDENT = '  '

interface StatusChip {
  label: string
  failed: boolean
}

function statusChip(result: CompileResponse): StatusChip {
  if (result.signal !== null && result.signal !== '') {
    return { label: `Signal ${result.signal}`, failed: true }
  }
  if (result.code !== 0 || result.status === 'error') {
    return { label: `Exited with code ${result.code}`, failed: true }
  }
  return { label: 'OK', failed: false }
}

function versionLabel(definition: LanguageDefinition, version: string | undefined): string {
  if (definition.runtime !== undefined) {
    return version === undefined
      ? `${definition.label} · ${definition.runtime}`
      : `${definition.label} · ${definition.runtime} ${version}`
  }
  return version === undefined ? '' : `${definition.label} ${version}`
}

function formatElapsed(ms: number): string {
  return ms < 10 ? `${ms.toFixed(1)} ms` : `${Math.round(ms).toLocaleString('en-US')} ms`
}

function initialCodeByLanguage(): Record<CompilerLanguage, string> {
  const stored = loadStoredCode()
  const code: Record<CompilerLanguage, string> = {
    java: '',
    'c++': '',
    c: '',
    go: '',
    rust: '',
    typescript: '',
    sql: '',
  }
  for (const definition of LANGUAGE_DEFINITIONS) {
    code[definition.id] = stored[definition.id] ?? definition.starter
  }
  return code
}

export default function OnlineCompilerPage() {
  const [language, setLanguage] = useState<CompilerLanguage>(() => loadStoredLanguage() ?? 'java')
  const [codeByLanguage, setCodeByLanguage] = useState<Record<CompilerLanguage, string>>(initialCodeByLanguage)
  const [stdin, setStdin] = useState('')
  const [stdinOpen, setStdinOpen] = useState(false)
  const [phase, setPhase] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [result, setResult] = useState<CompileResponse | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [rateLimited, setRateLimited] = useState(false)
  const [elapsedMs, setElapsedMs] = useState<number | null>(null)
  const [versions, setVersions] = useState<Partial<Record<CompilerLanguage, string>>>({})
  const editorRef = useRef<HTMLTextAreaElement>(null)

  const definition = languageDefinition(language)
  const code = codeByLanguage[language]
  const codeTooLarge = code.length > MAX_CODE_LENGTH
  const runtimeText = versionLabel(definition, versions[language])
  const showResult = phase === 'done' && result !== null
  const chip = showResult && result !== null ? statusChip(result) : null
  const resetDisabled = phase === 'idle' && !stdinOpen && stdin === '' && code === definition.starter

  useEffect(() => {
    let cancelled = false
    requestJson<RuntimesResponse>('/api/compile/runtimes')
      .then((data) => {
        if (cancelled) return
        const next: Partial<Record<CompilerLanguage, string>> = {}
        for (const runtime of data.runtimes) {
          if (isCompilerLanguage(runtime.language) && next[runtime.language] === undefined) {
            next[runtime.language] = runtime.version
          }
        }
        setVersions(next)
      })
      .catch(() => {
        // Version labels are cosmetic; a failed lookup just leaves them off.
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    persistLanguage(language)
  }, [language])

  useEffect(() => {
    persistCode(codeByLanguage)
  }, [codeByLanguage])

  function updateCode(next: string) {
    setCodeByLanguage((previous) => {
      const updated: Record<CompilerLanguage, string> = { ...previous, [language]: next }
      return updated
    })
  }

  function selectLanguage(next: CompilerLanguage) {
    setLanguage(next)
    if (phase === 'error') {
      setPhase('idle')
      setErrorMessage('')
    }
  }

  function handleEditorKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Tab') return
    event.preventDefault()
    const editor = event.currentTarget
    const start = editor.selectionStart
    const end = editor.selectionEnd
    const next = `${editor.value.slice(0, start)}${INDENT}${editor.value.slice(end)}`
    updateCode(next)
    window.requestAnimationFrame(() => {
      const node = editorRef.current
      if (node === null) return
      node.focus()
      node.setSelectionRange(start + INDENT.length, start + INDENT.length)
    })
  }

  async function run() {
    setPhase('loading')
    setErrorMessage('')
    const startedAt = performance.now()
    try {
      const body: CompileRequest = { language, code }
      if (stdin !== '') body.stdin = stdin
      const data = await requestJson<CompileResponse>('/api/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      setResult(data)
      setRateLimited(false)
      setPhase('done')
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message)
        if (error.status === 429) setRateLimited(true)
      } else {
        setErrorMessage('Execution failed — try again.')
      }
      setPhase('error')
    } finally {
      setElapsedMs(performance.now() - startedAt)
    }
  }

  function reset() {
    setCodeByLanguage((previous) => {
      const updated: Record<CompilerLanguage, string> = { ...previous, [language]: languageDefinition(language).starter }
      return updated
    })
    setStdin('')
    setStdinOpen(false)
    setResult(null)
    setErrorMessage('')
    setRateLimited(false)
    setElapsedMs(null)
    setPhase('idle')
  }

  return (
    <ToolLayout slug="online-compiler" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div>
          <div className="mb-1.5 flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-sm font-semibold">Language</span>
            {runtimeText !== '' ? (
              <span
                data-testid="online-compiler-version"
                className="rounded-full bg-tint px-2.5 py-0.5 text-xs font-semibold text-accent"
              >
                {runtimeText}
              </span>
            ) : null}
          </div>
          <div data-testid="online-compiler-language" role="group" aria-label="Language" className="flex flex-wrap gap-1 rounded-[10px] border border-line bg-soft p-1">
            {LANGUAGE_DEFINITIONS.map((entry) => {
              const active = entry.id === language
              return (
                <button
                  key={entry.id}
                  type="button"
                  aria-pressed={active}
                  data-testid={`online-compiler-language-${entry.id}`}
                  onClick={() => selectLanguage(entry.id)}
                  className={`min-h-9 rounded-[7px] px-3 text-sm font-semibold transition-colors ${
                    active ? 'bg-surface text-accent shadow-sm ring-1 ring-line' : 'text-muted hover:text-ink'
                  }`}
                >
                  {entry.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <label htmlFor="online-compiler-code" className="text-sm font-semibold">
              Code
            </label>
            <span
              data-testid="online-compiler-size"
              className={`text-xs tabular-nums ${codeTooLarge ? 'font-semibold text-danger' : 'text-muted'}`}
            >
              {code.length.toLocaleString('en-US')} / {MAX_CODE_LENGTH.toLocaleString('en-US')} characters
            </span>
          </div>
          <textarea
            id="online-compiler-code"
            data-testid="online-compiler-editor"
            value={code}
            onChange={(event) => updateCode(event.target.value)}
            onKeyDown={handleEditorKeyDown}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            wrap="off"
            aria-label={`${definition.label} source code`}
            className="min-h-[16rem] w-full resize-y overflow-x-auto rounded-[10px] border border-line bg-soft p-3 font-mono text-sm leading-relaxed outline-none transition-colors focus:border-accent"
          />
        </div>

        <div className="mt-3">
          <button
            type="button"
            data-testid="online-compiler-stdin-toggle"
            aria-expanded={stdinOpen}
            onClick={() => setStdinOpen((open) => !open)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md text-sm font-semibold text-muted transition-colors hover:text-accent"
          >
            {stdinOpen ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
            stdin (optional)
          </button>
          {stdinOpen ? (
            <div className="mt-2">
              <label htmlFor="online-compiler-stdin" className="mb-1.5 block text-sm font-semibold">
                Standard input
              </label>
              <textarea
                id="online-compiler-stdin"
                data-testid="online-compiler-stdin"
                value={stdin}
                onChange={(event) => setStdin(event.target.value)}
                rows={4}
                spellCheck={false}
                placeholder="Lines fed to your program's stdin when it runs…"
                className="w-full rounded-[10px] border border-line bg-soft p-3 font-mono text-xs leading-relaxed outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
              />
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            data-testid="online-compiler-run"
            onClick={() => void run()}
            disabled={phase === 'loading' || codeTooLarge}
            className={primaryButton}
          >
            <Play size={16} aria-hidden="true" /> {phase === 'loading' ? 'Running…' : 'Run'}
          </button>
          <button
            type="button"
            data-testid="online-compiler-reset"
            onClick={reset}
            disabled={resetDisabled}
            className={secondaryButton}
          >
            <RotateCcw size={15} aria-hidden="true" /> Reset
          </button>
        </div>

        {codeTooLarge ? (
          <p data-testid="online-compiler-too-large" className="mt-2 text-xs font-semibold text-danger">
            Code too large for the free runner — trim it below {MAX_CODE_LENGTH.toLocaleString('en-US')} characters to enable Run.
          </p>
        ) : null}

        {phase === 'loading' ? (
          <p
            data-testid="online-compiler-loading"
            className="mt-4 animate-pulse rounded-[10px] border border-line bg-soft px-3 py-2 text-sm text-muted"
          >
            Compiling and running your {definition.label} program on the sandbox…
          </p>
        ) : null}

        {rateLimited ? (
          <p
            role="status"
            data-testid="online-compiler-rate-limited"
            className="mt-4 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm font-semibold text-danger"
          >
            Free runner is rate limited — retry in a moment.
          </p>
        ) : null}

        {phase === 'error' && errorMessage !== '' ? (
          <p
            role="alert"
            data-testid="online-compiler-error"
            className="mt-4 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger"
          >
            {errorMessage}
          </p>
        ) : null}

        {phase === 'idle' ? (
          <div
            data-testid="online-compiler-empty"
            className="mt-5 rounded-[10px] border border-line bg-soft p-4 text-sm leading-relaxed text-muted"
          >
            <p className="font-semibold text-ink">Seven languages, one Run button</p>
            <p className="mt-1.5">
              Java, C++, C, Go, Rust, TypeScript and SQL (SQLite) each ship with a runnable starter template — pick a
              language, edit the source, optionally pipe in stdin below the editor, then press Run. Tab inserts two
              spaces and your language choice + code are kept in this browser between visits.
            </p>
            <p className="mt-2">
              Programs execute on a hosted sandbox reached through our own edge worker at{' '}
              <code className="rounded bg-surface px-1 py-0.5 font-mono text-xs">/api/compile</code> — the browser never
              calls the runner directly, and source is sent only for the duration of the run, never stored.
            </p>
          </div>
        ) : null}

        {showResult && result !== null ? (
          <div
            data-testid="online-compiler-output"
            aria-live="polite"
            className="mt-5 rounded-[10px] border border-line bg-soft p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              {chip !== null ? (
                <span
                  data-testid="online-compiler-status"
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                    chip.failed ? 'bg-[var(--danger-bg)] text-danger' : 'bg-[var(--green-bg)] text-[var(--green)]'
                  }`}
                >
                  {chip.failed ? (
                    <X size={13} strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                  )}
                  {chip.label}
                </span>
              ) : null}
              <span data-testid="online-compiler-exit-code" className="text-xs font-semibold text-muted">
                Exit code {result.code}
              </span>
              {elapsedMs !== null ? (
                <span data-testid="online-compiler-elapsed" className="text-xs tabular-nums text-muted">
                  {formatElapsed(elapsedMs)}
                </span>
              ) : null}
            </div>

            {result.compileOutput !== undefined && result.compileOutput !== '' ? (
              <section className="mt-3">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">Compile output</p>
                <pre
                  data-testid="online-compiler-compile-output"
                  className="mt-1.5 max-h-60 overflow-auto whitespace-pre-wrap break-words rounded-[10px] border border-line bg-surface p-3 font-mono text-xs leading-relaxed text-muted"
                >{result.compileOutput}</pre>
              </section>
            ) : null}

            <section className="mt-3">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">stdout</p>
              <pre
                data-testid="online-compiler-stdout"
                className={`mt-1.5 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-[10px] border border-line bg-surface p-3 font-mono text-xs leading-relaxed ${
                  result.stdout === '' ? 'text-muted' : 'text-ink'
                }`}
              >{result.stdout === '' ? '(no stdout)' : result.stdout}</pre>
            </section>

            <section className="mt-3">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">stderr</p>
              <pre
                data-testid="online-compiler-stderr"
                className={`mt-1.5 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-[10px] border border-line bg-surface p-3 font-mono text-xs leading-relaxed ${
                  result.stderr === '' ? 'text-muted' : 'text-danger'
                }`}
              >{result.stderr === '' ? '(no stderr)' : result.stderr}</pre>
            </section>
          </div>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
