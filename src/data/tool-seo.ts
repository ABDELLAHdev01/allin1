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
}
