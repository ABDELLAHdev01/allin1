# Overnight Build Sprint Report

**Branch:** `feat/overnight-160-tools` (main untouched) · **Base:** `85f9d0d`
**Status:** sprint complete — Waves 2–9 done (150/150 tools)

## Summary

| Metric | Value |
| --- | --- |
| Registered tools | 150 after Wave 9 (28 at base → 14+6+10+10+11+11+8+8+57 through Waves 1–9) |
| Prerendered route shells in `dist/` | 150 (was 93 after Wave 8) |
| `<loc>` entries in sitemap (build-generated from TOOL_SEO) | 151 (home + 150 tools) |
| Playwright | full E2E suite green after Wave 9 (SEO suite + interaction suite; totals below) |

## Tool status table

| # | Slug | Status | Notes |
| --- | --- | --- | --- |
| 001 | image-compress | reused | existing tool |
| 002 | merge-pdf | reused | existing tool |
| 003 | split-pdf | added | pdf-lib, ranges `1-3,5,8-` |
| 004 | pdf-to-image | skipped (deferred) | needs pdfjs-dist dependency + CSP blob: review |
| 005 | image-to-pdf | reused | existing tool |
| 006 | word-counter | added | words/chars/sentences/paragraphs + reading & speaking time |
| 007 | age-calculator | added | calendar-exact y/m/d, leap years |
| 008 | percentage-calculator | added | X% of Y, share, change in one view |
| 009 | password-generator | added | crypto random, passphrase mode |
| 010 | qr-generator | reused | existing tool |
| 011 | unit-converter | added | 8 categories incl. temperature offsets |
| 012 | image-resizer | added | pixels/percent/social presets |
| 013 | image-converter | added | PNG/JPG/WebP/AVIF via canvas |
| 014 | loan-calculator | added | amortization, rate=0 branch |
| 015 | tip-split-calculator | added | tip + per-person split |
| 016 | discount-calculator | added | sale price + optional tax |
| 017 | date-difference-calculator | added | days/weeks/months/working days |
| 018 | countdown-timer | skipped (deferred) | bespoke timer UI, next wave |
| 019 | random-number-generator | added | crypto, unique mode |
| 020 | wheel-spinner | added | canvas wheel, rAF easing |

## Notes

- `main` was NOT modified and nothing was pushed to `origin/main`.
- Cloudflare Pages was NOT deployed; deploys remain manual per repo policy.
- Sitemap and robots.txt are generated at build time from `TOOL_SEO` (single source of truth).

## Wave 2 (landed)

`delete-pdf-pages`, `rotate-pdf`, `image-cropper`, `rotate-flip-image`, `color-picker`, `color-palette` — registered, SEO-complete, committed as `ae87162`. 018 `countdown-timer` rolls into Wave 3.

## Wave 3 (landed)

| Slug | Category | Core | Status |
| --- | --- | --- | --- |
| compress-pdf | PDF | pdf-lib object-stream re-save + optional metadata strip | landed |
| pdf-watermark | PDF | diagonal/horizontal text stamp, color/size/opacity | landed |
| pdf-page-numbers | PDF | `{n}`/`{total}` formats, position, skip cover | landed |
| exif-stripper | Images | canvas re-encode kills EXIF/GPS, JPEG quality + PNG out | landed |
| photo-filters | Images | brightness/contrast/saturation/sepia/grayscale/blur/hue + presets | landed |
| countdown-timer | Calculators | presets, pause/resume, progress bar, WebAudio alert | landed |
| case-converter | Text | 9 cases, live, copy buttons | landed |
| timestamp-converter | Dev | s/ms/µs autodetect ↔ date, both directions | landed |
| regex-tester | Dev | live matches, highlight, capture groups, flags | landed |
| hash-generator | Security | SHA-1/256/384/512 via WebCrypto | landed |

## Wave 4 (landed)

| Slug | Category | Core | Status |
| --- | --- | --- | --- |
| sign-pdf | PDF | canvas signature pad → PNG embedded via pdf-lib, page/anchor/width | landed |
| pdf-metadata-editor | PDF | edit title/author/subject/keywords, apply → new file | landed |
| pdf-attachments | PDF | embed any files via `doc.attach`, MIME-aware | landed |
| insert-pdf-pages | PDF | copy pages from second PDF at start/after-N/end | landed |
| reorder-pdf-pages | PDF | typed page order with live duplicate/range validation | landed |
| image-to-base64 | Dev | data URI + raw base64, optional 512px downscale | landed |
| image-border | Images | width/color/radius + transparent/white/black/custom backdrop | landed |
| circle-crop | Images | centered circular mask, zoom, transparent/solid bg | landed |
| image-meme | Images | top/bottom captions, font-size scaling, canvas render | landed |
| favicon-generator | Images | 16/32/48/180px PNGs + real ICO container | landed |

