/**
 * allin1place.app edge worker — stateless Cloudflare Worker backing the
 * network/lookup tools:
 *
 *   GET  /api/speed/ping   — latency probe
 *   GET  /api/speed/down   — streamed zero payload (configurable size/cap)
 *   POST /api/speed/up     — upload sink reporting received bytes/timing
 *   GET  /api/dns          — DNS record lookup via DNS-over-HTTPS JSON
 *   GET  /api/rdap         — domain registration lookup via RDAP (rdap.org)
 *   GET  /api/http-status  — safe status check with redirect chain summary
 *   GET  /api/username     — handle availability on public profile endpoints
 *   GET  /api/wallpapers   — SFW wallpaper search via Wallhaven API v1 (purity=100)
 *
 * All /api/speed/* responses carry `Cache-Control: no-store`. The worker is
 * stateless: nothing is logged, persisted or analysed.
 */

export interface Env {}

/** Speed routes are never cacheable; lookups may ride the edge briefly. */
const NO_STORE = 'no-store'
const LOOKUP_CACHE = 'public, max-age=60'

// The worker is attached to allin1place.app/api/* (same-origin). Cross-origin reads
// are only granted to these known origins; everyone else gets no CORS headers.
const ALLOWED_ORIGINS = new Set([
  'https://allin1place.app',
  'https://www.allin1place.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
])

const USER_AGENT = 'allin1place.app (+https://allin1place.app)'
const UPSTREAM_TIMEOUT = 8_000
const STATUS_TIMEOUT = 10_000
const MAX_REDIRECTS = 10
const MAX_UPLOAD_BYTES = 100_000_000
const DEFAULT_DOWN_BYTES = 25_000_000
const MAX_DOWN_BYTES = 100_000_000
const CHUNK_SIZE = 65_536

// ---------------------------------------------------------------------------
// Shared response helpers (CORS + cache policy live in one place)
// ---------------------------------------------------------------------------

function baseHeaders(origin: string, cacheControl: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  }
  if (origin !== '') {
    headers['Access-Control-Allow-Origin'] = origin
    headers['Access-Control-Allow-Headers'] = 'Content-Type'
    headers.Vary = 'Origin'
  }
  return headers
}

function json(data: unknown, origin: string, status: number, cacheControl: string): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...baseHeaders(origin, cacheControl), 'Content-Type': 'application/json; charset=utf-8' },
  })
}

function fail(origin: string, status: number, message: string): Response {
  return json({ error: message }, origin, status, NO_STORE)
}

