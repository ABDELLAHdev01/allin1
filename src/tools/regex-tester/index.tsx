import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Trash2 } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { secondaryButton } from '../../components/Layout'

type FlagKey = 'g' | 'i' | 'm' | 's' | 'u'
type FlagState = Record<FlagKey, boolean>

const FLAG_ROWS: { flag: FlagKey; label: string }[] = [
  { flag: 'g', label: 'Global (g)' },
  { flag: 'i', label: 'Ignore case (i)' },
  { flag: 'm', label: 'Multiline (m)' },
  { flag: 's', label: 'Dotall (s)' },
  { flag: 'u', label: 'Unicode (u)' },
]

const DEFAULT_FLAGS: FlagState = { g: true, i: false, m: false, s: false, u: false }

const MATCH_LIMIT = 500

const PATTERN_PLACEHOLDER = '\\b\\w+@\\w+\\.\\w+\\b'

interface MatchInfo {
  index: number
  text: string
  groups: (string | undefined)[]
}

type RegexRun =
  | { kind: 'idle' }
  | { kind: 'invalid'; message: string }
  | { kind: 'done'; matches: MatchInfo[]; capped: boolean }

function flagsToString(flags: FlagState): string {
  return (flags.g ? 'g' : '') + (flags.i ? 'i' : '') + (flags.m ? 'm' : '') + (flags.s ? 's' : '') + (flags.u ? 'u' : '')
}

function runRegex(pattern: string, testString: string, flags: FlagState): RegexRun {
  let regex: RegExp
  try {
    regex = new RegExp(pattern, flagsToString(flags))
  } catch (error) {
    return { kind: 'invalid', message: error instanceof Error ? error.message : String(error) }
  }
  const matches: MatchInfo[] = []
  let capped = false
  if (flags.g) {
    regex.lastIndex = 0
    for (;;) {
      const found = regex.exec(testString)
      if (found === null) break
      if (matches.length === MATCH_LIMIT) {
        capped = true
        break
      }
      matches.push({ index: found.index, text: found[0], groups: found.slice(1) })
      if (found[0] === '') regex.lastIndex += 1
    }
  } else {
    const found = regex.exec(testString)
    if (found !== null) matches.push({ index: found.index, text: found[0], groups: found.slice(1) })
  }
  return { kind: 'done', matches, capped }
}

/** Plain-text slices plus <mark> elements — no dangerouslySetInnerHTML. */
function buildHighlights(testString: string, matches: MatchInfo[]): ReactNode[] {
  const nodes: ReactNode[] = []
  let cursor = 0
  matches.forEach((match, index) => {
    if (match.index > cursor) {
      nodes.push(<span key={`text-${index}`}>{testString.slice(cursor, match.index)}</span>)
    }
    nodes.push(
      <mark key={`mark-${index}`} className="rounded px-0.5 bg-tint text-accent">
        {testString.slice(match.index, match.index + match.text.length)}
      </mark>,
    )
    cursor = match.index + match.text.length
  })
  if (cursor < testString.length) {
    nodes.push(<span key="text-tail">{testString.slice(cursor)}</span>)
  }
  return nodes
}

export default function RegexTesterPage() {
  const [pattern, setPattern] = useState('')
  const [testString, setTestString] = useState('')
  const [flags, setFlags] = useState<FlagState>(DEFAULT_FLAGS)

  const run = useMemo<RegexRun>(() => runRegex(pattern, testString, flags), [pattern, testString, flags])

  function toggleFlag(flag: FlagKey) {
    setFlags((previous) => {
      const next: FlagState = { ...previous }
      next[flag] = !previous[flag]
      return next
    })
  }

  function clearAll() {
    setPattern('')
    setTestString('')
    setFlags(DEFAULT_FLAGS)
  }

  return (
    <ToolLayout slug="regex-tester" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[240px] flex-1 [&_input]:font-mono">
            <TextField label="Pattern" value={pattern} onChange={setPattern} placeholder={PATTERN_PLACEHOLDER} />
          </div>
          <button
            type="button"
            onClick={clearAll}
            disabled={pattern === '' && testString === ''}
            className={`${secondaryButton} text-danger hover:!border-danger hover:!text-danger`}
          >
            <Trash2 size={15} aria-hidden="true" /> Clear
          </button>
        </div>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Test string</span>
          <textarea
            aria-label="Test string"
            value={testString}
            onChange={(event) => setTestString(event.target.value)}
            rows={6}
            spellCheck={false}
            placeholder="Paste the text you want to match against…"
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 font-mono text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          {FLAG_ROWS.map((row) => (
            <label key={row.flag} className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={flags[row.flag]}
                onChange={() => toggleFlag(row.flag)}
                className="size-4 accent-[#454bd6]"
              />
              {row.label}
            </label>
          ))}
        </div>

        <div data-result aria-live="polite" className="mt-4 rounded-[10px] border border-line bg-soft p-4">
          {run.kind === 'idle' ? (
            <p className="text-sm text-muted">Enter a pattern to test</p>
          ) : run.kind === 'invalid' ? (
            <p role="alert" className="text-sm font-semibold text-danger">
              Invalid regular expression: {run.message}
            </p>
          ) : run.matches.length === 0 ? (
            <p className="text-sm text-muted">No matches</p>
          ) : (
            <>
              <p className="text-sm font-semibold text-ink">
                {run.matches.length} {run.matches.length === 1 ? 'match' : 'matches'} found
              </p>
              {run.capped ? <p className="mt-1 text-xs text-muted">Showing the first 500 matches.</p> : null}
            </>
          )}
        </div>

        {run.kind === 'done' ? (
          <section aria-label="Highlighted matches">
            <p className="mt-4 text-xs font-bold text-muted">Highlighted test string</p>
            <div className="mt-1.5 whitespace-pre-wrap break-words rounded-[10px] border border-line bg-soft p-3 font-mono text-sm leading-relaxed text-ink">
              {buildHighlights(testString, run.matches)}
            </div>
          </section>
        ) : null}

        {run.kind === 'done' && run.matches.length > 0 ? (
          <section aria-label="Match list" className="mt-3 space-y-2">
            {run.matches.map((match, index) => (
              <div key={`match-${index}`} className="rounded-[10px] border border-line bg-soft p-3 text-sm">
                <p className="break-words text-ink">
                  Match {index + 1} at index {match.index} — <span className="font-mono">{match.text}</span>
                </p>
                {match.groups.length > 0 ? (
                  <div className="mt-2 space-y-1">
                    {match.groups.map((group, groupIndex) => (
                      <p key={`match-${index}-group-${groupIndex}`} className="break-words font-mono text-xs text-ink">
                        <span className="text-muted">${groupIndex + 1}</span>{' '}
                        {group === undefined ? '(not captured)' : group}
                      </p>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </section>
        ) : null}
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}
