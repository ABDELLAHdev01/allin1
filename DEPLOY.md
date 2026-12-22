# Deployment Guide

Production for allin1.app is two Cloudflare pieces: a static frontend on **Cloudflare Pages** and a stateless **Worker** for `/api/*`. Nothing else — no servers, no databases.

## 1. Frontend (Cloudflare Pages)

```bash
npm run build          # tsc --noEmit && vite build → dist/
npx wrangler pages deploy dist --project-name allin1
```

Or connect the Git repo in the Cloudflare dashboard once:

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **SPA routing:** `public/_redirects` ships inside `dist/` and serves `index.html` for every client-side route (`/<slug>`, 404s included).

On Vercel instead: import the repo, framework preset **Vite** — client-side routing needs no extra config there.

## Edge API (Worker)

The worker is stateless and needs no bindings. `wrangler.toml` ships with the
production route commented out; uncomment it for the custom-domain attach:

```toml
routes = [{ pattern = "allin1.app/api/*", zone_name = "allin1.app" }]
```

Then:

```bash
npm run deploy:worker   # wrangler deploy — binds the worker to allin1.app/api/*
```

Production behavior, verified in review:

- **Same-origin by default** — the Pages site calls `/api/*` on its own domain; browsers send no `Origin` header for same-origin `GET`s, and the worker omits CORS headers entirely for those requests.
- **Origin allow-list** — only `https://allin1.app`, `https://www.allin1.app`, and the local dev servers (`http://localhost:5173`, `http://127.0.0.1:5173`) receive `Access-Control-Allow-Origin`. Other origins get no CORS headers, so third-party pages cannot read the API.
- **`Cache-Control: no-store`** on every `/api/speed/{ping,down,up}` response (and all error responses); lookup routes cache publicly for 60 s.
- **JSON errors everywhere** — 404/405/400/500 paths return `{ "error": … }` JSON, never HTML.
- **SSRF guards** on `/api/http-status` (private-address blocking, max 10 redirects, upstream timeouts).

## Ad slot configuration

`<AdSlot />` reserves fixed space (90px/50px horizontal, 250px sidebar) so ads can never cause layout shift. To serve real ads, set deploy-time env vars — the slot renders your markup inside the same fixed container:

| Variable                   | Used by                          |
| -------------------------- | -------------------------------- |
| `VITE_AD_HORIZONTAL_HTML`  | In-content banner `<AdSlot />`   |
| `VITE_AD_SIDEBAR_HTML`     | `<AdSlot variant="sidebar" />`   |

Set them as Pages environment variables (dashboard → Settings → Environment variables) or in `.env.production` locally. Leave them unset to keep the labeled placeholder.

## Pre-deploy checklist

```bash
npm run typecheck:worker   # worker types green
npm run build              # zero TS/Vite errors (verification gate)
npx playwright test        # full E2E suite green
```

Do not publish secrets to the client: anything prefixed `VITE_` is inlined into the static bundle. Ad markup is the only intended `VITE_AD_*` usage.