function preflight(request: Request): Response {
  const origin = request.headers.get('Origin') ?? ''
  const allowed = origin !== '' && ALLOWED_ORIGINS.has(origin) ? origin : ''
  return new Response(null, {
    status: 204,
    headers: {
      ...baseHeaders(allowed, NO_STORE),
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Max-Age': '86400',
    },
  })
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

export default {
  async fetch(request: Request, _env: Env, _ctx: ExecutionContext): Promise<Response> {
    // Same-origin requests (no Origin header) or allow-listed origins get CORS
    // headers; anything else is served without them so browsers cannot read it.
    const rawOrigin = request.headers.get('Origin') ?? ''
    const origin = rawOrigin !== '' && ALLOWED_ORIGINS.has(rawOrigin) ? rawOrigin : ''
    try {
      if (request.method === 'OPTIONS') return preflight(request)
      const url = new URL(request.url)
      switch (url.pathname) {
        case '/api/speed/ping':
          return methodGuard(request, origin) ?? json({ t: Date.now() }, origin, 200, NO_STORE)
        case '/api/speed/down':
          return methodGuard(request, origin) ?? speedDown(url, origin)
        case '/api/speed/up':
          if (request.method !== 'POST') return fail(origin, 405, 'Method not allowed — use POST.')
          return speedUp(request, origin)
        case '/api/dns':
          return methodGuard(request, origin) ?? dnsLookup(url, origin)
        case '/api/rdap':
          return methodGuard(request, origin) ?? rdapLookup(url, origin)
        case '/api/http-status':
          return methodGuard(request, origin) ?? httpStatusLookup(url, origin)
        case '/api/username':
          return methodGuard(request, origin) ?? usernameCheck(url, origin)
        case '/api/wallpapers':
          return methodGuard(request, origin) ?? wallpaperSearch(url, origin)
        default:
          return fail(origin, 404, 'Not found — this worker only serves /api/* routes.')
      }
    } catch {
      return fail(origin, 500, 'Unexpected edge error — please try again.')
    }
  },
} satisfies ExportedHandler<Env>

function methodGuard(request: Request, origin: string): Response | null {
  if (request.method === 'GET' || request.method === 'HEAD') return null
  return fail(origin, 405, 'Method not allowed for this endpoint.')
}

// ---------------------------------------------------------------------------
// Speed test — every response in this section is Cache-Control: no-store
// ---------------------------------------------------------------------------

function speedDown(url: URL, origin: string): Response {
  const requested = Number(url.searchParams.get('bytes'))
  const fallback = Number.isFinite(requested) ? Math.floor(requested) : DEFAULT_DOWN_BYTES
  const bytes = Math.min(Math.max(fallback, 1), MAX_DOWN_BYTES)
  const chunk = new Uint8Array(CHUNK_SIZE)
  let remaining = bytes
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (remaining <= 0) {
        controller.close()
        return
      }
      const size = Math.min(CHUNK_SIZE, remaining)
      remaining -= size
      controller.enqueue(size === CHUNK_SIZE ? chunk : chunk.subarray(0, size))
    },
  })
  return new Response(stream, {
    headers: {
      ...baseHeaders(origin, NO_STORE),
      'Content-Type': 'application/octet-stream',
      'Content-Length': String(bytes),
    },
  })
}

async function speedUp(request: Request, origin: string): Promise<Response> {
  const started = Date.now()
  let bytes = 0
  if (request.body !== null) {
    const reader = request.body.getReader()
    for (;;) {
      const { done, value } = await reader.read()
      if (value !== undefined) bytes += value.byteLength
      if (done) break
      if (bytes > MAX_UPLOAD_BYTES) {
        await reader.cancel()
        return fail(origin, 413, `Upload payload exceeds the ${MAX_UPLOAD_BYTES}-byte cap.`)
      }
    }
  }
  return json({ bytes, elapsedMs: Math.max(1, Date.now() - started) }, origin, 200, NO_STORE)
}

// ---------------------------------------------------------------------------
// Shared lookup helpers
// ---------------------------------------------------------------------------

const DOMAIN_PATTERN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/

/** "https://www.Example.com/path" → "example.com"; null when not a domain. */
function normalizeDomain(raw: string): string | null {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
    .replace(/[/?#].*$/, '')
    .replace(/^www\d*\./, '')
    .replace(/\.$/, '')
  return DOMAIN_PATTERN.test(cleaned) ? cleaned : null
}

/** Adds https:// when missing; rejects non-http(s) and non-browsable URLs. */
function normalizeHttpUrl(raw: string): URL | null {
  const trimmed = raw.trim()
  if (trimmed === '') return null
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const url = new URL(withScheme)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null
  } catch {
    return null
  }
}

/** Blocks loopback, link-local, private and site-local targets (SSRF guard). */
function isBlockedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    return true
  }
  if (host === '::1' || host === '::' || /^(f[cd]|fe[89ab])/.test(host)) return true
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    const [a, b] = host.split('.').map(Number)
    if (a === 0 || a === 10 || a === 127) return true
    if (a === 169 && b === 254) return true
    if (a === 100 && b >= 64 && b <= 127) return true
    if (a === 172 && b >= 16 && b <= 31) return true
    if (a === 192 && b === 168) return true
  }
  return false
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

