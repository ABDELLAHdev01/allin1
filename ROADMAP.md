# ROADMAP

Build order for allin1place.app. Each phase ends in a green `npm run build` and a deployable state. All rules in [AGENTS.md](AGENTS.md) apply during every phase.

## Phase 1 — Foundation

- [x] Vite + React 19 + TypeScript (strict) + Tailwind CSS scaffold
- [x] `src/data/tools.ts` registry (slug, title, description, icon, lazy import)
- [x] Minimal homepage: tool grid, `Ctrl+K` / `/` search, light/dark mode
- [x] Shared `<ToolLayout />` component
- [x] Shared `<Dropzone />` component (drag & drop + file picker)

## Phase 2 — Client-Side MVP

- [x] Image Converter — `webp-to-png` first, then PNG / JPG / WebP / AVIF in both directions (client-side via `<canvas>`)
- [x] Image Compressor — `browser-image-compression` with quality + target-size controls
- [x] Image to PDF — `jsPDF`
- [x] Merge PDF — `pdf-lib`
- [x] JSON Formatter — format / minify / validate

## Phase 3 — Edge & Network

- [x] `wrangler.toml` + `worker/` (stateless Cloudflare Worker)
- [x] Internet Speed Test — `/api/speed/ping`, `/api/speed/down`, `/api/speed/up` with `Cache-Control: no-store`
- [x] Domain Availability Checker — RDAP
- [x] Username Availability Checker
- [x] DNS Lookup — A, AAAA, CNAME, MX, TXT, NS
- [x] HTTP Status Checker — URL → status code

## Phase 4 — Expansion

**PDF suite**

- [ ] Split PDF
- [ ] Compress PDF
- [ ] PDF to Image
- [ ] Rotate PDF
- [ ] Sign PDF
- [ ] Protect / Unlock PDF

**Image suite**

- [ ] HEIC to JPG
- [ ] Image Resizer / Cropper
- [ ] EXIF Stripper
- [ ] Color Picker

**Media suite** (lazy-loaded `FFmpeg.wasm`)

- [ ] Video Compressor
- [ ] Video to GIF
- [ ] MP4 to MP3
- [ ] Audio Converter

**Text / Security / Dev / Calculators**

- [x] Base64 Encode / Decode
- [x] JWT Decoder
- [x] UUID Generator
- [ ] Word Counter
- [ ] Case Converter
- [ ] Diff Checker
- [ ] Password Generator
- [ ] Hash Generator
- [ ] JWT Decoder
- [ ] Base64 Encode / Decode
- [ ] Regex Tester
- [ ] Timestamp Converter
- [ ] UUID Generator
- [ ] Unit Converter
- [ ] Time Zone Converter
