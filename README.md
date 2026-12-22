# allin1place.app

**100% free. No login. Files never leave your browser.**

`allin1place` is a minimal, privacy-first suite of everyday web utilities. Every file-based tool runs entirely in your browser — nothing is uploaded, tracked, or stored. Network tools (speed test, domain lookups) run on tiny stateless edge routes that see nothing but the request itself.

## Philosophy

- **Privacy-first** — file processing happens client-side. User files never leave the browser.
- **Lightweight, non-intrusive ads** — clearly labeled, layout-reserving placements only (`<AdSlot />`). No paywalls, no accounts, no trackers.
- **Fast** — static site on the edge, lazy-loaded tools, tiny payloads.
- **Minimal UI** — light/dark mode, instant search (`Ctrl+K` or `/`), no clutter.

## Tech Stack

| Layer     | Choice                                                                            |
| --------- | --------------------------------------------------------------------------------- |
| UI        | React 19 + TypeScript (strict)                                                    |
| Build     | Vite                                                                              |
| Styling   | Tailwind CSS                                                                      |
| Icons     | `lucide-react`                                                                    |
| Client engines | `<canvas>`, `jsPDF`, `pdf-lib`, `browser-image-compression`, lazy `FFmpeg.wasm` (optional) |
| Edge      | Cloudflare Workers — `/api/speed/*`, RDAP & DNS lookups                           |
| Hosting   | Cloudflare Pages (primary) / Vercel                                               |

## Architecture

```
src/
  tools/<slug>/index.tsx   # One tool per folder: self-contained UI + logic
  data/tools.ts            # Tool registry: metadata + lazy imports (single source of truth)
  components/              # Shared UI: <ToolLayout />, <Dropzone />
worker/                    # Cloudflare Worker: /api/speed/*, RDAP & DNS lookups
wrangler.toml              # Worker config (routes, bindings)
```

Tools are lazy-loaded from `src/data/tools.ts` and never imported into `App.tsx` directly. See [AGENTS.md](AGENTS.md) for the non-negotiable engineering rules and [ROADMAP.md](ROADMAP.md) for the build plan.

## Quickstart

```bash
npm install
npm run dev       # Vite dev server
npm run build     # Type-check + production build (verification gate)
npm run preview   # Preview the production build
npm run dev:worker        # Cloudflare Worker on :8787 (proxied from Vite /api)
npm run typecheck:worker  # Type-check the worker (tsc -p worker)
npm run deploy:worker     # Deploy edge routes
```

## Testing

```bash
npx playwright test   # 25 E2E tests (boots Vite dev + wrangler dev automatically)
```

## Deployment

Production is two Cloudflare pieces — see [DEPLOY.md](DEPLOY.md) for the full walkthrough:

1. **Frontend** — Cloudflare Pages serving the Vite build (`public/_redirects` provides the SPA fallback).
2. **Edge API** — the Worker from `wrangler.toml` attached to `allin1place.app/api/*`, with an origin allow-list, `Cache-Control: no-store` on all `/api/speed/*` routes, and JSON error responses.

Ad slots are deploy-time configurable without layout changes via `VITE_AD_HORIZONTAL_HTML` / `VITE_AD_SIDEBAR_HTML` (see [DEPLOY.md](DEPLOY.md)).

## License

MIT — see [LICENSE](LICENSE).