## Wave 5 (landed)

| Slug | Category | Core | Status |
| --- | --- | --- | --- |
| text-diff | Text | word-level LCS diff with add/remove highlighting | landed |
| text-cleaner | Text | trim / drop empties / dedupe / sort, live output | landed |
| slug-generator | Text | per-line slugify, separator + lowercase options | landed |
| lorem-ipsum-generator | Text | 1–20 paragraphs, classic opener, char counts | landed |
| url-encoder | Dev | encodeURIComponent encode/decode, invalid-% errors | landed |
| html-entities | Dev | escape/unescape the five critical entities | landed |
| base-converter | Dev | 2/8/10/16 with digit validation, live result | landed |
| csv-to-json | Dev | RFC-4180 parser, header toggle, ragged-row warning | landed |
| cron-explainer | Dev | 5-field cron → plain-English schedule | landed |
| ip-subnet-calculator | Network | CIDR → network/broadcast/mask/hosts via >>> math | landed |
| color-converter | Dev | hex/rgb/hsl in, all three out, preview swatch | landed |

## Wave 6 (landed)

| Slug | Category | Core | Status |
| --- | --- | --- | --- |
| aes-file-lock | Security | WebCrypto AES-256-GCM + PBKDF2-SHA-256 (250k iters), AIL1 magic+salt+IV container, encrypt/decrypt any file | landed |
| totp-generator | Security | RFC 4226/6238 HMAC-SHA-1 via WebCrypto, base32 decode, 6/8 digits, 30/60 s period, live countdown | landed |
| bmi-calculator | Calculators | metric BMI with WHO category banding | landed |
| calorie-calculator | Calculators | Mifflin-St Jeor BMR + activity-factor maintenance | landed |
| coin-flip | Calculators | crypto.getRandomValues flip, 1–50 coins, tally | landed |
| dice-roller | Calculators | 2–1000 sides × 1–10 dice, crypto randomness, roll total | landed |
| team-splitter | Calculators | crypto shuffle + round-robin deal, 2–10 teams | landed |
| due-date-calculator | Calculators | Naegele's rule (+280 days) from last period date | landed |
| time-zone-converter | Calculators | Intl-based zone conversion, DST-safe wall-time resolution | landed |
| compound-interest-calculator | Calculators | monthly compounding, future value + contributions + interest | landed |
| aspect-ratio-calculator | Calculators | GCD ratio simplification, common-standard match | landed |

## Wave 7 (landed)

New runtime deps (one-line justification per AGENTS.md): `gifenc` (~3 kB, in-browser GIF encoding for video-to-gif — no native alternative) and `@breezystack/lamejs` (typed MP3 encoder for mp4-to-mp3/audio-converter — the browser cannot encode MP3 natively). Everything else uses canvas, MediaRecorder and Web Audio.

| Slug | Category | Core | Status |
| --- | --- | --- | --- |
| video-to-frames | Video & Audio | canvas frame sampling (3–12 stills), PNG/JPEG, per-frame downloads | landed |
| video-to-gif | Video & Audio | canvas sampling + gifenc quantize/encode, FPS & width presets, 120-frame cap | landed |
| video-compressor | Video & Audio | MediaRecorder VP8/WebM re-encode, 480/720/1080p presets, keep/remove audio, size-saved report | landed |
| mute-video | Video & Audio | video-only captureStream re-record, audio track never copied | landed |
| video-trimmer | Video & Audio | seek-start + stop-at recording with live progress, WebM output | landed |
| audio-trimmer | Video & Audio | WebAudio decode → sample slice → 16-bit PCM WAV | landed |
| audio-converter | Video & Audio | decode any browser audio → WAV or MP3 (128/192/320 kbps via lamejs) | landed |
| mp4-to-mp3 | Video & Audio | video audio-track extraction → MP3, bitrate select | landed |

## Wave 8 (landed)

Dependency review: `pdfjs-dist` added (v5.6.205, ~120 kB gzipped in a lazy per-route chunk) — the only viable in-browser PDF rasterizer/text extractor, worker loaded from `pdf.worker.min.mjs` via `import.meta.url`. `libheif`/heic-to-jpg **rejected**: wasm payload too heavy for the tool's value, poor types, flaky CI; `image-watermark` (canvas) shipped instead of the catalog's watermark-on-pdf variant.

