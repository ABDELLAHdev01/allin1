# AGENTS.md — Engineering Rules for Agents

Non-negotiable rules for every agent (human or AI) working in this repository. For what to build and when, read [ROADMAP.md](ROADMAP.md).

## Stack (fixed)

- **TypeScript, strict mode.** No `any` unless strictly unavoidable — and then isolated at the boundary with a short comment explaining why.
- **React 19** — function components and hooks only. No class components.
- **Vite** for dev/build. No extra bundlers or meta-frameworks.
- **Tailwind CSS** for all styling. No other CSS frameworks; no inline style objects for themable values.
- **`lucide-react`** for all icons. No other icon libraries; no emoji used as UI icons.

## Tool Architecture

- **One tool per folder**: `src/tools/<slug>/index.tsx` owns the tool's UI and logic. Tool-specific helpers live beside it in the same folder.
- **Registry-driven**: every tool is registered in `src/data/tools.ts` (slug, title, description, icon, lazy `import()`). This is the single source of truth for routing and search.
- **Never** import a tool directly into `App.tsx` or the homepage, and never put tool logic in `App.tsx` — `App.tsx` is shell/routing only.
- **Shared components first**: file inputs use `<Dropzone />`; every tool page renders inside `<ToolLayout />`. Do not duplicate layout, theming, or drag-and-drop logic per tool.

## Living Catalog (mandatory)

- Whenever adding, removing, or renaming a tool or platform feature, you **MUST** update [`FEATURES.md`](FEATURES.md) (and keep `extension/tools.json` + total counts in sync) in the same commit. Note: the sitemap and robots.txt are build-generated into `dist/` from the registry — never hand-edit prerendered shells or generated SEO artifacts.
- The browser-extension catalog lives in `extension/tools.json`; regenerate it from the registry with `node extension/sync-tools.mjs` whenever the registry changes.

## New Tool SEO Checklist (mandatory)

Every tool route is a landing page. When adding or touching a tool, ship **all** of the following — `tests/e2e/seo.spec.ts` fails the repo when they drift:

1. **Metadata entry** in `src/data/tool-seo.ts` (applied by `src/lib/seo.ts` via the registry): unique intent-matched `<title>` (format + action + edge case — never a generic suite name), search-result `<meta name="description">` copy (what it does, key formats, client-side privacy), self-referencing canonical and Open Graph tags. Canonical and OG are derived automatically — no duplicate home-page collapsing.
2. **Intent-matched `<h1>`** plus concise problem/solution `intro` copy with supported format examples. No thin, input-only tool pages.
3. **Visible FAQ (3–4 Q&As)** covering privacy/no-upload behavior, formats and limits — rendered by `<ToolLayout />` with strictly matching `FAQPage` JSON-LD emitted into the prerendered route shell. The JSON-LD must never diverge from the visible text.
4. **Sitemap entry (build-time)**: the `https://allin1place.app/<slug>` URL is emitted automatically by the build-time sitemap/robots generator in `vite.config.ts` — there is no static `public/sitemap.xml` or `public/robots.txt` to hand-edit. The rules stand: exact URL, no hash routes, no dead slugs, and robots.txt consistency (`Allow: /` + Sitemap, never `noindex`).
5. **Internal linking**: "Related tools" links render automatically at the bottom of each tool page — keep them; do not generate duplicate or thin doorway clone pages.
6. **Lazy-loaded route & dependencies**: register via lazy `import()` in `src/data/tools.ts`; keep heavy libraries in the tool's lazy chunk so initial HTML stays light. Build-time prerendering (`vite.config.ts` `seoPrerender`) gives crawlers meaningful `<title>`, `<meta name="description">` and `<link rel="canonical">` without client-side JS — extend `TOOL_SEO`, never hand-edit shells.
7. **Playwright E2E**: assertions verify `<title>`, `<meta name="description">`, canonical URL, `<h1>`, visible FAQ and core tool interaction for every route (see `tests/e2e/seo.spec.ts`).

## Execution Boundary

- **Client-side by default.** Anything that can run in the browser (images, PDFs, text, media via lazy `FFmpeg.wasm`) must run in the browser. Never upload user files to a backend.
- **Cloudflare Workers only for network/lookup tools.** Routes live under `worker/` (speed test: `/api/speed/ping|down|up`; lookups: RDAP, DNS).
- `/api/speed/{ping,down,up}` must respond with `Cache-Control: no-store` — speed results are never cacheable.
- Workers are stateless: no user data logged, no persistence, no analytics.

## UI Standards (minimal)

- Light/dark mode: respect `prefers-color-scheme`, with a persisted user toggle.
- Instant search: `Ctrl+K` or `/` focuses and filters the tool list.
- Every tool implements all four states: **loading**, **empty** (initial), **error**, and **reset**.
- Ads render only through the shared `<AdSlot />` component — lightweight, non-intrusive, clearly labeled, with fixed min-heights to prevent layout shift. No trackers, no analytics unless explicitly decided and recorded in this repo.

## Verification Gate

- After any significant change, `npm run build` must pass with **zero** TypeScript and Vite errors. Do not declare work done on a red build.
- Docs-only changes are exempt from the build gate.

## Scope Guardrails

- No social media downloader. No scraping. No features that require uploading user files to a backend.
- Keep dependencies minimal; any new runtime dependency needs a one-line justification in the PR/commit describing why.