// ---------------------------------------------------------------------------
// /api/dns — DNS record lookup via DNS-over-HTTPS JSON
// ---------------------------------------------------------------------------

const DNS_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS'] as const
type DnsType = (typeof DNS_TYPES)[number]

const DNS_TYPE_LABELS: Record<number, string> = {
  1: 'A',
  2: 'NS',
  5: 'CNAME',
  6: 'SOA',
  12: 'PTR',
  15: 'MX',
  16: 'TXT',
  28: 'AAAA',
  33: 'SRV',
  65: 'HTTPS',
}

const RCODE_LABELS: Record<number, string> = {
  0: 'NOERROR',
  1: 'FORMERR',
  2: 'SERVFAIL',
  3: 'NXDOMAIN',
  4: 'NOTIMP',
  5: 'REFUSED',
}

function dnsTypeFor(raw: string | null): DnsType | null {
  const value = (raw ?? 'A').toUpperCase()
  return (DNS_TYPES as readonly string[]).includes(value) ? (value as DnsType) : null
}

async function dnsLookup(url: URL, origin: string): Promise<Response> {
  const domain = normalizeDomain(url.searchParams.get('name') ?? '')
  if (domain === null) return fail(origin, 400, 'Enter a valid domain, e.g. example.com.')
  const recordType = dnsTypeFor(url.searchParams.get('type'))
  if (recordType === null) return fail(origin, 400, `Unsupported record type — use ${DNS_TYPES.join(', ')}.`)

  const query = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=${recordType}`
  const upstream = await fetch(query, {
    headers: { accept: 'application/dns-json' },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT),
  }).catch(() => null)
  if (upstream === null || !upstream.ok) {
    return fail(origin, 502, 'The DNS-over-HTTPS resolver could not be reached — try again shortly.')
  }

  const payload: unknown = await upstream.json()
  const statusCode = isRecord(payload) && typeof payload['Status'] === 'number' ? payload['Status'] : -1
  const answers = isRecord(payload) && Array.isArray(payload['Answer']) ? payload['Answer'].filter(isRecord) : []
  const records = answers.map((entry) => ({
    name: typeof entry['name'] === 'string' ? entry['name'] : domain,
    type: DNS_TYPE_LABELS[typeof entry['type'] === 'number' ? entry['type'] : -1] ?? 'TYPE?',
    ttl: typeof entry['TTL'] === 'number' ? entry['TTL'] : 0,
    data: typeof entry['data'] === 'string' ? entry['data'] : '',
  }))
  return json(
    { domain, type: recordType, rcode: RCODE_LABELS[statusCode] ?? 'UNKNOWN', records },
    origin,
    200,
    LOOKUP_CACHE,
  )
}

// ---------------------------------------------------------------------------
// /api/rdap — domain registration lookup via rdap.org, normalized
// ---------------------------------------------------------------------------

interface RdapSummary {
  domain: string
  status: 'registered' | 'available' | 'unknown'
  registrar: string | null
  registeredAt: string | null
  updatedAt: string | null
  expiresAt: string | null
  nameservers: string[]
  statuses: string[]
  dnssec: boolean | null
}

function rdapSummary(domain: string, status: RdapSummary['status']): RdapSummary {
  return {
    domain,
    status,
    registrar: null,
    registeredAt: null,
    updatedAt: null,
    expiresAt: null,
    nameservers: [],
    statuses: [],
    dnssec: null,
  }
}

function eventDate(record: Record<string, unknown>, action: string): string | null {
  const events = Array.isArray(record['events']) ? record['events'].filter(isRecord) : []
  for (const event of events) {
    if (event['eventAction'] === action && typeof event['eventDate'] === 'string') return event['eventDate']
  }
  return null
}

/** Extracts the registrar's human-readable "fn" field from its vCard array. */
function vcardName(entity: Record<string, unknown>): string | null {
  const vcard = entity['vcardArray']
  if (!Array.isArray(vcard) || vcard.length !== 2 || !Array.isArray(vcard[1])) return null
  for (const entry of vcard[1]) {
    if (Array.isArray(entry) && entry[0] === 'fn' && typeof entry[3] === 'string') return entry[3]
  }
  return null
}

function dnssecFlag(value: unknown): boolean | null {
  if (isRecord(value) && typeof value['delegationSigned'] === 'boolean') return value['delegationSigned']
  return null
}

async function rdapLookup(url: URL, origin: string): Promise<Response> {
  const domain = normalizeDomain(url.searchParams.get('domain') ?? '')
  if (domain === null) return fail(origin, 400, 'Enter a valid domain, e.g. example.com.')

  const upstream = await fetch(`https://rdap.org/domain/${encodeURIComponent(domain)}`, {
    headers: { accept: 'application/rdap+json, application/json', 'user-agent': USER_AGENT },
    redirect: 'follow',
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT),
  }).catch(() => null)

  if (upstream === null || upstream.status === 404) {
    // rdap.org answers 404 both for unregistered domains and for registries
    // without RDAP coverage — surfaced as "appears available" either way.
    return json(rdapSummary(domain, 'available'), origin, 200, LOOKUP_CACHE)
  }
  if (!upstream.ok) return fail(origin, 502, 'The registry RDAP service is unavailable — try again shortly.')

  const payload: unknown = await upstream.json()
  if (!isRecord(payload)) return fail(origin, 502, 'The registry returned an unexpected RDAP payload.')

  let registrar: string | null = null
  const entities = Array.isArray(payload['entities']) ? payload['entities'].filter(isRecord) : []
  for (const entity of entities) {
    if (stringArray(entity['roles']).includes('registrar')) {
      registrar = vcardName(entity)
      break
    }
  }
  const nameservers = Array.isArray(payload['nameservers']) ? payload['nameservers'].filter(isRecord) : []
  const summary = rdapSummary(domain, 'registered')
  summary.registrar = registrar
  summary.registeredAt = eventDate(payload, 'registration')
  summary.updatedAt = eventDate(payload, 'last changed')
  summary.expiresAt = eventDate(payload, 'expiration')
  summary.nameservers = nameservers
    .map((entry) => (typeof entry['ldhName'] === 'string' ? entry['ldhName'].toLowerCase() : null))
    .filter((name): name is string => name !== null)
    .sort()
  summary.statuses = stringArray(payload['status'])
  summary.dnssec = isRecord(payload['secureDNS']) ? dnssecFlag(payload['secureDNS']) : null
  return json(summary, origin, 200, LOOKUP_CACHE)
}

