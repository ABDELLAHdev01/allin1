import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Activity, ArrowDownToLine, ArrowUpFromLine, Play, Square, Timer } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton } from '../../components/Layout'
import { formatBytes } from '../../lib/files'

type Stage = 'latency' | 'download' | 'upload'
type Phase = 'idle' | 'running' | 'done' | 'cancelled' | 'error'

const MIB = 1_048_576
/** Download ladder: each rung streams this many bytes, stopping early once a
 * rung runs long enough (~1.5 s) to yield a stable measurement. */
const DOWNLOAD_LADDER_MIB = [4, 16, 48]
const UPLOAD_MIB = 8
const PING_SAMPLES = 6 // first sample is discarded as connection warm-up
const EARLY_STOP_MS = 1500

const STAGE_LABEL: Record<Stage, string> = {
  latency: 'Measuring latency…',
  download: 'Testing download speed…',
  upload: 'Testing upload speed…',
}

interface Results {
  pingMs: number
  jitterMs: number
  downloadMbps: number
  uploadMbps: number
  bytesUsed: number
}

async function measureLatency(signal: AbortSignal): Promise<{ ping: number; jitter: number }> {
  const samples: number[] = []
  for (let index = 0; index < PING_SAMPLES; index += 1) {
    const started = performance.now()
    // no-store + nonce keeps every probe an actual round trip
    await fetch(`/api/speed/ping?nonce=${Date.now()}-${index}`, { cache: 'no-store', signal })
    const elapsed = performance.now() - started
    if (index > 0) samples.push(elapsed) // discard the first probe (DNS/TLS warm-up)
  }
  let jitterSum = 0
  for (let index = 1; index < samples.length; index += 1) {
    jitterSum += Math.abs(samples[index] - samples[index - 1])
  }
  const ping = samples.reduce((sum, value) => sum + value, 0) / samples.length
  const jitter = samples.length > 1 ? jitterSum / (samples.length - 1) : 0
  return { ping, jitter }
}

interface Throughput {
  mbps: number
  bytes: number
}

async function measureDownload(
  signal: AbortSignal,
  onProgress: (mbps: number) => void,
): Promise<Throughput> {
  let best = 0
  let bytesTotal = 0
  for (const sizeMiB of DOWNLOAD_LADDER_MIB) {
    const started = performance.now()
    const response = await fetch(`/api/speed/down?bytes=${sizeMiB * MIB}&nonce=${Math.random()}`, {
      cache: 'no-store',
      signal,
    })
    if (!response.ok) throw new Error('The download endpoint rejected the test request.')
    const reader = response.body?.getReader()
    if (reader === undefined) throw new Error('Streaming is not supported in this browser.')
    let bytes = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (value !== undefined) {
        bytes += value.byteLength
        const seconds = (performance.now() - started) / 1000
        if (seconds > 0.25) onProgress((bytes * 8) / seconds / 1_000_000)
      }
      if (done) break
    }
    const seconds = (performance.now() - started) / 1000
    bytesTotal += bytes
    best = Math.max(best, (bytes * 8) / seconds / 1_000_000)
    if (seconds * 1000 >= EARLY_STOP_MS) break
  }
  return { mbps: best, bytes: bytesTotal }
}

async function measureUpload(
  signal: AbortSignal,
  onProgress: (mbps: number) => void,
): Promise<Throughput> {
  const payload = new Blob([new Uint8Array(UPLOAD_MIB * MIB)])
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const started = performance.now()
    xhr.upload.onprogress = (event) => {
      const seconds = (performance.now() - started) / 1000
      if (seconds > 0.25) onProgress((event.loaded * 8) / seconds / 1_000_000)
    }
    xhr.onload = () => resolve({ mbps: (payload.size * 8) / ((performance.now() - started) / 1000) / 1_000_000, bytes: payload.size })
    xhr.onerror = () => reject(new Error('Upload test failed — the edge endpoint was unreachable.'))
    xhr.onabort = () => reject(new DOMException('Upload aborted.', 'AbortError'))
    signal.addEventListener(
      'abort',
      () => {
        xhr.abort()
      },
      { once: true },
    )
    xhr.open('POST', '/api/speed/up')
    xhr.send(payload)
  })
}

