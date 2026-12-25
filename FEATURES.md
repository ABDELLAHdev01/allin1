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
| Command palette quick switcher | `src/components/CommandPalette.tsx` | Global `Ctrl+K` / `⌘+K` (plus a navbar button) over all 155 tools — instant filtering by name/slug/category/keywords, pinned favorites and recently used tools surfaced first, full keyboard navigation (arrows, Enter, Escape) with the ARIA combobox pattern. 100% client-side, CSP-safe. |
| Breadcrumbs + `BreadcrumbList` JSON-LD | `src/components/Breadcrumbs.tsx` | Every tool page renders a visible `Home › Category › Tool` trail; prerendered shells inline valid `BreadcrumbList` schema (`https://allin1place.app` URLs, zero query strings) and category pills carry matching `#category-*` anchors on the homepage. |
| Related Tools crawl graph | `src/components/RelatedTools.tsx` | 4–6 internal-link cards under every tool page — curated cross-category pairings (e.g. `/wallpapers` ↔ image/anime tools) plus same-category siblings, never linking to the current tool. |
| `WebApplication` JSON-LD | `vite.config.ts` (`seoPrerender`) | Each prerendered tool shell inlines compact `WebApplication` schema (name, clean URL, `applicationCategory`, `offers` $0 USD, `operatingSystem: Any`) for rich results without client-bundle cost. |
| SEO spoke landing pages | `src/data/seo-spokes.ts`, `src/pages/Spoke.tsx` | 10 prerendered programmatic landing pages (155 tools + 10 spokes) that pre-filter an existing hub tool — 4 wallpaper categories + phone portrait under `/wallpapers/*`, and horror / sci-fi / comedy + shonen / slice-of-life under the random pickers. Unique titles, descriptions, h1s and self-canonicals with hub breadcrumbs, sibling-spoke links and `FAQPage` JSON-LD — zero backend duplication. |
| Homepage directory polish | `src/pages/Home.tsx`, `src/components/ToolCard`-layout, `src/components/AdSlot.tsx`, `src/components/CommandPalette.tsx` | Uniform card heights with an `items-start justify-between` header (pin/arrow icons never overlap the title), the `Browser`/`Edge` badge on its own row, 2-line clamped descriptions, an `xl:grid-cols-4` grid, an `Entertainment` category chip (8 tools: Wallpapers, the 4 random pickers, Wheel Spinner, Coin Flip, Dice Roller), the ad placeholder hidden until a real ad unit is configured, and an icon-only navbar search trigger on the homepage while the hero search is visible. |
| Persistent sidebar app shell | `src/components/AppShell.tsx`, `src/App.tsx`, `src/components/Layout.tsx` | DevTools-style workspace chrome on every route: a fixed 260px desktop sidebar (brand header, All tools link, all 9 category accordions with live tool counts, and real `<a href>` links for all 155 tools even while collapsed), a mobile hamburger drawer (overlay click, Escape and route-change auto-close), a slim sticky top bar with the `Ctrl+K` palette trigger and theme toggle, and a slim footer. Sidebar category clicks double as homepage workspace filters via `#category-*` hash navigation. |
| Homepage overview redesign | `src/pages/Home.tsx` | Scannable default view inside the app shell instead of a 155-card wall: hero with 100% free / no sign-up / local-first trust pills, live search, 8 curated **Popular tools** cards, a slim multi-column **All tools** text-link directory above the footer keeping every tool crawlable on `/`, sidebar-driven category switching with a clear reset, and the AD placeholder hidden until a real ad unit is configured. |
| Branding | `public/logo.png`, `index.html`, `src/components/Layout.tsx` | Site logo in the navbar, favicon and apple-touch-icon. |
| Prerendered SEO shells | `vite.config.ts` (`seoPrerender`) | Build writes 155 crawler-ready tool route shells plus 10 spoke shells, each with a unique `<title>`, meta description, self-canonical + OG tags and visible-matching `FAQPage` JSON-LD. |
| Sitemap & robots generator | `vite.config.ts` | Build-time generation of `dist/sitemap.xml` (home + 155 tools + 10 spokes) and `dist/robots.txt` from the registry. |
| Browser extension | `extension/` | Manifest V3 quick-tools extension (popup + background); catalog synced from the registry with `node extension/sync-tools.mjs`, base URL in `extension/config.js`. |

