import { useEffect, useState } from 'react'
import { Check, Cpu, MemoryStick, Monitor, RotateCcw, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { secondaryButton } from '../../components/Layout'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { detectSpecs } from './detect'
import type { DetectedSpecs } from './detect'
import { GAME_SPECS, GPU_TIER_LABELS } from './specs'
import type { GameSpecs } from './specs'

interface SpecCheck {
  key: 'cpu' | 'ram' | 'gpu'
  icon: LucideIcon
  label: string
  yours: string
  minText: string
  recText: string
  /** null = the value could not be detected in this browser. */
  minOk: boolean | null
  recOk: boolean | null
}

type Verdict = 'ready' | 'minimum' | 'below' | 'unknown'

const VERDICT_LABEL: Record<Verdict, string> = {
  ready: 'Ready',
  minimum: 'Minimum only',
  below: 'Below minimum',
  unknown: 'Needs more info',
}

const VERDICT_STYLE: Record<Verdict, string> = {
  ready: 'border-transparent bg-[var(--green-bg)] text-[var(--green)]',
  minimum: 'border-line bg-[var(--tint)] text-accent',
  below: 'border-danger bg-[var(--danger-bg)] text-danger',
  unknown: 'border-line bg-soft text-muted',
}

function buildChecks(specs: DetectedSpecs, game: GameSpecs): SpecCheck[] {
  const cpu = { detected: specs.threads, min: game.min.cpuThreads, rec: game.rec.cpuThreads }
  const ram = { detected: specs.ramGB, min: game.min.ramGB, rec: game.rec.ramGB }
  const gpu = { detected: specs.gpuTier, min: game.min.gpuTier, rec: game.rec.gpuTier }
  const rows: Array<{
    key: SpecCheck['key']
    icon: LucideIcon
    label: string
    yours: string
    min: number
    rec: number
    detected: number | null
    minText: string
    recText: string
  }> = [
    {
      key: 'cpu',
      icon: Cpu,
      label: 'CPU threads',
      yours: specs.threads !== null ? `${specs.threads} threads` : 'Unknown',
      min: cpu.min,
      rec: cpu.rec,
      detected: cpu.detected,
      minText: `${cpu.min}+ threads`,
      recText: `${cpu.rec}+ threads`,
    },
    {
      key: 'ram',
      icon: MemoryStick,
      label: 'Memory',
      yours: specs.ramGB !== null ? `${specs.ramGB} GB` : 'Unknown',
      min: ram.min,
      rec: ram.rec,
      detected: ram.detected,
      minText: `${ram.min} GB`,
      recText: `${ram.rec} GB`,
    },
    {
      key: 'gpu',
      icon: Monitor,
      label: 'GPU class',
      yours: specs.gpuTier !== null ? `${specs.gpuString} · tier ${specs.gpuTier}/10` : specs.gpuString,
      min: gpu.min,
      rec: gpu.rec,
      detected: gpu.detected,
      minText: `${game.min.gpuLabel} (tier ${gpu.min}/10)`,
      recText: `${game.rec.gpuLabel} (tier ${gpu.rec}/10)`,
    },
  ]
  return rows.map((row) => ({
    key: row.key,
    icon: row.icon,
    label: row.label,
    yours: row.yours,
    minText: row.minText,
    recText: row.recText,
    minOk: row.detected !== null ? row.detected >= row.min : null,
    recOk: row.detected !== null ? row.detected >= row.rec : null,
  }))
}

function SpecChip({ state }: { state: boolean | null }) {
  if (state === null) {
    return <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-[11px] font-bold text-muted">Unknown</span>
  }
  return state ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--green-bg)] px-2 py-0.5 text-[11px] font-bold text-[var(--green)]">
      <Check size={11} aria-hidden="true" /> OK
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--danger-bg)] px-2 py-0.5 text-[11px] font-bold text-danger">LOW</span>
  )
}

