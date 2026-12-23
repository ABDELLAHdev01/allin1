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
}