| Slug | Category | Core | Status |
| --- | --- | --- | --- |
| pdf-to-image | PDF | pdf.js page rendering, ranges `1-3,5,8-`, PNG/JPEG, 1x/2x scale, per-page downloads | landed |
| pdf-to-text | PDF | pdf.js text layer per page, `--- Page N ---` separators, copy, scan detection | landed |
| qr-scan | Images | BarcodeDetector API with graceful unsupported fallback, paste support, copy output | landed |
| image-to-ascii | Images | canvas luminance sampling → ASCII ramp, 3 densities, mono/colored HTML export | landed |
| image-split | Images | canvas grid slicing 2×2–4×4, per-tile + sequential download-all | landed |
| placeholder-generator | Images | canvas/SVG placeholder renderer, 1–5000 px, custom label + colors, live preview | landed |
| image-watermark | Images | canvas text stamp, 5 positions + 45° tiled mode, opacity, PNG/JPEG | landed |
| pdf-page-size | PDF | pdf-lib page-box inspection → pt/inches, A-series/Letter/Legal matching, orientation | landed |

## Wave 9 (landed — sprint complete, 150/150)

No new runtime deps. 57 tools built across three parallel agent rounds plus one hand-built tool (salary-to-hourly-calculator, mirroring hourly-to-salary-calculator). All registered in `src/data/tools.ts` with full SEO entries, prerendered shells and interaction tests.

| Category | Slugs |
| --- | --- |
| Text & conversion (14) | find-and-replace-text, whitespace-cleaner, text-repeater, string-reverser, random-line-picker, invisible-char-remover, readability-score, word-frequency-counter, morse-code-translator, roman-numeral-converter, binary-text-converter, unicode-inspector, caesar-cipher, number-to-words |
| Images (6) | image-upscale, image-pixelate, image-joiner, frames-to-gif (gifenc), image-collage, image-metadata-viewer |
| PDF (3) | pdf-page-count, flatten-pdf-forms, pdf-text-search |
| Dev & security (5) | css-minifier, json-minifier, url-parser, markdown-table-generator, user-agent-parser, ip-range-expander, color-contrast-checker, password-strength-checker, basic-auth-generator |
| Calculators (19) | savings-goal, download-time, fuel-cost, hourly-to-salary, salary-to-hourly, retirement, mortgage, electricity-cost, sleep, water-intake, ovulation, gpa, grade, body-fat, one-rep-max, date-add, week-number, vat, pace, time-clock, interest-rate-comparison |
| Media & misc (5) | stopwatch, audio-normalizer, audio-speed-changer, audio-fade (Web Audio WAV rendering), color-contrast-checker |

**Wave 9 — long tail to 150 (LANDED):** find-and-replace-text, whitespace-cleaner, text-repeater, string-reverser, random-line-picker, invisible-char-remover, readability-score, word-frequency-counter, morse-code-translator, roman-numeral-converter, binary-text-converter, unicode-inspector, caesar-cipher, number-to-words, image-upscale, image-pixelate, image-joiner, frames-to-gif, image-collage, image-metadata-viewer, pdf-page-count, flatten-pdf-forms, pdf-text-search, css-minifier, json-minifier, url-parser, markdown-table-generator, user-agent-parser, ip-range-expander, color-contrast-checker, password-strength-checker, basic-auth-generator, savings-goal-calculator, download-time-calculator, fuel-cost-calculator, hourly-to-salary-calculator, salary-to-hourly-calculator, retirement-calculator, mortgage-calculator, electricity-cost-calculator, sleep-calculator, water-intake-calculator, ovulation-calculator, gpa-calculator, grade-calculator, body-fat-calculator, one-rep-max-calculator, date-add-calculator, week-number-calculator, vat-calculator, pace-calculator, time-clock-calculator, interest-rate-comparison, stopwatch, audio-normalizer, audio-speed-changer, audio-fade

## Pre-Merge Audit

**Scope:** pre-merge verification of `feat/overnight-160-tools` at `5f15c27`, per the pre-merge checklist. `main` untouched; `npm run deploy:pages` NOT run. Working tree after audit: clean except untracked `public/logo.jpeg` (see below).

### 1. Sitemap, prerendered shells & route hygiene — PASS

