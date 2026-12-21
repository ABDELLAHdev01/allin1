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
