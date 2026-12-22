export interface ToolFaq {
  question: string
  answer: string
}

export interface ToolSeoEntry {
  /** Intent-matched <title> targeting format + action + edge-case queries. */
  title: string
  /** Search-result copy: what it does, key formats, client-side privacy. */
  description: string
  /** Visible problem/solution intro rendered under the tool header. */
  intro: string
  /** 3–4 practical Q&As; also emitted as FAQPage JSON-LD in the prerendered shell. */
  faqs: ToolFaq[]
}

export const TOOL_SEO: Record<string, ToolSeoEntry> = {
  'webp-to-png': {
    title: 'Convert WebP to PNG Online Free — No Upload, No Watermark',
    description:
      'Convert WebP images to PNG instantly in your browser. Free and unlimited, with no upload, no sign-up and no watermark — files never leave your device.',
    intro:
      'Stuck with a .webp file an app, CMS or editor refuses? Drop it below and download a crisp PNG in seconds. Conversion runs entirely in your browser, so the image never leaves your device.',
    faqs: [
      {
        question: 'Are my images uploaded to a server?',
        answer: 'No. The WebP to PNG conversion runs entirely in your browser using the canvas API. Nothing is transmitted, stored or logged anywhere.',
      },
      {
        question: 'Which image formats are supported?',
        answer: 'Any image your browser can decode works as input — WebP, JPG, PNG, GIF and AVIF. The output is always a PNG, which keeps transparency intact.',
      },
      {
        question: 'Is there a file size or usage limit?',
        answer: 'There is no cap and no account. Because nothing is uploaded, the practical limit is your device memory — most photos convert in under a second.',
      },
    ],
  },
  'image-compress': {
    title: 'Compress Images Online — Shrink JPG, PNG & WebP for Free',
    description:
      'Reduce image file sizes in your browser without uploading. Free compressor for JPG, PNG and WebP with a quality slider, max-width control and instant preview.',
    intro:
      'Make photos lighter for email, marketplaces or Core Web Vitals without sending them anywhere. Pick a quality level and maximum width, compress locally, then compare sizes and download.',
    faqs: [
      {
        question: 'Do compressed images leave my computer?',
        answer: 'Never. Compression runs locally in your browser with WebAssembly. Your originals and results stay on your machine.',
      },
      {
        question: 'Which formats can I compress?',
        answer: 'JPG, PNG and WebP inputs are supported. Output stays in the same format, with an optional max-width to shrink large camera photos further.',
      },
      {
        question: 'How much smaller will my images get?',
        answer: 'Typical photos drop 50 to 90 percent depending on the quality you choose. The tool previews the result before you download, so you stay in control.',
      },
    ],
  },
  'image-to-pdf': {
    title: 'Image to PDF Converter — Turn JPG & PNG into a PDF Free',
    description:
      'Combine JPG, PNG or WebP images into one PDF directly in your browser. Free image to PDF converter with no upload, no watermark and no page limit.',
    intro:
      'Collect scans, screenshots or photos into a single tidy PDF without installing anything. Images are embedded locally with pdf-lib, so they never leave your device.',
    faqs: [
      {
        question: 'Do my images or the finished PDF get uploaded?',
        answer: 'No. The PDF is assembled inside your browser with pdf-lib. Nothing is sent to a server and nothing is stored.',
      },
      {
        question: 'Which image formats are supported?',
        answer: 'JPG and PNG inputs are embedded natively; WebP and other browser-decodable images are converted first. Every image becomes its own page.',
      },
      {
        question: 'Is there a watermark or page limit?',
        answer: 'None. There are no watermarks, no page count limits and no sign-up — the whole conversion is free and unlimited.',
      },
    ],
  },
  'merge-pdf': {
    title: 'Merge PDF Files Online Free — Combine PDFs Without Uploading',
    description:
      'Merge multiple PDFs into one document directly in your browser. Free PDF combiner with no upload, no watermark, no page limit and instant download.',
    intro:
      'Combine reports, scans or invoices into one PDF in a few clicks. Drag files in, arrange the order and download the merged document — pages are stitched locally with pdf-lib.',
    faqs: [
      {
        question: 'Do my PDFs leave the browser?',
        answer: 'No. Merging happens locally in your browser. Your documents are never uploaded, stored or seen by a server.',
      },
      {
        question: 'Can I control the order of the merged PDFs?',
        answer: 'Yes. Files are merged in the order listed, and you can remove or reorder them before merging to build the exact document you need.',
      },
      {
        question: 'Are there file size or page limits?',
        answer: 'No imposed limits. Because everything runs locally, the ceiling is your device memory — most everyday documents merge in seconds.',
      },
    ],
  },
  'json-formatter': {
    title: 'JSON Formatter & Validator — Pretty Print or Minify JSON',
    description:
      'Format, validate and minify JSON directly in your browser. Instant syntax errors with line numbers, indent controls and one-click copy — free, no upload.',
    intro:
      'Paste messy JSON and get clean, readable output — or minify it for production. Parsing happens locally with precise error positions, so API payloads and configs stay private.',
    faqs: [
      {
        question: 'Is my JSON sent to a server?',
        answer: 'No. Parsing and formatting run entirely in your browser. Tokens, credentials and API responses never leave your machine.',
      },
      {
        question: 'Does it show where JSON is broken?',
        answer: 'Yes. Invalid JSON produces a precise error with line and column so you can fix the exact character instead of hunting manually.',
      },
      {
        question: 'Can I minify JSON too?',
        answer: 'Yes. Switch between pretty-printed and minified output, control indentation, and copy the result with one click.',
      },
    ],
  },
  'speed-test': {
    title: 'Internet Speed Test — Download, Upload, Ping & Jitter Check',
    description:
      'Measure your download and upload speed, ping and jitter in about 20 seconds. Lightweight browser speed test streaming real bytes from the Cloudflare edge.',
    intro:
      'Run a quick, honest speed check straight from your browser — no app install, no account. Real bytes are streamed to and from the nearest Cloudflare edge, and the tool tells you exactly how much data a run uses.',
    faqs: [
      {
        question: 'How does the speed test measure my connection?',
        answer: 'It streams real payloads over multiple parallel connections to and from Cloudflare Workers edge locations, measuring throughput, latency and jitter over time.',
      },
      {
        question: 'How accurate is a browser-based speed test?',
        answer: 'It is accurate for everyday browsing, streaming and video-call checks. Results reflect your connection to the Cloudflare edge, which typically tracks your real-world experience closely.',
      },
      {
        question: 'How much data does a test consume?',
        answer: 'The tool shows a data-usage estimate before you start so you never burn through a mobile cap unknowingly. Results are never cached or logged.',
      },
    ],
  },
  'domain-check': {
    title: 'Domain Availability Checker — Instant RDAP Registration Lookup',
    description:
      'Check whether a domain is registered or available using live RDAP data. See registrar, status codes and key dates instantly — free, no login required.',
    intro:
      'Type a domain and get the registration truth straight from the authoritative RDAP registry — not cached WHOIS scrapes. Available names are reported immediately; taken ones show registrar, status and important dates.',
    faqs: [
      {
        question: 'How is RDAP different from WHOIS?',
        answer: 'RDAP is the modern, structured replacement for WHOIS. It returns machine-readable registration data straight from the authoritative registry, so results are consistent and trustworthy.',
      },
      {
        question: 'Which domain extensions are supported?',
        answer: 'All generic TLDs (.com, .net, .app and hundreds more) plus most country codes. Unsupported registries are reported clearly instead of failing silently.',
      },
      {
        question: 'Do you track the domains I check?',
        answer: 'No. Lookups are handled statelessly at the edge and responses are marked as briefly cacheable for speed — nothing is linked to you or stored long term.',
      },
    ],
  },
  'username-check': {
    title: 'Username Availability Checker — Is This Handle Taken?',
    description:
      'Check whether a username is available across popular platforms. Clear available, taken or unknown results from public profile endpoints — free, no signup.',
    intro:
      'Before you commit to a handle, check where it is free. The tool probes public profile endpoints and reports exactly what it observed — available, taken or unknown — instead of guessing.',
    faqs: [
      {
        question: 'How accurate are the results?',
        answer: 'Each platform reports one of three outcomes: available, taken, or unknown when the platform cannot be checked reliably. Unknown is shown honestly rather than guessed.',
      },
      {
        question: 'Which platforms are checked?',
        answer: 'A small set of platforms that expose public profile endpoints are queried live. The list is intentionally conservative to avoid unreliable guesses.',
      },
      {
        question: 'Is the username I type stored anywhere?',
        answer: 'No. Queries are handled statelessly at the edge — nothing is logged, persisted or tied to your identity.',
      },
    ],
  },
  'dns-lookup': {
    title: 'DNS Lookup — Check A, AAAA, CNAME, MX, TXT & NS Records',
    description:
      'Run DNS lookups for any domain and inspect A, AAAA, CNAME, MX, TXT and NS records. Queries go over DNS-over-HTTPS from the edge — free and private.',
    intro:
      'Debug email delivery, verify a migration or inspect propagation with a clean record table. Choose a record type, enter a domain and see authoritative answers fetched over DNS-over-HTTPS.',
    faqs: [
      {
        question: 'Which DNS record types can I look up?',
        answer: 'A, AAAA, CNAME, MX, TXT and NS. Pick the type from the selector and the tool fetches live answers for the domain you enter.',
      },
      {
        question: 'Do you use DNS-over-HTTPS?',
        answer: 'Yes. Queries travel over encrypted DNS-over-HTTPS, which prevents tampering on the path and works reliably from networks that intercept plain DNS.',
      },
      {
        question: 'Why do results sometimes differ from my local dig?',
        answer: 'DNS answers can vary by resolver cache and geographic load balancing. Results shown come from the edge resolver, which may differ from your ISP cache.',
      },
    ],
  },
  'http-status': {
    title: 'HTTP Status & Redirect Checker — Test Any URL Response',
    description:
      'Check any URL for its HTTP status code, redirect chain, response time and key headers. Safe HEAD and GET probes from the Cloudflare edge — free, no login.',
    intro:
      'Paste a URL to see its status code, follow the full redirect chain hop by hop, and measure response time. Ideal for debugging 301 migrations, CDN rules and API health endpoints.',
    faqs: [
      {
        question: 'What does the checker report for a URL?',
        answer: 'The final HTTP status code, each redirect hop in order, total response time and a safe subset of response headers such as content type and caching.',
      },
      {
        question: 'Are redirects followed automatically?',
        answer: 'Yes, and every hop is listed in order, so you can spot long chains, mixed protocols or unnecessary detours that slow pages down.',
      },
      {
        question: 'Why check from the edge instead of my browser?',
        answer: 'Browsers block cross-origin requests and mix in cache effects. Probing from the edge gives you a clean view of what any client would receive.',
      },
    ],
  },
  'qr-generator': {
    title: 'QR Code Generator — Create Free PNG & SVG QR Codes Online',
    description:
      'Generate high-resolution QR codes for URLs, text or Wi-Fi in your browser. Download PNG or SVG, pick error correction and colors — free with no signup.',
    intro:
      'Type a link or text, adjust size, colors and error correction, then export a print-ready PNG or scalable SVG. Codes are rendered locally on canvas, so the content never leaves your browser.',
    faqs: [
      {
        question: 'Do my QR codes expire?',
        answer: 'Never. Codes are generated offline on your device and encode your content directly — there is no redirect service and no expiry.',
      },
      {
        question: 'Which export formats are supported?',
        answer: 'PNG for presentations and screens, and SVG for print at any size. You can also tune the error correction level for noisy environments.',
      },
      {
        question: 'Is anything about my QR content uploaded?',
        answer: 'No. Encoding and rendering happen entirely in your browser with the canvas API. Nothing is transmitted or stored.',
      },
    ],
  },
  'base64-codec': {
    title: 'Base64 Encoder & Decoder — UTF-8 Safe, Free and Online',
    description:
      'Encode text to Base64 or decode it back with full UTF-8 support. Handles URL-safe variants with copy, swap and clear — runs entirely in your browser.',
    intro:
      'Convert strings to Base64 for headers, tokens or data URLs — and decode them back without character corruption. A pure client-side transformation, safe even for sensitive payloads.',
    faqs: [
      {
        question: 'Does it handle emoji and non-Latin text?',
        answer: 'Yes. Encoding is UTF-8 safe, so emoji, Arabic, Cyrillic and CJK characters round-trip perfectly without the mojibake common in quick converters.',
      },
      {
        question: 'Can I decode Base64 from URLs or tokens?',
        answer: 'Yes. URL-safe Base64 variants are handled, making it easy to inspect JWT segments or URL parameters. For full JWT analysis, pair it with the JWT Decoder.',
      },
      {
        question: 'Is my text sent anywhere?',
        answer: 'Never. Encoding and decoding happen locally in your browser — nothing is transmitted, logged or stored.',
      },
    ],
  },
  'jwt-decoder': {
    title: 'JWT Decoder — Inspect Header, Payload & Expiry Online',
    description:
      'Decode JSON Web Tokens to read the header, payload and expiry instantly. Clear signature-not-verified notice, pretty claims view — free, private, no upload.',
    intro:
      'Paste a JWT to instantly see its header, claims and expiry status in readable form. Decoding is local and read-only — a clear notice marks the signature as unverified.',
    faqs: [
      {
        question: 'Is my token safe to paste here?',
        answer: 'Decoding happens locally in your browser and nothing is transmitted or stored. Still, treat tokens as secrets and avoid pasting live credentials anywhere you do not trust.',
      },
      {
        question: 'Does this tool verify the JWT signature?',
        answer: 'No — and it says so clearly. Signature verification requires your secret or public key; this tool decodes and displays claims for inspection only.',
      },
      {
        question: 'Which claims can I inspect?',
        answer: 'All standard claims at a glance: subject, issuer, issued-at and expiry, plus whether the token has already expired based on your clock.',
      },
    ],
  },
  'uuid-generator': {
    title: 'UUID Generator — Create v4 GUIDs Online in Bulk for Free',
    description:
      'Generate cryptographically random v4 UUIDs in your browser. Bulk counts, uppercase and hyphen options, one-click copy — free, private, no install.',
    intro:
      'Need one identifier or five hundred? Generate v4 UUIDs with the Web Crypto API locally in your browser, format them with uppercase and hyphen options, and copy the batch in one click.',
    faqs: [
      {
        question: 'How random are the generated UUIDs?',
        answer: 'They are true v4 UUIDs built on the Web Crypto API, the browser cryptographic random generator — suitable for real application identifiers.',
      },
      {
        question: 'Can I generate many UUIDs at once?',
        answer: 'Yes. Bulk generation produces up to hundreds of UUIDs in one run, with uppercase and hyphen formatting toggles to match your conventions.',
      },
      {
        question: 'Is generation really offline?',
        answer: 'Completely. Randomness comes from your own device, so nothing is transmitted and there is no server-side counter that could collide or leak.',
      },
    ],
  },
  'json-yaml-diff': {
    title: 'JSON / YAML Diff — Compare JSON & YAML Online, Key-Order Safe',
    description:
      'Compare two JSON or YAML documents with key order and formatting normalized away. Clear added or removed line diff, sample data and text export — free, no upload.',
    intro:
      'Spot real differences between two configs, API responses or translations without formatting noise. Paste JSON or YAML on both sides — parsing and diffing run entirely in your browser.',
    faqs: [
      {
        question: 'How does the comparison normalize my data?',
        answer: 'Object keys are sorted recursively and both documents are re-serialized identically, so key order, indentation and quoting differences never show up as false changes.',
      },
      {
        question: 'Can I compare JSON against YAML?',
        answer: 'Yes. Each side accepts JSON or YAML independently, in any mix, so you can diff a JSON API response against an equivalent YAML config.',
      },
      {
        question: 'Do my configs leave the browser?',
        answer: 'No. Parsing, normalization and the diff all run client-side. Nothing is uploaded, and exports are generated as local downloads.',
      },
    ],
  },
}