// ---------------------------------------------------------------------------
// /api/http-status — safe status check with redirect chain summary
// ---------------------------------------------------------------------------

const REQUEST_HEADERS = ['content-type', 'content-length', 'content-encoding', 'cache-control', 'server', 'x-powered-by', 'strict-transport-security', 'referrer-policy', 'x-frame-options']

interface HttpHop {
  url: string
  status: number
  ms: number
  location: string | null
}

async function httpStatusLookup(url: URL, origin: string): Promise<Response> {
  const target = normalizeHttpUrl(url.searchParams.get('url') ?? '')
  if (target === null) return fail(origin, 400, 'Enter a valid URL, e.g. https://example.com.')
  if (isBlockedHost(target.hostname)) {
    return fail(origin, 400, 'Private, loopback and site-local addresses are not allowed.')
  }

  const chain: HttpHop[] = []
  let current = target
  let method: 'HEAD' | 'GET' = 'HEAD'
  let totalMs = 0
  let final: Response | null = null

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const started = Date.now()
    const response = await fetch(current, {
      method,
      redirect: 'manual',
      signal: AbortSignal.timeout(STATUS_TIMEOUT),
      headers: { 'user-agent': USER_AGENT, accept: '*/*' },
    }).catch(() => null)
    const elapsed = Math.max(0, Date.now() - started)
    totalMs += elapsed

    if (response === null) {
      return fail(origin, 502, 'The server did not respond — it may be down, unreachable or too slow.')
    }
    // Some servers reject HEAD with 405/501 — retry the same URL once with GET.
    if ((response.status === 405 || response.status === 501) && method === 'HEAD') {
      void response.body?.cancel()
      method = 'GET'
      hop -= 1
      continue
    }
    const location = response.headers.get('location')
    chain.push({ url: current.href, status: response.status, ms: elapsed, location })
    void response.body?.cancel()

    const isRedirect = response.status >= 300 && response.status < 400 && location !== null
    if (!isRedirect) {
      final = response
      break
    }
    if (hop === MAX_REDIRECTS) return fail(origin, 508, 'The redirect chain exceeds 10 hops — giving up.')
    let next: URL
    try {
      next = new URL(location, current)
    } catch {
      return fail(origin, 502, 'The server sent an invalid redirect target.')
    }
    if (next.protocol !== 'http:' && next.protocol !== 'https:') {
      return fail(origin, 400, 'The redirect target does not use http(s).')
    }
    if (isBlockedHost(next.hostname)) {
      return fail(origin, 400, 'The redirect target is a private address — refusing to follow.')
    }
    current = next
    method = 'HEAD'
  }

  if (final === null) return fail(origin, 508, 'The redirect chain exceeds 10 hops — giving up.')

  const headers: Record<string, string> = {}
  for (const name of REQUEST_HEADERS) {
    const value = final.headers.get(name)
    if (value !== null) headers[name] = value
  }
  return json(
    {
      url: target.href,
      finalUrl: current.href,
      status: final.status,
      statusText: final.statusText === '' ? null : final.statusText,
      redirects: chain.slice(0, -1),
      totalMs: totalMs,
      headers,
    },
    origin,
    200,
    NO_STORE,
  )
}