## Tool Catalog (155 tools)

### PDF (19)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Image to PDF | `/image-to-pdf` | Convert images to a single PDF. |
| 2 | Merge PDF | `/merge-pdf` | Combine PDFs into one file. |
| 3 | Split PDF | `/split-pdf` | Extract page ranges from a PDF. |
| 4 | Delete PDF Pages | `/delete-pdf-pages` | Remove pages from a PDF. |
| 5 | Rotate PDF | `/rotate-pdf` | Rotate PDF pages by 90°, 180° or 270°. |
| 6 | Compress PDF | `/compress-pdf` | Shrink PDF file size without uploads. |
| 7 | PDF Watermark | `/pdf-watermark` | Stamp text across every PDF page. |
| 8 | Add Page Numbers to PDF | `/pdf-page-numbers` | Number PDF pages in any format. |
| 9 | Sign PDF | `/sign-pdf` | Draw a signature onto a PDF. |
| 10 | PDF Metadata Editor | `/pdf-metadata-editor` | Edit PDF title, author and keywords. |
| 11 | PDF Attachments | `/pdf-attachments` | Embed files inside a PDF. |
| 12 | Insert PDF Pages | `/insert-pdf-pages` | Place pages of one PDF inside another. |
| 13 | Reorder PDF Pages | `/reorder-pdf-pages` | Rearrange the pages of a PDF. |
| 14 | PDF to Image | `/pdf-to-image` | Render PDF pages to images. |
| 15 | PDF to Text | `/pdf-to-text` | Extract text from PDF pages. |
| 16 | PDF Page Size | `/pdf-page-size` | Inspect PDF page dimensions. |
| 17 | PDF Page Counter | `/pdf-page-count` | Count pages and sizes in a PDF. |
| 18 | Flatten PDF Forms | `/flatten-pdf-forms` | Flatten fillable PDF form fields. |
| 19 | PDF Text Search | `/pdf-text-search` | Search text across PDF pages. |

### Images (25)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | WebP to PNG | `/webp-to-png` | Convert WebP images to PNG. |
| 2 | Image Compressor | `/image-compress` | Make image files smaller. |
| 3 | Image Cropper | `/image-cropper` | Crop images to exact pixels or a ratio. |
| 4 | Rotate & Flip Image | `/rotate-flip-image` | Rotate and mirror images without re-upload. |
| 5 | Image Color Picker | `/color-picker` | Pick any pixel color from an image. |
| 6 | Color Palette Extractor | `/color-palette` | Extract dominant colors from an image. |
| 7 | EXIF Stripper | `/exif-stripper` | Remove EXIF, GPS and camera data. |
| 8 | Photo Filters | `/photo-filters` | Adjust brightness, color and blur live. |
| 9 | Image Resizer | `/image-resizer` | Resize images with presets or scale. |
| 10 | Image Converter | `/image-converter` | Convert between PNG, JPG, WebP and AVIF. |
| 11 | Image Border | `/image-border` | Add a colored border to images. |
| 12 | Circle Crop | `/circle-crop` | Crop photos into circles. |
| 13 | Meme Generator | `/image-meme` | Add classic meme captions to images. |
| 14 | Favicon Generator | `/favicon-generator` | Cut a logo into favicon sizes. |
| 15 | QR Scan | `/qr-scan` | Read QR codes from images. |
| 16 | Image to ASCII | `/image-to-ascii` | Turn images into text art. |
| 17 | Image Split | `/image-split` | Slice images into grid tiles. |
| 18 | Placeholder Generator | `/placeholder-generator` | Create placeholder images. |
| 19 | Image Watermark | `/image-watermark` | Stamp text watermarks on images. |
| 20 | Image Upscaler | `/image-upscale` | Upscale images 2x, 3x or 4x. |
| 21 | Image Pixelator | `/image-pixelate` | Pixelate images for retro effects. |
| 22 | Image Joiner | `/image-joiner` | Join images side by side or stacked. |
| 23 | Frames to GIF | `/frames-to-gif` | Turn images into an animated GIF. |
| 24 | Image Collage Maker | `/image-collage` | Build grid collages from images. |
| 25 | Image Metadata Viewer | `/image-metadata-viewer` | Inspect image type, size and markers. |