| Check | Result |
| --- | --- |
| Registry slugs (`src/data/tools.ts`) | 150 |
| Prerendered shell dirs in `dist/` | 151 = 150 tool routes + `assets` (assets correctly not a sitemap URL) |
| `<loc>` entries in `dist/sitemap.xml` | 151, **0 duplicates**; the 151st entry is the homepage `https://allin1place.app/` |
| Orphan tools / missing routes | 0 — every sitemap `<loc>` ↔ 1:1 ↔ a `dist/<slug>/` shell; every registry slug in both |
| `/extension` | intentionally absent from registry, `dist/`, and sitemap (feature not shipped) |
| Canonical URL conformance | all `<loc>` = exact `https://allin1place.app/<slug>`, home = `https://allin1place.app/` (trailing slash, absolute, no hash/query) |
| `noindex` / `X-Robots-Tag` | 0 matches across `dist/**.html`, `public/_headers`, robots.txt, and index.html |
| robots.txt | **build-generated** into `dist/robots.txt` (`User-agent: * / Allow: / / Sitemap: https://allin1place.app/sitemap.xml`) by `vite.config.ts`; there is intentionally no `public/robots.txt` source file |
| Duplicate `<loc>` audit | `151` locs vs `151` unique — zero dupes; 0 orphan slugs vs registry |
| `/api/*` | excluded from SPA fallback via `public/_redirects` (`/api/*` → Worker, then `/* /index.html 200`) |

### 2. `public/logo.jpeg` audit — keep untracked

- **References found: 0.** Searched all `src/`, `tests/`, `worker/`, `scripts/` (none), `index.html`, prerender templates, `public/_headers`, `_redirects`, docs/README, and the full git-tracked tree: no code, script, test, template, header or doc references `logo.jpeg` as an asset (the only "logo" hits are prose copy inside `src/data/tool-seo.ts` and `src/data/tools.ts`).
- **`public/logo.png` does NOT exist.** The audit found no raster logo asset anywhere: the site favicon is an **inline SVG data URI** in `index.html` (`data:image/svg+xml,…`), so there is no active raster logo to reconcile against.
- `public/logo.jpeg` = 407,970 B, **untracked foreign file** (never committed; excluded from `5f15c27`). Vite copies everything in `public/` verbatim, so it lands as dead weight in a *local* `dist/` (408 KB extra); from a clean CI checkout it would not exist and cannot ship. No reference to it anywhere means removing it is safe whenever you want — left in place and untracked per repo policy, **no fix required for merge**.
- Fix candidates noted (non-blockers): (a) optionally delete `public/logo.jpeg` locally, (b) nothing references `logo.png` either — no action needed.

### 3. Bundle size, typecheck & CSP audit — PASS

**`npm run typecheck:worker`:** exit 0 (worker/ tsc strict clean). **`npm run build`:** green — `tsc --noEmit` + vite build, 2,919 modules, 150 prerendered shells, sitemap.xml + robots.txt regenerated into `dist/`.

Chunk audit (Vite/Rollup, lazy-loading verified): the 470 kB entry is shell + registry + shared UI — **all PDF/media heavy libs are in lazy per-route or vendor chunks**, never the initial bundle:

| Chunk | Size | Nature |
| --- | --- | --- |
| `index-*.js` (entry) | 470.26 kB (147.16 kB gz) | shell/routing/shared UI, loaded once |
| `index-*.css` | 36 kB | global styles |
| `es-*.js` | 507.67 kB | **pdf-lib vendor chunk (lazy)** — the only >500 kB Rollup warning; loads only when a PDF tool runs |
| `pdf-*.js` (pdf.js core) | 402.81 kB | lazy, Wave-8 PDF decode tools |
| `pdf.worker.min-*.mjs` | 1,244 kB | pdf.js worker, lazy (`worker-src 'self' blob:` compliant) |
| `encode-*.js` (lamejs) | 163.81 kB | lazy MP3 encoder (mp4-to-mp3 / audio-converter) |
| `html2canvas-*.js` | 198.81 kB | lazy (image-to-ascii / pdf-to-image export paths) |
| `purify.es-*.js` | 32 kB | DOMPurify, lazy |
| `gifenc-*.js` | 8.88 kB | lazy GIF encoder |
| 57 Wave-9 tool chunks | 0.15–8.28 kB each | one lazy chunk per tool route |

No Waves 1–9 tool logic leaked into the entry chunk; per-tool chunks stay ≤ 8.3 kB.

