# Copilot Instructions

Before writing any code in this repository, load and follow these two files:

1. **[AGENTS.md](../../AGENTS.md)** — non-negotiable engineering rules: strict TypeScript (no `any` unless strictly unavoidable), tool architecture, client-side-first execution, UI standards, and the verification gate.
2. **[ROADMAP.md](../../ROADMAP.md)** — the phased build plan. Only implement items from the active phase unless explicitly asked otherwise.

## Quick reminders

- One tool per folder: `src/tools/<slug>/index.tsx`, lazy-loaded via `src/data/tools.ts`. Never put tool logic in `App.tsx`.
- Living catalog: whenever adding, removing, or renaming a tool or platform feature, you MUST update `FEATURES.md` (and keep `extension/tools.json` + total counts in sync) in the same commit.
- Reuse the shared `<ToolLayout />` and `<Dropzone />` components for all tool pages and file inputs.
- Client-side execution by default — user files never leave the browser.
- Cloudflare Worker routes live under `worker/` and are used only for network/lookup tools, with `Cache-Control: no-store` on `/api/speed/{ping,down,up}`.
- Stack: React 19, TypeScript (strict), Vite, Tailwind CSS, `lucide-react`.
- Gate: `npm run build` with zero TypeScript/Vite errors after significant changes.

## New Tool SEO Checklist (mandatory)

Every tool route is a landing page. A new tool is not done until **all** of the following are true (enforced by `tests/e2e/seo.spec.ts`):

1. A `src/data/tool-seo.ts` entry (applied by `src/lib/seo.ts`): unique intent-matched `title`, search-copy `description` with the client-side privacy angle, visible `intro` copy, and 3–4 `faqs`. The lib emits the `<title>`, `<meta name="description">`, self-referencing `<link rel="canonical">` (from `SITE_URL`) and Open Graph tags per route.
2. Intent-matched `<h1>` and problem/solution copy with format examples on the page (no thin input-only pages).
3. Visible FAQ (3–4 Q&As) with strictly matching `FAQPage` JSON-LD in the prerendered shell.
4. A sitemap entry generated automatically at build time (`vite.config.ts` emits `dist/sitemap.xml` with the exact `https://allin1place.app/<slug>` URL and `dist/robots.txt`; there is no static `public/sitemap.xml` to hand-edit), plus "Related tools" internal links (rendered automatically by `<ToolLayout />`).
5. Lazy-loaded route/dependencies, crawler-ready initial HTML via the build-time prerender shells, and no `noindex`/`X-Robots-Tag` headers anywhere in `public/_headers` or `robots.txt`.
6. Playwright E2E coverage asserting `<title>`, `<meta name="description">`, canonical URL, `<h1>` and the core tool interaction.