### Video & Audio (11)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Video to Frames | `/video-to-frames` | Extract still frames from video. |
| 2 | Video to GIF | `/video-to-gif` | Turn clips into animated GIFs. |
| 3 | Video Compressor | `/video-compressor` | Shrink videos with quality presets. |
| 4 | Mute Video | `/mute-video` | Strip audio from video clips. |
| 5 | Video Trimmer | `/video-trimmer` | Cut clips by start and end time. |
| 6 | Audio Trimmer | `/audio-trimmer` | Cut audio to exact seconds. |
| 7 | Audio Converter | `/audio-converter` | Convert audio to WAV or MP3. |
| 8 | MP4 to MP3 | `/mp4-to-mp3` | Extract MP3 audio from video. |
| 9 | Audio Normalizer | `/audio-normalizer` | Peak-normalize audio to a target level. |
| 10 | Audio Speed Changer | `/audio-speed-changer` | Speed audio up or slow it down. |
| 11 | Audio Fade In / Out | `/audio-fade` | Add fade-in and fade-out to audio. |

### Entertainment (8)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Wallpapers | `/wallpapers` | Browse and download SFW wallpapers for PC and phone. |
| 2 | Random Movie Picker | `/random-movie-picker` | Pick a random movie when you cannot decide. |
| 3 | Random Series Picker | `/random-series-picker` | Pick a random TV series to binge next. |
| 4 | Random Anime Picker | `/random-anime-picker` | Pick a random anime series or film. |
| 5 | Random Song Picker | `/random-song-picker` | Pick a random song from a curated hit pool. |
| 6 | Wheel Spinner | `/wheel-spinner` | Spin a wheel to pick a random name. |
| 7 | Coin Flip | `/coin-flip` | Flip one or many fair coins. |
| 8 | Dice Roller | `/dice-roller` | Roll any number of dice online. |

### Network (7)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Internet Speed Test | `/speed-test` | Measure your connection speed. |
| 2 | Domain Checker | `/domain-check` | Look up domain registration. |
| 3 | Username Checker | `/username-check` | Check a handle across platforms. |
| 4 | DNS Lookup | `/dns-lookup` | Inspect A, AAAA, MX, TXT & more records. |
| 5 | HTTP Status Checker | `/http-status` | Check any URL’s status and redirects. |
| 6 | IP Subnet Calculator | `/ip-subnet-calculator` | Work out IPv4 subnets from CIDR. |
| 7 | IP Range Expander | `/ip-range-expander` | Expand CIDR or IP ranges to hosts. |

### Text (20)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | QR Generator | `/qr-generator` | Generate PNG & SVG QR codes. |
| 2 | Word Counter | `/word-counter` | Count words, characters and reading time. |
| 3 | Case Converter | `/case-converter` | Switch text between nine letter cases. |
| 4 | Text Diff | `/text-diff` | Compare two texts word by word. |
| 5 | Text Cleaner | `/text-cleaner` | Trim, sort and dedupe lines. |
| 6 | Slug Generator | `/slug-generator` | Turn titles into URL slugs. |
| 7 | Lorem Ipsum Generator | `/lorem-ipsum-generator` | Create placeholder paragraphs. |
| 8 | Find and Replace Text | `/find-and-replace-text` | Replace text with find options. |
| 9 | Whitespace Cleaner | `/whitespace-cleaner` | Collapse and clean messy whitespace. |
| 10 | Text Repeater | `/text-repeater` | Repeat text N times with separators. |
| 11 | String Reverser | `/string-reverser` | Reverse text by characters, words or lines. |
| 12 | Random Line Picker | `/random-line-picker` | Pick random lines from a list. |
| 13 | Invisible Character Remover | `/invisible-char-remover` | Strip zero-width and hidden characters. |
| 14 | Readability Score Checker | `/readability-score` | Flesch reading-ease and grade level. |
| 15 | Word Frequency Counter | `/word-frequency-counter` | Count word frequencies in text. |
| 16 | Morse Code Translator | `/morse-code-translator` | Translate text to and from Morse. |
| 17 | Roman Numeral Converter | `/roman-numeral-converter` | Numbers to and from Roman numerals. |
| 18 | Binary Text Converter | `/binary-text-converter` | Convert text to and from binary. |
| 19 | Unicode Inspector | `/unicode-inspector` | Inspect code points character by character. |
| 20 | Number to Words | `/number-to-words` | Spell numbers out in English words. |