// ---------------------------------------------------------------------------
// /api/username — handle availability on public profile endpoints
// ---------------------------------------------------------------------------

type Availability = 'available' | 'taken' | 'unknown'

interface PlatformResult {
  platform: string
  profile: string
  status: Availability
  detail: string | null
}

interface PlatformCheck {
  readonly name: string
  readonly validate: (handle: string) => boolean
  readonly profileUrl: (handle: string) => string
  readonly checkUrl: (handle: string) => string
  readonly readsBody: boolean
  readonly interpret: (status: number, body: string | null) => Availability
}

const USERNAME_PLATFORMS: PlatformCheck[] = [
  {
    name: 'GitHub',
    validate: (handle) => /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(handle),
    profileUrl: (handle) => `https://github.com/${handle}`,
    checkUrl: (handle) => `https://github.com/${handle}`,
    readsBody: false,
    interpret: (status) => (status === 200 ? 'taken' : status === 404 ? 'available' : 'unknown'),
  },
  {
    name: 'GitLab',
    validate: (handle) => /^[a-zA-Z0-9_.-]{1,255}$/.test(handle),
    profileUrl: (handle) => `https://gitlab.com/${handle}`,
    checkUrl: (handle) => `https://gitlab.com/${handle}`,
    readsBody: false,
    interpret: (status) => (status === 200 ? 'taken' : status === 404 ? 'available' : 'unknown'),
  },
  {
    name: 'Reddit',
    validate: (handle) => /^[A-Za-z0-9_-]{3,20}$/.test(handle),
    profileUrl: (handle) => `https://www.reddit.com/user/${handle}`,
    checkUrl: (handle) => `https://www.reddit.com/user/${handle}/about.json`,
    readsBody: false,
    interpret: (status) =>
      status === 200 ? 'taken' : status === 404 ? 'available' : 'unknown',
  },
  {
    name: 'Telegram',
    validate: (handle) => /^[A-Za-z][A-Za-z0-9_]{3,31}$/.test(handle),
    profileUrl: (handle) => `https://t.me/${handle}`,
    checkUrl: (handle) => `https://t.me/${handle}`,
    readsBody: true,
    interpret: (status, body) => {
      if (status !== 200 || body === null) return 'unknown'
      if (body.includes('tgme_page_title')) return 'taken'
      if (body.includes('tgme_page_none')) return 'available'
      return 'unknown'
    },
  },
  {
    name: 'Bluesky',
    validate: (handle) => /^[a-z0-9][a-z0-9-]{1,62}$/i.test(handle),
    profileUrl: (handle) => `https://bsky.app/profile/${handle.toLowerCase()}.bsky.social`,
    checkUrl: (handle) =>
      `https://bsky.social/xrpc/com.atproto.identity.resolveHandle?handle=${handle.toLowerCase()}.bsky.social`,
    readsBody: false,
    interpret: (status) => (status === 200 ? 'taken' : status === 400 || status === 404 ? 'available' : 'unknown'),
  },
]

