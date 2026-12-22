# Overnight Build Sprint Report

**Branch:** `feat/overnight-160-tools` (main untouched) · **Base:** `85f9d0d`
**Status:** in progress — Wave 1 (Tier 1) complete

## Summary

| Metric | Value |
| --- | --- |
| Tools added this sprint | 14 (Wave 1) |
| Existing tools reused | 4 so far (001, 002, 005, 010) |
| Skipped (failed or deferred) | 2 so far (004, 018) |
| Prerendered route shells in `dist/` | 29 (was 15 at base) |
| `<loc>` entries in sitemap (build-generated from TOOL_SEO) | 30 (home + 29 tools) |
| Final Playwright test count | 84 passing (was 57 at base) |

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
- Validation after the wave: `npm run typecheck:worker` clean, `npm run build` clean (29 shells), `npx playwright test --retries=1` → 84 passed / 0 failed.
- Sitemap and robots.txt are now generated at build time from `TOOL_SEO` (single source of truth); static `public/` copies were removed.