### Security (8)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | JWT Decoder | `/jwt-decoder` | Inspect token headers and claims. |
| 2 | Password Generator | `/password-generator` | Strong random passwords and passphrases. |
| 3 | Hash Generator | `/hash-generator` | SHA-1/256/384/512 hashes of any text. |
| 4 | AES File Lock | `/aes-file-lock` | Password-encrypt any file with AES-GCM. |
| 5 | TOTP Generator | `/totp-generator` | Generate 2FA codes from a secret key. |
| 6 | Caesar Cipher | `/caesar-cipher` | Encode and decode Caesar shifts. |
| 7 | Password Strength Checker | `/password-strength-checker` | Rate password strength and entropy. |
| 8 | Basic Auth Generator | `/basic-auth-generator` | Build a Basic Authorization header. |

### Dev (19)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | JSON Formatter | `/json-formatter` | Format and tidy up JSON. |
| 2 | Base64 Encode / Decode | `/base64-codec` | Convert text to and from Base64. |
| 3 | Timestamp Converter | `/timestamp-converter` | Convert Unix timestamps and dates. |
| 4 | Regex Tester | `/regex-tester` | Test regular expressions with highlights. |
| 5 | UUID Generator | `/uuid-generator` | Create v4 UUIDs in bulk. |
| 6 | JSON / YAML Diff | `/json-yaml-diff` | Compare JSON or YAML data. |
| 7 | Image to Base64 | `/image-to-base64` | Encode images as Base64 data URIs. |
| 8 | URL Encoder | `/url-encoder` | Encode or decode URL components. |
| 9 | HTML Entities | `/html-entities` | Escape or unescape HTML markup. |
| 10 | Base Converter | `/base-converter` | Convert numbers between bases. |
| 11 | CSV to JSON | `/csv-to-json` | Turn CSV rows into JSON arrays. |
| 12 | Cron Explainer | `/cron-explainer` | Describe cron schedules in plain words. |
| 13 | Color Converter | `/color-converter` | Convert colors between HEX, RGB and HSL. |
| 14 | CSS Minifier | `/css-minifier` | Minify CSS and see the savings. |
| 15 | JSON Minifier | `/json-minifier` | Minify JSON to one compact line. |
| 16 | URL Parser | `/url-parser` | Break a URL into its parts. |
| 17 | Markdown Table Generator | `/markdown-table-generator` | Turn CSV rows into a Markdown table. |
| 18 | User-Agent Parser | `/user-agent-parser` | Parse a User-Agent into browser and OS. |
| 19 | Color Contrast Checker | `/color-contrast-checker` | Check WCAG contrast between colors. |

### Calculators (38)