export default function SpeedTestPage() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [stage, setStage] = useState<Stage | null>(null)
  const [live, setLive] = useState<number | null>(null)
  const [results, setResults] = useState<Results | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => () => controllerRef.current?.abort(), [])

  async function run() {
    const controller = new AbortController()
    controllerRef.current = controller
    setPhase('running')
    setStage('latency')
    setLive(null)
    setResults(null)
    setErrorMessage('')
    try {
      const latency = await measureLatency(controller.signal)
      setStage('download')
      const down = await measureDownload(controller.signal, (mbps) => setLive(mbps))
      setStage('upload')
      const up = await measureUpload(controller.signal, (mbps) => setLive(mbps))
      setResults({
        pingMs: latency.ping,
        jitterMs: latency.jitter,
        downloadMbps: down.mbps,
        uploadMbps: up.mbps,
        bytesUsed: down.bytes + up.bytes,
      })
      setPhase('done')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') setPhase('cancelled')
      else {
        setErrorMessage(error instanceof Error ? error.message : 'The test failed — try again.')
        setPhase('error')
      }
    } finally {
      controllerRef.current = null
      setStage(null)
      setLive(null)
    }
  }

  function cancel() {
    controllerRef.current?.abort()
  }

  const running = phase === 'running'
  const shownDownload = phase === 'running' && stage === 'download' ? live : results?.downloadMbps ?? null
  const shownUpload = phase === 'running' && stage === 'upload' ? live : results?.uploadMbps ?? null
  const expectedUse = DOWNLOAD_LADDER_MIB.reduce((sum, mib) => sum + mib, 0) * MIB + UPLOAD_MIB * MIB

  return (
    <ToolLayout slug="speed-test" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <div className="flex flex-wrap gap-3">
          {running ? (
            <button type="button" onClick={cancel} className={primaryButton}>
              <Square size={15} aria-hidden="true" /> Cancel
            </button>
          ) : (
            <button type="button" onClick={() => void run()} className={primaryButton}>
              <Play size={16} aria-hidden="true" /> {phase === 'idle' ? 'Start test' : 'Run again'}
            </button>
          )}
        </div>

        {phase === 'running' && stage !== null ? (
          <div className="mt-4" aria-live="polite">
            <p className="text-sm font-semibold">{STAGE_LABEL[stage]}</p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-soft">
              <div className="h-full w-full animate-pulse rounded-full bg-accent/60" />
            </div>
            {live !== null ? (
              <p className="mt-2 font-mono text-2xl font-extrabold tabular-nums text-accent">{live.toFixed(1)} Mbps</p>
            ) : null}
          </div>
        ) : null}

        {phase === 'cancelled' ? (
          <p className="mt-4 rounded-[10px] border border-line bg-soft px-3 py-2 text-sm text-muted">
            Test cancelled — no results recorded.
          </p>
        ) : null}
        {phase === 'error' && errorMessage !== '' ? (
          <p role="alert" className="mt-4 rounded-[10px] border border-danger bg-[var(--danger-bg)] px-3 py-2 text-sm text-danger">
            {errorMessage}
          </p>
        ) : null}

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard icon={<ArrowDownToLine size={16} aria-hidden="true" />} label="Download" value={shownDownload} unit="Mbps" />
          <StatCard icon={<ArrowUpFromLine size={16} aria-hidden="true" />} label="Upload" value={shownUpload} unit="Mbps" />
          <StatCard icon={<Timer size={16} aria-hidden="true" />} label="Ping" value={results?.pingMs ?? null} unit="ms" />
          <StatCard icon={<Activity size={16} aria-hidden="true" />} label="Jitter" value={results?.jitterMs ?? null} unit="ms" />
        </div>

        <p className="mt-3 text-xs text-muted">
          {results !== null
            ? `Data used: ${formatBytes(results.bytesUsed)}.`
            : `A full run transfers roughly ${formatBytes(expectedUse)} of data — it counts against your data plan.`}
        </p>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}

function StatCard({ icon, label, value, unit }: { icon: ReactNode; label: string; value: number | null; unit: string }) {
  return (
    <div className="rounded-[12px] border border-line bg-soft px-3 py-3.5 text-center">
      <p className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted">
        {icon} {label}
      </p>
      <p className="mt-1.5 text-2xl font-extrabold tabular-nums">
        {value === null ? '—' : value.toFixed(1)}
        {value !== null ? <span className="ml-1 text-xs font-semibold text-muted">{unit}</span> : null}
      </p>
    </div>
  )
}