async function checkPlatform(platform: PlatformCheck, handle: string): Promise<PlatformResult> {
  const base = { platform: platform.name, profile: platform.profileUrl(handle) }
  if (!platform.validate(handle)) {
    return { ...base, status: 'unknown', detail: 'Handle format not valid on this platform.' }
  }
  try {
    const response = await fetch(platform.checkUrl(handle), {
      headers: { 'user-agent': USER_AGENT, accept: '*/*' },
      redirect: 'follow',
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT),
    })
    const body = platform.readsBody && response.status === 200 ? await response.text() : null
    const status = platform.interpret(response.status, body)
    const detail =
      status === 'unknown'
        ? 'Inconclusive — the platform did not return a definitive answer.'
        : null
    return { ...base, status, detail }
  } catch {
    return { ...base, status: 'unknown', detail: 'Lookup timed out or was blocked.' }
  }
}

async function usernameCheck(url: URL, origin: string): Promise<Response> {
  const raw = (url.searchParams.get('username') ?? '').trim()
  if (!/^[A-Za-z0-9._-]{1,64}$/.test(raw)) {
    return fail(origin, 400, 'Enter a handle of 1-64 letters, digits, dots, dashes or underscores.')
  }
  const results = await Promise.all(USERNAME_PLATFORMS.map((platform) => checkPlatform(platform, raw)))
  return json({ username: raw, results }, origin, 200, NO_STORE)
}

// ---------------------------------------------------------------------------
// /api/wallpapers — SFW wallpaper search proxy for Wallhaven API v1.
// The upstream API sends no CORS headers, so browsers reach it through this
// same-origin edge proxy. Only allow-listed query parameters are forwarded,
// `purity=100` (SFW) is always forced, and responses cache for 5 minutes to
// stay well inside the upstream's per-IP rate limit.
// ---------------------------------------------------------------------------

const WALLPAPER_CACHE = 'public, max-age=300'
const WALLPAPER_UPSTREAM = 'https://wallhaven.cc/api/v1/search'
const WALLPAPER_RATIOS = new Set(['16x9', '16x10', '21x9', '9x16', '9x19.5', '10x16'])
const WALLPAPER_SORTS = new Set(['views', 'favorites', 'toplist', 'date_added', 'random'])
const WALLPAPER_CATEGORIES = new Set(['100', '010', '110', '111'])

interface WallpaperImage {
  id: string
  pageUrl: string
  path: string
  thumb: string
  resolution: string
  ratio: string
  tags: string[]
}