| # | Tool | Route | Description |
| --- | --- | --- | --- |
| 1 | Age Calculator | `/age-calculator` | Exact age in years, months and days. |
| 2 | Percentage Calculator | `/percentage-calculator` | Percent of a number, share and change. |
| 3 | Unit Converter | `/unit-converter` | Length, mass, volume, speed, data and more. |
| 4 | Loan Calculator | `/loan-calculator` | Monthly payment, interest and totals. |
| 5 | Tip & Bill Split | `/tip-split-calculator` | Split the bill with tip per person. |
| 6 | Discount Calculator | `/discount-calculator` | Sale price, savings and tax. |
| 7 | Date Difference | `/date-difference-calculator` | Days, weeks and working days between dates. |
| 8 | Random Number Generator | `/random-number-generator` | Cryptographically random numbers in a range. |
| 9 | Countdown Timer | `/countdown-timer` | Set a timer with presets and alerts. |
| 10 | BMI Calculator | `/bmi-calculator` | Check body mass index with categories. |
| 11 | Calorie Calculator | `/calorie-calculator` | Work out BMR and daily calorie needs. |
| 12 | Team Splitter | `/team-splitter` | Split names into balanced teams. |
| 13 | Due Date Calculator | `/due-date-calculator` | Estimate a pregnancy due date. |
| 14 | Time Zone Converter | `/time-zone-converter` | Convert times across world time zones. |
| 15 | Compound Interest Calculator | `/compound-interest-calculator` | Project savings growth with compound interest. |
| 16 | Aspect Ratio Calculator | `/aspect-ratio-calculator` | Simplify screen and image ratios. |
| 17 | Savings Goal Calculator | `/savings-goal-calculator` | See when you hit your savings goal. |
| 18 | Download Time Calculator | `/download-time-calculator` | Estimate download time for a file size. |
| 19 | Fuel Cost Calculator | `/fuel-cost-calculator` | Trip fuel needed and total cost. |
| 20 | Hourly to Salary Calculator | `/hourly-to-salary-calculator` | Convert hourly pay to annual salary. |
| 21 | Salary to Hourly Calculator | `/salary-to-hourly-calculator` | Convert annual salary to hourly pay. |
| 22 | Retirement Calculator | `/retirement-calculator` | Project your retirement nest egg. |
| 23 | Mortgage Calculator | `/mortgage-calculator` | Monthly payment and total interest. |
| 24 | Electricity Cost Calculator | `/electricity-cost-calculator` | What your devices cost to run. |
| 25 | Sleep Calculator | `/sleep-calculator` | Bedtimes by 90-minute sleep cycles. |
| 26 | Water Intake Calculator | `/water-intake-calculator` | Your daily water target. |
| 27 | Ovulation Calculator | `/ovulation-calculator` | Estimate ovulation and fertile days. |
| 28 | GPA Calculator | `/gpa-calculator` | Weighted GPA on a 4.0 scale. |
| 29 | Final Grade Calculator | `/grade-calculator` | Score needed on the final exam. |
| 30 | Body Fat Calculator | `/body-fat-calculator` | Navy-method body fat estimate. |
| 31 | One Rep Max Calculator | `/one-rep-max-calculator` | Estimate your 1RM from reps. |
| 32 | Date Add Calculator | `/date-add-calculator` | Add or subtract time from a date. |
| 33 | Week Number Calculator | `/week-number-calculator` | ISO week numbers, both directions. |
| 34 | VAT Calculator | `/vat-calculator` | Add, remove or extract VAT. |
| 35 | Pace Calculator | `/pace-calculator` | Running pace, speed and finish times. |
| 36 | Time Clock Calculator | `/time-clock-calculator` | Total worked hours from time entries. |
| 37 | Interest Rate Comparison | `/interest-rate-comparison` | Compare two loan offers side by side. |
| 38 | Stopwatch | `/stopwatch` | Lap stopwatch with split times. |

## SEO Spoke Landing Pages (10)

Programmatic landing pages defined in [`src/data/seo-spokes.ts`](src/data/seo-spokes.ts). They are **not** tools: each one reuses its hub tool's lazy client with a pre-applied filter, so the registry (and `extension/tools.json`) stays at 155 while search engines get a focused page per intent.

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

**Total tools:** 155 (+ 10 SEO spoke landing pages) · **Last updated:** 2026-12-24 · Registry of record: [`src/data/tools.ts`](src/data/tools.ts) · Spoke registry: [`src/data/seo-spokes.ts`](src/data/seo-spokes.ts) · Browser-extension catalog: [`extension/tools.json`](extension/tools.json) (regenerate with `node extension/sync-tools.mjs`).
