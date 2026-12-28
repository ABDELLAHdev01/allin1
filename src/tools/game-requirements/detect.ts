/**
 * 100% local hardware detection — no network calls of any kind.
 * Every browser API is guarded: anything unavailable degrades to `null`/`'Unknown GPU'`.
 */

export interface DetectedSpecs {
  /** Logical CPU threads (navigator.hardwareConcurrency), null when unavailable. */
  threads: number | null
  /** GB of RAM (navigator.deviceMemory), null when unsupported (Firefox/Safari). */
  ramGB: number | null
  /** Human-readable GPU/renderer string, 'Unknown GPU' when detection fails. */
  gpuString: string
  /** Coarse 1–10 GPU tier estimated from the renderer string, null when unknown. */
  gpuTier: number | null
  /** Screen resolution as "width × height". */
  screen: string
  isMobile: boolean
}

function detectThreads(): number | null {
  try {
    const threads = navigator.hardwareConcurrency
    return typeof threads === 'number' && Number.isFinite(threads) && threads > 0 ? threads : null
  } catch {
    return null
  }
}

function detectRamGB(): number | null {
  try {
    // Chrome/Edge only; capped by the browser at 8 GB.
    const ram = (navigator as Navigator & { deviceMemory?: number }).deviceMemory
    return typeof ram === 'number' && Number.isFinite(ram) && ram > 0 ? ram : null
  } catch {
    return null
  }
}

function detectGpu(): { label: string; tier: number | null } {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    if (context === null) return { label: 'Unknown GPU', tier: null }
    const extension: unknown = context.getExtension('WEBGL_debug_renderer_info')
    if (
      extension === null ||
      typeof extension !== 'object' ||
      !('UNMASKED_VENDOR_WEBGL' in extension) ||
      !('UNMASKED_RENDERER_WEBGL' in extension)
    ) {
      return { label: 'Unknown GPU', tier: null }
    }
    const constants = extension as { UNMASKED_VENDOR_WEBGL: number; UNMASKED_RENDERER_WEBGL: number }
    const renderer = String(context.getParameter(constants.UNMASKED_RENDERER_WEBGL) ?? '').trim()
    const vendor = String(context.getParameter(constants.UNMASKED_VENDOR_WEBGL) ?? '').trim()
    const best = renderer !== '' ? renderer : vendor
    if (best === '') return { label: 'Unknown GPU', tier: null }
    // Unwrap vendor/renderer into one readable string, skipping duplicates.
    return vendor !== '' && vendor !== renderer ? { label: `${renderer} (${vendor})`, tier: estimateGpuTier(renderer) } : { label: renderer, tier: estimateGpuTier(renderer) }
  } catch {
    return { label: 'Unknown GPU', tier: null }
  }
}

/** Rough 1 (integrated/ancient) – 10 (flagship) tier guessed from the renderer string. */
export function estimateGpuTier(renderer: string): number | null {
  const gpu = renderer.toLowerCase()
  if (gpu === '' || gpu.includes('unknown') || gpu.includes('swiftshader') || gpu.includes('basic render')) return null
  if (gpu.includes('apple')) {
    if (gpu.includes('m3') || gpu.includes('m4')) return 8
    if (gpu.includes('m1') || gpu.includes('m2')) return 7
    return 3
  }
  if (gpu.includes('nvidia') || gpu.includes('geforce') || gpu.includes('rtx') || gpu.includes('gtx')) {
    if (gpu.includes('rtx 50')) return 10
    if (gpu.includes('rtx 40')) return 9
    if (gpu.includes('rtx 30')) return 8
    if (gpu.includes('rtx 20') || gpu.includes('gtx 16')) return 7
    if (gpu.includes('gtx 10')) return 6
    if (gpu.includes('gtx 9')) return 5
    return 3
  }
  if (gpu.includes('radeon') || gpu.includes('amd') || gpu.includes('rx ')) {
    if (/rx\s*9\d{3}/.test(gpu)) return 9
    if (/rx\s*7\d{3}/.test(gpu)) return 8
    if (/rx\s*6\d{3}/.test(gpu)) return 7
    if (/rx\s*5\d{3}/.test(gpu)) return 6
    if (/rx\s*\d{3}/.test(gpu) || gpu.includes('vega')) return 5
    return 3
  }
  if (gpu.includes('arc')) return 6
  if (gpu.includes('intel') || gpu.includes('uhd') || gpu.includes('iris')) return 1
  return 2
}

function detectScreen(): string {
  try {
    return `${window.screen.width} × ${window.screen.height}`
  } catch {
    return 'Unknown'
  }
}

function detectIsMobile(): boolean {
  try {
    const touch = navigator.maxTouchPoints > 1 || 'ontouchstart' in window
    const uaMobile = /android|iphone|ipad|ipod|mobile|silk|kindle/i.test(navigator.userAgent)
    return touch && uaMobile
  } catch {
    return false
  }
}

export function detectSpecs(): DetectedSpecs {
  const gpu = detectGpu()
  return {
    threads: detectThreads(),
    ramGB: detectRamGB(),
    gpuString: gpu.label,
    gpuTier: gpu.tier,
    screen: detectScreen(),
    isMobile: detectIsMobile(),
  }
}