export default function GameRequirementsPage() {
  const [specs, setSpecs] = useState<DetectedSpecs | null>(null)
  const [filter, setFilter] = useState('')
  const [selectedTitle, setSelectedTitle] = useState(GAME_SPECS[0]?.title ?? '')

  useEffect(() => {
    setSpecs(detectSpecs())
  }, [])

  const trimmedFilter = filter.trim().toLowerCase()
  const visibleGames = GAME_SPECS.filter((game) => game.title.toLowerCase().includes(trimmedFilter))
  const selected = GAME_SPECS.find((game) => game.title === selectedTitle) ?? GAME_SPECS[0]
  const checks = specs !== null && selected !== undefined ? buildChecks(specs, selected) : []
  const known = checks.filter((check) => check.minOk !== null)
  const belowMin = known.some((check) => check.minOk === false)
  const allRecOk = known.length > 0 && known.every((check) => check.recOk !== false)
  const verdict: Verdict = known.length === 0 ? 'unknown' : belowMin ? 'below' : allRecOk ? 'ready' : 'minimum'

  return (
    <ToolLayout slug="game-requirements">
      <div className={toolPanel}>
        {specs === null ? (
          <p
            className="animate-pulse rounded-[10px] border border-line bg-soft px-3 py-2 text-sm text-muted"
            data-testid="game-requirements-detecting"
          >
            Detecting your hardware…
          </p>
        ) : (
          <section className="rounded-[12px] border border-line bg-soft p-4" data-testid="game-requirements-specs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted">Your system (detected on-device)</h2>
              <button
                type="button"
                onClick={() => setSpecs(detectSpecs())}
                className={secondaryButton}
                data-testid="game-requirements-redetect"
              >
                <RotateCcw size={14} aria-hidden="true" /> Re-detect
              </button>
            </div>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="flex items-center gap-1.5 text-xs text-muted">
                  <Cpu size={13} aria-hidden="true" /> CPU threads
                </dt>
                <dd className="mt-0.5 font-bold text-ink">{specs.threads !== null ? specs.threads : 'Unknown'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">RAM (browser-reported)</dt>
                <dd className="mt-0.5 font-bold text-ink">{specs.ramGB !== null ? `${specs.ramGB} GB` : 'Unknown'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">GPU</dt>
                <dd className="mt-0.5 break-words font-bold text-ink">
                  {specs.gpuString}
                  {specs.gpuTier !== null ? (
                    <span className="ml-1.5 text-xs font-semibold text-muted">
                      · tier {specs.gpuTier}/10 — {GPU_TIER_LABELS[specs.gpuTier] ?? `Tier ${specs.gpuTier}`}
                    </span>
                  ) : null}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Screen</dt>
                <dd className="mt-0.5 font-bold text-ink">{specs.screen}</dd>
              </div>
            </dl>
            {specs.isMobile ? (
              <p className="mt-3 text-xs text-muted">This looks like a mobile device — the requirements below describe desktop PCs.</p>
            ) : null}
          </section>
        )}

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
          <div data-testid="game-requirements-game">
            <label className="block">
              <span className="sr-only">Filter games</span>
              <input
                type="text"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                placeholder="Filter games…"
                spellCheck={false}
                autoComplete="off"
                className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-accent"
              />
            </label>
            {visibleGames.length === 0 ? (
              <p className="mt-2 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm text-muted">
                No games match “{filter.trim()}”.
              </p>
            ) : (
              <ul className="mt-2 max-h-72 space-y-1 overflow-y-auto rounded-[10px] border border-line bg-soft p-1">
                {visibleGames.map((game) => {
                  const active = game.title === selectedTitle
                  return (
                    <li key={game.title}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedTitle(game.title)}
                        className={`min-h-10 w-full rounded-[8px] px-3 py-2 text-left text-sm font-semibold transition-colors ${
                          active ? 'bg-surface text-accent shadow-sm ring-1 ring-line' : 'text-muted hover:text-ink'
                        }`}
                      >
                        {game.title}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          {selected !== undefined ? (
            <section className="rounded-[12px] border border-line p-4" aria-label={`Verdict for ${selected.title}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-ink">Can you run {selected.title}?</h2>
                <span
                  data-testid="game-requirements-verdict"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold ${VERDICT_STYLE[verdict]}`}
                >
                  {verdict === 'ready' ? <Check size={14} aria-hidden="true" /> : null}
                  {verdict === 'below' ? <TriangleAlert size={14} aria-hidden="true" /> : null}
                  {VERDICT_LABEL[verdict]}
                </span>
              </div>
              <ul className="mt-3 space-y-2">
                {checks.map((check) => (
                  <li key={check.key} className="rounded-[10px] border border-line bg-soft px-3 py-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                        <check.icon size={14} aria-hidden="true" /> {check.label}
                      </span>
                      <SpecChip state={check.minOk} />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      Yours: {check.yours} · min {check.minText} · rec {check.recText}
                      {check.recOk === false ? ' · below recommended' : ''}
                    </p>
                  </li>
                ))}
              </ul>
              {specs !== null && specs.gpuTier === null ? (
                <p
                  className="mt-3 rounded-[10px] border border-line bg-soft px-3 py-2 text-xs leading-relaxed text-muted"
                  data-testid="game-requirements-gpu-note"
                >
                  Your GPU could not be detected (blocked or unsupported by the browser), so this verdict is based on CPU
                  and RAM only — compare the listed GPU classes yourself.
                </p>
              ) : null}
            </section>
          ) : null}
        </div>

        <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-muted">
          <TriangleAlert size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          Requirements are a curated offline snapshot of published minimum/recommended specs, normalised to CPU threads,
          RAM and a 1–10 GPU tier. This is a guide, not a benchmark — always confirm against the official requirements
          page for the game before buying. Everything runs locally in your browser; nothing is uploaded.
        </p>
      </div>
    </ToolLayout>
  )
}
