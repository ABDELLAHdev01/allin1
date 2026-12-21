# Copilot Instructions

Before writing any code in this repository, load and follow these two files:

1. **[AGENTS.md](../../AGENTS.md)** — non-negotiable engineering rules: strict TypeScript (no `any` unless strictly unavoidable), tool architecture, client-side-first execution, UI standards, and the verification gate.
2. **[ROADMAP.md](../../ROADMAP.md)** — the phased build plan. Only implement items from the active phase unless explicitly asked otherwise.

## Quick reminders

- One tool per folder: `src/tools/<slug>/index.tsx`, lazy-loaded via `src/data/tools.ts`. Never put tool logic in `App.tsx`.
- Reuse the shared `<ToolLayout />` and `<Dropzone />` components for all tool pages and file inputs.
- Client-side execution by default — user files never leave the browser.
- Cloudflare Worker routes live under `worker/` and are used only for network/lookup tools, with `Cache-Control: no-store` on `/api/speed/{ping,down,up}`.
- Stack: React 19, TypeScript (strict), Vite, Tailwind CSS, `lucide-react`.
- Gate: `npm run build` with zero TypeScript/Vite errors after significant changes.
