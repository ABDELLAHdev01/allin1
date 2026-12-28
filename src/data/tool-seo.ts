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
  'split-pdf': {
    title: 'Split PDF Online — Extract Pages & Page Ranges Free',
    description:
      'Split a PDF into separate files by page ranges or one file per page, right in your browser. Free, no upload, no watermark and no sign-up required.',
    intro:
      'Need only a few pages from a big PDF? List ranges like 1-3, 5, 8- and download each range as its own PDF without uploading the file anywhere.',
    faqs: [
      {
        question: 'Are my PDF files uploaded anywhere?',
        answer: 'No. Splitting runs entirely in your browser using pdf-lib, so the document never leaves your device. Nothing is transmitted, stored or logged.',
      },
      {
        question: 'How do I pick which pages to extract?',
        answer: 'Enter ranges separated by commas, such as 1-3, 5, 8-. Each range becomes its own PDF, and an empty range like 8- runs to the last page.',
      },
      {
        question: 'Is there a page count or file size limit?',
        answer: 'There is no server-side cap. The practical limit is your device memory — documents of hundreds of pages usually split in a couple of seconds.',
      },
    ],
  },
  'image-resizer': {
    title: 'Resize Images Online — Free Photo Resizer with Presets',
    description:
      'Resize images to exact pixels, a percentage or ready-made social presets like Instagram and YouTube. Runs locally in your browser — free, no upload.',
    intro:
      'Oversized photos slow down websites and get rejected by upload forms. Resize to exact pixels or proven social presets locally, then download the result.',
    faqs: [
      {
        question: 'Which formats can I resize?',
        answer: 'Any image your browser can decode works as input, including JPG, PNG, WebP and AVIF. Output keeps the original format unless you convert it separately.',
      },
      {
        question: 'Do you keep the aspect ratio?',
        answer: 'Yes. Presets and pixel inputs scale proportionally by default, and the percentage mode always keeps the original proportions exactly.',
      },
      {
        question: 'Is resizing really done on my device?',
        answer: 'Completely. The canvas API does the work locally, so your photos are never uploaded, and resizing works even when you are offline.',
      },
    ],
  },
  'image-converter': {
    title: 'Convert PNG, JPG, WebP & AVIF Online Free — No Upload',
    description:
      'Convert images between PNG, JPG, WebP and AVIF in your browser. Free, unlimited and private — no upload, no sign-up and no watermark on results.',
    intro:
      'Some apps still refuse modern formats and older tools choke on new ones. Convert between PNG, JPG, WebP and AVIF right here — the file never leaves your device.',
    faqs: [
      {
        question: 'Which conversions are supported?',
        answer: 'You can convert any decodable image to PNG, JPG or WebP on every modern browser, and to AVIF where your browser supports AVIF encoding.',
      },
      {
        question: 'What happens to transparency?',
        answer: 'PNG and WebP keep transparency intact. When converting to JPG, transparent areas are flattened onto white, because JPG cannot store an alpha channel.',
      },
      {
        question: 'Do converted files keep full quality?',
        answer: 'PNG exports are lossless. JPG and WebP exports are encoded at high quality by default, which keeps photos looking sharp while shrinking the file.',
      },
    ],
  },
  'word-counter': {
    title: 'Word & Character Counter — Live Count with Reading Time',
    description:
      'Count words, characters, sentences and paragraphs live as you type, plus reading and speaking time estimates. Free, private, nothing is uploaded.',
    intro:
      'Writers, students and marketers constantly need exact counts for essays, posts and ads. Paste your text and every stat updates live as you type or edit.',
    faqs: [
      {
        question: 'Is my text uploaded to a server?',
        answer: 'No. All counting happens in your browser as you type. The text never leaves your device, so it is safe for drafts and confidential content.',
      },
      {
        question: 'How are words and sentences counted?',
        answer: 'Words are separated by spaces, sentences end with a period, question mark or exclamation mark, and paragraphs are blocks divided by blank lines.',
      },
      {
        question: 'What reading and speaking speeds do you use?',
        answer: 'Reading time assumes 200 words per minute for silent reading, and speaking time assumes 130 words per minute for presentations and scripts.',
      },
    ],
  },
  'age-calculator': {
    title: 'Age Calculator — Exact Years, Months & Days from Birthdate',
    description:
      'Work out an exact age in years, months and days from any birth date, plus totals in days, weeks and hours. Free, private and no sign-up needed.',
    intro:
      'Forms, visas and insurance papers often ask for an exact age, not a rough guess. Enter a birth date and get exact years, months and days instantly.',
    faqs: [
      {
        question: 'How exact is the result?',
        answer: 'The tool counts full calendar years and months between the dates, then the leftover days, exactly the way official forms expect the answer.',
      },
      {
        question: 'Are leap years handled?',
        answer: 'Yes. The calculation walks the real calendar, so February 29, month lengths and leap years are all respected.',
      },
      {
        question: 'Does my birth date get sent anywhere?',
        answer: 'No. The calculation runs entirely in your browser, and nothing is stored or transmitted, so the birth date stays private.',
      },
    ],
  },
  'percentage-calculator': {
    title: 'Percentage Calculator — Percent of a Number & Change',
    description:
      'Solve every common percent question at once: X percent of Y, what percent X is of Y, and the percentage change between two numbers. Free and instant.',
    intro:
      'Percent questions trip people up in shops, spreadsheets and exams. Enter two numbers and get the share, the reverse percentage and the change in one view.',
    faqs: [
      {
        question: 'What does the tool calculate?',
        answer: 'It answers the three everyday questions together: what is X percent of Y, X is what percent of Y, and by what percent Y changed from X.',
      },
      {
        question: 'How is percentage change calculated?',
        answer: 'Change divides the difference by the absolute starting value, so a move from 50 to 75 reads as a 50 percent increase, and back to 50 a 33.33 percent decrease.',
      },
      {
        question: 'Can I use negative numbers or decimals?',
        answer: 'Yes. Decimals and negative values work in both fields, which is handy for discounts, losses, temperature changes and finance math.',
      },
    ],
  },
  'password-generator': {
    title: 'Password Generator — Strong Random Passwords & Passphrases',
    description:
      'Generate strong random passwords and passphrases in your browser with symbols, length and bulk options. Cryptographically secure, never transmitted.',
    intro:
      'Weak and reused passwords cause most account takeovers. Generate strong random passwords or memorable passphrases locally with your own device randomness.',
    faqs: [
      {
        question: 'How random are the passwords?',
        answer: 'They use the Web Crypto API, the same cryptographic random generator browsers reserve for security, with rejection sampling for unbiased results.',
      },
      {
        question: 'Are my generated passwords sent anywhere?',
        answer: 'Never. Generation happens on your device, nothing is logged, and the results disappear the moment you close or reset the page.',
      },
      {
        question: 'What makes a passphrase different?',
        answer: 'Passphrases join short dictionary words, so they are long, easy to type and memorable while still offering very high entropy for real-world security.',
      },
    ],
  },
  'unit-converter': {
    title: 'Unit Converter — Length, Weight, Volume, Data & More',
    description:
      'Convert length, mass, volume, area, speed, time, data and temperature units instantly. Free online unit converter — accurate factors, nothing uploaded.',
    intro:
      'Recipes, hardware stores and code all mix unit systems. Pick a category, type a value and see the conversion update instantly as you switch units.',
    faqs: [
      {
        question: 'Which unit categories are included?',
        answer: 'Length, mass, volume, area, speed, time, digital data and temperature, with the everyday units for each, from millimeters to miles and bytes to terabytes.',
      },
      {
        question: 'How accurate are the conversions?',
        answer: 'Factors use exact standard definitions where they exist, such as 1 inch = 2.54 centimeters, and results keep ten significant digits.',
      },
      {
        question: 'How does temperature conversion work?',
        answer: 'Celsius, Fahrenheit and Kelvin convert through offset formulas rather than simple factors, and the tool applies them correctly in both directions.',
      },
    ],
  },
  'loan-calculator': {
    title: 'Loan Calculator — Monthly Payment & Total Interest',
    description:
      'Calculate monthly loan or mortgage payments from amount, rate and term, with total interest and total repaid. Free, instant, no data leaves your browser.',
    intro:
      'Before you sign a loan, you want the real monthly cost. Enter amount, rate and term to see the payment, total interest and total repaid instantly.',
    faqs: [
      {
        question: 'Which loans does this cover?',
        answer: 'Any fixed-rate amortizing loan: mortgages, car loans, personal loans and student loans. Just enter the amount, annual rate and term in years.',
      },
      {
        question: 'How is the monthly payment computed?',
        answer: 'It uses the standard amortization formula with monthly compounding, the same method banks use for fixed-rate installment loans.',
      },
      {
        question: 'Does it include taxes, insurance or fees?',
        answer: 'No. The result is principal and interest only, so add escrow items separately when comparing total housing or ownership costs.',
      },
    ],
  },
  'tip-split-calculator': {
    title: 'Tip Calculator & Bill Split — Per Person Totals Instantly',
    description:
      'Work out the tip and split any bill between friends in seconds. See per-person totals, tip amount and grand total. Free, no sign-up, no upload.',
    intro:
      'Splitting dinner is awkward math after a long meal. Enter the bill, a tip percent and the number of people to get a fair per-person amount.',
    faqs: [
      {
        question: 'Can I skip the tip entirely?',
        answer: 'Yes. Leave the tip field empty or set it to 0, and the tool splits only the bill itself evenly between everyone.',
      },
      {
        question: 'Does everyone pay the same amount?',
        answer: 'Yes. The total including tip is divided evenly, which is the fairest option when everyone shares the meal equally.',
      },
      {
        question: 'How many people can I split between?',
        answer: 'From 1 up to 500 people, so it works for couples, big family dinners and whole-team lunches alike.',
      },
    ],
  },
  'discount-calculator': {
    title: 'Discount Calculator — Sale Price, Savings & Tax',
    description:
      'Find the final price after any percent discount, see exactly how much you save and add sales tax in one step. Free, instant and private.',
    intro:
      'Sale tags rarely show the final checkout price. Enter the original price and discount to see savings and the price you will actually pay, tax included.',
    faqs: [
      {
        question: 'How is the discounted price calculated?',
        answer: 'The discount percent is applied to the original price, and the saved amount is shown separately so you can judge the deal at a glance.',
      },
      {
        question: 'Can I include sales tax or VAT?',
        answer: 'Yes. Enter a tax rate and it is applied to the discounted price, mirroring how most checkouts calculate the final amount you pay.',
      },
      {
        question: 'Does it support stacked discounts?',
        answer: 'Apply the first discount, then use the result as the new original price for a second code — that is how stores apply stacking too.',
      },
    ],
  },
  'date-difference-calculator': {
    title: 'Date Difference Calculator — Days & Working Days Between',
    description:
      'Count days, weeks, average months, hours and working days between any two dates. Great for deadlines, rentals and projects. Free, no sign-up.',
    intro:
      'Deadlines, leases and delivery windows all come down to days. Pick two dates to see the span in days, weeks, average months and working days.',
    faqs: [
      {
        question: 'How are working days counted?',
        answer: 'Monday to Friday days are counted as working days, including both start and end dates when they fall on a weekday. Weekends are skipped.',
      },
      {
        question: 'Does the count include both endpoints?',
        answer: 'No. The result is the straightforward difference between the two dates, so January 1 to January 3 is 2 days, the same way spreadsheets count it.',
      },
      {
        question: 'Are leap years and month lengths handled?',
        answer: 'Yes. The difference walks the real calendar, so leap years, 28-day Februaries and 31-day months are all measured correctly.',
      },
    ],
  },
  'random-number-generator': {
    title: 'Random Number Generator — Secure Picks in Any Range',
    description:
      'Generate one or many truly random numbers in any range, with a unique no-repeats mode for draws and sampling. Free, instant, nothing is uploaded.',
    intro:
      'Need fair picks for a raffle, sampling or a game night? Generate one or hundreds of random numbers with real cryptographic randomness, never a server counter.',
    faqs: [
      {
        question: 'How random are the numbers?',
        answer: 'They come from the Web Crypto API on your device, a cryptographically secure generator that is far fairer than typical Math.random picks.',
      },
      {
        question: 'What does the unique mode do?',
        answer: 'It guarantees no number appears twice, which is exactly what you want for raffles, giveaways and drawing samples from a population.',
      },
      {
        question: 'How many numbers can I generate at once?',
        answer: 'Up to 100 numbers per run, each inside your chosen range, so a whole class or team can be assigned picks in a single click.',
      },
    ],
  },
  'wheel-spinner': {
    title: 'Wheel Spinner — Random Name Picker for Raffles & Teams',
    description:
      'Spin an animated wheel to pick a random name for raffles, classrooms and giveaways. Fair physics, instant result, free and fully in your browser.',
    intro:
      'Choosing who goes first or who wins a prize should be visibly fair. Add names, spin the wheel and let the animated pointer decide.',
    faqs: [
      {
        question: 'How do I add names to the wheel?',
        answer: 'Type one entry per line in the list box. The wheel redraws instantly with every entry, so you can run a draw for any group size.',
      },
      {
        question: 'Is the spin result fair?',
        answer: 'Yes. The wheel uses a random target angle with realistic easing, so every entry has an equal chance and no spin can be predicted.',
      },
      {
        question: 'Does the wheel work offline?',
        answer: 'Yes. Animation and selection run entirely in your browser, so the spinner keeps working with no internet connection at all.',
      },
    ],
  },
  'delete-pdf-pages': {
    title: 'Delete Pages from a PDF Online Free — No Upload, No Sign-up',
    description:
      'Remove single pages or ranges like 1-3, 5 from any PDF directly in your browser. Free PDF page remover with no upload, no watermark and instant download.',
    intro:
      'Need to trim scans, drop a cover page or cut confidential pages out of a PDF? Type the page numbers to remove — even open ranges like 8- — and download a cleaned-up file in seconds. Everything is processed locally with pdf-lib.',
    faqs: [
      {
        question: 'Is my PDF uploaded to a server?',
        answer: 'No. Pages are removed entirely inside your browser with pdf-lib. The file never leaves your device, which makes it safe for confidential documents.',
      },
      {
        question: 'How do I specify which pages to delete?',
        answer: 'Use page numbers or ranges: 4 deletes page four, 1-3 deletes the first three pages, and 8- deletes page eight through the end. Combine them freely, like 1-3, 7, 10-.',
      },
      {
        question: 'What about encrypted or password-protected PDFs?',
        answer: 'Encrypted PDFs cannot be modified without the password, so the tool asks you to unlock the file first in a reader and drop the unlocked copy here.',
      },
    ],
  },
  'rotate-pdf': {
    title: 'Rotate PDF Pages Online — Fix Sideways Scans in Seconds',
    description:
      'Rotate every page or a selected range of a PDF by 90, 180 or 270 degrees in your browser. Free PDF rotator with no upload, no sign-up and instant download.',
    intro:
      'Sideways scans and upside-down pages are annoying to read and unprofessional to share. Drop the PDF below, choose which pages to turn and the angle — the fix happens locally with pdf-lib, so the document never leaves your device.',
    faqs: [
      {
        question: 'Does rotating a PDF upload my file anywhere?',
        answer: 'No. The rotation is applied in your browser with pdf-lib and the result downloads straight from your device. Nothing is transmitted or stored.',
      },
      {
        question: 'Can I rotate only some pages?',
        answer: 'Yes. Leave the page field empty to rotate every page, or enter ranges like 1-3, 5, 8- to turn just the pages you need — each keeps its own orientation.',
      },
      {
        question: 'Is the rotation permanent and lossless?',
        answer: 'Yes. The tool changes the page rotation metadata rather than re-rendering content, so text stays selectable, sharp and searchable with no quality loss.',
      },
    ],
  },
  'image-cropper': {
    title: 'Crop Images Online Free — Exact Pixels, Ratios & Live Preview',
    description:
      'Crop JPG, PNG or WebP images to exact pixel coordinates or 1:1, 4:3, 16:9 ratios right in your browser. Free cropper with live preview and no upload.',
    intro:
      'Cut a photo down to the exact region you need — an avatar square, a 16:9 thumbnail or a precise pixel box. Enter X, Y, width and height or pick a ratio, watch the live preview and download the crop as PNG without anything leaving your device.',
    faqs: [
      {
        question: 'Are cropped images uploaded anywhere?',
        answer: 'No. Cropping runs on the canvas API in your browser and the result is generated locally. Your original image never leaves your computer.',
      },
      {
        question: 'Which aspect ratios are supported?',
        answer: 'Free crop plus locked 1:1, 4:3, 16:9 and 9:16 presets for squares, prints, video thumbnails and phone wallpapers. Width and height stay locked to the ratio as you type.',
      },
      {
        question: 'What output format and quality do I get?',
        answer: 'The crop downloads as a lossless PNG at full source resolution, so there is no recompression blur and transparency is preserved.',
      },
    ],
  },
  'rotate-flip-image': {
    title: 'Rotate & Flip Images Online Free — No Upload, No Quality Loss',
    description:
      'Rotate images by 90, 180 or 270 degrees and flip them horizontally or vertically in your browser. Free image rotator with live preview and no upload.',
    intro:
      'Phone photos that open sideways, scans that need mirroring, screenshots that face the wrong way — drop the image below, pick a rotation and flips, preview live and download a corrected PNG. Processing happens entirely on your device.',
    faqs: [
      {
        question: 'Do rotated or flipped images get uploaded?',
        answer: 'Never. Rotation and flipping run locally with the canvas API, and the corrected image downloads directly from your browser.',
      },
      {
        question: 'Which image formats can I rotate or flip?',
        answer: 'Any format your browser can decode — JPG, PNG, WebP, GIF and more. The corrected result is saved as a lossless PNG.',
      },
      {
        question: 'Can I combine rotation and flipping?',
        answer: 'Yes. Apply any angle together with horizontal or vertical mirroring, and the live preview shows the exact combined transform before you download.',
      },
    ],
  },
  'color-picker': {
    title: 'Image Color Picker — Grab HEX, RGB & HSL from Any Pixel',
    description:
      'Pick any pixel color from an image in your browser and copy it as HEX, RGB or HSL. Free eyedropper tool with hover preview — no upload, no sign-up.',
    intro:
      'Match a brand color from a logo, grab a shade from a screenshot or sample a photo tone. Drop the image, hover for a live eyedropper preview, then click to lock the color and copy it as HEX, RGB or HSL — all computed locally.',
    faqs: [
      {
        question: 'Is the image sent to a server when I pick a color?',
        answer: 'No. Pixel values are read from a canvas in your own browser. The image is never uploaded, stored or logged anywhere.',
      },
      {
        question: 'Which color formats can I copy?',
        answer: 'Every picked color is shown as HEX (#rrggbb), rgb() and hsl(), each with a one-click copy button for design tools and code.',
      },
      {
        question: 'How precise is the picked color?',
        answer: 'It is exact. The tool samples the true pixel value from the decoded image, so what you copy is exactly what is in the file.',
      },
    ],
  },
  'color-palette': {
    title: 'Color Palette Extractor — Get Dominant Colors from Any Image',
    description:
      'Extract the dominant colors of a photo or logo as ready-to-copy HEX codes in your browser. Free palette generator with no upload and no sign-up.',
    intro:
      'Building a mood board, theme or brand kit from a photo or logo? Drop the image and get its eight dominant colors as HEX codes in one click — extracted locally from your file, which never leaves your device.',
    faqs: [
      {
        question: 'Does extracting a palette upload my image?',
        answer: 'No. The image is downscaled and analyzed on a canvas inside your browser. Nothing is transmitted, stored or logged.',
      },
      {
        question: 'How are the dominant colors chosen?',
        answer: 'Pixels are bucketed into color levels and the most frequent buckets are averaged, so the palette reflects what the eye actually sees, including from JPEG compression.',
      },
      {
        question: 'How do I copy the palette into my design tool?',
        answer: 'Click the copy icon next to any swatch for a single HEX code, or use Copy all to grab the full palette as a list of HEX values.',
      },
    ],
  },
  'compress-pdf': {
    title: 'Compress PDF Online Free — Shrink PDF Size Without Upload',
    description:
      'Reduce PDF file size in your browser by rebuilding the document with object streams and optional metadata removal. Free PDF compressor with no upload.',
    intro:
      'Email rejected your PDF for being too large? Drop it below and rebuild it locally with pdf-lib — structure compression plus optional metadata stripping often trims a meaningful chunk, and the file never leaves your device.',
    faqs: [
      {
        question: 'Is my PDF uploaded for compression?',
        answer: 'No. The rebuild happens inside your browser with pdf-lib and the smaller file downloads straight from your device. Nothing is transmitted or stored.',
      },
      {
        question: 'How much smaller will my PDF get?',
        answer: 'Text-based PDFs often shrink noticeably because objects are packed into compressed streams and metadata is dropped. PDFs made of scanned image pages barely change — image-heavy compression needs re-rendering, which this tool deliberately avoids.',
      },
      {
        question: 'Will the content or quality change?',
        answer: 'No. Text, vector graphics and page layout are preserved bit-for-bit; only the internal storage is rebuilt, so text stays selectable and searchable.',
      },
    ],
  },
  'pdf-watermark': {
    title: 'Add a Text Watermark to PDF Online Free — No Upload',
    description:
      'Stamp a diagonal or horizontal text watermark like DRAFT or CONFIDENTIAL across every page of a PDF in your browser. Free, no upload, no sign-up.',
    intro:
      'Mark drafts, protect samples or flag confidential documents before sharing. Type your watermark text, pick the layout, color, size and strength — every page is stamped locally with pdf-lib and the marked file downloads instantly.',
    faqs: [
      {
        question: 'Does watermarking upload my PDF anywhere?',
        answer: 'Never. The watermark is drawn inside your browser with pdf-lib and the finished file downloads directly. Nothing is transmitted or stored.',
      },
      {
        question: 'Can I watermark only some pages?',
        answer: 'The watermark is applied to every page for consistency. To mark a range, split the PDF first, watermark the part you need, then merge the files back together.',
      },
      {
        question: 'Is the watermark text removable by others?',
        answer: 'It is drawn as real text on each page, so it survives printing and most viewers. For stronger protection, combine a large size with the Bold opacity setting.',
      },
    ],
  },
  'pdf-page-numbers': {
    title: 'Add Page Numbers to a PDF Online Free — No Upload',
    description:
      'Number every page of a PDF with formats like “Page {n} of {total}”, custom start and position — processed entirely in your browser. Free, no sign-up.',
    intro:
      'Turn a stack of exported pages into a proper document: pick a format, a starting number and a corner, and every page gets a clean, consistent number. Numbering is drawn locally with pdf-lib, so your PDF never leaves your device.',
    faqs: [
      {
        question: 'How do I control how the numbers look?',
        answer: 'Use the format field with {n} for the page number and {total} for the last number — for example “Page {n} of {total}” or just {n}. Choose the corner and a starting number to match an existing title page.',
      },
      {
        question: 'Can I skip the cover page?',
        answer: 'Yes. Enable “Skip the first page” and numbering starts on page two, so the cover stays clean while the body begins at 1 or your custom start number.',
      },
      {
        question: 'Does adding numbers upload or re-render my PDF?',
        answer: 'No upload happens, and nothing is re-rendered — the text is added on top of each page, so all original content, fonts and quality stay untouched.',
      },
    ],
  },
  'exif-stripper': {
    title: 'Remove EXIF Data from Photos Online — Strip GPS & Camera Info',
    description:
      'Remove EXIF metadata, GPS location and camera details from JPG, PNG or WebP photos directly in your browser. Free EXIF remover, no upload.',
    intro:
      'Photos carry hidden baggage: GPS coordinates, device serials, timestamps and editing history. Drop an image below and download a rebuilt copy that contains nothing but pixels — the re-encode happens locally, so the clean file never touches a server.',
    faqs: [
      {
        question: 'How does the metadata removal work?',
        answer: 'The image is redrawn pixel-by-pixel onto a blank canvas and re-encoded from scratch. EXIF, GPS and camera tags cannot survive a re-encode, so the output is clean by construction.',
      },
      {
        question: 'Will the image quality change?',
        answer: 'JPEG outputs are re-encoded at your chosen quality (High by default) and PNG output is lossless. Pixel dimensions never change.',
      },
      {
        question: 'What happens to transparency?',
        answer: 'PNG keeps transparency intact. If you pick JPEG output, transparent areas are flattened onto white, because JPEG does not support alpha.',
      },
    ],
  },
  'photo-filters': {
    title: 'Photo Filter Editor Online — Brightness, Contrast & Color Free',
    description:
      'Adjust brightness, contrast, saturation, grayscale, sepia, blur and hue in your browser with live preview and presets. Free photo editor, no upload.',
    intro:
      'Fix a dark photo, warm up a shot or go black-and-white without an editor install. Drag the sliders, pick a preset, watch the live preview and download a full-resolution PNG — all processing happens on your device.',
    faqs: [
      {
        question: 'Are my photos uploaded for editing?',
        answer: 'No. Filters are applied on a canvas in your own browser and the edited image downloads locally. Nothing is uploaded, stored or logged.',
      },
      {
        question: 'Which adjustments are available?',
        answer: 'Brightness, contrast, saturation, grayscale, sepia, blur and hue rotation, plus one-click presets like Vivid, Noir and Sepia. Combine them freely.',
      },
      {
        question: 'Does exporting reduce the resolution?',
        answer: 'No. The full-resolution image is re-rendered with your filter stack and saved as a lossless PNG, keeping the original dimensions.',
      },
    ],
  },
  'countdown-timer': {
    title: 'Online Countdown Timer — Free, Private, with Presets & Alert',
    description:
      'Set a countdown with hour, minute and second inputs or quick presets, with pause, resume and an alert at zero. Free online timer, no sign-up.',
    intro:
      'Need a simple timer for focus sessions, workouts, cooking or meetings? Set hours, minutes and seconds or tap a preset, hit Start and watch the progress bar count down — everything runs on your device, even offline.',
    faqs: [
      {
        question: 'Does the timer keep running if I switch tabs?',
        answer: 'Yes. The countdown is based on real timestamps rather than tick counting, so the end time stays exact even if the tab is backgrounded or throttled.',
      },
      {
        question: 'Will I hear an alert when time is up?',
        answer: 'Yes. A short beep plays when the timer reaches zero, using your device audio. Most browsers only allow sound after you click Start, which is always the case here.',
      },
      {
        question: 'Is there a maximum duration?',
        answer: 'Up to 99 hours, 59 minutes and 59 seconds — long enough for slow cooks, study marathons or shift reminders.',
      },
    ],
  },
  'case-converter': {
    title: 'Case Converter — UPPER, lower, Title, camel, snake & kebab',
    description:
      'Convert text between nine cases instantly: uppercase, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case and CONSTANT_CASE. Free, no upload.',
    intro:
      'One box in, nine cases out. Paste a headline, identifier or paragraph and copy the exact case you need — from UPPERCASE for titles to camelCase for code — with live conversion and one-click copying, all locally.',
    faqs: [
      {
        question: 'Which cases are supported?',
        answer: 'UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case and CONSTANT_CASE — each with its own copy button.',
      },
      {
        question: 'Does my text leave the browser?',
        answer: 'No. Conversion is plain string processing in JavaScript, so nothing is transmitted, stored or logged.',
      },
      {
        question: 'How does it handle punctuation and symbols?',
        answer: 'Word boundaries split on any non-alphanumeric run, so hyphens, underscores and punctuation are treated as separators for camel, snake and kebab cases.',
      },
    ],
  },
  'timestamp-converter': {
    title: 'Unix Timestamp Converter — Epoch to Date & Back, Instantly',
    description:
      'Convert Unix timestamps in seconds, milliseconds or microseconds to readable dates — and dates back to epoch — in your browser. Free, no upload.',
    intro:
      'Debug a log line, decode an API response or prepare an epoch for a cron job. Paste any timestamp to get local time, UTC and relative age instantly, or pick a date to get its Unix seconds and milliseconds.',
    faqs: [
      {
        question: 'Which timestamp units are supported?',
        answer: 'Seconds, milliseconds and microseconds are auto-detected from the digit count, so you can paste 10, 13 or 16-digit values without choosing a mode.',
      },
      {
        question: 'Is the conversion done locally?',
        answer: 'Yes. Date parsing and formatting happen entirely in your browser — no lookups, no requests, nothing stored.',
      },
      {
        question: 'How precise is the conversion?',
        answer: 'It is exact millisecond precision using the browser date engine, and both directions show their results side by side so you can verify either way.',
      },
    ],
  },
  'regex-tester': {
    title: 'Regex Tester Online — Live Matches, Highlights & Capture Groups',
    description:
      'Test regular expressions live in your browser with match highlighting, capture groups and flag controls. Free regex tester — no data leaves your device.',
    intro:
      'Debug a pattern before it ships: type the expression, flip the flags, and see every match highlighted with capture groups and indexes. Invalid patterns explain themselves, and nothing is ever sent anywhere.',
    faqs: [
      {
        question: 'Which regex flavor is used?',
        answer: 'JavaScript (ECMAScript) RegExp exactly as it will run in the browser, so results match what your frontend code will do.',
      },
      {
        question: 'Are my patterns or test text uploaded?',
        answer: 'No. Matching runs in your browser and nothing is sent anywhere — safe for proprietary patterns and confidential samples.',
      },
      {
        question: 'Can I test capture groups?',
        answer: 'Yes. Each match lists its capture groups as $1…$n, and the preview highlights exactly which spans matched, including with the global flag.',
      },
    ],
  },
  'hash-generator': {
    title: 'SHA-256 / SHA-512 Hash Generator — Free & Offline',
    description:
      'Generate SHA-1, SHA-256, SHA-384 and SHA-512 hashes of any text in your browser via Web Crypto. Free hash generator with one-click copy, no upload.',
    intro:
      'Verify a string, fingerprint a token or compute a checksum without installing anything. Paste your text and get SHA-1, SHA-256, SHA-384 and SHA-512 digests instantly, computed by the Web Crypto API on your own device.',
    faqs: [
      {
        question: 'Is my text sent anywhere for hashing?',
        answer: 'No. Hashing runs through the Web Crypto API inside your browser. The text and digests never leave your device.',
      },
      {
        question: 'Why is there no MD5?',
        answer: 'Browsers do not expose MD5 through the Web Crypto standard, and shipping a hand-rolled version would be less trustworthy. SHA-256 and SHA-512 are the modern choice anyway.',
      },
      {
        question: 'Which algorithm should I use?',
        answer: 'SHA-256 is the default for integrity checks and signatures. SHA-1 remains only for verifying legacy values — treat it as broken for security purposes.',
      },
    ],
  },
  'sign-pdf': {
    title: 'Sign PDF Online Free — Draw a Signature Without Upload',
    description: 'Draw your signature on a trackpad-style pad and stamp it onto any PDF page. Signing happens entirely in your browser — the document is never uploaded.',
    intro: 'Need to sign a PDF fast? Draw your signature, choose where it lands, and download the signed file — all inside your browser, with no upload and no account.',
    faqs: [
      {
        question: 'Is signing a PDF here legally binding?',
        answer: 'A drawn signature placed on a document can be treated as an electronic signature under laws like the ESIGN Act, but whether it satisfies a specific contract depends on the agreement and jurisdiction. Check with the requesting party.',
      },
      {
        question: 'Does my PDF get uploaded to a server?',
        answer: 'No. The signature is drawn on a canvas and stamped into the PDF locally with pdf-lib. Your document never leaves the browser.',
      },
      {
        question: 'Which pages can I sign?',
        answer: 'Any page in the document. Pick the page number, drag-free position the signature by choosing the anchor point, and adjust the width until it looks right.',
      },
    ],
  },
  'pdf-metadata-editor': {
    title: 'Edit PDF Metadata Online — Change Title, Author & Keywords',
    description: 'View and edit PDF metadata like title, author, subject and keywords in your browser. Strip identifying details or fix document properties without uploading.',
    intro: 'PDFs carry hidden properties — author name, editing software, timestamps. Edit or clear them right here; the file is processed in your browser and never uploaded.',
    faqs: [
      {
        question: 'What metadata can I change?',
        answer: 'Title, author, subject and keywords — the standard document information fields most readers display. Values are rewritten with pdf-lib and saved into a fresh download.',
      },
      {
        question: 'Why would I edit PDF metadata?',
        answer: 'To remove personal details before sharing (your name or username in the Author field), fix wrong titles shown in reader tabs, or add searchable keywords for document management.',
      },
      {
        question: 'Does editing metadata change the PDF content?',
        answer: 'No. Pages, text, images and formatting are untouched — only the document information dictionary is rewritten.',
      },
    ],
  },
  'pdf-attachments': {
    title: 'Add Attachments to PDF Online Free — Embed Files in Browser',
    description: 'Embed extra files (images, spreadsheets, documents) inside a PDF as attachments. Everything is embedded locally in your browser — no upload.',
    intro: 'Bundle supplementary files inside a PDF — contracts with appendices, reports with data files. Attachments are embedded locally with pdf-lib; nothing is uploaded.',
    faqs: [
      {
        question: 'What file types can I attach to a PDF?',
        answer: 'Any file: images, spreadsheets, ZIPs, text files and more. The PDF attachment spec stores the raw bytes plus a name and optional MIME type.',
      },
      {
        question: 'Will recipients see the attachments?',
        answer: 'Yes. Attachments appear in the paper-clip / attachments panel of desktop PDF readers like Adobe Acrobat, Foxit and PDF-XChange. Some lightweight mobile viewers hide them.',
      },
      {
        question: 'Are attachments compressed or encrypted?',
        answer: 'They are stored exactly as provided — the PDF acts as a container. Compress large files yourself if size matters, and remember attachments are not encrypted unless the PDF is.',
      },
    ],
  },
  'insert-pdf-pages': {
    title: 'Insert Pages into a PDF Online Free — No Upload Required',
    description: 'Insert pages from one PDF into another at any position — start, end or after a specific page. Runs entirely in your browser with pdf-lib.',
    intro: 'Slip a certificate into a report or a cover page into a contract. Pick both PDFs, choose the insertion point, and download the merged file — all client-side.',
    faqs: [
      {
        question: 'Can I insert pages in the middle of a PDF?',
        answer: 'Yes. Choose "After page" and enter a number — the extracted pages are spliced in right after that page, shifting the rest back automatically.',
      },
      {
        question: 'Does the inserted page keep its quality?',
        answer: 'Yes. Pages are copied losslessly with pdf-lib — text stays selectable and images keep their original resolution because nothing is rasterized.',
      },
      {
        question: 'Are both PDFs uploaded to a server?',
        answer: 'No. Both documents stay in your browser the whole time. The merge happens in memory and the result downloads straight from your device.',
      },
    ],
  },
  'reorder-pdf-pages': {
    title: 'Reorder PDF Pages Online Free — Sort, Reverse & Rearrange',
    description: 'Rearrange, reverse or sort the pages of a PDF with live validation. Free, no upload — page reordering runs entirely in your browser.',
    intro: 'Fix scrambled scans or flip a document backwards. Type the new page order, get instant validation as you type, and download the rearranged PDF — no upload.',
    faqs: [
      {
        question: 'How do I specify the new page order?',
        answer: 'Enter a comma-separated list like 3,1,2,4 — each number is the original page position at that spot in the new document. Live validation flags typos, duplicates and out-of-range pages before you download.',
      },
      {
        question: 'Can I reverse the whole PDF?',
        answer: 'Yes — the "Reverse order" button flips the sequence in one click, perfect for documents scanned back-to-front.',
      },
      {
        question: 'Is the page content re-rendered?',
        answer: 'No. Pages are moved as complete objects with pdf-lib, so text, vectors and images are untouched and stay sharp.',
      },
    ],
  },
  'image-border': {
    title: 'Add a Border to an Image Online Free — No Upload',
    description: 'Add a colored or rounded border to any PNG, JPG or WebP image right in your browser. Adjustable width, radius and background — nothing is uploaded.',
    intro: 'Give photos a clean frame or padded edge for social posts. Set width, color and corner radius, preview instantly, and download — the image never leaves your device.',
    faqs: [
      {
        question: 'Which image formats can I add a border to?',
        answer: 'Anything your browser can decode — PNG, JPEG, WebP, GIF (first frame) and BMP. The output is a PNG so transparency is preserved.',
      },
      {
        question: 'Can the border corners be rounded?',
        answer: 'Yes. The corner-radius slider rounds the outer corners of the frame; at radius 0 you get a sharp rectangular border.',
      },
      {
        question: 'Does adding a border reduce image quality?',
        answer: 'No. The original pixels are re-drawn onto a larger canvas untouched — there is no recompression beyond standard PNG encoding.',
      },
    ],
  },
  'circle-crop': {
    title: 'Circle Crop Image Online Free — Transparent PNG Avatars',
    description: 'Crop any photo into a perfect circle with a transparent background. Ideal avatars and profile pictures — runs entirely in your browser.',
    intro: 'Turn a square photo into a round avatar with transparent corners. Zoom to frame the subject, pick a background, and download the PNG — no upload needed.',
    faqs: [
      {
        question: 'Why is the output a PNG?',
        answer: 'PNG supports transparency, so the area outside the circle stays see-through — ideal for avatars. JPEG would force solid corners.',
      },
      {
        question: 'Can I choose a solid background instead of transparency?',
        answer: 'Yes — white or black if the destination site flattens transparency, or a custom color to match your brand.',
      },
      {
        question: 'How do I control which part of the photo is cropped?',
        answer: 'Use the zoom slider to enlarge the image inside the circle; the crop stays centered, so compose the photo first if your subject is off-center.',
      },
    ],
  },
  'image-meme': {
    title: 'Meme Generator Online Free — Add Top & Bottom Text',
    description: 'Add classic top-and-bottom captions to any image and download the meme as a PNG. 100% browser-based — your pictures and jokes never leave your device.',
    intro: 'The classic meme format, no watermarks and no signup. Drop in a picture, type top and bottom text, tweak the size, and download your meme instantly.',
    faqs: [
      {
        question: 'What image formats work as meme templates?',
        answer: 'PNG, JPG, WebP and GIF (first frame) all work. The finished meme downloads as a PNG with the captions burned in.',
      },
      {
        question: 'Can I change the text size?',
        answer: 'Yes — the font-size slider scales captions from 50% to 150%, so short phrases stay readable on tall images and long jokes still fit.',
      },
      {
        question: 'Are my memes uploaded anywhere?',
        answer: 'No. Rendering happens on a canvas element in your browser. Your image and captions never leave your device.',
      },
    ],
  },
  'favicon-generator': {
    title: 'Favicon Generator Online Free — 16, 32 & Apple Touch Sizes',
    description: 'Turn your logo into a full favicon set — 16px, 32px, 48px and 180px Apple Touch icons plus a real .ico file. Generated in-browser, nothing uploaded.',
    intro: 'Drop in a square logo and get every favicon your site needs — PNG sizes for modern browsers and a genuine multi-size .ico — rendered locally in your browser.',
    faqs: [
      {
        question: 'Which favicon sizes do I actually need?',
        answer: '16px and 32px cover browser tabs, 48px suits shortcuts, and 180px is the Apple Touch icon for iOS home screens. A legacy .ico bundling the small sizes is generated too.',
      },
      {
        question: 'What image should I start from?',
        answer: 'A square PNG at 512px or larger with transparency gives the sharpest results. Non-square images are fitted automatically, so check the preview for cropping.',
      },
      {
        question: 'Is a real .ico file generated, or just PNGs?',
        answer: 'A genuine ICO container is built in the browser — an ICONDIR header wraps the PNG data, so favicon.ico conventions and older browsers keep working.',
      },
    ],
  },
  'image-to-base64': {
    title: 'Image to Base64 Converter Online Free — Data URI Encoder',
    description: 'Convert PNG, JPG or WebP images to Base64 data URIs for CSS, HTML or JSON. Encoding happens in your browser — images are never uploaded.',
    intro: 'Inline small images as data URIs to cut HTTP requests or embed them in CSS and JSON. Copy the Base64 straight into your code — encoding runs entirely client-side.',
    faqs: [
      {
        question: 'When should I inline an image as Base64?',
        answer: 'For small icons, logos and background patterns where an extra HTTP request costs more than the ~33% size overhead. Large photos are better served as separate optimized files.',
      },
      {
        question: 'What is the difference between the Data URI and raw Base64?',
        answer: 'The data URI includes the `data:image/png;base64,` prefix and drops straight into HTML or CSS. The raw Base64 is the payload alone — handy for JSON APIs that expect pure base64 strings.',
      },
      {
        question: 'Can I resize the image before encoding?',
        answer: 'Yes — the "Max 512px" option downscales the image before encoding, keeping the Base64 string lean for email templates or single-file HTML.',
      },
    ],
  },
  'text-diff': {
    title: 'Text Diff Online — Compare Two Texts Word by Word',
    description: 'Compare two blocks of text word by word and see additions, removals and unchanged words highlighted. Free, instant and fully private — nothing is uploaded.',
    intro: 'Paste two versions of a text and see exactly what changed — added words in green, removed words struck through in red. Everything is compared locally in your browser.',
    faqs: [
      {
        question: 'How is the diff computed?',
        answer: 'A word-level longest-common-subsequence match, so moves and rewording show up cleanly instead of flagging the whole paragraph as changed.',
      },
      {
        question: 'Are my texts uploaded to a server?',
        answer: 'No. The comparison runs entirely in your browser — your drafts never leave the device, making it safe for confidential documents.',
      },
      {
        question: 'Can I compare large documents?',
        answer: 'Yes for typical copy — thousands of words. Extremely long texts fall back to a simplified whole-block comparison with a visible note.',
      },
    ],
  },
  'text-cleaner': {
    title: 'Text Cleaner Online — Trim, Sort & Deduplicate Lines',
    description: 'Clean messy lists in one click: trim whitespace, remove empty lines, delete duplicates and sort A to Z. Runs entirely in your browser.',
    intro: 'Fix copy-pasted lists instantly — trim stray spaces, drop blank lines, remove duplicates and sort alphabetically. Your text is processed locally and never uploaded.',
    faqs: [
      {
        question: 'What does each option do?',
        answer: 'Trim lines strips leading/trailing whitespace, remove empty lines drops blank rows, remove duplicate lines keeps the first occurrence of each, and Sort A to Z orders the rest alphabetically.',
      },
      {
        question: 'Is the cleaning case-sensitive?',
        answer: 'Yes — "Apple" and "apple" are treated as different lines, so intentional casing survives deduplication.',
      },
      {
        question: 'Can I clean a list of 100,000 lines?',
        answer: 'Yes — processing is a few array passes in your browser, comfortably fast for tens of thousands of lines.',
      },
    ],
  },
  'slug-generator': {
    title: 'URL Slug Generator Online — SEO-Friendly Permalinks',
    description: 'Turn titles into clean URL slugs — lowercase, hyphenated and SEO-friendly. Batch-convert lists of titles instantly, right in your browser.',
    intro: 'Paste one title or a hundred — get clean, lowercase, hyphen-separated slugs ready for permalinks. Generated locally, nothing is uploaded.',
    faqs: [
      {
        question: 'What makes a good URL slug?',
        answer: 'Short, lowercase, hyphen-separated words with no spaces or special characters — exactly what this tool produces. Search engines read hyphens as word separators.',
      },
      {
        question: 'Can I use underscores instead of hyphens?',
        answer: 'Yes — switch the separator option. Hyphens are the SEO-recommended default; underscores are provided for legacy systems.',
      },
      {
        question: 'How are apostrophes and symbols handled?',
        answer: 'They are removed, and runs of non-alphanumeric characters collapse into a single separator — "Can\'t Stop, Won\'t Stop" becomes cant-stop-wont-stop.',
      },
    ],
  },
  'lorem-ipsum-generator': {
    title: 'Lorem Ipsum Generator — Free Placeholder Text in One Click',
    description: 'Generate classic Lorem Ipsum placeholder paragraphs for mockups and design reviews. Choose the length and copy instantly — generated in your browser.',
    intro: 'Need filler copy for a mockup? Pick how many paragraphs you need and generate classic Lorem Ipsum instantly — no libraries, no tracking.',
    faqs: [
      {
        question: 'Why do designers use Lorem Ipsum?',
        answer: 'It has a natural-looking word and sentence distribution, so layouts can be judged without readers being distracted by meaningful copy.',
      },
      {
        question: 'Can it start with "Lorem ipsum dolor"?',
        answer: 'Yes — toggle the option on for the traditional opening, or off when the text should not be recognisable as filler.',
      },
      {
        question: 'How many paragraphs can I generate?',
        answer: 'Up to 20 per click — roughly a full page of copy. Generate again for more; everything is created locally in your browser.',
      },
    ],
  },
  'url-encoder': {
    title: 'URL Encoder / Decoder Online — Percent Encoding Made Easy',
    description: 'Encode or decode URL components with percent encoding. Safe for query strings and API calls — everything runs locally in your browser.',
    intro: 'Paste a URL or query value and encode it for safe transport, or decode percent-encoded strings back to readable text. Instant, private, client-side.',
    faqs: [
      {
        question: 'Which characters get encoded?',
        answer: 'Everything outside the unreserved set — spaces become %20, ampersands %26, and non-ASCII letters become UTF-8 percent sequences, exactly like encodeURIComponent.',
      },
      {
        question: 'Encode vs decode — which mode do I need?',
        answer: 'Encode turns special characters into %xx sequences before putting them in a URL; decode reverses that so you can read query parameters back.',
      },
      {
        question: 'Why does decoding fail sometimes?',
        answer: 'A string containing a lone % that does not start a valid hex pair (like 100%) is not valid percent-encoding — the tool tells you instead of guessing.',
      },
    ],
  },
  'html-entities': {
    title: 'HTML Entity Encoder — Escape or Unescape Markup Online',
    description: 'Escape HTML special characters to entities or decode entities back to text. Prevents broken markup and XSS — processed entirely in your browser.',
    intro: 'Make code samples safe to publish or read entity-encoded text back. Escape and unescape the five critical HTML characters instantly, fully client-side.',
    faqs: [
      {
        question: 'Which characters are escaped?',
        answer: 'The five that break HTML: & becomes &amp;, < becomes &lt;, > becomes &gt;, " becomes &quot; and \' becomes &#39;.',
      },
      {
        question: 'Why do I need to escape HTML?',
        answer: 'Unescaped < and & break page rendering, and user-supplied markup can inject scripts (XSS). Escaping makes the text display literally instead of being parsed as HTML.',
      },
      {
        question: 'Does unescaping handle &amp;lt; correctly?',
        answer: 'Yes — replacements run in the safe order, so double-encoded text like &amp;lt; decodes to &lt; rather than straight to <.',
      },
    ],
  },
  'base-converter': {
    title: 'Number Base Converter — Binary, Octal, Decimal & Hex',
    description: 'Convert numbers between binary, octal, decimal and hexadecimal instantly. Invalid digits are caught as you type — everything runs in your browser.',
    intro: 'Paste a value, pick the source and target bases, and convert binary, octal, decimal and hex instantly — computed locally in your browser.',
    faqs: [
      {
        question: 'Which bases are supported?',
        answer: 'Binary (2), octal (8), decimal (10) and hexadecimal (16) — the bases you meet in everyday programming, from color codes to memory addresses.',
      },
      {
        question: 'What happens if I type invalid digits?',
        answer: 'The tool validates the value against the selected source base — letters beyond F in a decimal value, or an 8 in binary, produce a clear error instead of a wrong result.',
      },
      {
        question: 'Are negative numbers supported?',
        answer: 'No — conversion is defined for non-negative integers, which covers addresses, color codes and flags where base conversion is actually used.',
      },
    ],
  },
  'csv-to-json': {
    title: 'CSV to JSON Converter Online — Free, Private, Instant',
    description: 'Convert CSV to JSON in your browser with quoted-field and escaped-comma support. Header rows become object keys — nothing is uploaded.',
    intro: 'Paste spreadsheet CSV and get clean JSON arrays — headers become keys, quoted commas and escaped quotes are handled correctly. Converted locally, never uploaded.',
    faqs: [
      {
        question: 'Are quoted commas handled correctly?',
        answer: 'Yes — the parser follows RFC 4180, so "Doe, Jane" stays one field, and doubled quotes inside quoted fields ("") decode to a single quote character.',
      },
      {
        question: 'What if my CSV has no header row?',
        answer: 'Untick "First row is header" and every row converts to a JSON array of arrays instead of objects.',
      },
      {
        question: 'Are numbers converted to JSON numbers?',
        answer: 'No — values stay as strings so leading zeros and IDs like 007 survive. Convert types downstream where the schema is known.',
      },
    ],
  },
  'cron-explainer': {
    title: 'Cron Expression Explainer — Read Crontab Schedules in Plain English',
    description: 'Turn cryptic cron expressions into plain-English schedules. Supports *, */n, ranges and lists — parsed locally, nothing is uploaded.',
    intro: 'Paste any 5-field cron expression and get an instant human-readable schedule — no man pages, no guesswork. Explained entirely in your browser.',
    faqs: [
      {
        question: 'Which cron syntax is supported?',
        answer: 'The classic 5-field format: minute, hour, day-of-month, month, day-of-week — including *, */n steps, a-b ranges, comma lists and combinations of them.',
      },
      {
        question: 'Why does my scheduler disagree slightly?',
        answer: 'Dialects differ — some support @reboot or a 6th seconds field, and day-of-week numbering varies. This tool explains the standard 5-field POSIX-style syntax.',
      },
      {
        question: 'Is my cron expression sent anywhere?',
        answer: 'No. Parsing happens in your browser with JavaScript — nothing is uploaded, so internal job schedules stay private.',
      },
    ],
  },
  'ip-subnet-calculator': {
    title: 'IP Subnet Calculator — IPv4 CIDR Network & Host Range',
    description: 'Calculate IPv4 network address, broadcast, mask and usable hosts from an IP and CIDR prefix. Instant and private — computed in your browser.',
    intro: 'Enter an IPv4 address and CIDR prefix to get the network address, broadcast, mask and usable host count instantly — computed locally, nothing is sent.',
    faqs: [
      {
        question: 'What does /26 mean?',
        answer: 'The first 26 bits are the network portion, leaving 6 host bits — 64 addresses per subnet, 62 usable after reserving network and broadcast.',
      },
      {
        question: 'Why do /31 and /32 show different host counts?',
        answer: 'Modern practice allows point-to-point /31 links with 2 usable addresses, and a /32 is a single host route. The tool follows that convention.',
      },
      {
        question: 'Is my IP address uploaded?',
        answer: 'No — all bit math runs locally in JavaScript. Paste internal RFC-1918 addresses freely; they never leave your device.',
      },
    ],
  },
  'color-converter': {
    title: 'Color Converter — HEX to RGB & HSL Online',
    description: 'Convert colors between HEX, RGB and HSL formats with a live preview swatch. Perfect for CSS work — instant and completely private.',
    intro: 'Paste any hex, rgb() or hsl() color and get all three formats plus a live preview — ideal for translating design specs into CSS. Runs entirely in your browser.',
    faqs: [
      {
        question: 'Which input formats are accepted?',
        answer: 'Three-digit and six-digit hex (#f60 or #ff6600), CSS rgb() notation, and CSS hsl() — with or without spaces, so pasted values from design tools just work.',
      },
      {
        question: 'When should I use HSL instead of HEX?',
        answer: 'HSL makes relationships obvious — spin the hue for a matching palette or drop lightness for hover states, which is painful to eyeball in hex.',
      },
      {
        question: 'Does the converter handle transparency?',
        answer: 'No — it converts solid colors only. Alpha channels (rgba/hsla) are a separate concern; strip or apply opacity in CSS after converting the base color.',
      },
    ],
  },
  'aes-file-lock': {
    title: 'AES-256 File Encryption Online — Password-Lock Any File',
    description: 'Encrypt and decrypt any file with AES-256-GCM using a password, right in your browser. Nothing is uploaded — true client-side file encryption.',
    intro: 'Password-protect any file with AES-256-GCM right here — the file is encrypted (or decrypted) in your browser and never uploaded to any server.',
    faqs: [
      {
        question: 'How strong is the encryption?',
        answer: 'AES-256-GCM with a key stretched through 250,000 rounds of PBKDF2-SHA-256 — the same primitives used by serious vault software, applied entirely in your browser.',
      },
      {
        question: 'What happens if I forget the password?',
        answer: 'The file cannot be recovered — there is no backdoor, key escrow or reset. That is the point of real end-to-end encryption.',
      },
      {
        question: 'Can I decrypt files on another computer?',
        answer: 'Yes — anyone with this tool and the password can decrypt the .enc file, because the salt and IV travel inside the file and the key is derived from your password.',
      },
    ],
  },
  'totp-generator': {
    title: 'TOTP Generator Online — 2FA Codes Without Your Phone',
    description: 'Generate TOTP two-factor codes from a base32 secret using WebCrypto. Codes never leave your browser — no sync, no upload, no account.',
    intro: 'Paste your base32 secret and get a live 2FA code with countdown — the same algorithm as Google Authenticator, computed locally in your browser.',
    faqs: [
      {
        question: 'Is a TOTP code generated here safe to use?',
        answer: 'Yes — the code is computed from the secret with the standard RFC 6238 algorithm inside your browser. The secret is never transmitted, and codes expire every 30 seconds anyway.',
      },
      {
        question: 'Where do I find my base32 secret?',
        answer: 'Most services show it as a text code (A–Z and 2–7) when setting up 2FA — look for "enter code manually" if only a QR code is shown.',
      },
      {
        question: 'Why does the code change every 30 seconds?',
        answer: 'TOTP derives the code from the current time window, which is what makes it a moving one-time password — the server computes the same value and compares.',
      },
    ],
  },
  'bmi-calculator': {
    title: 'BMI Calculator (Metric) — Body Mass Index in Seconds',
    description: 'Calculate body mass index from weight and height with instant WHO-category feedback. Private metric BMI calculator — nothing is stored or uploaded.',
    intro: 'Enter weight and height for an instant BMI with its WHO weight category. Calculated locally in your browser — no accounts, no storage.',
    faqs: [
      {
        question: 'How is BMI calculated?',
        answer: 'BMI = weight (kg) ÷ height (m)². For example 70 kg at 175 cm gives 22.9, which falls in the healthy-weight band.',
      },
      {
        question: 'Are BMI categories the same for everyone?',
        answer: 'The WHO bands (under 18.5, 25, 30) apply to adults but ignore muscle mass, age and ethnicity — treat BMI as a rough screening number, not a diagnosis.',
      },
      {
        question: 'Does the tool support imperial units?',
        answer: 'This version uses kilograms and centimetres; convert pounds and feet first, or use the metric values from any scale that shows both.',
      },
    ],
  },
  'calorie-calculator': {
    title: 'Calorie Calculator — BMR & Daily Maintenance Calories',
    description: 'Find your BMR and daily maintenance calories with the Mifflin-St Jeor equation. Free, instant and fully private — computed in your browser.',
    intro: 'Get your BMR and maintenance calories in one tap using the Mifflin-St Jeor equation — the same math dietitians start from. Everything runs locally in your browser.',
    faqs: [
      {
        question: 'What is the difference between BMR and maintenance?',
        answer: 'BMR is what your body burns at complete rest; maintenance multiplies that by an activity factor (from 1.2 for sedentary to 1.725) to estimate your real daily burn.',
      },
      {
        question: 'Which equation does the calculator use?',
        answer: 'Mifflin-St Jeor — the most accurate widely-validated formula for resting metabolic rate — with separate offsets for male and female.',
      },
      {
        question: 'How should I use the maintenance number?',
        answer: 'Eat around maintenance to hold weight, roughly 10–20% below it to cut, or above it to gain — and treat the number as a starting point to adjust over two weeks.',
      },
    ],
  },
  'coin-flip': {
    title: 'Coin Flip Online — Heads or Tails, Instantly',
    description: 'Flip one or many fair coins instantly with browser crypto randomness. Great for decisions and games — no download, no tracking.',
    intro: 'Need a quick yes-or-no? Flip one coin or fifty with cryptographically secure randomness — no ads bloating the page, results are yours alone.',
    faqs: [
      {
        question: 'Is the coin flip really fair?',
        answer: 'Yes — results come from crypto.getRandomValues, your browser\'s cryptographically secure random generator, not a predictable Math.random() shortcut.',
      },
      {
        question: 'Can I flip more than one coin?',
        answer: 'Yes — request up to 50 coins and the tool tallies heads and tails plus the total flip count in one go.',
      },
      {
        question: 'Does flipping many coins change the odds?',
        answer: 'Each coin is independent with a 50/50 chance. Over many flips results converge to roughly 50/50 — that is the law of large numbers at work.',
      },
    ],
  },
  'dice-roller': {
    title: 'Dice Roller Online — D6, D20 & Any-Sided Dice',
    description: 'Roll up to 10 dice with any number of sides using cryptographically secure randomness. Free dice roller — runs entirely in your browser.',
    intro: 'Roll d6s, d20s or anything from 2 to 1000 sides — as many dice as you need, with cryptographically secure randomness and instant totals.',
    faqs: [
      {
        question: 'How random are the rolls?',
        answer: 'The roller uses crypto.getRandomValues — the same cryptographically secure source browsers use for keys — which beats typical dice-app randomness.',
      },
      {
        question: 'Can I roll a d20, d100 or odd dice like d7?',
        answer: 'Yes — any side count from 2 to 1000 works, so d20 tabletop games and exotic dice are both covered.',
      },
      {
        question: 'How many dice can I roll at once?',
        answer: 'Up to 10 dice per roll, with the individual values and their total shown together — ideal for common board-game and RPG turns.',
      },
    ],
  },
  'team-splitter': {
    title: 'Random Team Splitter Online — Shuffle Names into Fair Groups',
    description: 'Paste a list of names and split them into balanced random teams instantly. Cryptographically shuffled — nothing leaves your browser.',
    intro: 'Paste player names, choose how many teams you need, and get balanced random groups instantly — shuffled with your browser\'s crypto API.',
    faqs: [
      {
        question: 'How does it keep teams fair?',
        answer: 'Names are shuffled with a cryptographically secure random source, then dealt round-robin — so team sizes never differ by more than one player.',
      },
      {
        question: 'Can I split into 3, 4 or more teams?',
        answer: 'Yes — anywhere from 2 to 10 teams. Extra teams just get fewer players each, distributed round-robin.',
      },
      {
        question: 'Does it handle duplicate or empty lines?',
        answer: 'Blank lines are ignored automatically. Duplicate names stay (two "Alex" players are two people) — clean your list first if that matters.',
      },
    ],
  },
  'due-date-calculator': {
    title: 'Due Date Calculator — Estimate Your Pregnancy Due Date',
    description: 'Estimate a due date from the first day of the last period using Naegele\'s rule (280 days). Instant, private and free — nothing is uploaded.',
    intro: 'Enter the first day of the last period for an instant due-date estimate using the standard 280-day rule — computed locally, completely private.',
    faqs: [
      {
        question: 'How accurate is the 280-day estimate?',
        answer: 'It is the standard Naegele\'s-rule estimate that most due dates start from, but only a small share of babies arrive exactly on the day — treat it as a midpoint, not a deadline.',
      },
      {
        question: 'What if my cycle is longer or shorter than 28 days?',
        answer: 'The rule assumes 28-day cycles; adjust mentally by adding or subtracting the difference. An early ultrasound gives a more precise clinical estimate.',
      },
      {
        question: 'Is my data stored anywhere?',
        answer: 'No — the date maths runs entirely in your browser and nothing is uploaded, stored or shared.',
      },
    ],
  },
  'time-zone-converter': {
    title: 'Time Zone Converter — Compare Meeting Times Worldwide',
    description: 'Convert date and time between world time zones with correct DST handling. Instant, accurate and completely private in your browser.',
    intro: 'Schedule across time zones without mistakes — pick zones, get the exact equivalent time with DST handled automatically by your browser\'s Intl database.',
    faqs: [
      {
        question: 'Does the converter handle daylight saving time?',
        answer: 'Yes — offsets are resolved for the specific date and time you enter, so summer vs winter rules in each zone are applied automatically.',
      },
      {
        question: 'Which time zones are supported?',
        answer: 'The major zones covering most meeting planning: UTC, US East/West coasts, London, Berlin, Dubai, Kolkata, Tokyo and Sydney.',
      },
      {
        question: 'Why is the time shown for "that exact instant"?',
        answer: 'The conversion resolves the instant you picked in the source zone, then re-renders it in the target zone — so a meeting time stays a true instant across zones.',
      },
    ],
  },
  'compound-interest-calculator': {
    title: 'Compound Interest Calculator — Project Savings Growth',
    description: 'See how savings grow with compound interest and monthly contributions. Future value, contributions and interest earned — computed in your browser.',
    intro: 'Enter a principal, contribution and rate to see the future value of your savings with monthly compounding — projected instantly, right in your browser.',
    faqs: [
      {
        question: 'How does compound interest differ from simple interest?',
        answer: 'Compound interest pays on your interest as well as your principal — over years, that snowball dwarfs the linear growth of simple interest.',
      },
      {
        question: 'What assumptions does the projection make?',
        answer: 'A fixed rate and fixed monthly contribution, compounded monthly, with no fees or taxes. Real returns vary — treat the output as a model, not a promise.',
      },
      {
        question: 'Are my numbers sent anywhere?',
        answer: 'No — the projection is computed in your browser. Nothing is uploaded, saved or shared.',
      },
    ],
  },
  'aspect-ratio-calculator': {
    title: 'Aspect Ratio Calculator — Simplify 1920×1080 and More',
    description: 'Work out the simplest ratio for any screen or image dimensions and match common standards like 16:9 and 4:3. Instant, private, in-browser.',
    intro: 'Enter any width and height to get the cleanest aspect ratio, matched against common standards like 16:9 and 4:3 — computed locally in your browser.',
    faqs: [
      {
        question: 'What does the simplified ratio mean?',
        answer: 'It divides both sides by their greatest common divisor, so 1920×1080 becomes 16:9 — the same shape expressed in the smallest whole numbers.',
      },
      {
        question: 'What about non-integer or odd dimensions?',
        answer: 'Odd pixel sizes still simplify — you may see ratios like 683:384 that do not match a marketing name, plus the closest common standard within 0.5%.',
      },
      {
        question: 'Can I use it for video and print sizes?',
        answer: 'Yes — any two dimensions work, from 8.5×11 paper to 3840×2160 video, as long as the units are the same on both sides.',
      },
    ],
  },
  'video-to-frames': {
    title: 'Video to Frames Online — Extract Stills from Any Video',
    description: 'Extract sharp still frames from any video as PNG or JPEG without uploading. Free video-to-frame extractor that runs fully in your browser.',
    intro: 'Drop a video, pick how many stills you need, and grab evenly spaced frames as PNG or JPEG — captured in your browser, never uploaded.',
    faqs: [
      {
        question: 'How many frames can I extract?',
        answer: 'Pick 3, 4, 6, 9 or 12 frames sampled evenly across the video — from quick thumbnails to a contact-sheet overview of the whole clip.',
      },
      {
        question: 'Is the original video quality preserved?',
        answer: 'Frames are captured at the video\'s native resolution as crisp PNG or JPEG stills — no watermarking or rescaling.',
      },
      {
        question: 'Is my video uploaded anywhere?',
        answer: 'No — the video is read locally in your browser and each frame is captured with canvas on your machine.',
      },
    ],
  },
  'video-to-gif': {
    title: 'Video to GIF Online — Animated GIFs Without Uploading',
    description: 'Turn any video clip into an animated GIF in your browser. Choose FPS and width, keep files private — no upload, no watermark, no sign-up.',
    intro: 'Clip-to-GIF conversion that runs entirely on your machine — pick FPS and width, get a lightweight looping GIF without uploading the video.',
    faqs: [
      {
        question: 'How large can the GIF be?',
        answer: 'GIFs grow quickly with width and frame count — 360 px at 10 fps keeps most clips snappy; the tool caps frame count so long videos still convert.',
      },
      {
        question: 'Why is the GIF bigger than the video?',
        answer: 'GIF stores every frame losslessly with a 256-color palette — far less efficient than modern video codecs, so trimming length or lowering FPS keeps files small.',
      },
      {
        question: 'Does the conversion happen in the browser?',
        answer: 'Yes — frames are sampled locally and encoded with a WASM-free JavaScript encoder; nothing is uploaded to any server.',
      },
    ],
  },
  'video-compressor': {
    title: 'Video Compressor Online — Shrink Video Size in the Browser',
    description: 'Compress videos to smaller files right in your browser with quality presets. No upload, no account — the clip never leaves your device.',
    intro: 'Shrink heavy videos with a quality preset (480p/720p/1080p, optional audio) and download a smaller file — compressed locally, nothing uploaded.',
    faqs: [
      {
        question: 'How much smaller will my video be?',
        answer: 'It depends on the source resolution and bitrate — re-encoding a phone clip at the 480p/600 kbps preset commonly halves the size or better; the result area shows the exact saving.',
      },
      {
        question: 'What output format do I get?',
        answer: 'A WebM file — the open codec the browser records natively. It plays in every modern browser and converts anywhere WebM is accepted.',
      },
      {
        question: 'Is the compression lossless?',
        answer: 'No — re-encoding trades some quality for size. The presets tune resolution and bitrate so the result stays watchable while files get much smaller.',
      },
    ],
  },
  'mute-video': {
    title: 'Remove Audio from Video Online — Mute Without Upload',
    description: 'Strip the sound track from any video right in your browser and download the silent clip. No upload, no account — fully private.',
    intro: 'Drop a clip, hit remove audio, and download a silent version — the sound track is stripped locally in your browser, so the file never leaves your device.',
    faqs: [
      {
        question: 'Does removing audio re-encode the video?',
        answer: 'The picture is re-recorded to an open WebM stream, which may slightly change quality. The audio track is simply never copied into the new file.',
      },
      {
        question: 'Which formats work?',
        answer: 'Anything your browser can play — MP4, WebM and MOV generally work; the download is a silent WebM.',
      },
      {
        question: 'Is the video uploaded anywhere?',
        answer: 'No — everything happens in your browser with local canvas capture; the file never leaves your device.',
      },
    ],
  },
  'video-trimmer': {
    title: 'Video Trimmer Online — Cut Clips Without Upload',
    description: 'Trim videos to a start and end time directly in your browser and download the clip. Private, quick and free — nothing is uploaded.',
    intro: 'Cut a clip down to the moments you need — set start and end seconds, trim and download without uploading the video anywhere.',
    faqs: [
      {
        question: 'How precise is the trimming?',
        answer: 'Trims are seeked to the exact second you set; the recording re-encodes while playing, so keep clips reasonably short for best quality.',
      },
      {
        question: 'Does the trimmed clip keep its sound?',
        answer: 'Yes — the source audio track is captured along with the picture while the trimmed range plays.',
      },
      {
        question: 'What is the output format?',
        answer: 'A WebM video recorded by your browser — playable everywhere modern and convertible elsewhere.',
      },
    ],
  },
  'audio-trimmer': {
    title: 'Audio Trimmer Online — Cut MP3 & WAV Without Upload',
    description: 'Trim audio files to a start and end point in your browser and download the cut as WAV. Private audio cutting — nothing is uploaded.',
    intro: 'Cut audio to the exact seconds you need — decoding, slicing and encoding all happen locally in your browser; the file never leaves your device.',
    faqs: [
      {
        question: 'Which formats can I trim?',
        answer: 'Anything your browser can decode — MP3, WAV, M4A, OGG, plus the audio inside MP4/WebM video files.',
      },
      {
        question: 'What is the output format?',
        answer: 'The trimmed audio is saved as an uncompressed 16-bit PCM WAV — a universal format that opens in every editor.',
      },
      {
        question: 'Is my audio uploaded to a server?',
        answer: 'No — decoding and trimming happen locally with the Web Audio API, so your audio stays on your machine.',
      },
    ],
  },
  'audio-converter': {
    title: 'Audio Converter Online — WAV & MP3 Without Upload',
    description: 'Convert audio to WAV or MP3 with quality options, entirely in your browser. Decoding and encoding happen locally — files never leave you.',
    intro: 'Convert audio files to WAV or MP3 without uploading a thing — decoding and encoding run in your browser with the Web Audio API.',
    faqs: [
      {
        question: 'Which input formats are supported?',
        answer: 'Anything your browser can decode — MP3, WAV, M4A, OGG, FLAC and the audio of most MP4/WebM videos.',
      },
      {
        question: 'Should I choose WAV or MP3?',
        answer: 'WAV is lossless and ideal for editing; MP3 is far smaller for sharing and listening. Both are encoded locally.',
      },
      {
        question: 'What MP3 bitrate should I pick?',
        answer: '128 kbps suits voice, 192 kbps is a solid default for music, and 320 kbps is near-transparent quality at a bigger file size.',
      },
    ],
  },
  'mp4-to-mp3': {
    title: 'MP4 to MP3 Online — Extract Audio Without Upload',
    description: 'Pull the audio track out of MP4, MOV or WebM video and save it as MP3 — all locally in your browser. No upload, no waiting.',
    intro: 'Extract the audio from any video as MP3, entirely in your browser — decoding and encoding happen locally, nothing is uploaded.',
    faqs: [
      {
        question: 'Does the video file get uploaded anywhere?',
        answer: 'No — your browser decodes the audio track locally, converts it with a JavaScript MP3 encoder, and hands you the file. Nothing is sent anywhere.',
      },
      {
        question: 'Which bitrates are supported?',
        answer: '128, 192 and 320 kbps — 192 is a good default for music, 128 keeps files small for voice and podcasts, 320 is maximum quality.',
      },
      {
        question: 'What about M4A or WEBM audio?',
        answer: 'Anything the browser can decode works — M4A, AAC and Opus audio decode natively and come out as MP3.',
      },
    ],
  },
  'pdf-to-image': {
    title: 'PDF to Image Online — Render PDF Pages as PNG/JPEG',
    description: 'Convert PDF pages to PNG or JPEG images right in your browser. Choose scale, no upload — the document is rasterized on your device.',
    intro: 'Turn PDF pages into sharp PNG or JPEG stills without uploading the document — rendering happens locally with the browser\'s PDF engine.',
    faqs: [
      {
        question: 'Which pages can I convert?',
        answer: 'Any selection — leave the field empty for every page, or use ranges like 1-3, 5 or 8-. Rendering happens page by page at 1x or 2x scale.',
      },
      {
        question: 'Does the PDF get uploaded?',
        answer: 'No — rendering uses the PDF engine built into your browser via pdf.js; the document is processed entirely on your machine.',
      },
      {
        question: 'How sharp are the rendered images?',
        answer: 'The 1x scale matches the PDF\'s natural print size; 2x doubles the pixels for crisp high-resolution exports.',
      },
    ],
  },
  'pdf-to-text': {
    title: 'PDF to Text Online — Extract Text Without Upload',
    description: 'Extract text from any PDF right in your browser with page ranges and copy support. Free PDF text extraction — nothing is uploaded.',
    intro: 'Pull the text out of any PDF without uploading it — extraction runs in your browser with the built-in PDF engine, page by page.',
    faqs: [
      {
        question: 'Will it read scanned PDFs?',
        answer: 'Scanned pages are images, so they contain no selectable text — the tool tells you when a document looks like a scan rather than returning empty output.',
      },
      {
        question: 'How is the text organized?',
        answer: 'Text is extracted page by page with "--- Page N ---" separators, preserving the document\'s order so long documents stay navigable.',
      },
      {
        question: 'Is the PDF uploaded anywhere?',
        answer: 'No — parsing happens in your browser with the built-in PDF engine; the file never leaves your device.',
      },
    ],
  },
  'qr-scan': {
    title: 'QR Code Scanner Online — Read QR from Images',
    description: 'Decode QR codes from any image right in your browser. Paste or drop a picture and copy the text — scanned locally, nothing uploaded.',
    intro: 'Drop an image with a QR code and get the decoded text instantly — scanning happens locally, the picture never leaves your device.',
    faqs: [
      {
        question: 'Which browsers can scan QR codes?',
        answer: 'Chrome and Edge support the native BarcodeDetector engine; Firefox and Safari do not yet, and the tool tells you when that is the case.',
      },
      {
        question: 'Does my image get uploaded?',
        answer: 'No — the QR pattern is decoded inside your browser; the image file never leaves your device.',
      },
      {
        question: 'Can it read other barcode types?',
        answer: 'The native decoder recognizes most 1D and 2D barcodes too — the decoded value appears exactly as the code encodes it.',
      },
    ],
  },
  'image-to-ascii': {
    title: 'Image to ASCII Art Online — Text Art Without Upload',
    description: 'Turn any image into ASCII art in your browser — plain text or colored HTML. No upload, instant results, free forever.',
    intro: 'Turn any picture into text art right in your browser — pick a density, choose plain ASCII or colored HTML, and download the result.',
    faqs: [
      {
        question: 'How does the character mapping work?',
        answer: 'Each sampled pixel\'s luminance picks a character from dark to light (@ is darkest, space is brightest) — the classic density ramp.',
      },
      {
        question: 'What is the colored mode?',
        answer: 'Colored mode keeps each character\'s original pixel color in a self-contained HTML file you can download and share.',
      },
      {
        question: 'Which images work best?',
        answer: 'High-contrast photos with clear subjects work best — portraits and logos produce the most readable text art.',
      },
    ],
  },
  'image-split': {
    title: 'Image Splitter Online — Slice Images into Grid Tiles',
    description: 'Slice any image into a grid of tiles directly in your browser. Free image splitter with per-tile downloads — nothing is uploaded.',
    intro: 'Split any picture into a grid of tiles for grids, collages or social media — sliced locally in your browser, no uploads.',
    faqs: [
      {
        question: 'What grid sizes can I use?',
        answer: 'From 2×2 to 4×4 — up to 16 tiles cut from the original image at exact pixel boundaries.',
      },
      {
        question: 'What if the image does not divide evenly?',
        answer: 'Tile sizes are rounded down to whole pixels, so every tile is a clean integer crop with no stretching.',
      },
      {
        question: 'Is my image uploaded anywhere?',
        answer: 'No — slicing happens with canvas in your browser and each tile downloads straight from your machine.',
      },
    ],
  },
  'placeholder-generator': {
    title: 'Placeholder Image Generator Online — PNG & SVG',
    description: 'Generate placeholder images with custom size, label and colors instantly. PNG or SVG, generated locally — nothing to upload.',
    intro: 'Create mockup placeholders in any size with a custom label and colors — generated locally in your browser, downloadable as PNG or SVG.',
    faqs: [
      {
        question: 'Which formats can I generate?',
        answer: 'PNG for pixel-perfect raster mockups or SVG for infinitely scalable placeholders — both generated in your browser.',
      },
      {
        question: 'How large can a placeholder be?',
        answer: 'Anything from 1 to 5000 pixels per side — big enough for full-screen mockups, small enough for tiny avatars.',
      },
      {
        question: 'Can I add a custom label?',
        answer: 'Yes — any text renders centered on the placeholder; leave it empty and the dimensions are used automatically.',
      },
    ],
  },
  'image-watermark': {
    title: 'Image Watermark Online — Stamp Text on Photos',
    description: 'Add text watermarks to images in your browser with position and opacity options. Protect your photos without uploading them.',
    intro: 'Stamp a text watermark on any image with position, opacity and tiling options — applied locally in your browser, nothing uploaded.',
    faqs: [
      {
        question: 'What watermark positions are available?',
        answer: 'Center, four corners, or a tiled pattern rotated 45° — the tiled mode is hardest to crop out, corners stay subtle.',
      },
      {
        question: 'Which formats can I save as?',
        answer: 'PNG for lossless quality or JPEG for smaller files — both rendered locally from canvas.',
      },
      {
        question: 'Does the watermark survive re-compression?',
        answer: 'Yes — the text is baked into the pixels at your chosen opacity, so it survives sharing and re-encoding.',
      },
    ],
  },
  'pdf-page-size': {
    title: 'PDF Page Size Checker — Find Page Dimensions Online',
    description: 'Inspect PDF page dimensions in points and inches with page size names (A4, Letter) and orientation. Private PDF inspection in your browser.',
    intro: 'Drop a PDF to see every page\'s dimensions in points and inches, with orientation and common size names — analyzed locally, nothing uploaded.',
    faqs: [
      {
        question: 'What sizes does it recognize?',
        answer: 'Common standards — A3–A6, B5, Letter, Legal, Tabloid and Executive — in both orientations, matched within 1 point; anything else reports Custom.',
      },
      {
        question: 'Why do pages have different sizes?',
        answer: 'Documents mix page boxes after merges or mixed templates — the table shows every page individually so odd ones stand out.',
      },
      {
        question: 'Are points and inches both shown?',
        answer: 'Yes — every page shows its dimensions in PDF points and the equivalent in inches, since print workflows use both.',
      },
    ],
  },
  'find-and-replace-text': {
    title: 'Find and Replace Text Online — Case & Whole Word Options',
    description: 'Find and replace text online with case-sensitivity and whole-word matching. See replacement counts instantly — everything runs in your browser.',
    intro: 'Paste text, set what to find and replace with, and toggle case or whole-word matching — replacements are counted live, entirely in your browser.',
    faqs: [
      {
        question: 'Is my text uploaded anywhere?',
        answer: 'No — find and replace runs in your browser with JavaScript. Your text never leaves your device.',
      },
      {
        question: 'Can I match whole words only?',
        answer: 'Yes — toggle Whole words only so "cat" no longer matches inside "catalog", and optionally pin the search to exact letter case.',
      },
      {
        question: 'How large can the text be?',
        answer: 'Hundreds of thousands of characters are fine — the transformation is a single fast pass rendered live as you type.',
      },
    ],
  },
  'whitespace-cleaner': {
    title: 'Whitespace Cleaner — Collapse Spaces, Tabs & Empty Lines',
    description: 'Clean messy whitespace online: collapse double spaces, trim line ends, remove empty lines and normalize newlines. Private, in-browser text cleanup.',
    intro: 'Paste text and strip the mess — collapse repeated spaces and tabs, trim line ends, drop empty lines and normalize newlines, all locally in your browser.',
    faqs: [
      {
        question: 'What does each option do?',
        answer: 'Collapse merges runs of spaces and tabs into one space, trim removes leading/trailing whitespace per line, remove empties deletes blank lines, and normalize converts line endings to one style.',
      },
      {
        question: 'Does it change my words?',
        answer: 'Never — only whitespace characters are touched; every visible character stays exactly as you pasted it.',
      },
      {
        question: 'Is the cleanup done on a server?',
        answer: 'No — it is plain string processing in your browser. The text never leaves your machine.',
      },
    ],
  },
  'text-repeater': {
    title: 'Text Repeater — Repeat Words or Lines N Times',
    description: 'Repeat any text a chosen number of times with newline, space or comma separators. Free online text repeater — runs entirely in your browser.',
    intro: 'Type the text, set how many times to repeat it and pick a separator — the repeated output is generated live in your browser, nothing is uploaded.',
    faqs: [
      {
        question: 'How many repetitions can I make?',
        answer: 'Between 1 and 10,000 repeats with a whole-number count — enough for stress tests, formatting and filler content.',
      },
      {
        question: 'Which separators can I choose?',
        answer: 'Newline (one copy per line), space, or comma — handy for lists, test data and chat pranks.',
      },
      {
        question: 'Does the text leave my device?',
        answer: 'No — repetition is instant string work in your browser; nothing is sent to any server.',
      },
    ],
  },
  'string-reverser': {
    title: 'String Reverser — Reverse Text, Words or Lines Online',
    description: 'Reverse text online by characters, whole words or line order. Instant string reversal with copy support — runs fully in your browser.',
    intro: 'Paste text and flip it — reverse the characters, the word order, or the line order. Output updates live and copies in one click.',
    faqs: [
      {
        question: 'What is the difference between the modes?',
        answer: 'Characters reverses letter by letter ("hello" → "olleh"), Words reverses word order ("hello world" → "world hello"), and Lines flips the order of the lines themselves.',
      },
      {
        question: 'How are emoji handled?',
        answer: 'Reversal works on JavaScript text units, so complex emoji made of surrogate pairs can render oddly — plain text reverses perfectly.',
      },
      {
        question: 'Is anything uploaded?',
        answer: 'No — reversal is instant local string processing; your text never leaves the browser.',
      },
    ],
  },
  'random-line-picker': {
    title: 'Random Line Picker — Draw Winners From a List Online',
    description: 'Pick random lines from any list with crypto-grade randomness and no repeats. Free online winner picker — nothing leaves your browser.',
    intro: 'Paste your list, choose how many lines to draw and pick winners with crypto-random selection — no repeats, no bias, everything runs locally.',
    faqs: [
      {
        question: 'How random is the pick?',
        answer: 'It uses the Web Crypto API (the same source browsers use for keys) with a partial Fisher–Yates shuffle — far stronger than Math.random giveaways.',
      },
      {
        question: 'Can the same line win twice?',
        answer: 'No — picks are drawn without repetition, so you get exactly as many unique winners as requested.',
      },
      {
        question: 'What if I ask for more lines than I have?',
        answer: 'You get a clear alert telling you how many lines are available — nothing is guessed or duplicated.',
      },
    ],
  },
  'invisible-char-remover': {
    title: 'Invisible Character Remover — Strip Zero-Width Characters',
    description: 'Remove zero-width spaces, non-breaking spaces and hidden control characters from text online. See what was hiding — 100% in your browser.',
    intro: 'Paste text and strip the characters you cannot see — zero-width spaces, BOMs, non-breaking spaces and control characters — with a per-type report of what was found.',
    faqs: [
      {
        question: 'Which characters get removed?',
        answer: 'Zero-width characters (U+200B, U+200C, U+200D), the BOM (U+FEFF), non-breaking spaces (U+00A0) and invisible control characters — tabs and line breaks survive.',
      },
      {
        question: 'Why would my text contain hidden characters?',
        answer: 'Copied web text, PDFs and chat apps often smuggle in zero-width or non-breaking characters that break searches, code and databases — this cleans them in one pass.',
      },
      {
        question: 'Do you show what was found?',
        answer: 'Yes — every removed character type is listed with its Unicode code point and count before cleaning.',
      },
    ],
  },
  'readability-score': {
    title: 'Readability Score Checker — Flesch Reading Ease Online',
    description: 'Check Flesch reading-ease and Flesch-Kincaid grade online with word, sentence and syllable counts. Free readability analysis in your browser.',
    intro: 'Paste text to see its Flesch reading-ease score, grade level and word, sentence and syllable counts — pure math computed locally in your browser.',
    faqs: [
      {
        question: 'What do the scores mean?',
        answer: 'Flesch reading ease runs from 0 (very difficult) to 100 (very easy); the Flesch–Kincaid grade translates that into a US school-grade level.',
      },
      {
        question: 'How are syllables counted?',
        answer: 'By a standard heuristic syllable estimator — good enough for comparing drafts, not a linguistic survey.',
      },
      {
        question: 'Is my text stored or uploaded?',
        answer: 'No — scoring happens entirely in your browser and the text never leaves your device.',
      },
    ],
  },
  'word-frequency-counter': {
    title: 'Word Frequency Counter — Top Words in Your Text Online',
    description: 'Count word frequencies online with a stop-word filter and percentage shares. Find overused words instantly — analysis stays in your browser.',
    intro: 'Paste text to rank words by count and share — optionally skip common stop words to surface what your writing really repeats, all locally.',
    faqs: [
      {
        question: 'Which words count as stop words?',
        answer: 'A built-in list of very common English words (the, and, of…) can be excluded with one toggle so meaningful words rise to the top.',
      },
      {
        question: 'How are words tokenized?',
        answer: 'Case-insensitive runs of letters and digits count as words; punctuation is dropped, so "bird." and "bird" tally together.',
      },
      {
        question: 'How many words are shown?',
        answer: 'The top 50 by count, each with its raw count and percentage share of the text.',
      },
    ],
  },
  'morse-code-translator': {
    title: 'Morse Code Translator — Text ⇄ Morse Online',
    description: 'Translate text to Morse code and Morse back to text online. Letters, digits and punctuation with live output — private, in-browser conversion.',
    intro: 'Type text to get Morse, or paste Morse to decode — bidirectional, letter-accurate and computed entirely in your browser.',
    faqs: [
      {
        question: 'What does the output look like?',
        answer: 'Letters become dot-dash groups separated by spaces, words are separated by a slash — the standard readable Morse layout.',
      },
      {
        question: 'Which characters are supported?',
        answer: 'A-Z, 0-9 and common punctuation; unsupported characters are skipped with a clear count so you know nothing was silently mangled.',
      },
      {
        question: 'Can it decode sloppy Morse?',
        answer: 'Yes — extra spaces around separators are tolerated, and unknown sequences are reported rather than guessed.',
      },
    ],
  },
  'roman-numeral-converter': {
    title: 'Roman Numeral Converter — Numbers ⇄ Roman Online',
    description: 'Convert numbers to Roman numerals and Roman numerals to numbers online, 1–3999. Instant, private conversion in your browser.',
    intro: 'Convert in both directions — type 2024 to get MMXXIV, or paste a numeral to get the number, with validation for the classical 1–3999 range.',
    faqs: [
      {
        question: 'What range is supported?',
        answer: 'Classical Roman numerals cover 1 to 3,999 — anything outside, including zero and negatives, gets a clear explanation instead of a fake result.',
      },
      {
        question: 'Does it accept lowercase input?',
        answer: 'Yes — Roman input is case-insensitive and tolerates spaces, so "mmxxiv" converts just like MMXXIV.',
      },
      {
        question: 'Is the conversion done locally?',
        answer: 'Yes — pure arithmetic in your browser; nothing is uploaded or logged.',
      },
    ],
  },
  'binary-text-converter': {
    title: 'Text to Binary Converter — Binary ⇄ Text Online',
    description: 'Convert text to 8-bit binary and binary back to text online. Instant, byte-accurate UTF-8 conversion — everything stays in your browser.',
    intro: 'Type text to see its 8-bit binary bytes, or paste spaced binary to decode it back — bidirectional, validated and fully local.',
    faqs: [
      {
        question: 'Which encoding is used?',
        answer: 'UTF-8 — ASCII characters map to one byte, while emoji and accented letters use their proper multi-byte sequences decoded back losslessly.',
      },
      {
        question: 'Can I paste binary without spaces?',
        answer: 'Grouped bytes with spaces decode reliably; unpadded runs are rejected with a hint so partial bytes never produce garbage characters.',
      },
      {
        question: 'Does anything leave my browser?',
        answer: 'No — conversion is instant local string work, your text never touches a server.',
      },
    ],
  },
  'unicode-inspector': {
    title: 'Unicode Inspector — Character & Code Point Table Online',
    description: 'Inspect any text character by character: code points, categories and surrogate-pair notes. Free online Unicode tool — nothing is uploaded.',
    intro: 'Paste text to see every character with its U+ code point and class — spot hidden characters, emoji surrogate pairs and odd symbols instantly.',
    faqs: [
      {
        question: 'What information do I get?',
        answer: 'A per-character table of code points (U+XXXX) and categories (letter, digit, space, punctuation, emoji), plus totals in code points versus UTF-16 units.',
      },
      {
        question: 'Why do emoji show two code points?',
        answer: 'Emoji and rare symbols use surrogate pairs in UTF-16 — the inspector flags them so counts make sense.',
      },
      {
        question: 'How much text can I inspect?',
        answer: 'Long pastes are analyzed fully but the table renders the first 2,000 code points with a visible note — enough to find the culprit character.',
      },
    ],
  },
  'caesar-cipher': {
    title: 'Caesar Cipher Encoder & Decoder — Shift Text Online',
    description: 'Encode and decode Caesar cipher shifts online with a brute-force view of all 25 rotations. Case-preserving, instant and fully in your browser.',
    intro: 'Shift letters by 0–25 to encode or decode while case and punctuation stay put — plus a panel showing all 25 shifts at once for quick cracking.',
    faqs: [
      {
        question: 'What is a Caesar cipher?',
        answer: 'The classic rotation cipher: every letter moves N places down the alphabet and wraps around — shift 3 turns "hello" into "khoor".',
      },
      {
        question: 'Can I decode without knowing the shift?',
        answer: 'Yes — the show-all-shifts panel lists all 25 rotations so you can eyeball which one reads as English.',
      },
      {
        question: 'Is it secure for secrets?',
        answer: 'No — it is a 2,000-year-old puzzle cipher, great for learning and games, not for protecting anything real.',
      },
    ],
  },
  'number-to-words': {
    title: 'Number to Words Converter — Spell Numbers in English',
    description: 'Convert numbers to English words online, from minus ten quadrillion to decimals. Free number-to-words converter — computed locally, nothing uploaded.',
    intro: 'Type a number and read it out in English words — short scale for big values, decimals spelled digit-group style, validated live in your browser.',
    faqs: [
      {
        question: 'How large a number is supported?',
        answer: 'Whole numbers from −10¹⁵ to 10¹⁵ (short scale — up to the quadrillions) plus decimal readings like 3.14 → "three point one four".',
      },
      {
        question: 'Is the hyphenation correct?',
        answer: 'Yes — compounds like "twenty-one" and "forty-two" hyphenate the way style guides expect, with "and"-free short-scale grouping.',
      },
      {
        question: 'Where is this useful?',
        answer: 'Cheques, invoices, legal amounts and teaching place value — anywhere a number must be written out unambiguously.',
      },
    ],
  },
  'image-upscale': {
    title: 'Image Upscaler Online — Enlarge 2x, 3x & 4x Without Upload',
    description: 'Upscale images 2x, 3x or 4x online with high-quality smoothing. Enlarge photos and screenshots for free — processed in your browser, never uploaded.',
    intro: 'Drop an image, pick 2x–4x and download a bigger version — upscaling happens stepwise with high-quality smoothing right in your browser.',
    faqs: [
      {
        question: 'How does the upscaling work?',
        answer: 'The image is enlarged in doubling steps with high-quality canvas smoothing, which keeps edges cleaner than one naive jump to the target size.',
      },
      {
        question: 'Will it add real detail?',
        answer: 'No tool can invent true detail — this produces smooth, sharp enlargements ideal for prints and slideshows; AI-style inventing is out of scope by design.',
      },
      {
        question: 'Is my image uploaded?',
        answer: 'Never — resizing happens on a canvas in your browser and the result downloads straight from your device.',
      },
    ],
  },
  'image-pixelate': {
    title: 'Image Pixelator — Pixelate Photos Online Free',
    description: 'Pixelate any image online with 4–32px block sizes for retro or censor effects. Free canvas-based pixelation — your photo never leaves your device.',
    intro: 'Drop a photo, choose a block size from 4 to 32 pixels and preview the mosaic live — download the pixelated PNG without uploading anything.',
    faqs: [
      {
        question: 'How does pixelation work?',
        answer: 'The image is drawn tiny and scaled back up with smoothing disabled, producing crisp square blocks — the classic 8-bit mosaic.',
      },
      {
        question: 'Which block size should I pick?',
        answer: '4px for subtle texture, 8–16px for the classic retro look, 32px for heavy censoring — the live preview shows the effect instantly.',
      },
      {
        question: 'Is the image uploaded anywhere?',
        answer: 'No — pixelation is pure canvas math in your browser; files never leave your device.',
      },
    ],
  },
  'image-joiner': {
    title: 'Image Joiner — Combine Images Side by Side Online',
    description: 'Join multiple images side by side or stacked vertically with gaps and a background color. Free online image combiner — 100% in your browser.',
    intro: 'Drop two or more images, order them, choose horizontal or vertical with an optional gap and background color, then download the joined canvas.',
    faqs: [
      {
        question: 'Can I reorder the images?',
        answer: 'Yes — each row has move up/down and remove buttons, so the layout is exactly the order you arrange.',
      },
      {
        question: 'How are different sizes handled?',
        answer: 'Rows or columns align to the tallest or widest image, and the chosen background color fills the leftover space.',
      },
      {
        question: 'Which formats can I save as?',
        answer: 'PNG for lossless output or JPEG for smaller files — rendered locally on canvas, nothing is uploaded.',
      },
    ],
  },
  'frames-to-gif': {
    title: 'Frames to GIF — Make an Animated GIF From Images',
    description: 'Turn images into an animated GIF online with frame-rate control. Free GIF maker from frames — encoding happens in your browser, no upload.',
    intro: 'Drop images as frames, set the frame rate or per-frame duration, and encode an animated GIF right in your browser — nothing is uploaded.',
    faqs: [
      {
        question: 'How many frames can I use?',
        answer: 'Up to 100 frames per GIF, encoded locally with a perceptual palette so colors stay faithful.',
      },
      {
        question: 'How is timing controlled?',
        answer: 'Choose 5, 10 or 15 fps, or set an exact per-frame duration in milliseconds for frame-by-frame control.',
      },
      {
        question: 'Do my images get uploaded?',
        answer: 'Never — the GIF is quantized and encoded in your browser with gifenc and downloads straight from your machine.',
      },
    ],
  },
  'image-collage': {
    title: 'Image Collage Maker — Grid Photo Layouts Online',
    description: 'Make a photo collage online with 2x1, 2x2 and 3x2 grid layouts. Cover-cropped tiles, instant preview, PNG download — no upload, fully in-browser.',
    intro: 'Drop 2–8 images, pick a grid layout and download a cover-cropped collage — tiles are cut to a uniform square grid right in your browser.',
    faqs: [
      {
        question: 'How do the layouts work?',
        answer: 'Tiles are fixed-size squares (512px) arranged in 2×1, 2×2 or 3×2 grids; each photo is cover-cropped to fill its tile without distortion.',
      },
      {
        question: 'How many images can I combine?',
        answer: 'Between 2 and 8 — the page warns you before you exceed the grid capacity.',
      },
      {
        question: 'Are my photos uploaded?',
        answer: 'No — compositing happens on a canvas in your browser and the PNG downloads directly from your machine.',
      },
    ],
  },
  'image-metadata-viewer': {
    title: 'Image Metadata Viewer — PNG & JPEG Inspector Online',
    description: 'Inspect image metadata online: format, dimensions, PNG chunks and JPEG SOF markers. Byte-level file inspection — nothing is uploaded.',
    intro: 'Drop a PNG or JPEG to see type, dimensions, size and byte-level markers — PNG chunks and JPEG SOF headers are parsed right in your browser.',
    faqs: [
      {
        question: 'What does byte-level inspection show?',
        answer: 'For PNG: width, height, bit depth and color type from IHDR plus the chunk walk. For JPEG: SOF dimensions, baseline vs progressive, and EXIF presence.',
      },
      {
        question: 'Does it show EXIF like GPS?',
        answer: 'It reports whether EXIF data exists; pair it with the repo\'s EXIF stripper to remove it before sharing.',
      },
      {
        question: 'Which formats are supported?',
        answer: 'PNG and JPEG are parsed byte-by-byte; other formats report a clear unsupported-format alert.',
      },
    ],
  },
  'pdf-page-count': {
    title: 'PDF Page Counter — Count Pages & Page Sizes Online',
    description: 'Count PDF pages online with per-page dimensions and size breakdown. Free PDF page counter — the file is read locally, never uploaded.',
    intro: 'Drop a PDF and press Count — page totals and per-page point dimensions are read locally, with distinct-size chips for mixed documents.',
    faqs: [
      {
        question: 'What does it report?',
        answer: 'Total page count, per-page width × height in points, and a summary of distinct page sizes so mixed-format documents stand out.',
      },
      {
        question: 'Does the PDF get uploaded?',
        answer: 'No — the file is parsed with pdf-lib inside your browser; the bytes never leave your device.',
      },
      {
        question: 'What about encrypted PDFs?',
        answer: 'Password-protected or corrupt files get a clear alert instead of a misleading count.',
      },
    ],
  },
  'flatten-pdf-forms': {
    title: 'Flatten PDF Forms Online — Bake Fillable Fields Into Pages',
    description: 'Flatten PDF form fields online so values become permanent page content. Free AcroForm flattening — done locally, nothing is uploaded.',
    intro: 'Drop a form-filled PDF and flatten it — field values are baked into the page so the file can no longer be edited, entirely in your browser.',
    faqs: [
      {
        question: 'Why flatten a PDF form?',
        answer: 'Flattening bakes field values into the page content, so recipients see your answers everywhere and cannot change the form — ideal before signing or archiving.',
      },
      {
        question: 'What if my PDF has no form fields?',
        answer: 'You get an explicit "no AcroForm" message rather than a silently unchanged file.',
      },
      {
        question: 'Is the flattened file sent anywhere?',
        answer: 'No — pdf-lib does the flattening locally and the result downloads directly from your browser.',
      },
    ],
  },
  'pdf-text-search': {
    title: 'PDF Text Search — Find Words Across Pages Online',
    description: 'Search text across PDF pages online with context snippets and case control. Free PDF full-text search — the file never leaves your device.',
    intro: 'Drop a PDF, type comma-separated search terms and see per-page match counts with context snippets — the document is scanned locally, never uploaded.',
    faqs: [
      {
        question: 'How are matches shown?',
        answer: 'Per-page cards with match counts and ±1-word context snippets, plus a total across the document.',
      },
      {
        question: 'Can I search several terms at once?',
        answer: 'Yes — comma-separate terms and each gets its own match count across pages, with an optional case-sensitive mode.',
      },
      {
        question: 'Is the PDF uploaded to a server?',
        answer: 'No — text extraction uses the PDF engine in your browser; the file never leaves your device.',
      },
    ],
  },
  'css-minifier': {
    title: 'CSS Minifier Online — Strip Comments & Whitespace Safely',
    description: 'Minify CSS online: remove comments and whitespace safely while preserving url() and data: contents. See bytes saved — all local in your browser.',
    intro: 'Paste CSS to strip comments and collapse whitespace safely — url() and data: contents survive intact, with original vs minified sizes and percent saved.',
    faqs: [
      {
        question: 'Is it safe for my CSS?',
        answer: 'It removes comments, redundant whitespace and trailing semicolons — the structural safe subset — and leaves url(), data URIs and calc() contents intact.',
      },
      {
        question: 'How much smaller will it get?',
        answer: 'Typically 15–40% depending on comment and whitespace density, shown precisely as bytes saved.',
      },
      {
        question: 'Is my CSS uploaded?',
        answer: 'No — minification is plain string processing in your browser; nothing leaves the page.',
      },
    ],
  },
  'json-minifier': {
    title: 'JSON Minifier — Compress JSON to One Line Online',
    description: 'Minify JSON online to a single compact line with size-saved stats and precise error positions. Free JSON compressor — runs entirely in your browser.',
    intro: 'Paste JSON to strip all formatting into one compact line — with line-and-column error reporting when the JSON does not parse, all locally.',
    faqs: [
      {
        question: 'How much smaller does JSON get?',
        answer: 'Typically 20–60% depending on indentation — the minifier removes whitespace while preserving every value exactly.',
      },
      {
        question: 'What if my JSON is invalid?',
        answer: 'You get the parse error with line and column derived from the parser\'s own offset — no guessing.',
      },
      {
        question: 'Does the JSON leave my browser?',
        answer: 'Never — parse and stringify happen locally.',
      },
    ],
  },
  'url-parser': {
    title: 'URL Parser — Break a URL Into Parts Online',
    description: 'Parse any URL into protocol, host, port, path, decoded query parameters and hash. Free online URL analyzer — nothing is fetched or sent.',
    intro: 'Paste a URL to see protocol, host, port, path, decoded query parameters and hash in a clean breakdown — parsed locally with the browser URL API.',
    faqs: [
      {
        question: 'What gets parsed?',
        answer: 'Protocol, host, explicit or default port, path, each query parameter decoded individually, and the fragment — all via the browser\'s URL API.',
      },
      {
        question: 'Does it fetch the URL?',
        answer: 'No — parsing is purely local string analysis; nothing is requested or uploaded.',
      },
      {
        question: 'How are encoded characters handled?',
        answer: 'Query parameters are shown both raw and percent-decoded, so %20 reads as a space in the table.',
      },
    ],
  },
  'markdown-table-generator': {
    title: 'Markdown Table Generator — CSV to Markdown Table Online',
    description: 'Generate Markdown tables from CSV or pasted rows with header support and escaped pipes. Free Markdown table generator — runs in your browser.',
    intro: 'Paste comma, tab or pipe-separated rows to get a clean Markdown pipe table — header-row toggle, pipe escaping and copy support, all local.',
    faqs: [
      {
        question: 'Which input formats work?',
        answer: 'Comma, tab or pipe delimited rows — quoted fields with embedded delimiters are parsed correctly.',
      },
      {
        question: 'What about pipes inside cells?',
        answer: 'They are escaped as \\| so the generated table renders correctly in Markdown.',
      },
      {
        question: 'Is the first row treated as a header?',
        answer: 'By default yes, with the alignment separator emitted — and a toggle turns it off for header-less tables.',
      },
    ],
  },
  'user-agent-parser': {
    title: 'User-Agent Parser — Browser, OS & Device From UA String',
    description: 'Parse a User-Agent string online: browser, version, OS, device type and engine. Free UA analyzer — parsing happens locally, nothing is sent.',
    intro: 'Paste a User-Agent string to see the browser, version, operating system, device type and engine parsed from it — with the raw string echoed below.',
    faqs: [
      {
        question: 'How is the parsing done?',
        answer: 'Ordered regex rules tuned against real-world user agents (Chrome, Edge, Firefox, Safari, mobile, bots) — no external service involved.',
      },
      {
        question: 'Does my UA string get uploaded?',
        answer: 'No — parsing is local regex work; the string never leaves your browser.',
      },
      {
        question: 'What does it identify?',
        answer: 'Browser and version, operating system, device type, and rendering engine with version — the six fields developers actually need.',
      },
    ],
  },
  'ip-range-expander': {
    title: 'IP Range Expander — CIDR & Range to Host List Online',
    description: 'Expand IPv4 CIDR blocks or start-end ranges into network, broadcast and usable host ranges. Free IP range calculator — instant, local, private.',
    intro: 'Enter a CIDR block or an IP range to see network, broadcast, first and last usable hosts, total addresses and a preview of the first addresses.',
    faqs: [
      {
        question: 'What inputs are accepted?',
        answer: 'IPv4 CIDR notation (192.168.1.0/26) or dash-separated start-end ranges — octets are strictly validated, including rejection of leading zeros.',
      },
      {
        question: 'How large a range can it show?',
        answer: 'The math handles anything up to /0; the address list previews the first 20 with a clear cap note instead of freezing the page.',
      },
      {
        question: 'Is the expansion done on a server?',
        answer: 'No — all math runs locally with bit-shifting in your browser.',
      },
    ],
  },
  'color-contrast-checker': {
    title: 'Color Contrast Checker — WCAG AA/AAA Ratio Online',
    description: 'Check WCAG contrast ratio between two colors online with AA/AAA pass-fail badges. Free accessibility contrast checker — computed locally.',
    intro: 'Pick text and background colors to see the WCAG contrast ratio with instant AA/AAA pass-fail badges for normal and large text.',
    faqs: [
      {
        question: 'What ratio do I need?',
        answer: 'WCAG AA needs 4.5:1 for normal text and 3:1 for large text; AAA needs 7:1 and 4.5:1 — badges show pass/fail for all four live.',
      },
      {
        question: 'How is the ratio calculated?',
        answer: 'Relative luminance per the WCAG formula with proper sRGB linearization — the same math auditors use.',
      },
      {
        question: 'Are my colors sent anywhere?',
        answer: 'No — the ratio is computed locally in your browser and nothing is sent or stored.',
      },
    ],
  },
  'password-strength-checker': {
    title: 'Password Strength Checker — Entropy & Crack Time Estimate',
    description: 'Check password strength online: entropy bits, charset variety and crack-time estimates. Typed locally, never sent — free password strength test.',
    intro: 'Type a password to see its length, entropy bits, charset pool and a realistic crack-time estimate — all math runs locally and nothing is transmitted.',
    faqs: [
      {
        question: 'Is my password safe here?',
        answer: 'Yes — the password never leaves the page; all scoring is local math with no network calls.',
      },
      {
        question: 'How is strength measured?',
        answer: 'By entropy: length multiplied by charset variety gives bits, translated into an estimated offline crack time and a plain-language band.',
      },
      {
        question: 'Should I trust the crack-time number?',
        answer: 'It assumes a strong offline attacker at 10 billion guesses per second — sites using bcrypt/Argon2 make real attacks far slower than the estimate.',
      },
    ],
  },
  'basic-auth-generator': {
    title: 'Basic Auth Generator — Build Authorization Headers Online',
    description: 'Generate HTTP Basic Authorization headers online with UTF-8-safe Base64. Free Basic Auth generator — credentials never leave your browser.',
    intro: 'Enter a username and password to build an Authorization: Basic header instantly — UTF-8-safe Base64, copied in one click, never sent anywhere.',
    faqs: [
      {
        question: 'What is generated exactly?',
        answer: 'The standard "Authorization: Basic <base64 of user:password>" header value, ready to paste into curl or an HTTP client.',
      },
      {
        question: 'Are my credentials safe here?',
        answer: 'The header is built in your browser with proper UTF-8 encoding and never leaves your device — nothing is transmitted or logged.',
      },
      {
        question: 'Why do non-ASCII credentials work?',
        answer: 'The tool encodes via TextEncoder before Base64, so non-ASCII usernames and passwords produce the correct RFC-compliant header.',
      },
    ],
  },
  'savings-goal-calculator': {
    title: 'Savings Goal Calculator — When Do You Hit Your Target?',
    description: 'Calculate when you will hit a savings goal with monthly contributions and compound interest. Free savings goal calculator — instant and private.',
    intro: 'Set a goal, your current savings, monthly contributions and rate — see the months to goal, projected finish date and interest earned, computed instantly.',
    faqs: [
      {
        question: 'How is the finish date calculated?',
        answer: 'Contributions and balance compound monthly at your nominal rate, and the month your balance crosses the goal sets the finish date.',
      },
      {
        question: 'What if the rate is 0%?',
        answer: 'The math switches to a plain savings formula with no compounding — no divide-by-zero errors, just honest arithmetic.',
      },
      {
        question: 'Is anything sent to a server?',
        answer: 'No — the projection is computed instantly in your browser.',
      },
    ],
  },
  'download-time-calculator': {
    title: 'Download Time Calculator — How Long Will a Download Take?',
    description: 'Estimate download time online from file size (MB/GB) and connection speed in Mbps. Free and instant — calculated locally in your browser.',
    intro: 'Enter a file size and connection speed to see the wait in seconds and human-readable minutes — Mbps-to-MB math done instantly in your browser.',
    faqs: [
      {
        question: 'Why does 100 Mbps not download 100 MB per second?',
        answer: 'Megabits and megabytes differ by 8 — the calculator converts properly, so 800 MB at 100 Mbps is 80 seconds, not 10.',
      },
      {
        question: 'Does it account for real-world overhead?',
        answer: 'It gives the theoretical time; protocol overhead and Wi-Fi loss mean real downloads run a bit slower.',
      },
      {
        question: 'Is the calculation done online?',
        answer: 'The math is instant and local — no file, size or speed is sent anywhere.',
      },
    ],
  },
  'fuel-cost-calculator': {
    title: 'Fuel Cost Calculator — Trip Fuel & Total Cost (L/100km or MPG)',
    description: 'Calculate trip fuel and cost online for km or miles with L/100km or MPG. Free fuel cost calculator — instant, private, in your browser.',
    intro: 'Enter distance, efficiency and fuel price to see fuel needed and total trip cost — with km/L-per-100km and miles/MPG toggles, computed instantly.',
    faqs: [
      {
        question: 'Does it support both metric and US units?',
        answer: 'Yes — km with L/100km or miles with MPG, and the price field relabels per liter or per gallon automatically.',
      },
      {
        question: 'How is the fuel need computed?',
        answer: 'Distance times efficiency converted to liters or gallons at your entered price — straightforward math with no hidden assumptions.',
      },
      {
        question: 'Is my data stored?',
        answer: 'No — everything is calculated instantly in your browser and never leaves your device.',
      },
    ],
  },
  'hourly-to-salary-calculator': {
    title: 'Hourly to Salary Calculator — Annual Pay From Hourly Rate',
    description: 'Convert hourly pay to annual, monthly and weekly salary online. Enter rate, hours and weeks — instant local calculation, nothing stored.',
    intro: 'Enter your hourly rate, weekly hours and weeks per year to see annual, monthly and weekly gross pay — computed instantly, locally in your browser.',
    faqs: [
      {
        question: 'Does it account for unpaid time off?',
        answer: 'Yes — set weeks per year below 52 (e.g. 47 with five unpaid weeks) and the annual figure adjusts.',
      },
      {
        question: 'Is this gross pay?',
        answer: 'Yes — results are gross pay before taxes and deductions.',
      },
      {
        question: 'Is anything uploaded?',
        answer: 'No — the conversion is instant local arithmetic.',
      },
    ],
  },
  'salary-to-hourly-calculator': {
    title: 'Salary to Hourly Calculator — What Your Salary Is Per Hour',
    description: 'Convert annual salary to hourly pay online with weekly and monthly breakdowns. Free salary-to-hourly converter — instant, private, in-browser.',
    intro: 'Enter your annual salary and schedule to see the true hourly rate — weekly and monthly gross pay included, computed instantly in your browser.',
    faqs: [
      {
        question: 'How is the hourly rate derived?',
        answer: 'Annual salary divided by total hours (hours per week × weeks per year) — enter 40 hours and 52 weeks for the standard full-year rate.',
      },
      {
        question: 'What about part-time schedules?',
        answer: 'Set your real hours and weeks — 30 hours over 46 weeks gives an honest hourly figure for contract comparisons.',
      },
      {
        question: 'Does anything leave my device?',
        answer: 'No — it is pure local math; no numbers are uploaded anywhere.',
      },
    ],
  },
  'retirement-calculator': {
    title: 'Retirement Calculator — Project Your Nest Egg & 4% Income',
    description: 'Project retirement savings with monthly contributions and compound returns, plus 4% withdrawal income. Free retirement calculator, fully private.',
    intro: 'Enter your ages, current savings, monthly contributions and expected return to project your retirement pot and sustainable monthly income.',
    faqs: [
      {
        question: 'How is the projection computed?',
        answer: 'Monthly compounding of your balance and contributions at your expected annual return, projected from current age to retirement age.',
      },
      {
        question: 'What is the 4% withdrawal line?',
        answer: 'The classic rule-of-thumb safe withdrawal rate — your projected pot divided by 25 gives an indicative monthly income.',
      },
      {
        question: 'Is my data uploaded?',
        answer: 'No — projections are pure math in your browser; nothing is sent or stored.',
      },
    ],
  },
  'mortgage-calculator': {
    title: 'Mortgage Calculator — Monthly Payment & Total Interest Online',
    description: 'Calculate monthly mortgage payments, total interest and total cost online. Free mortgage calculator with down payment — private and instant.',
    intro: 'Enter home price, down payment, rate and term to see the monthly payment, total interest and total paid — amortized locally, nothing uploaded.',
    faqs: [
      {
        question: 'What does the monthly payment include?',
        answer: 'Principal and interest on the financed amount — taxes, insurance and HOA are property-specific and not included.',
      },
      {
        question: 'How does the down payment factor in?',
        answer: 'It reduces the financed principal; the monthly payment and totals are computed on the remainder.',
      },
      {
        question: 'Does a 0% rate work?',
        answer: 'Yes — the calculator handles rate-free deals with straight-line division instead of breaking.',
      },
    ],
  },
  'electricity-cost-calculator': {
    title: 'Electricity Cost Calculator — Device Running Costs Online',
    description: 'Calculate what your appliances cost to run: watts, hours per day and your kWh price. Monthly and yearly electricity costs, computed locally.',
    intro: 'Enter a device\'s watts, daily hours and your kWh price to see monthly and yearly running cost — instant math, nothing leaves your browser.',
    faqs: [
      {
        question: 'How is the cost computed?',
        answer: 'Watts × hours × days converts to kWh, multiplied by your price per kWh — the same way your utility bills you.',
      },
      {
        question: 'Does standby power count?',
        answer: 'Only if you include it — many devices draw 1–5 W around the clock, which this calculator will happily price for you.',
      },
      {
        question: 'Is my data sent anywhere?',
        answer: 'No — the arithmetic runs in your browser and nothing is uploaded.',
      },
    ],
  },
  'sleep-calculator': {
    title: 'Sleep Calculator — Best Bedtime by 90-Minute Cycles',
    description: 'Find the best bedtime by 90-minute sleep cycles. Enter your wake-up time or log bedtime now — free sleep cycle calculator, runs locally.',
    intro: 'Pick a wake-up time to see six bedtimes built on 90-minute sleep cycles, or tap going-to-bed-now for wake options — computed locally.',
    faqs: [
      {
        question: 'Why 90-minute cycles?',
        answer: 'Sleep runs in roughly 90-minute cycles; waking between cycles feels far better than mid-cycle, so the tool offers 6/5/4/3/2/1-cycle options with a 15-minute fall-asleep offset.',
      },
      {
        question: 'How accurate is it?',
        answer: 'It is a planning heuristic — individual cycle length varies, so treat it as a guide, not a medical device.',
      },
      {
        question: 'Does anything leave my browser?',
        answer: 'No — the schedule is computed locally from your input; nothing is uploaded.',
      },
    ],
  },
  'water-intake-calculator': {
    title: 'Water Intake Calculator — Daily Hydration Target Online',
    description: 'Calculate your daily water intake from weight, activity level and hot weather. Free hydration calculator — informational, computed locally.',
    intro: 'Enter your weight and activity level for a daily water target in liters and cups — a rough 30–35 ml/kg guideline computed locally in your browser.',
    faqs: [
      {
        question: 'How is the target calculated?',
        answer: 'Roughly 30–35 ml per kilogram of body weight, with adjustments for activity level and hot weather — a common-sense guideline, not a medical prescription.',
      },
      {
        question: 'Does it work in pounds?',
        answer: 'Yes — switch between kg and lb and the math converts internally.',
      },
      {
        question: 'Is this medical advice?',
        answer: 'No — it is an informational estimate; your doctor or dietitian should guide medical hydration needs.',
      },
    ],
  },
  'ovulation-calculator': {
    title: 'Ovulation Calculator — Fertile Window & Next Period Estimate',
    description: 'Estimate your next ovulation, fertile window and period from your last cycle start. Free ovulation calendar — estimates only, computed locally.',
    intro: 'Enter the first day of your last period and cycle length to see estimated ovulation, your fertile window and next period — all computed locally.',
    faqs: [
      {
        question: 'How is ovulation estimated?',
        answer: 'By the standard luteal-phase rule: ovulation lands about 14 days before your next period, giving a fertile window roughly two days before to one day after.',
      },
      {
        question: 'How accurate is it?',
        answer: 'It assumes a regular cycle — irregular cycles shift everything, so treat results as estimates only, not medical advice or contraception.',
      },
      {
        question: 'Is my data uploaded?',
        answer: 'No — dates are pure local calendar math; nothing is sent or stored.',
      },
    ],
  },
  'gpa-calculator': {
    title: 'GPA Calculator — Weighted 4.0 Scale With Plus/Minus',
    description: 'Calculate your weighted GPA on a 4.0 scale with course credits and letter grades. Free GPA calculator — instant local math, nothing uploaded.',
    intro: 'Enter course grades and credits to get your GPA on the 4.0 scale — plus/minus steps of 0.3, quality points and totals computed instantly.',
    faqs: [
      {
        question: 'How are plus and minus grades scored?',
        answer: 'A+ caps at 4.0, every other plus adds 0.3 and minus grades subtract 0.3, down to F at 0 — the standard 4.0 college scale.',
      },
      {
        question: 'How is the GPA weighted?',
        answer: 'Each course contributes grade points times its credits, divided by total credits — exactly the quality-point method registrars use.',
      },
      {
        question: 'Is anything uploaded?',
        answer: 'No — the math is instant and local; your grades never leave the page.',
      },
    ],
  },
  'grade-calculator': {
    title: 'Final Grade Calculator — Score Needed on the Final Exam',
    description: 'Find the final-exam score you need for a target grade. Enter current grade, exam weight and goal — instant local calculation.',
    intro: 'Enter your current grade, the final\'s weight and your target overall grade — see the exact exam score required, including impossible-target warnings.',
    faqs: [
      {
        question: 'How is the required score computed?',
        answer: 'Required = (target − current × (1 − weight)) ÷ weight — the standard weighted-formula answer, shown with honest range checks.',
      },
      {
        question: 'What if the required score is over 100%?',
        answer: 'The tool tells you plainly that the target is not achievable, and likewise flags when you are already on track.',
      },
      {
        question: 'Does anything get saved?',
        answer: 'No — the calculation is pure local math; nothing is uploaded or persisted.',
      },
    ],
  },
  'body-fat-calculator': {
    title: 'Body Fat Calculator — US Navy Method Online',
    description: 'Estimate body fat percentage with the US Navy method: waist, neck and height for men, plus hip for women. Free and computed locally in your browser.',
    intro: 'Enter your measurements to get a Navy-method body-fat estimate with category banding — informational only, calculated entirely on your device.',
    faqs: [
      {
        question: 'How accurate is the Navy method?',
        answer: 'It is a validated circumference formula — typically within a few percent of lab methods, and best used for tracking change over time.',
      },
      {
        question: 'What measurements are needed?',
        answer: 'Height, neck and waist for men; height, neck, waist and hip for women — the waist must exceed the neck for the formula to be valid.',
      },
      {
        question: 'Is this medical advice?',
        answer: 'No — it is a population-level estimate for tracking trends, not a diagnosis.',
      },
    ],
  },
  'one-rep-max-calculator': {
    title: 'One Rep Max Calculator — Epley & Brzycki 1RM Estimates',
    description: 'Estimate your one-rep max from weight and reps with Epley and Brzycki formulas plus a %1RM training table. Free, instant, fully in-browser.',
    intro: 'Enter the weight you lifted and your reps to see estimated 1RM from two proven formulas plus a percentage-based training table.',
    faqs: [
      {
        question: 'Which formula is used?',
        answer: 'Both Epley and Brzycki estimates are shown — they agree closely at low reps and diverge slightly at higher rep counts.',
      },
      {
        question: 'How many reps is this valid for?',
        answer: 'One to twelve reps; beyond that the estimates lose accuracy, so the input is capped there.',
      },
      {
        question: 'Is the training table useful?',
        answer: 'The 60–95% of 1RM rows map directly to common strength and hypertrophy training zones.',
      },
    ],
  },
  'date-add-calculator': {
    title: 'Date Add Calculator — Add or Subtract Days From a Date',
    description: 'Add or subtract days, weeks, months or years from any date online. DST-safe calendar math with weekday output — nothing leaves your browser.',
    intro: 'Pick a start date, choose add or subtract and a unit, and get the resulting date with its weekday — calendar-exact, never a raw millisecond guess.',
    faqs: [
      {
        question: 'Why not just add milliseconds?',
        answer: 'Millisecond math breaks across DST changes; this tool uses calendar-aware date arithmetic so adding a month lands on the same day-of-month.',
      },
      {
        question: 'Does month addition stay valid?',
        answer: 'Yes — it clamps end-of-month cases correctly (Jan 31 + 1 month lands on Feb 28/29, not March 3rd).',
      },
      {
        question: 'Is my date sent anywhere?',
        answer: 'No — the calculation runs entirely in your browser.',
      },
    ],
  },
  'week-number-calculator': {
    title: 'Week Number Calculator — ISO-8601 Week Numbers Online',
    description: 'Get the ISO-8601 week number for any date, or convert a week number back to its Monday. Free week-number calculator — instant and private.',
    intro: 'Turn any date into its ISO-8601 week number, or go the other way: year plus week number gives you the Monday of that week.',
    faqs: [
      {
        question: 'What is an ISO week number?',
        answer: 'The ISO-8601 definition: weeks start Monday, and week 1 is the week containing the year\'s first Thursday — so year boundaries are handled correctly.',
      },
      {
        question: 'Which year does January 1st belong to?',
        answer: 'Week 1 is the week with the year\'s first Thursday, so early January can belong to the previous ISO year — the tool resolves this correctly.',
      },
      {
        question: 'Can I go from week number back to a date?',
        answer: 'Yes — enter a year and week number to get the Monday of that ISO week.',
      },
    ],
  },
  'vat-calculator': {
    title: 'VAT Calculator — Add, Remove or Extract VAT Online',
    description: 'Add or remove VAT online: net, VAT amount and gross from any rate. Free VAT calculator with add/remove/extract modes — instant local math.',
    intro: 'Enter an amount and rate to add VAT, remove it, or extract the VAT portion from a gross price — net, VAT and gross all at once, computed locally.',
    faqs: [
      {
        question: 'What is the difference between the modes?',
        answer: 'Add VAT builds up from net, Remove VAT strips it from a gross figure, and Extract shows the VAT portion inside a gross amount.',
      },
      {
        question: 'Does it work for any rate?',
        answer: 'Yes — enter any percentage, standard or reduced; the math is rate-agnostic.',
      },
      {
        question: 'Is my amount sent anywhere?',
        answer: 'No — the split is computed instantly in your browser with no uploads.',
      },
    ],
  },
  'pace-calculator': {
    title: 'Pace Calculator — Running Pace, Speed & Finish Time',
    description: 'Calculate running pace per km and mile, speed, or finish times from target pace. Free pace calculator for runners — instant, local math.',
    intro: 'Enter distance and finish time to see pace per km and per mile plus speed — or flip it around: distance and target pace give your finish time.',
    faqs: [
      {
        question: 'What can I calculate?',
        answer: 'Pace per km and per mile plus speed from a distance and finish time — or the finish time for a distance at a target pace.',
      },
      {
        question: 'Does it handle both km and miles?',
        answer: 'Yes — distances switch between km and miles, and both pace outputs are shown regardless of the unit you pick.',
      },
      {
        question: 'Is anything uploaded?',
        answer: 'No — it is pure local arithmetic; nothing is sent anywhere.',
      },
    ],
  },
  'time-clock-calculator': {
    title: 'Time Clock Calculator — Work Hours From Time In/Out',
    description: 'Add up worked hours from clock-in and clock-out times with breaks. Free time card calculator with multiple rows — instant and local.',
    intro: 'Enter time-in and time-out rows with break minutes to total your worked hours in decimal and hh:mm — overnight shifts handled automatically.',
    faqs: [
      {
        question: 'How are overnight shifts handled?',
        answer: 'If the time-out is earlier than the time-in, the row is treated as crossing midnight automatically.',
      },
      {
        question: 'Can I add multiple entries?',
        answer: 'Yes — add as many rows as you need; each row has its own break, and the total shows in both decimal hours and hh:mm.',
      },
      {
        question: 'Where is the data processed?',
        answer: 'Entirely in your browser — the timesheet never leaves your device.',
      },
    ],
  },
  'interest-rate-comparison': {
    title: 'Interest Rate Comparison — Compare Two Loan Offers Online',
    description: 'Compare two loan offers side by side: monthly payments, total cost and the cheaper option highlighted. Free and instant in your browser.',
    intro: 'Enter two loan offers — amount, rate and term — and see monthly payments plus lifetime totals side by side, with the cheaper offer highlighted.',
    faqs: [
      {
        question: 'What does it compare?',
        answer: 'Monthly payment, total interest and total paid for both offers, with the cheaper option flagged and the lifetime savings stated.',
      },
      {
        question: 'Can the offers have different terms?',
        answer: 'Yes — each offer has its own rate and term, so you can weigh a shorter loan against a cheaper rate.',
      },
      {
        question: 'Are results uploaded anywhere?',
        answer: 'No — the comparison is instant local math; nothing leaves your device.',
      },
    ],
  },
  'stopwatch': {
    title: 'Online Stopwatch with Laps — Split Times & Milliseconds',
    description: 'Free online stopwatch with lap splits, precise milliseconds and a clean lap list. Runs locally with high-resolution timing — no install.',
    intro: 'Start, stop and lap with millisecond display — splits and running totals are listed per lap, all timed locally with high-resolution clocking.',
    faqs: [
      {
        question: 'How accurate is it?',
        answer: 'It uses the browser\'s high-resolution performance clock, giving millisecond-precision splits independent of the display refresh.',
      },
      {
        question: 'Can I record laps?',
        answer: 'Yes — press Lap while running to log a split; the list shows each lap\'s time and running total.',
      },
      {
        question: 'Does anything leave my browser?',
        answer: 'No — timing is purely local; close the tab and nothing remains anywhere.',
      },
    ],
  },
  'audio-normalizer': {
    title: 'Audio Normalizer Online — Boost MP3 & WAV Loudness',
    description: 'Normalize audio loudness online for MP3, WAV and more with peak detection and gain. Free audio normalizer — processed locally, never uploaded.',
    intro: 'Drop an audio file to see its peak level and apply uniform gain toward your target — normalization runs locally, nothing is uploaded.',
    faqs: [
      {
        question: 'How does normalization work?',
        answer: 'The tool measures the file\'s true peak sample and applies a uniform gain so the loudest point hits your target — no dynamic compression involved.',
      },
      {
        question: 'Which formats are supported?',
        answer: 'Whatever your browser can decode (MP3, WAV, M4A, OGG, FLAC…) — output is written as WAV locally.',
      },
      {
        question: 'Is my audio uploaded?',
        answer: 'Never — decoding and encoding happen entirely in your browser.',
      },
    ],
  },
  'audio-speed-changer': {
    title: 'Audio Speed Changer — Speed Up or Slow Down Audio Online',
    description: 'Change audio playback speed online from 0.25x to 4x with pitch preserved. Free audio speed changer — processed in your browser, no upload.',
    intro: 'Drop an audio file, pick a speed from 0.25x to 4x and export — resampling happens locally in your browser with no upload.',
    faqs: [
      {
        question: 'What speeds are supported?',
        answer: 'Any factor from 0.25x (quarter speed) to 4x, applied by resampling the decoded audio locally.',
      },
      {
        question: 'Does the pitch change with speed?',
        answer: 'Resampling shifts pitch along with speed — the classic tape effect; true time-stretching that preserves pitch is out of scope for a local tool.',
      },
      {
        question: 'What is the output format?',
        answer: 'A WAV file rendered locally from the resampled audio — your source file never leaves your device.',
      },
    ],
  },
  'audio-fade': {
    title: 'Audio Fade In/Out Online — Add Fades to Any Audio File',
    description: 'Add fade-in and fade-out to MP3, WAV and more, online. Set fade durations in seconds and download — everything runs in your browser.',
    intro: 'Drop audio, set fade-in and fade-out seconds and render the faded WAV locally — a linear fade curve applied sample by sample in your browser.',
    faqs: [
      {
        question: 'How do the fades work?',
        answer: 'Gain ramps linearly from silence to full level over your fade-in seconds, and back down over the fade-out at the end of the file.',
      },
      {
        question: 'Which formats can I fade?',
        answer: 'Anything your browser decodes — MP3, WAV, M4A, OGG, FLAC — and the output is a standard WAV rendered locally.',
      },
      {
        question: 'Is my audio uploaded anywhere?',
        answer: 'No — the whole render happens in your browser via the Web Audio API.',
      },
    ],
  },
  'random-movie-picker': {
    title: 'Random Movie Picker — Decide What to Watch Tonight, No Repeats',
    description:
      'Pick a random movie from a curated 104-film pool with genre filters, no repeats and shareable links. Runs entirely in your browser — nothing is uploaded.',
    intro:
      'Endless scrolling through watchlists? Roll the shuffle bag instead: a curated pool of 104 essential films across 12 genres, genre chips to narrow the mood, and a no-repeat guarantee — every film appears once before anything repeats.',
    faqs: [
      {
        question: 'Can I filter by genre?',
        answer:
          'Yes — tap any genre chips (Action, Comedy, Sci-Fi, Horror and more) to narrow the pool. With no chips selected the picker draws from all 104 films.',
      },
      {
        question: 'Will I see the same movie twice?',
        answer:
          'Not until you have seen the whole pool. The picker uses a crypto-random shuffle bag: each film is drawn once, then the bag reshuffles cleanly. Reset the seen history any time to start over.',
      },
      {
        question: 'Do the movie lookups upload anything or need an account?',
        answer:
          'No. The film pool ships with the page and picking runs entirely in your browser. Optional poster art is looked up on Wikipedia when you pick — if that is slow or blocked, a themed offline cover is shown instead.',
      },
      {
        question: 'How do I share a pick?',
        answer:
          'Use Copy share link to copy a ?pick=<id> URL. Opening that link shows the exact same movie instantly — handy for group decisions in chats.',
      },
    ],
  },
  'random-series-picker': {
    title: 'Random Series Picker — What TV Show to Binge Next, No Repeats',
    description:
      'Pick a random TV series from a curated 104-show pool with genre filters, no repeats and shareable links. Runs locally in your browser.',
    intro:
      'Stuck choosing the next binge? Let the shuffle bag decide: 104 curated shows across 11 genres, optional genre chips, and a no-repeat cycle — you will see every show once before any repeats.',
    faqs: [
      {
        question: 'How does the picker choose shows?',
        answer:
          'A crypto-random Fisher-Yates shuffle bag draws from the curated pool, filtered by any genre chips you select. Each show appears exactly once per cycle, then the bag reshuffles.',
      },
      {
        question: 'Does it need the network?',
        answer:
          'No. Picking works fully offline. Optional live poster art is fetched from TVMaze when you pick, and the page falls back to a themed cover automatically if that fails.',
      },
      {
        question: 'Is anything uploaded or tracked?',
        answer:
          'No. The series pool is bundled with the page and your seen history stays in your browser localStorage — no accounts, no uploads, no analytics.',
      },
      {
        question: 'Can I share a specific pick?',
        answer:
          'Yes — Copy share link produces a ?pick=<id> URL that opens directly on that series, so group decisions are one paste away.',
      },
    ],
  },
  'random-anime-picker': {
    title: 'Random Anime Picker — Pick Your Next Anime, No Repeats',
    description:
      'Pick a random anime from a curated 108-title pool spanning series and films, with genre filters, no repeats and share links. 100% in-browser.',
    intro:
      'Can never settle on the next anime? Spin the shuffle bag: 108 curated titles — classics, films and modern hits — across 12 genres, with optional genre chips and a no-repeat guarantee per cycle.',
    faqs: [
      {
        question: 'Which titles are in the pool?',
        answer:
          'A curated mix of landmark series and films — from Ghibli classics and Shonen staples to modern favourites — tagged with genres like Mecha, Slice of Life, Sports and Mystery.',
      },
      {
        question: 'Will it repeat suggestions?',
        answer:
          'No back-to-back repeats, and nothing repeats until the whole pool (or your genre filter) has been seen. Reset the seen history whenever you want a fresh cycle.',
      },
      {
        question: 'Where does the poster art come from?',
        answer:
          'Optional live art is looked up on AniList when you pick. If it is slow, rate-limited or blocked, a themed offline cover is shown instead — the picker itself never needs the network.',
      },
      {
        question: 'Is my data sent anywhere?',
        answer:
          'No. The dataset ships with the page, picking is local, and seen history lives only in your browser localStorage.',
      },
    ],
  },
  'random-song-picker': {
    title: 'Random Song Picker — Pick a Random Song, No Repeats',
    description:
      'Pick a random song from a curated 116-track pool across 12 genres, with genre filters, no repeats and shareable links. Runs entirely in your browser.',
    intro:
      'Decision fatigue at the aux? Roll the shuffle bag: 116 essential tracks across Pop, Rock, Hip-Hop, Electronic and more — multi-select genre chips, no repeats per cycle, and a share link for every pick.',
    faqs: [
      {
        question: 'How are songs picked?',
        answer:
          'A crypto-random shuffle bag draws one track at a time from the curated pool, respecting any genre chips you select. Every track appears once before anything can repeat.',
      },
      {
        question: 'Does it play the songs?',
        answer:
          'No — it is a decider, not a player. Each pick shows the track, artist, year and a note, plus optional cover art from the iTunes Search API when available.',
      },
      {
        question: 'Is anything uploaded?',
        answer:
          'No. The song pool is bundled with the page and picking runs locally; your seen history stays in your browser localStorage.',
      },
      {
        question: 'Can I share a pick with friends?',
        answer:
          'Yes — Copy share link copies a ?pick=<id> URL that opens directly on that song. The native share sheet is used automatically on mobile.',
      },
    ],
  },
  'wallpapers': {
    title: 'Wallpapers — Free SFW Wallpapers for PC & Phone, Filtered by Resolution',
    description:
      'Search and download thousands of free SFW wallpapers for PC and phone — anime, cars, gaming, nature and more, filtered by aspect ratio and resolution. No sign-up, nothing uploaded.',
    intro:
      'Need a new desktop background or phone lock screen? Browse safe-for-work wallpapers from a 200,000+ image catalog with PC (16x9, 16x10, 21x9) and Phone (9x16, 9x19.5, 10x16) orientation presets, quick categories like Anime, Cars, Gaming and Nature, popular/top/newest sorting, full-size previews with tags and one-click download.',
    faqs: [
      {
        question: 'Are the wallpapers safe for work?',
        answer:
          'Yes — every search is hard-filtered to purity 100 (safe for work) on the server side before results reach your browser, so the gallery stays office- and family-friendly.',
      },
      {
        question: 'Which sizes and devices are supported?',
        answer:
          'PC mode defaults to widescreen 16x9, 16x10 and 21x9 wallpapers at 1920x1080 or larger. Phone mode switches to portrait 9x16, 9x19.5 and 10x16 at 1080x1920 or larger.',
      },
      {
        question: 'Where do the wallpapers come from?',
        answer:
          'Results come from the Wallhaven community catalog through a small cached edge proxy that only forwards safe-for-work searches. Thumbnails and full images load straight from Wallhaven.',
      },
      {
        question: 'Do I need an account or pay for downloads?',
        answer:
          'No — browsing and downloading is free and anonymous. Every wallpaper has a Download button and an Open original link that goes to its full-resolution file.',
      },
    ],
  },
  'typing-speed-test': {
    title: 'Typing Speed Test — Free WPM & Accuracy Test, No Sign-Up',
    description:
      'Test your typing speed free in the browser. Choose 15 to 120 seconds, word counts, quotes, punctuation and numbers, and get WPM, accuracy, consistency and a live chart. Nothing uploaded.',
    intro:
      'Want to know your real words-per-minute? Pick a duration or word goal, type the prompt, and get an instant report: WPM, raw WPM, accuracy, consistency and a per-second chart. Every keystroke is processed locally — no account, no upload, no tracking.',
    faqs: [
      {
        question: 'How is WPM calculated?',
        answer: 'Net WPM counts only correct characters, divided by 5 to make a standard word, then scaled to minutes. Raw WPM counts every typed character, including mistakes.',
      },
      {
        question: 'Which modes are available?',
        answer: 'Timed tests of 15, 30, 60 or 120 seconds, word goals of 10, 25, 50 or 100 words, plus a quote mode. Punctuation and numbers can be toggled on for a harder, more realistic drill.',
      },
      {
        question: 'Are my results stored anywhere?',
        answer: 'Your personal best is saved only in your own browser via localStorage. Nothing is transmitted to a server — the entire test runs locally once the page loads.',
      },
      {
        question: 'How do I restart the test?',
        answer: 'Press Tab then Enter, or just Escape, to restart instantly with a fresh word prompt at any time — exactly like desktop typing trainers.',
      },
    ],
  },
  'typing-falling-words': {
    title: 'Falling Words Typing Game — Type Words Before They Hit the Ground',
    description:
      'Free browser typing game: words fall faster each wave — type them before they land. Streak multipliers, 3 lives and a saved high score. No download, no account.',
    intro:
      'A typing game that sharpens reflexes: words drop from the top of the screen and get faster every wave. Type a word to lock it in, finish it before it lands, and chain streaks to multiply your score. Three misses and the round is over. Your high score stays in your browser.',
    faqs: [
      {
        question: 'Is the game really free and offline?',
        answer: 'Yes. The word list, physics loop and scoring all run in your browser with requestAnimationFrame. No download, no account and no server calls.',
      },
      {
        question: 'How does difficulty progress?',
        answer: 'Each cleared wave increases fall speed and spawn rate, so early rounds warm up your fingers and later rounds force real speed. You can pause and restart any time.',
      },
      {
        question: 'How is the score calculated?',
        answer: 'Every completed word scores its length, multiplied by your current streak. Missing a word costs one of three lives and resets the multiplier. The high score is stored locally.',
      },
    ],
  },
  'typing-word-sprint': {
    title: 'Word Sprint Typing Game — Race the 15-Second Clock and Beat Your Best',
    description:
      'Survival typing game: start with 15 seconds and earn bonus time for every word you clear. Build combos, survive longer, beat your personal best — free and in-browser.',
    intro:
      'One clock, endless words. Word Sprint starts you at 15 seconds; every word you clear adds bonus time scaled by its length and your combo. A miss drops the combo meter. Survive as long as your fingers allow and chase the personal best stored in your browser.',
    faqs: [
      {
        question: 'How does the timer work?',
        answer: 'You start with 15 seconds. Each completed word adds bonus time — longer words and higher combos pay more seconds. When the clock hits zero, the run ends.',
      },
      {
        question: 'What is the combo meter?',
        answer: 'Consecutive correct words build a combo that multiplies the time bonus. A miss resets the combo, so accuracy pays as much as raw speed.',
      },
      {
        question: 'Where is my best score saved?',
        answer: 'In your browser localStorage only — words cleared, max combo and best time survived. Nothing ever leaves your device.',
      },
    ],
  },
  'typing-code-practice': {
    title: 'Code Typing Practice — TypeScript, Python, Java, SQL & Bash Snippets',
    description:
      'Practice typing real code in your browser. TypeScript, Python, Java, SQL and Bash snippets with preserved indentation, WPM and symbol accuracy. Free and local.',
    intro:
      'Programming speed is muscle memory for symbols — braces, colons, arrows and indentation. Type real snippets from TypeScript, Python, Java, SQL and Bash character by character, with whitespace preserved, and get WPM plus symbol accuracy the moment you finish.',
    faqs: [
      {
        question: 'Which languages are included?',
        answer: 'TypeScript, Python, Java, SQL and Bash. Every language ships short, realistic snippets you actually type at work — no artificial pangrams.',
      },
      {
        question: 'How is indentation handled?',
        answer: 'Spaces are preserved exactly as written. Enter commits the line break, and wrong whitespace counts as an error, so indentation habits get trained too.',
      },
      {
        question: 'What is symbol accuracy?',
        answer: 'A separate accuracy score for non-alphanumeric keys ({}[]();:<>=+-*/). It isolates the characters that slow most developers down, alongside overall accuracy.',
      },
    ],
  },
  'game-2048': {
    title: 'Play 2048 Online Free — Keyboard & Touch, Undo, No Ads Sign-Up',
    description:
      'Play the classic 2048 tile-merging puzzle free in your browser. Arrow keys or swipe on mobile, smooth sliding tiles, undo and a saved best score — nothing to install.',
    intro:
      'Slide numbered tiles, merge equals and chase the elusive 2048 tile. Works with arrow keys, WASD and touch swipes, includes undo for those one-move-too-far moments, and keeps your best score on this device. The whole game runs locally in your browser.',
    faqs: [
      {
        question: 'How do I play 2048 on mobile?',
        answer: 'Swipe anywhere on the board — up, down, left or right. Every tile slides as far as it can, and tiles with the same number merge into their sum when they collide.',
      },
      {
        question: 'Does the game track my best score?',
        answer: 'Your best score is stored in your browser localStorage on this device only. Nothing is uploaded, so there is no account and no leaderboard tracking.',
      },
      {
        question: 'How does undo work?',
        answer: 'Undo restores the board and score exactly as they were before your last move. It is limited to one step, so you cannot brute-force an entire game.',
      },
    ],
  },
  'game-snake': {
    title: 'Play Snake Online Free — Canvas, Speed Levels & Mobile D-Pad',
    description:
      'The retro snake game, rebuilt for the browser. Smooth canvas rendering, three speed levels, pause and restart, a mobile d-pad and a local high score. Free, no install.',
    intro:
      'Eat, grow, and do not bite your tail. This canvas-powered Snake runs at a smooth frame rate with three speed levels, pause/resume, touch-friendly d-pad controls and a high score saved locally. Zero installs, zero uploads — just the game.',
    faqs: [
      {
        question: 'Can I play Snake on my phone?',
        answer: 'Yes. The on-screen d-pad appears on touch devices and the canvas scales to fit. Everything runs in your browser — no app, no download.',
      },
      {
        question: 'What do the speed levels change?',
        answer: 'They set how fast the snake moves per second. Higher speeds score faster but leave less room for mistakes — the high score is tracked per session on this device.',
      },
      {
        question: 'Does Snake use keyboard controls?',
        answer: 'Arrow keys and WASD both steer the snake. Space or P pauses, and the restart button (or R) starts a fresh run instantly.',
      },
    ],
  },
  'game-tetris': {
    title: 'Play Tetris Online Free — Ghost Piece, Hold & Next Queue',
    description:
      'A full Tetris in your browser: rotation, ghost piece, next queue, hold slot and level speed ramp. Keyboard controls, local high score, free and 100% client-side.',
    intro:
      'The falling-block classic with the features that matter: a ghost piece to aim your drop, a next queue to plan ahead, a hold slot for emergencies, and a speed ramp that keeps every level tense. High score stays in your browser — nothing is sent anywhere.',
    faqs: [
      {
        question: 'What are the Tetris controls?',
        answer: 'Left and right move, up rotates, down soft-drops, Space hard-drops, C or Shift holds the current piece, and P pauses. A full list is shown under the board.',
      },
      {
        question: 'What is the ghost piece?',
        answer: 'A faint outline showing exactly where your piece will land if you hard-drop now. It makes planning stacks dramatically faster — toggle it off if you want the pure classic feel.',
      },
      {
        question: 'How does scoring work?',
        answer: 'Single, double, triple and tetris clears score 100/300/500/800 multiplied by your level, plus soft and hard drop bonuses. Every 10 lines raises the level and the fall speed.',
      },
    ],
  },
  'game-minesweeper': {
    title: 'Play Minesweeper Online Free — Beginner to Expert, Flag Mode',
    description:
      'Classic Minesweeper with Beginner, Intermediate and Expert boards, guaranteed-safe first click, a flag mode for mobile, and a timer. Free, offline-capable, no sign-up.',
    intro:
      'The logic puzzle that needs no introduction. Three board sizes, a guaranteed-safe first click, flood reveal, flags, and a flag-mode toggle so touch players can mark mines without right-click. Runs entirely in your browser with per-difficulty best times.',
    faqs: [
      {
        question: 'Is the first click always safe?',
        answer: 'Yes. The minefield is placed after your first click, so the opening square — and usually its neighbors — are always mine-free.',
      },
      {
        question: 'How do I flag mines on mobile?',
        answer: 'Toggle Flag mode above the board. Taps then place flags instead of revealing, so you can mark suspects with one finger. On desktop, right-click also flags.',
      },
      {
        question: 'How is the timer scored?',
        answer: 'The clock runs from your first reveal to the last safe square. Your best time per difficulty is stored locally in this browser only.',
      },
    ],
  },
  'game-memory-cards': {
    title: 'Memory Cards Game Online Free — 4x4 & 4x6 Grids, Best Time',
    description:
      'Train your memory with a classic pair-matching game. Choose a 4x4 or 4x6 grid, flip cards, match pairs and beat your best time. Free in your browser, nothing uploaded.',
    intro:
      'Flip two cards, remember what you saw, and clear the board in as few moves as possible. Pick a 4x4 or 4x6 grid, race the timer, and your best time is saved locally so you can chase it every day.',
    faqs: [
      {
        question: 'What grid sizes are available?',
        answer: '4x4 (eight pairs) for a quick round and 4x6 (twelve pairs) when you want a longer challenge. Best times are tracked separately for each size.',
      },
      {
        question: 'How do moves and time interact?',
        answer: 'The clock starts on your first flip. Every pair of flips counts as one move — fewer moves and faster times both show on the results panel, but the saved record is your best time.',
      },
      {
        question: 'Does the game work on touch screens?',
        answer: 'Yes — tapping a card is the same as clicking, and the layout scales down cleanly. Everything runs locally in your browser.',
      },
    ],
  },
  'reaction-time-test': {
    title: 'Reaction Time Test — 5-Round Reflex Average in Milliseconds',
    description:
      'Test your reaction time free in the browser: 5 rounds, average milliseconds, early-click detection and a saved personal best. No install, nothing uploaded.',
    intro:
      'Wait for green, click as fast as you can. Five rounds are averaged into one reflex score in milliseconds, with an early-click guard that restarts a round if you jump the gun. Your personal best stays on this device.',
    faqs: [
      {
        question: 'How is reaction time measured?',
        answer: 'From the moment the panel turns green to your click, in milliseconds. Five rounds are averaged, and each round shows its individual time.',
      },
      {
        question: 'What happens if I click too early?',
        answer: 'The round is invalidated and restarted — the tool tells you immediately. This keeps averages honest, since anticipating the green would fake a fast score.',
      },
      {
        question: 'What is a good reaction time?',
        answer: 'Most people land between 200 and 300 milliseconds; trained gamers and athletes often dip under 200. Your best average is saved locally for comparison.',
      },
    ],
  },
  'click-speed-test': {
    title: 'Click Speed Test — Measure CPS in 1s, 5s, 10s or 30s Modes',
    description:
      'How many clicks per second can you manage? Free CPS test with 1, 5, 10 and 30 second modes, live counter and a personal best saved in your browser.',
    intro:
      'Pick a duration, click the pad as fast as you can, and see your clicks-per-second live. The 1-second sprint tests raw twitch speed while 30 seconds tests endurance. Personal bests are stored locally on this device.',
    faqs: [
      {
        question: 'What is CPS?',
        answer: 'Clicks per second — your total clicks divided by the mode length. Competitive players average 6 to 9 CPS with normal clicking; butterfly or jitter techniques can push higher.',
      },
      {
        question: 'Which mode should I choose?',
        answer: '1 second measures peak twitch speed, 5 seconds is the classic benchmark, and 10 or 30 seconds measure sustained speed and stamina. Each mode keeps its own best score.',
      },
      {
        question: 'Does the test run on touch devices?',
        answer: 'Yes — taps on the pad count exactly like clicks, so you can benchmark your phone or tablet. Everything runs locally in your browser.',
      },
    ],
  },
  wordle: {
    title: 'Wordle Unlimited & Daily — Play Free Online, No Sign-Up',
    description:
      'Play Wordle free with unlimited rounds plus an official-style daily mode. Color-coded feedback, on-screen keyboard, and win/streak stats saved locally. Nothing uploaded.',
    intro:
      'Six tries, five letters, one word. Play unlimited back-to-back puzzles or switch to daily mode where everyone solving on the same date gets the same word. On-screen keyboard with color feedback, and your win streak lives in your browser.',
    faqs: [
      {
        question: 'What is the difference between unlimited and daily mode?',
        answer: 'Unlimited deals a random word every game so you can play all evening. Daily mode uses a deterministic word per calendar date, so returning tomorrow gives a fresh puzzle and lets streaks build.',
      },
      {
        question: 'How does the color feedback work?',
        answer: 'Green means the letter is correct and in the right spot, yellow means it is in the word but elsewhere, gray means it is not in the word. Duplicate letters are handled fairly — exact matches claim their letter first.',
      },
      {
        question: 'Are my streak stats private?',
        answer: 'Yes. Wins, streaks and guess distribution are stored in localStorage on this device. Nothing is transmitted or shared.',
      },
    ],
  },
  'guess-the-flag': {
    title: 'Guess the Flag Quiz — 10 Questions or Endless, Continent Filter',
    description:
      'Learn world flags free with a fast multiple-choice quiz. Continent filters, 10-question or endless mode, score and streak tracking — emoji flags, zero image downloads.',
    intro:
      'See a flag, pick the country. Filter by continent to drill Europe, Asia, Africa or the Americas, choose a quick 10-question round or endless mode, and keep a streak going. Flags render as emoji so nothing is fetched from third parties.',
    faqs: [
      {
        question: 'How are the flags displayed?',
        answer: 'Flags use native emoji rendering from your device — no image files are downloaded from any server, which keeps the tool fast and strict about privacy.',
      },
      {
        question: 'Can I practice only one continent?',
        answer: 'Yes. The continent filter narrows the question pool to Europe, Asia, Africa, North America, South America or Oceania so you can target what you are learning.',
      },
      {
        question: 'Does my score get saved?',
        answer: 'Your best score and longest streak are stored locally in this browser. There is no account and nothing leaves your device.',
      },
    ],
  },
  'guess-the-capital': {
    title: 'Guess the Capital Quiz — Region Filter, Hints, Score & Streak',
    description:
      'Match capitals to countries in a free multiple-choice geography quiz. Region filters, an optional hint toggle and streak stats — runs 100% in your browser.',
    intro:
      'From Paris to Canberra, how solid is your geography? Filter by region, answer multiple-choice questions, and flip a hint when you are stuck — it costs streak points, so use it sparingly. Scores and streaks are saved locally.',
    faqs: [
      {
        question: 'How does the hint work?',
        answer: 'A hint reveals the first letter of the capital plus a nudge about the country. It keeps your current score but resets the streak, so hints trade safety for a lifeline.',
      },
      {
        question: 'Can I focus on a specific region?',
        answer: 'Yes — filter the pool to Europe, Asia, Africa, North America, South America or Oceania to study one part of the world at a time.',
      },
      {
        question: 'Do I need an account to save my score?',
        answer: 'No. Best score and longest streak live in your browser localStorage on this device only — private by design.',
      },
    ],
  },
  'game-chess': {
    title: 'Play Chess Online Free — Full Rules, AI Opponent & Two-Player Mode',
    description:
      'Play chess free in your browser with full legal moves — castling, en passant, promotion, check and checkmate. Choose the built-in AI or pass-and-play a friend.',
    intro:
      'A complete chess experience: every legal move enforced, from castling and en passant to automatic queen promotion, plus check, checkmate and stalemate detection. Play the built-in AI or hand the device to a friend, review the move history in standard notation, and save your best wins locally. The engine runs entirely in your browser — no accounts, no servers.',
    faqs: [
      {
        question: 'Does the chess engine enforce all the rules?',
        answer: 'Yes — castling, en passant, pawn promotion (auto-queen), check, checkmate and stalemate are all detected. Illegal moves are simply rejected, so the board always reflects a legal game.',
      },
      {
        question: 'How strong is the AI opponent?',
        answer: 'The AI looks a few moves ahead with alpha-beta pruning, which responds quickly and punishes loose play. Prefer a human opponent? Switch to two-player mode and pass the device back and forth.',
      },
      {
        question: 'Can I review the moves after playing?',
        answer: 'The move history is recorded in standard algebraic notation so you can replay the opening line or show a friend how the game was decided. Everything stays on this device.',
      },
    ],
  },
  'game-backgammon': {
    title: 'Play Backgammon Online Free — Dice, Bearing Off & AI Opponent',
    description:
      'Play backgammon free in your browser: dice rolls, blockers, hitting blots and bearing off against a scored AI. No downloads, no sign-up — just open and roll.',
    intro:
      'Backgammon the way you remember it: roll the dice, plan your moves around re-entering blots, build blocking points and bear every checker off before the AI does. All rules of movement are enforced for you, and the board runs entirely in your browser with zero uploads.',
    faqs: [
      {
        question: 'How do dice doubles work?',
        answer: 'Rolling doubles gives you four moves instead of two, exactly like the classic rules. Use each die as many times as the board allows — blocked points end the sequence early.',
      },
      {
        question: 'What happens if I cannot make a legal move?',
        answer: 'If neither die (nor their combination) produces a legal move, the turn is forfeited and passes to the opponent automatically. You are never forced into an illegal play.',
      },
      {
        question: 'Is any progress saved?',
        answer: 'There is no account system: results and preferences live in your browser only. Closing the tab is safe — a fresh game rolls fresh dice whenever you return.',
      },
    ],
  },
  'game-connect-four': {
    title: 'Play Connect Four Online Free — Vs AI or 2P, Instant Drop Discs',
    description:
      'Drop discs and connect four in a row. Play a quick-thinking AI or two-player on one device, with instant win detection. Free, browser-based, no install.',
    intro:
      'The disc-dropping classic with zero friction: click a column, watch the disc fall and race to line up four. Beat the built-in AI (or a friend on the same screen), and the board calls wins and draws the moment they happen. Runs 100% locally in your browser.',
    faqs: [
      {
        question: 'How do I play Connect Four against the AI?',
        answer: 'Pick a column and the AI answers instantly with its own drop. It blocks your winning squares and builds threats of its own — watch the diagonals, not just the rows.',
      },
      {
        question: 'Can two players share one device?',
        answer: 'Yes. Switch to two-player mode and take turns on the same board — red and yellow alternate drops, and the winner highlight works exactly the same way.',
      },
      {
        question: 'What happens when the board fills up?',
        answer: 'If all 42 discs drop without a connected four, the game is declared a draw and you can restart immediately with one click. Nothing is stored or shared.',
      },
    ],
  },
  'game-tic-tac-toe': {
    title: 'Play Tic-Tac-Toe Online Free — Unbeatable Minimax AI & 2-Player',
    description:
      'The classic X-and-O game with an unbeatable minimax AI, or two-player on one device. Instant restarts, zero downloads, fully client-side and free.',
    intro:
      'Tic-Tac-Toe in its purest form. Challenge a perfect minimax AI — it will never lose, so the best you can hope for is a draw — or switch to two-player and settle it with a friend. Win lines highlight instantly and a fresh board is one click away. No installs, no tracking.',
    faqs: [
      {
        question: 'Can I actually beat the AI?',
        answer: 'No — the AI plays minimax to full depth, which means it plays perfectly. The best possible result against it is a draw; switch to two-player mode for winnable games.',
      },
      {
        question: 'How do I play against a friend?',
        answer: 'Choose the two-player mode and share the same screen: X and O alternate clicks on the 3×3 grid until someone lines up three or the board draws.',
      },
      {
        question: 'Does the game remember my results?',
        answer: 'Scores stay in your browser session — there is no account or server involved. Restart as often as you like; every game starts clean.',
      },
    ],
  },
  'game-solitaire': {
    title: 'Play Solitaire (Klondike) Online Free — Draw Mode, Undo, No Ads',
    description:
      'Classic Klondike solitaire in your browser: tableau, foundations, stock draw and undo. Smooth card moves, free to play, nothing to install and nothing uploaded.',
    intro:
      'Everything you expect from Klondike: build the four foundations ace to king, stack the tableau in alternating colours, flip the stock when stuck and undo when you change your mind. Cards snap into place with clean animations, and the whole game plays offline in your browser.',
    faqs: [
      {
        question: 'How many cards does the stock draw?',
        answer: 'The stock deals per your draw preference, and when it empties the waste recycles back. Every move is validated — illegal drops simply snap back to where they came from.',
      },
      {
        question: 'Can I undo a move?',
        answer: 'Yes, undo steps back through your move history so a forced move never ends a run. The move counter keeps ticking, so careful play still pays off.',
      },
      {
        question: 'Is this Solitaire free and private?',
        answer: 'Completely. It is the classic Klondike deal rendered in your browser, your results never leave the device, and there is no account, upload or download required.',
      },
    ],
  },
  'game-blackjack': {
    title: 'Play Blackjack Online Free — Play-Money Chips, Hit, Stand & Double',
    description:
      'Free blackjack with play-money chips: hit, stand, double and split against a fair dealer. No real money, no sign-up — a local browser card game.',
    intro:
      'A friendly casino table with zero risk: you get play-money chips, the dealer stands on 17, and blackjack pays the classic way. Hit, stand, double or split your way through hand after hand, with the running bank kept in your browser. Pure practice — no real money anywhere.',
    faqs: [
      {
        question: 'Is real money involved?',
        answer: 'Never. The chips are local play money generated in your browser — there is no payment, no wagering and no prize. It is a practice table for learning basic strategy.',
      },
      {
        question: 'What are the dealer rules?',
        answer: 'The dealer draws to 17 and stands on all 17s, blackjack pays 3:2, and pushes return your bet. These are the standard house rules you will meet at most tables.',
      },
      {
        question: 'Where is my chip bank stored?',
        answer: 'Your bank balance lives in your browser localStorage on this device only. If you run dry the game refills you — the point is practice, not pressure.',
      },
    ],
  },
  'game-texas-holdem': {
    title: "Play Texas Hold'em Online Free — Heads-Up Poker Vs AI, Play Chips",
    description:
      "Heads-up Texas Hold'em against an AI: pre-flop, flop, turn, river, check-raise and all-in with play-money chips. Free, browser-based, no real money.",
    intro:
      'A focused heads-up hold\'em table: pocket cards, the four betting streets, pot-sized decisions and an AI that folds, checks and raises with intent. Your chip bank persists locally so you can grind session after session. Play money only — it is poker for practice, not for stakes.',
    faqs: [
      {
        question: 'How strong is the AI opponent?',
        answer: 'The AI weighs hand strength, pot odds and position to fold, call and raise. It is perfect for practising bet sizing and bluff timing before you take those instincts to a real table.',
      },
      {
        question: 'Can I go all-in?',
        answer: 'Yes — the betting controls let you raise the pot or shove your whole stack, and the AI responds to all-in pressure. Sides pots resolve automatically when stacks are short.',
      },
      {
        question: 'Is this real-money poker?',
        answer: 'No. The game uses play chips stored in your browser with zero payments involved. When the bank runs low it refills so you can keep practising.',
      },
    ],
  },
  'game-video-poker': {
    title: 'Play Video Poker Free — Jacks or Better, Hold/Draw & Paytable',
    description:
      'Classic Jacks or Better video poker: hold the cards you want, draw the rest and chase royal flushes with play-money credits. Free, offline-capable, no sign-up.',
    intro:
      'The five-card draw machine that taught a generation poker hand rankings. Deal, hold the keepers, draw the rest and let the Jacks-or-Better paytable settle the hand — a royal pays big, a pair of jacks gets you home. Your coin bank stays in your browser, forever play money.',
    faqs: [
      {
        question: 'What is Jacks or Better?',
        answer: 'It is the classic video poker paytable: a pair of jacks or better returns your bet, two pair and up pay progressively more, and a royal flush pays the top prize.',
      },
      {
        question: 'How do hold and draw work?',
        answer: 'Tap the cards you want to keep, then draw — the unheld cards are replaced. The result is scored instantly against the paytable shown right on the screen.',
      },
      {
        question: 'Does anything real get wagered?',
        answer: 'No. The coin bank is play money in your browser localStorage — there are no payments, purchases or cash-outs anywhere in the game.',
      },
    ],
  },
  'game-high-or-low': {
    title: 'Play High or Low Online Free — Card Streak Builder, Play in Browser',
    description:
      'Guess whether the next card is higher or lower and build a streak. Free browser card game with a running tally — no download, no account, nothing uploaded.',
    intro:
      'The simplest card game there is: one face-up card, one decision — higher or lower. Correct guesses grow your streak, ties push, and a wrong call ends the run so you can start again instantly. Perfect for a thirty-second coffee break, fully offline in your browser.',
    faqs: [
      {
        question: 'What happens on a tie?',
        answer: 'Ties push — the streak continues and the round replays with a fresh card, so a lucky equal card never ends your run unfairly.',
      },
      {
        question: 'How is the score counted?',
        answer: 'Every correct call adds to your streak, and the running best is kept on this device. One wrong guess resets the round — pressure is the whole game.',
      },
      {
        question: 'Can I play on my phone?',
        answer: 'Yes. The buttons are thumb-sized and the card area scales to any screen. Like every tool here, it runs locally in your browser with nothing sent to a server.',
      },
    ],
  },
  'game-breakout': {
    title: 'Play Breakout Online Free — Canvas Bricks, Lives & Smooth Physics',
    description:
      'The brick-breaking arcade classic, free in your browser: paddle physics, multi-hit bricks, lives and level restarts. Keyboard and mouse friendly, 100% client-side.',
    intro:
      'A crisp canvas Breakout with the feel of the arcade original: angle your paddle to steer the ball, chew through brick rows and clear the screen before your lives run out. Restart instantly and chase a better run — the high score lives in your browser and nowhere else.',
    faqs: [
      {
        question: 'How do I control the paddle?',
        answer: 'Move the mouse or use the arrow keys — the ball reflects at an angle based on where it strikes the paddle, so edge hits shoot steep and centre hits stay flat.',
      },
      {
        question: 'What happens when I lose a ball?',
        answer: 'You have several lives per run. Losing them all ends the game with an instant restart button, and clearing every brick advances you to a fresh, faster wall.',
      },
      {
        question: 'Does the game work on mobile?',
        answer: 'The canvas scales to your screen and touch-drag moves the paddle. As with everything on this site, nothing is uploaded and no app is needed.',
      },
    ],
  },
  'game-lander': {
    title: 'Play Lander Online Free — Lunar Gravity, Thrust Fuel & Safe Pads',
    description:
      'A lunar-lander physics game in your browser: rotate, thrust and manage fuel to touch down gently. Free, offline-capable and zero uploads — pure arcade nostalgia.',
    intro:
      'Gravity is not negotiable. Rotate the lander, fire short bursts and watch your fuel while the pad drifts closer — touch down too fast or too tilted and it is a crater. A physics toy and a game in one, running entirely in your browser with keyboard and touch controls.',
    faqs: [
      {
        question: 'What are the controls?',
        answer: 'Left and right rotate the lander, up fires the main thruster, and touch devices get on-screen buttons. Watch the fuel gauge — every burst costs propellant.',
      },
      {
        question: 'How do I land safely?',
        answer: 'Touch down on the flat pad with low vertical speed and a nearly upright angle. The HUD shows your velocity, so aim for gentle: slow is smooth, smooth is landed.',
      },
      {
        question: 'Does the game get harder?',
        answer: 'Successive landings demand more precision as fuel margins tighten. Each attempt is scored, and the best run is stored in your browser localStorage only.',
      },
    ],
  },
  'bingo-card-generator': {
    title: 'Free Bingo Card Generator — Printable PDF-Ready Cards, B-1 to O-75',
    description:
      'Generate printable random bingo cards for game night — pick the number of cards, print or copy them and play anywhere. Free, no sign-up, generated in your browser.',
    intro:
      'Hosting game night? Generate as many randomized bingo cards as you need, one click to print or copy, and every card is unique. The classic B-I-N-G-O column ranges are enforced locally in your browser, so no two cards ever match and nothing is ever uploaded.',
    faqs: [
      {
        question: 'Are all the bingo cards different?',
        answer: 'Yes — every card is randomized locally with the standard column ranges (B: 1-15 … O: 61-75), so duplicates do not happen even across large batches.',
      },
      {
        question: 'Can I print the cards?',
        answer: 'One button sends a clean print-ready sheet to your browser print dialog. The layout is plain and ink-friendly — laminate them if you want reusable cards.',
      },
      {
        question: 'Do I need an account or download?',
        answer: 'No. Card generation happens entirely in your browser, nothing is stored on a server, and there is nothing to install. Open the page, print, play.',
      },
    ],
  },
  'tournament-bracket': {
    title: 'Free Tournament Bracket Generator — Single & Double Elimination',
    description:
      'Build single or double elimination tournament brackets in seconds: paste player names, seed the rounds and track winners. Free, client-side, no account needed.',
    intro:
      'From eight-pizza-night to a proper esports ladder: paste your player or team names, pick single or double elimination, and get a seeded bracket instantly. Winners advance with a click, losers drop to the losers bracket in double-elim mode, and a champion is crowned at the end.',
    faqs: [
      {
        question: 'What is the difference between single and double elimination?',
        answer: 'Single elimination: one loss and you are out. Double elimination gives every team a second life in a losers bracket — the grand final needs two losses to crown the winner.',
      },
      {
        question: 'How do I enter player names?',
        answer: 'Paste or type the names one per line (or comma-separated), then generate. Empty slots can be left as byes so odd-sized fields still bracket cleanly.',
      },
      {
        question: 'Can I track results across rounds?',
        answer: 'Yes — click a match winner and the bracket advances them automatically, including the double-elimination losers bracket. Everything updates live in your browser.',
      },
    ],
  },
  'rock-paper-scissors': {
    title: 'Play Rock Paper Scissors Online Free — Streak Tracker & Best-of Mode',
    description:
      'Play rock paper scissors free in your browser: click your hand, watch the AI throw, and track your streak. No download, no account — instant best-of rounds.',
    intro:
      'The world\'s oldest tie-breaker, now one click from your browser tab. Pick rock, paper or scissors, see what the AI throws and rack up a streak — with a running scoreboard that keeps the series honest. Zero installs, zero uploads, playable in seconds.',
    faqs: [
      {
        question: 'How does the AI pick its throw?',
        answer: 'It throws unpredictably with a light adaptive twist, so no single answer wins forever. Ties do not break your streak — only a lost round does.',
      },
      {
        question: 'Is my streak saved?',
        answer: 'Your best streak is stored in your browser localStorage on this device only. No accounts, no cloud — the bragging rights are yours to keep locally.',
      },
      {
        question: 'Can I play on a phone?',
        answer: 'Absolutely — the three buttons are thumb-sized and the round resolves instantly. Everything runs on your device like every other tool on this site.',
      },
    ],
  },
  'number-guessing': {
    title: 'Number Guessing Game Online Free — Higher/Lower Hints & Best Score',
    description:
      'Classic number guessing with higher/lower hints: set your range, guess and beat your best attempt count. Free, browser-based, nothing to install or upload.',
    intro:
      'A guessing game that never gets old: the page picks a secret number in your chosen range, every guess answers higher or lower, and the attempt counter keeps you honest. Shrink the range, narrow the field, and beat your personal best — all computed locally in your browser.',
    faqs: [
      {
        question: 'How does the hint work?',
        answer: 'After each guess you are told whether the secret number is higher or lower — the classic binary-search game. Smart players can guarantee a find in log2 of the range.',
      },
      {
        question: 'Can I change the difficulty?',
        answer: 'Yes — pick a wider range for a longer hunt or a narrower one for a sprint. The game tracks the fewest guesses it took you to crack a range.',
      },
      {
        question: 'Where is my best score kept?',
        answer: 'In your browser localStorage on this device only — nothing is transmitted. Clearing site data resets it, so the leaderboard is you versus you.',
      },
    ],
  },
  'pixel-game-maker': {
    title: 'Pixel Game Maker Online Free — Tile Map Editor & JSON Level Export',
    description:
      'Paint tile-based game levels in a visual editor: walls, spikes, coins and spawns — then export a playable JSON map. Free, client-side, no sign-up required.',
    intro:
      'A tiny level editor with real output: paint walls, floors, spikes and coins onto a resizable grid, drop a spawn point, and export the whole map as JSON your game engine can read. Import maps back any time to keep editing. Everything runs locally — your levels never leave your browser.',
    faqs: [
      {
        question: 'What is the JSON export format?',
        answer: 'Each export is a portable object with the grid width and height, a 2-D tile array and a spawn coordinate. Import the same file later to continue editing where you left off.',
      },
      {
        question: 'Which tiles are available?',
        answer: 'Wall, floor, spike and coin tiles plus a spawn marker and an eraser — paint with the palette, drag to fill runs and right-click to clear tiles as you go.',
      },
      {
        question: 'Can I resize the level grid?',
        answer: 'Yes — the grid resizes between 8 and 32 tiles wide and 8 to 24 tall, so you can sketch a single screen or chain a longer level without changing tools.',
      },
    ],
  },
  'sudoku': {
    title: 'Play Sudoku Online Free — Easy to Hard, Notes Mode & Conflict Check',
    description:
      'Free browser Sudoku with Easy, Medium and Hard puzzles, pencil-mark notes, conflict highlighting and a timer. Every puzzle generated locally — no downloads.',
    intro:
      'A proper Sudoku experience: fresh puzzles generated in your browser, three difficulties, pencil marks for candidate numbers and instant conflict highlighting when a row, column or box doubles up. The timer and per-difficulty best times keep you honest — all offline, all local.',
    faqs: [
      {
        question: 'Are the puzzles always different?',
        answer: 'Yes — every puzzle is generated on your device by a randomised backtracking solver, then clues are removed for your chosen difficulty. You will never run out.',
      },
      {
        question: 'How do notes (pencil marks) work?',
        answer: 'Toggle notes mode and tap the small candidates you want to remember in any empty cell. Notes never count against you — turn them off to place a real digit.',
      },
      {
        question: 'What does conflict highlighting do?',
        answer: 'If you place a digit that repeats in its row, column or 3×3 box, the conflicting cells highlight immediately so mistakes cost seconds instead of the puzzle.',
      },
    ],
  },
  'crossword-puzzle': {
    title: 'Free Mini Crossword Puzzles Online — Across & Down Clues, No Downloads',
    description:
      'Solve curated mini crosswords right in your browser: across and down clues, letter checking and reveal help. Free, offline-capable, no account needed.',
    intro:
      'A tidy mini crossword for your coffee break: click a cell, type letters, and the across/down clues guide you to the full grid. Check your letters as you go, reveal the stubborn one when you must, and finish with every word crossing correctly. Curated grids, no fetches, no fuss.',
    faqs: [
      {
        question: 'How do I enter answers?',
        answer: 'Click any white cell and type — Enter jumps to the next cell of the current clue, and clicking a clue jumps straight to its word. Direction flips automatically at grid edges.',
      },
      {
        question: 'Can I check my answers?',
        answer: 'Yes — Check marks every wrong letter instantly, and Reveal can fill a single letter or a whole word if you are truly stuck. Finishing the grid triggers the win banner.',
      },
      {
        question: 'Do the puzzles need internet?',
        answer: 'No. The grids and clues are curated data embedded in the page, so once loaded the puzzle works fully offline. Nothing is uploaded and nothing is tracked.',
      },
    ],
  },
  'hangman': {
    title: 'Play Hangman Online Free — Categories, SVG Gallows & Word Streaks',
    description:
      'Free hangman with word categories, six-guess stakes and a streak tracker. Physical or on-screen keyboard, staged gallows art, zero installs — play offline.',
    intro:
      'The letter-guessing classic: pick a category, start guessing and keep six wrong letters from finishing the gallows. An on-screen A–Z keyboard plus your physical keyboard both work, the word reveals on a miss, and your win streak is kept locally on this device.',
    faqs: [
      {
        question: 'How many wrong guesses do I get?',
        answer: 'Six — each wrong letter adds another stage to the gallows drawing. Guess the full word before the sixth miss and the round is yours.',
      },
      {
        question: 'What are the word categories?',
        answer: 'Animals, Countries, Tech and Food — each with its own word pool, so you can warm up on familiar ground or pick the category that will teach you the most.',
      },
      {
        question: 'Can I play with the keyboard?',
        answer: 'Yes — every physical letter key works alongside the on-screen buttons, and the used letters disable themselves so you never guess the same letter twice.',
      },
    ],
  },
  'word-scramble': {
    title: 'Word Scramble Game Free Online — 60-Second Unscramble Round & Streak',
    description:
      'Unscramble as many words as you can in 60 seconds: skip when stuck, build streaks and chase your best score. Free, browser-based and fully offline-capable.',
    intro:
      'Sixty seconds, a jumbled word and your vocabulary. Solve or skip, rack up points and keep the streak alive — the round timer adds the pressure and your best score is saved on this device. A five-minute brain warm-up with zero uploads, playable in any browser.',
    faqs: [
      {
        question: 'How does a round work?',
        answer: 'You get 60 seconds per round: unscramble as many words as possible, skip anything stuck and keep your streak alive. The best score is saved to your browser.',
      },
      {
        question: 'Are scrambled letters always different?',
        answer: 'Yes — a shuffle that produces the original word is rejected, so you always get a genuinely mixed set of letters to work through.',
      },
      {
        question: 'Can I skip a word?',
        answer: 'Yes — Skip draws the next word instantly at no penalty beyond lost time. Sixty seconds go fast, so decide fast.',
      },
    ],
  },
  'word-search': {
    title: 'Free Word Search Puzzle Maker Online — Custom Word Lists, Printable Feel',
    description:
      'Play or make word search puzzles: pick a theme or paste your own word list, find words in eight directions and track your time. Free, client-side, no ads clutter.',
    intro:
      'A clean word-search grid with your words in it: pick a preset theme or paste a custom list, and the generator places words in all eight directions then fills the gaps. Click the first and last letter of a found word to mark it, clear the list, beat the clock. 100% local.',
    faqs: [
      {
        question: 'Can I use my own word list?',
        answer: 'Yes — type a comma-separated list of your own words (up to a dozen) and the grid builds around them. Perfect for spelling practice with this week\'s vocabulary.',
      },
      {
        question: 'How do I mark a word as found?',
        answer: 'Click the first letter, then the last letter of the word — straight lines only, in any of the eight directions. Correct selections highlight and strike the word off the list.',
      },
      {
        question: 'Which word themes are included?',
        answer: 'Preset themes like Animals, Space and Food each hold a curated list, or switch to custom words. The found-all banner and timer work the same either way.',
      },
    ],
  },
  'world-map-quiz': {
    title: 'World Map Quiz Online Free — Interactive Continent Click & Country MC',
    description:
      'Learn geography with an interactive world map quiz: click continents or answer country questions, build streaks and score. Free, offline-capable, no sign-up.',
    intro:
      'Geography without the flashcards: a hand-drawn interactive world map asks you to find continents, then quizzes you on which continent countries belong to. Ten-question rounds, instant colour feedback, streak tracking — and the entire map runs locally with zero image fetches.',
    faqs: [
      {
        question: 'How does the map quiz work?',
        answer: 'Two modes: in click mode the page names a continent and you tap it on the SVG map; in country mode you match a country to its continent from four options. Rounds are ten questions.',
      },
      {
        question: 'Can I focus on one continent?',
        answer: 'Yes — the continent filter narrows the question pool so you can drill the region you keep forgetting, from Europe to Oceania.',
      },
      {
        question: 'Is my score saved?',
        answer: 'Your streak and round score are stored in your browser localStorage on this device only — no accounts, no servers, no analytics.',
      },
    ],
  },
  'sprite-sheet-editor': {
    title: 'Free Sprite Sheet Editor Online — Slice, Preview & Export PNG + JSON',
    description:
      'Slice sprite sheets into frames, preview animations at any FPS and export packed PNGs with JSON manifests — all in your browser. No upload, no install, free.',
    intro:
      'A sprite workbench that never uploads your art: drop in a PNG, slice it into a frame grid, scrub the animated preview at your own FPS and export a clean JSON manifest plus packed PNG. Your game art stays on your machine — the editor is 100% client-side.',
    faqs: [
      {
        question: 'How does frame slicing work?',
        answer: 'Drop a PNG, set columns and rows (or explicit frame size), and the editor overlays the grid instantly. Click any cell to preview it enlarged before you export.',
      },
      {
        question: 'What does the export contain?',
        answer: 'A packed PNG of the sheet plus a JSON manifest listing each frame\'s name, x, y, width and height — ready to plug straight into most game engines and sprite libraries.',
      },
      {
        question: 'Can I preview the animation before exporting?',
        answer: 'Yes — the preview loops your frames at an adjustable frames-per-second (2 to 24) so you can check timing before committing to the export.',
      },
    ],
  },
  'screen-ruler': {
    title: 'On-Screen Ruler Online Free — Calibrated px, cm & Inch Measurement',
    description:
      'A browser ruler for px, cm and inches with credit-card or DPI calibration. Measure elements, gaps and mockups on screen — free, offline-capable, no install.',
    intro:
      'A ruler that lives in your browser: read pixel, centimetre and inch scales from a crisp calibrated strip, or click two points and read the exact distance. Calibrate once with any bank card (85.60 mm wide) or a known DPI, and every measurement on that display becomes trustworthy.',
    faqs: [
      {
        question: 'How do I calibrate the ruler?',
        answer: 'Drag the calibration card outline until it matches a real 85.60 mm card on your screen, or type your display DPI manually. The setting is saved locally for next time.',
      },
      {
        question: 'Which units can I measure in?',
        answer: 'Pixels, centimetres and inches — switch units at any time and the tick marks re-scale to the calibrated factor. A two-point measure mode reads any distance on screen.',
      },
      {
        question: 'Why does the scale differ between monitors?',
        answer: 'Screens pack different physical sizes into the same number of pixels. Calibration converts your display\'s px-per-mm once, and the ruler stays accurate on this device.',
      },
    ],
  },
  'js-playground': {
    title: 'JavaScript Playground Online — Run JS with Console, No Setup',
    description:
      'Run JavaScript instantly in a sandboxed browser console. Free online JS playground with console capture, timers and reset — no sign-up, nothing leaves your device.',
    intro:
      'Need to test a snippet, prove an idea or debug a expression without spinning up Node? Type JavaScript below and hit Run — the code executes in a locked-down Web Worker sandbox and every console.log streams back to you. Nothing is uploaded anywhere.',
    faqs: [
      {
        question: 'Where does my code run?',
        answer: 'Inside a sandboxed Web Worker on your own device. It has no access to the page, cookies or storage, is terminated automatically if it runs past the timeout, and nothing is transmitted anywhere.',
      },
      {
        question: 'Can I use async code, promises or fetch?',
        answer: 'Async code and promises are supported with await-style patterns, and errors or unhandled rejections are captured in the output. Network access from the sandbox is restricted by the browser sandbox.',
      },
      {
        question: 'How do I see output?',
        answer: 'console.log, console.info, console.warn and console.error are all captured and printed in order, alongside runtime errors with line feedback. Hit Reset to clear the session.',
      },
      {
        question: 'Is there a runtime limit?',
        answer: 'Yes — runs that exceed the selected timeout are stopped automatically so a runaway loop can never freeze your tab. Choose 5, 10 or 30 seconds before running.',
      },
    ],
  },
  'python-compiler': {
    title: 'Python Compiler Online Free — Run Python in Your Browser',
    description:
      'Run Python 3 online free with a real interpreter running locally via WebAssembly. Execute scripts, see stdout and errors instantly — no upload, no sign-up, no install.',
    intro:
      'A full CPython-based interpreter (Pyodide) compiled to WebAssembly runs on your machine, so your Python code executes locally — the first run downloads the runtime once, then it is cached.',
    faqs: [
      {
        question: 'Is my Python code uploaded anywhere?',
        answer: 'No. The Pyodide runtime is fetched once from a CDN, but execution happens entirely on your device via WebAssembly. Your code and output never leave the browser.',
      },
      {
        question: 'Which Python version and libraries are included?',
        answer: 'The Pyodide runtime ships a recent CPython with the standard library. Third-party packages are not preloaded, so keep snippets to stdlib code.',
      },
      {
        question: 'Why does the first run take longer?',
        answer: 'The first execution downloads and initialises the WebAssembly runtime (roughly 10 MB). After that the browser caches it and start-up takes about a second.',
      },
      {
        question: 'Can I read files or use network calls?',
        answer: 'No — the sandbox is deliberately offline: no sockets, no package installs. File access is limited to the in-memory virtual filesystem that dies with the run.',
      },
    ],
  },
  'online-compiler': {
    title: 'Online Compiler — Run Java, C++, C, Go, Rust, TS & SQL Free',
    description:
      'Compile and run Java, C++, C, Go, Rust, TypeScript and SQL online. Free multi-language code runner with stdin support and instant output, no sign-up required.',
    intro:
      'Pick a language, paste your program and press Run. Code executes on a hosted sandbox reached through our own edge proxy — your source is sent to the runner only for the duration of the execution and never stored.',
    faqs: [
      {
        question: 'Which languages are supported?',
        answer: 'Java, C++, C, Go, Rust, TypeScript and SQL (SQLite) are wired up with ready-to-edit starter templates. The runtime versions are managed by the execution backend.',
      },
      {
        question: 'Is there an execution timeout?',
        answer: 'Yes. Runs are capped at a few seconds of CPU and a small memory budget, and source is capped in size — enough for algorithms, interviews and quick experiments, not for long workloads.',
      },
      {
        question: 'Where does my code run?',
        answer: 'On a free public execution sandbox (Piston), proxied through our own edge worker so no third-party key or direct upstream call happens from your browser. Requests are stateless and nothing is stored.',
      },
      {
        question: 'Does it support interactive input?',
        answer: 'Yes — anything typed into the stdin box is piped into the program before it starts, which covers scanf/input() style prompts.',
      },
    ],
  },
  'weather': {
    title: 'Weather Forecast — Live Local Weather by City, Free & No Ads',
    description:
      'Check the live weather forecast for any city: temperature, wind, rain and a 5-day outlook from Open-Meteo. Free weather lookup with city search or geolocation.',
    intro:
      'Search any city or use your device location to get current conditions, hourly temperature and a seven-day outlook. Forecasts come from Open-Meteo through our own proxy, so there is no tracking and no key involved.',
    faqs: [
      {
        question: 'Is the weather data free and reliable?',
        answer: 'It comes from Open-Meteo, a free open-source weather service that blends national weather models. Forecasts are fetched live through our edge proxy with a short cache.',
      },
      {
        question: 'Do I have to share my location?',
        answer: 'Never — location is optional. Searching a city name is the default; the geolocation button only works when you explicitly allow it in your browser and sends just coordinates to fetch the forecast.',
      },
      {
        question: 'How accurate are the forecasts?',
        answer: 'Short-range forecasts (today and tomorrow) are typically very close to national weather services. Beyond a week, treat any forecast as indicative.',
      },
      {
        question: 'Is weather history stored?',
        answer: 'No. The worker is stateless: nothing is logged, persisted or analysed, and your last searched city stays only in your browser local storage.',
      },
    ],
  },
  'game-deals': {
    title: 'Game Price Comparison — Compare PC Game Deals Across Stores',
    description:
      'Compare PC game prices across Steam, GOG, Epic and more. Find the cheapest storefront for any game with live deal data — free, no account, no tracking.',
    intro:
      'Type a game title and see current prices side by side, with the cheapest storefront highlighted and historical low context. Data comes from the CheapShark API through our own edge proxy, so the client never calls third parties directly.',
    faqs:
      [
      {
        question: 'Which stores are compared?',
        answer: 'The stores CheapShark tracks, including Steam, GOG, Epic Games Store, GamersGate, GameStop, WinGameStore, Gamesplanet and more — whichever currently lists the game.',
      },
      {
        question: 'Does buying happen on your site?',
        answer: 'No — this tool is read-only price data. Clicking through goes to the store page on the storefront itself; nothing is sold here and no affiliate tagging is applied.',
      },
      {
        question: 'How fresh are the prices?',
        answer: 'Deals are queried live per search with a short edge cache (about a minute), so prices reflect the stores within a couple of minutes of their own updates.',
      },
      {
        question: 'Are console games included?',
        answer: 'No — CheapShark covers PC storefronts only. Console prices are out of scope.',
      },
    ],
  },
  'game-requirements': {
    title: 'PC Game Requirements Checker — Can My PC Run This Game?',
    description:
      'Check if your PC can run popular games. Detects your CPU cores, RAM and GPU in-browser and compares them with curated minimum and recommended specs — nothing uploaded.',
    intro:
      'Your hardware is detected locally in the browser (CPU threads, memory, GPU renderer via WebGL) and compared against a curated spec table for popular titles, with a clear verdict per game.',
    faqs: [
      {
        question: 'How does it detect my hardware?',
        answer: 'Through standard browser APIs only: navigator hardware and device memory plus the WebGL renderer string. Nothing is uploaded — the whole comparison runs on your device.',
      },
      {
        question: 'Why does my GPU show a generic name?',
        answer: 'Browsers deliberately limit driver details for privacy. The checker reads the WebGL renderer string, which some drivers report generically; in that case the verdict leans on your other specs and says so.',
      },
      {
        question: 'Are the game specs exhaustive?',
        answer: 'The table is a curated snapshot of popular titles, not a full database. Treat results as a sanity check — for a definitive answer consult the game\'s official requirements.',
      },
      {
        question: 'Does the check test actual performance?',
        answer: 'No — it compares detected specs with stated requirements. Real performance also depends on drivers, thermals and resolution.',
      },
    ],
  },
}