function wallpaperSearch(url: URL, origin: string): Promise<Response> {
  const ratios = (url.searchParams.get('ratios') ?? '')
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '')
  if (ratios.length === 0 || ratios.some((entry) => !WALLPAPER_RATIOS.has(entry))) {
    return Promise.resolve(fail(origin, 400, `ratios must be a comma-separated list of ${[...WALLPAPER_RATIOS].join(', ')}.`))
  }

  const atleast = url.searchParams.get('atleast') ?? ''
  if (!/^\d{3,4}x\d{3,4}$/.test(atleast)) {
    return Promise.resolve(fail(origin, 400, 'atleast must look like 1920x1080.'))
  }

  const categories = url.searchParams.get('categories') ?? '111'
  if (!WALLPAPER_CATEGORIES.has(categories)) {
    return Promise.resolve(fail(origin, 400, 'Unsupported categories filter.'))
  }

  const sorting = url.searchParams.get('sorting') ?? 'views'
  if (!WALLPAPER_SORTS.has(sorting)) {
    return Promise.resolve(fail(origin, 400, `sorting must be one of ${[...WALLPAPER_SORTS].join(', ')}.`))
  }

  const q = (url.searchParams.get('q') ?? '').trim()
  if (q.length > 100) return Promise.resolve(fail(origin, 400, 'Search query is too long.'))

  const pageRaw = Number(url.searchParams.get('page') ?? '1')
  const page = Number.isFinite(pageRaw) ? Math.min(Math.max(Math.floor(pageRaw), 1), 250) : 1

  const upstream = new URL(WALLPAPER_UPSTREAM)
  upstream.searchParams.set('purity', '100')
  upstream.searchParams.set('ratios', ratios.join(','))
  upstream.searchParams.set('atleast', atleast)
  upstream.searchParams.set('categories', categories)
  upstream.searchParams.set('sorting', sorting)
  upstream.searchParams.set('page', String(page))
  if (q !== '') upstream.searchParams.set('q', q)

  return fetch(upstream, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT),
  })
    .then(async (response) => {
      if (response.status === 429) return fail(origin, 429, 'Wallpaper search is rate-limited right now — try again in a minute.')
      if (!response.ok) return fail(origin, 502, 'The wallpaper service could not be reached — try again shortly.')
      const payload: unknown = await response.json()
      return json({ wallpapers: extractWallpapers(payload), meta: wallpaperMeta(payload) }, origin, 200, WALLPAPER_CACHE)
    })
    .catch(() => fail(origin, 502, 'The wallpaper service could not be reached — try again shortly.'))
}

function extractWallpapers(payload: unknown): WallpaperImage[] {
  const data = isRecord(payload) && Array.isArray(payload['data']) ? payload['data'].filter(isRecord) : []
  const wallpapers: WallpaperImage[] = []
  for (const entry of data) {
    const id = typeof entry['id'] === 'string' ? entry['id'] : ''
    const path = typeof entry['path'] === 'string' ? entry['path'] : ''
    const pageUrl = typeof entry['url'] === 'string' ? entry['url'] : ''
    const thumbs = isRecord(entry['thumbs']) ? entry['thumbs'] : {}
    const thumb = typeof thumbs['large'] === 'string' ? thumbs['large'] : ''
    const resolution = typeof entry['resolution'] === 'string' ? entry['resolution'] : ''
    const ratio = typeof entry['ratio'] === 'string' ? entry['ratio'] : ''
    if (id === '' || path === '' || thumb === '') continue
    const tags = Array.isArray(entry['tags'])
      ? entry['tags'].filter(isRecord).map((tag) => (typeof tag['name'] === 'string' ? tag['name'] : '')).filter((name) => name !== '')
      : []
    wallpapers.push({ id, pageUrl, path, thumb, resolution, ratio, tags })
  }
  return wallpapers
}

function wallpaperMeta(payload: unknown): { page: number; perPage: number; total: number } {
  const meta = isRecord(payload) && isRecord(payload['meta']) ? payload['meta'] : {}
  const page = typeof meta['current_page'] === 'number' ? meta['current_page'] : 1
  const perPage = typeof meta['per_page'] === 'number' ? meta['per_page'] : 24
  const total = typeof meta['total'] === 'number' ? meta['total'] : 0
  return { page, perPage, total }
}

