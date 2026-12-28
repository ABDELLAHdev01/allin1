# Features

Living feature catalog for [allin1place.app](https://allin1place.app) — a 100% client-side everyday toolkit.

**Source of truth:** the tool registry in [`src/data/tools.ts`](src/data/tools.ts) (routing, search and lazy loading) and the SEO map in [`src/data/tool-seo.ts`](src/data/tool-seo.ts). This document is a *generated view* of the registry — when a tool or platform feature changes, update this file (and `extension/tools.json`) in the same commit.

## Platform Features

| Feature | Where | Notes |
| --- | --- | --- |
| Client-side execution | `src/tools/*` | Every tool runs 100% in the browser — PDFs (pdf-lib, pdf.js), images (canvas), audio/video (Web Audio, MediaRecorder, gifenc, lamejs). User files are never uploaded. |
| Strict CSP | `public/_headers` | `script-src` pinned to a SHA-256 hash, `object-src 'none'`, `frame-ancestors 'none'`, no trackers — only Google Fonts are cross-origin. |
| Light/dark theme | `src/components/Layout.tsx` | Respects `prefers-color-scheme` with a persisted user toggle (`allin1-theme`), light by default. |
| Pinned favorites & recently used | `src/lib/favorites.ts`, `src/components/FavoriteStar.tsx` | localStorage-backed pinning per tool plus a recently-used strip on the homepage. |
| Command palette quick switcher | `src/components/CommandPalette.tsx` | Global `Ctrl+K` / `⌘+K` (plus a navbar button) over all 199 tools — instant filtering by name/slug/category/keywords, pinned favorites and recently used tools surfaced first, full keyboard navigation (arrows, Enter, Escape) with the ARIA combobox pattern. 100% client-side, CSP-safe. |
| Breadcrumbs + `BreadcrumbList` JSON-LD | `src/components/Breadcrumbs.tsx` | Every tool page renders a visible `Home › Category › Tool` trail; prerendered shells inline valid `BreadcrumbList` schema (`https://allin1place.app` URLs, zero query strings) and category pills carry matching `#category-*` anchors on the homepage. |
| Related Tools crawl graph | `src/components/RelatedTools.tsx` | 4–6 internal-link cards under every tool page — curated cross-category pairings (e.g. `/wallpapers` ↔ image/anime tools) plus same-category siblings, never linking to the current tool. |
| `WebApplication` JSON-LD | `vite.config.ts` (`seoPrerender`) | Each prerendered tool shell inlines compact `WebApplication` schema (name, clean URL, `applicationCategory`, `offers` $0 USD, `operatingSystem: Any`) for rich results without client-bundle cost. |
| SEO spoke landing pages | `src/data/seo-spokes.ts`, `src/pages/Spoke.tsx` | 10 prerendered programmatic landing pages (193 tools + 10 spokes) that pre-filter an existing hub tool — 4 wallpaper categories + phone portrait under `/wallpapers/*`, and horror / sci-fi / comedy + shonen / slice-of-life under the random pickers. Unique titles, descriptions, h1s and self-canonicals with hub breadcrumbs, sibling-spoke links and `FAQPage` JSON-LD — zero backend duplication. |
| Homepage directory polish | `src/pages/Home.tsx`, `src/components/ToolCard`-layout, `src/components/AdSlot.tsx`, `src/components/CommandPalette.tsx` | Uniform card heights with an `items-start justify-between` header (pin/arrow icons never overlap the title), the `Browser`/`Edge` badge on its own row, 2-line clamped descriptions, an `xl:grid-cols-4` grid, an `Entertainment` category chip (5 tools: Wallpapers and the 4 random pickers — Wheel Spinner, Coin Flip and Dice Roller live under Games & Randomizers), the ad placeholder hidden until a real ad unit is configured, and an icon-only navbar search trigger on the homepage while the hero search is visible. |
| Persistent sidebar app shell | `src/components/AppShell.tsx`, `src/App.tsx`, `src/components/Layout.tsx` | DevTools-style workspace chrome on every route: a fixed 220px desktop sidebar (brand header, all 17 category accordions with live tool counts, and real `<a href>` links for all 199 tools even while collapsed), a mobile hamburger drawer (overlay click, Escape and route-change auto-close), a slim sticky top bar with the `Ctrl+K` palette trigger and theme toggle, and a slim footer. Sidebar category clicks double as homepage workspace filters via `#category-*` hash navigation. |
| Homepage overview redesign | `src/pages/Home.tsx` | Scannable default view inside the app shell instead of a 199-card wall: hero with 100% free / no sign-up / local-first trust pills, live search, 8 **Recently added** tool cards (newest registry entries, newest first) showing icon, category, one-line description and a Browser/Local/Edge run-location chip, sidebar-driven category switching with a clear reset, and the AD placeholder hidden until a real ad unit is configured. Categories start collapsed in the sidebar; every tool page stays crawlable through the sidebar accordion links and the sitemap. |
| Typing Speed category (4 tools) | `src/lib/typingEngine.ts`, `src/tools/typing-*` | 100% client-side, CSP-safe typing suite sharing a pure TypeScript engine (WPM, raw WPM, accuracy, consistency, per-second WPM sampling, English 200/1k word pools with punctuation & numbers decorators, curated quotes, `localStorage` personal bests): a Monkeytype-inspired **Typing Speed Test** (time/words/quote modes, punctuation & numbers toggles, scrolling word display with live caret, Tab+Enter/Esc restart, inline SVG WPM chart), the **Falling Words** rAF arcade game (waves, streak multiplier, 3 lives), **Word Sprint** (15s survival clock with per-word bonus time × combo), and **Code Typing Practice** (TypeScript / Python / Java / SQL / Bash snippets with symbol accuracy). |
| Games & Arcade + Word & Geography Quizzes (10 tools) | `src/tools/game-2048|game-snake|game-tetris|game-minesweeper|game-memory-cards|reaction-time-test|click-speed-test`, `src/tools/wordle|guess-the-flag|guess-the-capital`, `src/lib/worldData.ts` | Wave 1 game suite — all 100% client-side and CSP-safe: **2048** (smooth tiles, undo, keyboard + swipe), **Snake** (canvas + rAF, 3 speeds, d-pad), **Tetris** (rotation, ghost, hold, next queue, level ramp), **Minesweeper** (3 difficulties, first-click safety, flood reveal, flag mode, timer), **Memory Cards** (4×4 / 4×6, moves + timer + best time), **Reaction Time Test** (5-round average ms with early-click guard), **Click Speed Test** (1/5/10/30s with live CPS), **Wordle** (daily + unlimited, duplicate-aware feedback, streak stats), **Guess the Flag** (continent filters, emoji flags — zero image fetches), and **Guess the Capital** (region filter, hints, multiple choice). Shared `worldData` module powers both geography quizzes. |
| Games Wave 2 (24 tools) | `src/lib/cards.ts`, `src/tools/game-chess|game-backgammon|game-connect-four|game-tic-tac-toe|game-solitaire|game-blackjack|game-texas-holdem|game-video-poker|game-high-or-low|game-breakout|game-lander`, `src/tools/bingo-card-generator|tournament-bracket|rock-paper-scissors|number-guessing|pixel-game-maker`, `src/tools/sudoku|crossword-puzzle|hangman|word-scramble|word-search|world-map-quiz`, `src/tools/sprite-sheet-editor`, `src/tools/screen-ruler` | Wave 2 board/card/arcade/puzzle suite — all 100% client-side and CSP-safe: **Chess** (full legality + alpha-beta AI), **Backgammon**, **Connect Four** (AI + 2P), **Tic-Tac-Toe** (minimax + 2P), **Solitaire** (Klondike with undo), **Blackjack**, **Texas Hold'em**, **Video Poker** and **High or Low** on a shared deck/poker library (`src/lib/cards.ts`), **Breakout**, **Lander**, **Bingo Card Generator** (print/copy export), **Tournament Bracket** (single/double elimination), **Rock Paper Scissors**, **Number Guessing**, **Pixel Game Maker** (JSON map export/import), **Sudoku** (generated, notes + conflicts), **Crossword Puzzle**, **Hangman**, **Word Scramble**, **Word Search** (custom lists), **World Map Quiz** (inline SVG map), **Sprite Sheet Editor** (slice/pack/preview/export PNG+JSON) and the calibrated **On-Screen Ruler**. |
| Branding | `public/logo.png`, `index.html`, `src/components/Layout.tsx` | Site logo in the navbar, favicon and apple-touch-icon. |
| Prerendered SEO shells | `vite.config.ts` (`seoPrerender`) | Build writes 199 crawler-ready tool route shells plus 10 spoke shells, each with a unique `<title>`, meta description, self-canonical + OG tags and visible-matching `FAQPage` JSON-LD. |
| Sitemap & robots generator | `vite.config.ts` | Build-time generation of `dist/sitemap.xml` (home + 199 tools + 10 spokes) and `dist/robots.txt` from the registry. |
| Browser extension | `extension/` | Manifest V3 quick-tools extension (popup + background); catalog synced from the registry with `node extension/sync-tools.mjs`, base URL in `extension/config.js`. |

## Tool Catalog (199 tools)
### PDF Tools (19)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Image to PDF | `/image-to-pdf` | undefined |
| 2 | Merge PDF | `/merge-pdf` | undefined |
| 3 | Split PDF | `/split-pdf` | undefined |
| 4 | Delete PDF Pages | `/delete-pdf-pages` | undefined |
| 5 | Rotate PDF | `/rotate-pdf` | undefined |
| 6 | Compress PDF | `/compress-pdf` | undefined |
| 7 | PDF Watermark | `/pdf-watermark` | undefined |
| 8 | Add Page Numbers to PDF | `/pdf-page-numbers` | undefined |
| 9 | Sign PDF | `/sign-pdf` | undefined |
| 10 | PDF Metadata Editor | `/pdf-metadata-editor` | undefined |
| 11 | PDF Attachments | `/pdf-attachments` | undefined |
| 12 | Insert PDF Pages | `/insert-pdf-pages` | undefined |
| 13 | Reorder PDF Pages | `/reorder-pdf-pages` | undefined |
| 14 | PDF to Image | `/pdf-to-image` | undefined |
| 15 | PDF to Text | `/pdf-to-text` | undefined |
| 16 | PDF Page Size | `/pdf-page-size` | undefined |
| 17 | PDF Page Counter | `/pdf-page-count` | undefined |
| 18 | Flatten PDF Forms | `/flatten-pdf-forms` | undefined |
| 19 | PDF Text Search | `/pdf-text-search` | undefined |


### Images & Design (29)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | WebP to PNG | `/webp-to-png` | undefined |
| 2 | Image Compressor | `/image-compress` | undefined |
| 3 | Image Cropper | `/image-cropper` | undefined |
| 4 | Rotate & Flip Image | `/rotate-flip-image` | undefined |
| 5 | Image Color Picker | `/color-picker` | undefined |
| 6 | Color Palette Extractor | `/color-palette` | undefined |
| 7 | EXIF Stripper | `/exif-stripper` | undefined |
| 8 | Photo Filters | `/photo-filters` | undefined |
| 9 | Image Resizer | `/image-resizer` | undefined |
| 10 | Image Converter | `/image-converter` | undefined |
| 11 | Image Border | `/image-border` | undefined |
| 12 | Circle Crop | `/circle-crop` | undefined |
| 13 | Meme Generator | `/image-meme` | undefined |
| 14 | Favicon Generator | `/favicon-generator` | undefined |
| 15 | Image to Base64 | `/image-to-base64` | undefined |
| 16 | Color Converter | `/color-converter` | undefined |
| 17 | Aspect Ratio Calculator | `/aspect-ratio-calculator` | undefined |
| 18 | QR Scan | `/qr-scan` | undefined |
| 19 | Image to ASCII | `/image-to-ascii` | undefined |
| 20 | Image Split | `/image-split` | undefined |
| 21 | Placeholder Generator | `/placeholder-generator` | undefined |
| 22 | Image Watermark | `/image-watermark` | undefined |
| 23 | Image Upscaler | `/image-upscale` | undefined |
| 24 | Image Pixelator | `/image-pixelate` | undefined |
| 25 | Image Joiner | `/image-joiner` | undefined |
| 26 | Frames to GIF | `/frames-to-gif` | undefined |
| 27 | Image Collage Maker | `/image-collage` | undefined |
| 28 | Image Metadata Viewer | `/image-metadata-viewer` | undefined |
| 29 | Sprite Sheet Editor | `/sprite-sheet-editor` | Drop a PNG and slice it into a frame grid (columns/rows or frame size), preview the animation at 2–24 FPS, and export a packed PNG plus a JSON manifest — 100% in-browser, nothing uploaded. |


### Video Tools (5)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Video to Frames | `/video-to-frames` | undefined |
| 2 | Video to GIF | `/video-to-gif` | undefined |
| 3 | Video Compressor | `/video-compressor` | undefined |
| 4 | Mute Video | `/mute-video` | undefined |
| 5 | Video Trimmer | `/video-trimmer` | undefined |


### Audio Tools (6)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Audio Trimmer | `/audio-trimmer` | undefined |
| 2 | Audio Converter | `/audio-converter` | undefined |
| 3 | MP4 to MP3 | `/mp4-to-mp3` | undefined |
| 4 | Audio Normalizer | `/audio-normalizer` | undefined |
| 5 | Audio Speed Changer | `/audio-speed-changer` | undefined |
| 6 | Audio Fade In / Out | `/audio-fade` | undefined |


### Entertainment (5)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Random Movie Picker | `/random-movie-picker` | undefined |
| 2 | Random Series Picker | `/random-series-picker` | undefined |
| 3 | Random Anime Picker | `/random-anime-picker` | undefined |
| 4 | Random Song Picker | `/random-song-picker` | undefined |
| 5 | Wallpapers | `/wallpapers` | undefined |


### Games & Randomizers (5)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Random Number Generator | `/random-number-generator` | undefined |
| 2 | Wheel Spinner | `/wheel-spinner` | undefined |
| 3 | Coin Flip | `/coin-flip` | undefined |
| 4 | Dice Roller | `/dice-roller` | undefined |
| 5 | Team Splitter | `/team-splitter` | undefined |


### Finance & Money (14)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Percentage Calculator | `/percentage-calculator` | undefined |
| 2 | Loan Calculator | `/loan-calculator` | undefined |
| 3 | Tip & Bill Split | `/tip-split-calculator` | undefined |
| 4 | Discount Calculator | `/discount-calculator` | undefined |
| 5 | Compound Interest Calculator | `/compound-interest-calculator` | undefined |
| 6 | Savings Goal Calculator | `/savings-goal-calculator` | undefined |
| 7 | Fuel Cost Calculator | `/fuel-cost-calculator` | undefined |
| 8 | Hourly to Salary Calculator | `/hourly-to-salary-calculator` | undefined |
| 9 | Salary to Hourly Calculator | `/salary-to-hourly-calculator` | undefined |
| 10 | Retirement Calculator | `/retirement-calculator` | undefined |
| 11 | Mortgage Calculator | `/mortgage-calculator` | undefined |
| 12 | Electricity Cost Calculator | `/electricity-cost-calculator` | undefined |
| 13 | VAT Calculator | `/vat-calculator` | undefined |
| 14 | Interest Rate Comparison | `/interest-rate-comparison` | undefined |


### Health & Fitness (8)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | BMI Calculator | `/bmi-calculator` | undefined |
| 2 | Calorie Calculator | `/calorie-calculator` | undefined |
| 3 | Due Date Calculator | `/due-date-calculator` | undefined |
| 4 | Sleep Calculator | `/sleep-calculator` | undefined |
| 5 | Water Intake Calculator | `/water-intake-calculator` | undefined |
| 6 | Ovulation Calculator | `/ovulation-calculator` | undefined |
| 7 | Body Fat Calculator | `/body-fat-calculator` | undefined |
| 8 | One Rep Max Calculator | `/one-rep-max-calculator` | undefined |


### Date, Time & Study (12)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Age Calculator | `/age-calculator` | undefined |
| 2 | Date Difference | `/date-difference-calculator` | undefined |
| 3 | Countdown Timer | `/countdown-timer` | undefined |
| 4 | Time Zone Converter | `/time-zone-converter` | undefined |
| 5 | Download Time Calculator | `/download-time-calculator` | undefined |
| 6 | GPA Calculator | `/gpa-calculator` | undefined |
| 7 | Final Grade Calculator | `/grade-calculator` | undefined |
| 8 | Date Add Calculator | `/date-add-calculator` | undefined |
| 9 | Week Number Calculator | `/week-number-calculator` | undefined |
| 10 | Pace Calculator | `/pace-calculator` | undefined |
| 11 | Time Clock Calculator | `/time-clock-calculator` | undefined |
| 12 | Stopwatch | `/stopwatch` | undefined |


### Text & Converters (20)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Word Counter | `/word-counter` | undefined |
| 2 | Case Converter | `/case-converter` | undefined |
| 3 | Unit Converter | `/unit-converter` | undefined |
| 4 | Text Diff | `/text-diff` | undefined |
| 5 | Text Cleaner | `/text-cleaner` | undefined |
| 6 | Slug Generator | `/slug-generator` | undefined |
| 7 | Lorem Ipsum Generator | `/lorem-ipsum-generator` | undefined |
| 8 | Find and Replace Text | `/find-and-replace-text` | undefined |
| 9 | Whitespace Cleaner | `/whitespace-cleaner` | undefined |
| 10 | Text Repeater | `/text-repeater` | undefined |
| 11 | String Reverser | `/string-reverser` | undefined |
| 12 | Random Line Picker | `/random-line-picker` | undefined |
| 13 | Invisible Character Remover | `/invisible-char-remover` | undefined |
| 14 | Readability Score Checker | `/readability-score` | undefined |
| 15 | Word Frequency Counter | `/word-frequency-counter` | undefined |
| 16 | Morse Code Translator | `/morse-code-translator` | undefined |
| 17 | Roman Numeral Converter | `/roman-numeral-converter` | undefined |
| 18 | Binary Text Converter | `/binary-text-converter` | undefined |
| 19 | Unicode Inspector | `/unicode-inspector` | undefined |
| 20 | Number to Words | `/number-to-words` | undefined |


### Developer Tools (18)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | JSON Formatter | `/json-formatter` | undefined |
| 2 | Base64 Encode / Decode | `/base64-codec` | undefined |
| 3 | Timestamp Converter | `/timestamp-converter` | undefined |
| 4 | Regex Tester | `/regex-tester` | undefined |
| 5 | UUID Generator | `/uuid-generator` | undefined |
| 6 | JSON / YAML Diff | `/json-yaml-diff` | undefined |
| 7 | URL Encoder | `/url-encoder` | undefined |
| 8 | HTML Entities | `/html-entities` | undefined |
| 9 | Base Converter | `/base-converter` | undefined |
| 10 | CSV to JSON | `/csv-to-json` | undefined |
| 11 | Cron Explainer | `/cron-explainer` | undefined |
| 12 | CSS Minifier | `/css-minifier` | undefined |
| 13 | JSON Minifier | `/json-minifier` | undefined |
| 14 | URL Parser | `/url-parser` | undefined |
| 15 | Markdown Table Generator | `/markdown-table-generator` | undefined |
| 16 | User-Agent Parser | `/user-agent-parser` | undefined |
| 17 | Color Contrast Checker | `/color-contrast-checker` | undefined |
| 18 | On-Screen Ruler | `/screen-ruler` | Calibrated px / cm / inch ruler with credit-card or manual-DPI calibration, a two-point distance measure and local persistence of the calibration factor. |


### Network & Domain (7)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Internet Speed Test | `/speed-test` | undefined |
| 2 | Domain Checker | `/domain-check` | undefined |
| 3 | Username Checker | `/username-check` | undefined |
| 4 | DNS Lookup | `/dns-lookup` | undefined |
| 5 | HTTP Status Checker | `/http-status` | undefined |
| 6 | IP Subnet Calculator | `/ip-subnet-calculator` | undefined |
| 7 | IP Range Expander | `/ip-range-expander` | undefined |


### Security & Auth (9)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | QR Generator | `/qr-generator` | undefined |
| 2 | JWT Decoder | `/jwt-decoder` | undefined |
| 3 | Password Generator | `/password-generator` | undefined |
| 4 | Hash Generator | `/hash-generator` | undefined |
| 5 | AES File Lock | `/aes-file-lock` | undefined |
| 6 | TOTP Generator | `/totp-generator` | undefined |
| 7 | Caesar Cipher | `/caesar-cipher` | undefined |
| 8 | Password Strength Checker | `/password-strength-checker` | undefined |
| 9 | Basic Auth Generator | `/basic-auth-generator` | undefined |


### Typing Speed (4)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Typing Speed Test | `/typing-speed-test` | undefined |
| 2 | Falling Words | `/typing-falling-words` | undefined |
| 3 | Word Sprint | `/typing-word-sprint` | undefined |
| 4 | Code Typing Practice | `/typing-code-practice` | undefined |

### Games & Arcade (23)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | 2048 | `/game-2048` | Slide-and-merge puzzle with smooth tile motion, undo last move, arrow/WASD keys and touch swipes, and a locally stored best score. |
| 2 | Snake | `/game-snake` | Canvas snake on a 20×20 grid with slow/normal/fast speed levels, pause & restart, arrow/WASD keys plus a mobile d-pad, and a local high score. |
| 3 | Tetris | `/game-tetris` | Full block-stacker with rotation, ghost piece, hold slot, next-piece preview, level speed ramp, hard drop, pause, and high-score tracking. |
| 4 | Minesweeper | `/game-minesweeper` | Beginner / Intermediate / Expert boards, first-click safety, flood reveal, a mobile-friendly flag mode toggle, timer, and best times. |
| 5 | Memory Cards | `/game-memory-cards` | Emoji pair-matching in 4×4 and 4×6 grids with a move counter, timer, and locally saved best times. |
| 6 | Reaction Time Test | `/reaction-time-test` | 5-round reflex test with an early-click guard, average milliseconds, and a personal best kept on-device. |
| 7 | Click Speed Test | `/click-speed-test` | 1s / 5s / 10s / 30s click sprints with a live CPS readout and per-duration best scores. |
| 8 | Chess | `/game-chess` | Full-rules chess — castling, en passant, promotion, check/checkmate/stalemate — with an alpha-beta AI opponent and two-player pass-and-play, plus SAN move history. |
| 9 | Backgammon | `/game-backgammon` | Dice-driven checker racing with blocked points, blots and bearing off against a scored AI. |
| 10 | Connect Four | `/game-connect-four` | Disc-dropping four-in-a-row with an AI or two-player on one device and instant win detection. |
| 11 | Tic-Tac-Toe | `/game-tic-tac-toe` | The 3×3 classic with a perfect full-depth minimax AI or local two-player mode. |
| 12 | Solitaire | `/game-solitaire` | Classic Klondike with tableau builds, foundations, stock recycling and an undo history. |
| 13 | Blackjack | `/game-blackjack` | Play-money blackjack with hit, stand and double against a dealer that stands on all 17s; chips persist locally. |
| 14 | Texas Hold'em | `/game-texas-holdem` | Heads-up hold'em against a heuristic AI with pre-flop-to-river betting, pot odds and play-money chips. |
| 15 | Video Poker | `/game-video-poker` | Jacks-or-better five-card draw with hold/draw scoring against a visible paytable and a local coin bank. |
| 16 | High or Low | `/game-high-or-low` | Higher-or-lower card streak game with tie pushes and a locally tracked best run. |
| 17 | Breakout | `/game-breakout` | Canvas brick-smasher with paddle-angle physics, lives and instant restarts. |
| 18 | Lander | `/game-lander` | Lunar-lander physics toy: rotate, thrust and manage fuel for a gentle touchdown. |
| 19 | Bingo Card Generator | `/bingo-card-generator` | Generates any number of randomized B-1–O-75 cards with one-click print/copy export for game night. |
| 20 | Tournament Bracket | `/tournament-bracket` | Single or double elimination brackets from a pasted name list with seeded rounds and automatic advancement. |
| 21 | Rock Paper Scissors | `/rock-paper-scissors` | Best-of RPS with an adaptive throw, streak tracking and a locally kept best streak. |
| 22 | Number Guessing | `/number-guessing` | Higher/lower hint loop over a configurable range with a best-attempt counter. |
| 23 | Pixel Game Maker | `/pixel-game-maker` | Tile-map sandbox (walls, floors, spikes, coins, spawn) with paint/erase, import and validated JSON level export. |

### Word & Geography Quizzes (9)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Wordle | `/wordle` | Unlimited play plus a daily deterministic word, on-screen keyboard with duplicate-aware color feedback, and streak/win stats in `localStorage`. |
| 2 | Guess the Flag | `/guess-the-flag` | Continent-filtered flag quiz rendered with pure emoji flags (zero external image fetches), 10-question or endless mode, score and streak. |
| 3 | Guess the Capital | `/guess-the-capital` | Region-filtered multiple-choice capitals quiz with a continent hint toggle, score/streak tracking, and a 10-question round. |
| 4 | Sudoku | `/sudoku` | Locally generated puzzles with Easy/Medium/Hard givens, uniqueness-first clue removal, pencil-mark notes, conflict highlighting, timer and per-difficulty best times. |
| 5 | Crossword Puzzle | `/crossword-puzzle` | Curated offline mini grids with across/down clue lists, direction jumping, letter checking and reveal helpers. |
| 6 | Hangman | `/hangman` | Category word lists, six-guess staged SVG gallows, on-screen plus physical keyboard input and a persisted streak. |
| 7 | Word Scramble | `/word-scramble` | 60-second unscramble rounds with skip, streak scoring and a locally saved best score. |
| 8 | Word Search | `/word-search` | 8-direction word placement in preset themes or custom word lists, click-first/last selection, found-word strike-through and a timer. |
| 9 | World Map Quiz | `/world-map-quiz` | Interactive hand-drawn SVG world map with click-the-continent and country-to-continent rounds, continent filters and streak tracking — zero external image fetches. |

### Online Compilers & Playgrounds (6)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | JavaScript Playground | `/js-playground` | Sandboxed in-browser execution inside a blob Web Worker (zero eval in the page), a mini code editor with Tab indenting, captured console output, 5/10/30-second run timeouts and reset — code never leaves the browser. |
| 2 | Python Compiler | `/python-compiler` | Client-side CPython via a web-worker Pyodide runtime (jsDelivr CDN, `wasm-unsafe-eval` approved), warm-worker caching for instant reruns, stdin support and streamed stdout capture. |
| 3 | Multi-Language Online Compiler | `/online-compiler` | Java, C++, C, Go, Rust, TypeScript and SQL execution through a stateless Cloudflare Worker proxy to the free Piston API — 60 KB input cap, 15 s timeout, 429 back-off and `stdin` support. |
| 4 | Weather Forecast | `/weather` | City search (geocoding) or one-click geolocation behind the Worker proxy to Open-Meteo: current conditions, 7-day daily outlook and a 24-hour temperature strip. |
| 5 | Game Price Comparison | `/game-deals` | Store-filtered game deal search via the Worker proxy to CheapShark, price-sorted with the cheapest storefront badge — no API keys in the client. |
| 6 | PC Game Requirements Checker | `/game-requirements` | Runs fully in the browser: hardware detection (CPU threads, RAM, WebGL renderer/adapter, display) matched against a curated 14-game spec table with pass/borderline verdicts. |

## SEO Spoke Landing Pages (10)

Programmatic landing pages defined in [`src/data/seo-spokes.ts`](src/data/seo-spokes.ts). They are **not** tools: each one reuses its hub tool's lazy client with a pre-applied filter, so the registry (and `extension/tools.json`) stays at 199 while search engines get a focused page per intent.

| # | Route | Hub tool | Pre-applied filter |
| --- | --- | --- | --- |
| 39 | `/wallpapers/anime` | Wallpapers | Anime category, PC widescreen |
| 40 | `/wallpapers/cars` | Wallpapers | Cars category, PC widescreen |
| 41 | `/wallpapers/football` | Wallpapers | Football category, PC widescreen |
| 42 | `/wallpapers/dark-minimal` | Wallpapers | Dark/Minimal category, PC widescreen |
| 43 | `/wallpapers/phone` | Wallpapers | Phone (portrait 9x16, 9x19.5, 10x16) |
| 44 | `/random-movie-picker/horror` | Random Movie Picker | Horror genre filter |
| 45 | `/random-movie-picker/sci-fi` | Random Movie Picker | Sci-Fi genre filter |
| 46 | `/random-movie-picker/comedy` | Random Movie Picker | Comedy genre filter |
| 47 | `/random-anime-picker/shonen` | Random Anime Picker | Shonen genre filter |
| 48 | `/random-anime-picker/slice-of-life` | Random Anime Picker | Slice of Life genre filter |

Every spoke carries a unique `<title>` / meta description / `<h1>` / canonical, `Home › Hub › Spoke` breadcrumbs with `BreadcrumbList` JSON-LD, `FAQPage` JSON-LD, internal links to its hub and sibling spokes via the shared Related Tools grid, and is listed in `sitemap.xml`.

---

**Total tools:** 199 (+ 10 SEO spoke landing pages) · **Last updated:** 2026-12-25 · Registry of record: [`src/data/tools.ts`](src/data/tools.ts) · Spoke registry: [`src/data/seo-spokes.ts`](src/data/seo-spokes.ts) · Browser-extension catalog: [`extension/tools.json`](extension/tools.json) (regenerate with `node extension/sync-tools.mjs`).