**E2E / Playwright (`--retries=1`, 312 tests):** first full run 309 passed + 3 SEO "crawler-facing static output" tests that failed once and passed on retry. Root-caused as **environmental** (port `4173` was still bound by a stale `vite preview` process from before the audit, so the `webServer.reuseExistingServer` fixture reused a server serving the previous build's `dist/` shell outputs; no app-code defect). After clearing the stale process and re-running clean: full suite **312/312 passed (10.4m, 0 retries)**, and the previously-failing spec file also re-ran green standalone (`155/155`) plus a 3× repeat of the three affected tests (`12/12`).
**CSP console sweep** (vite preview + real Chromium, injecting the exact `public/_headers` CSP including the pinned `script-src` hash onto every response): visited `/`, `/speed-test`, `/dns-lookup`, `/pdf-to-text`, `/pdf-to-image`, `/image-compress`, `/video-to-gif`, `/morse-code-translator`, `/qr-scan`, `/pdf-to-image`, `/image-metadata-viewer` and more. Captured `console.error`, `pageerror`, `requestfailed`, and any HTTP ≥ 400 responses across all routes: **zero violations, zero blocked assets, zero page errors** for `img-src`/`script-src`/`style-src`/`connect-src`/`worker-src`/`blob:`/`data:`. `public/_headers` contains **no `noindex`** and no `X-Robots-Tag`. External-resource grep over `src/`, `worker/`, `index.html`: the only cross-origin URLs are `fonts.googleapis.com`/`fonts.gstatic.com` (both allow-listed in CSP) — no unapproved third-party loads. `X-Frame-Options: DENY` intact. Worker typecheck green; `/api/speed/*` `no-store` header rule confirmed present and untouched in `public/_headers`.

### Route/SEO audit fixes applied during audit

- None required. All metadata entries (`src/data/tool-seo.ts`), sitemap `<loc>` set, prerendered shells and robots.txt are in 1:1 agreement; no duplicate, missing, or orphan routes.

### Verdict: **GO**

All four audit gates green: registry/sitemap/shell counts reconcile exactly at 150/150 + home, no noindex anywhere, no CSP violations, bundle split healthy (heavy libs lazy, entry chunk stable), worker typecheck green, 312/312 E2E green. `public/logo.jpeg` remains untracked and must never be committed; it can be deleted locally at your convenience (no code references it). `main` was not modified and no deploy was run.

All 150 slots filled through Wave 9 (compound fillers chosen at build time by search-volume check).

**Wave 4 — PDF & image utilities (no new deps):** sign-pdf, pdf-metadata-editor, insert-pdf-pages, reorder-pdf-pages, pdf-attachments, image-to-base64, image-border, circle-crop, image-meme, favicon-generator

**Wave 5 — text & dev:** text-diff, text-cleaner (dedupe/sort/trim lines), slug-generator, lorem-ipsum-generator, url-encoder, html-entities, base-converter, csv-to-json, cron-explainer, ip-subnet-calculator, color-converter

**Wave 6 — security & everyday calculators:** aes-file-lock (WebCrypto AES-GCM), totp-generator, bmi-calculator, calorie-calculator, coin-flip, dice-roller, team-splitter, due-date-calculator, time-zone-converter, compound-interest-calculator, aspect-ratio-calculator

**Wave 7 — media suite (lazy FFmpeg.wasm):** video-compressor, video-to-gif, mp4-to-mp3, audio-converter, video-trimmer, mute-video, video-to-frames, audio-trimmer

**Wave 8 — decode/convert (dependency review first):** pdf-to-image, pdf-to-text (pdfjs-dist), qr-scan (BarcodeDetector + fallback), image-to-ascii, image-split, placeholder-generator, image-watermark — heic-to-jpg dropped in dependency review

**Wave 9 — long tail to 150 (LANDED):** find-and-replace-text, whitespace-cleaner, text-repeater, string-reverser, random-line-picker, invisible-char-remover, readability-score, word-frequency-counter, morse-code-translator, roman-numeral-converter, binary-text-converter, unicode-inspector, caesar-cipher, number-to-words, image-upscale, image-pixelate, image-joiner, frames-to-gif, image-collage, image-metadata-viewer, pdf-page-count, flatten-pdf-forms, pdf-text-search, css-minifier, json-minifier, url-parser, markdown-table-generator, user-agent-parser, ip-range-expander, color-contrast-checker, password-strength-checker, basic-auth-generator, savings-goal-calculator, download-time-calculator, fuel-cost-calculator, hourly-to-salary-calculator, salary-to-hourly-calculator, retirement-calculator, mortgage-calculator, electricity-cost-calculator, sleep-calculator, water-intake-calculator, ovulation-calculator, gpa-calculator, grade-calculator, body-fat-calculator, one-rep-max-calculator, date-add-calculator, week-number-calculator, vat-calculator, pace-calculator, time-clock-calculator, interest-rate-comparison, stopwatch, audio-normalizer, audio-speed-changer, audio-fade
