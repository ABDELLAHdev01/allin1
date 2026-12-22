# Overnight Build Sprint Report

**Branch:** `feat/overnight-160-tools` (main untouched) · **Base:** `85f9d0d`
**Status:** in progress — Waves 2–4 complete (55/150 tools) · next: Wave 5

## Summary

| Metric | Value |
| --- | --- |
| Registered tools | 55 after Wave 4 (28 at base → 14 in Wave 1 → 6 in Wave 2 → 10 in Wave 3 → 10 in Wave 4) |
| Prerendered route shells in `dist/` | 55 (was 45 after Wave 3) |
| `<loc>` entries in sitemap (build-generated from TOOL_SEO) | 56 (home + 55 tools) |
| Playwright | full E2E 93/93 after Wave 4 (SEO suite + interaction suite) |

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

## Master catalog to 150 tools

55 land through Wave 4; ~95 remain in the waves below (all client-side; media wave lazy-loads FFmpeg.wasm; pdfjs/qpdf/libheif items wait for a dependency review per AGENTS.md).

**Wave 4 — PDF & image utilities (no new deps):** sign-pdf, pdf-metadata-editor, insert-pdf-pages, reorder-pdf-pages, pdf-attachments, image-to-base64, image-border, circle-crop, image-meme, favicon-generator

**Wave 5 — text & dev:** text-diff, text-cleaner (dedupe/sort/trim lines), slug-generator, lorem-ipsum-generator, url-encoder, html-entities, base-converter, csv-to-json, cron-explainer, ip-subnet-calculator, color-converter

**Wave 6 — security & everyday calculators:** aes-file-lock (WebCrypto AES-GCM), totp-generator, bmi-calculator, calorie-calculator, coin-flip, dice-roller, team-splitter, due-date-calculator, time-zone-converter, compound-interest-calculator, aspect-ratio-calculator

**Wave 7 — media suite (lazy FFmpeg.wasm):** video-compressor, video-to-gif, mp4-to-mp3, audio-converter, video-trimmer, mute-video, video-to-frames, audio-trimmer

**Wave 8 — decode/convert (dependency review first):** pdf-to-image, pdf-to-text (pdfjs-dist), heic-to-jpg (libheif), qr-scan (BarcodeDetector + fallback), image-to-ascii, image-split, placeholder-generator, watermark-image-on-pdf

**Wave 9 — long tail to 150:** pdf-page-size, flatten-pdf-forms, compound fillers per category (e.g. find-and-replace, whitespace tools, savings-goal, download-time, screen-dimension helpers) — final 10 slots chosen by search-volume check at build time.
