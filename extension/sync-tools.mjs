#!/usr/bin/env node
/**
 * Regenerates extension/tools.json from the app's tool registry
 * (src/data/tools.ts) so the extension popup stays in sync with the site.
 *
 * Usage:  node extension/sync-tools.mjs   (from the repository root or anywhere)
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const EXTENSION_DIR = dirname(fileURLToPath(import.meta.url))
const REGISTRY_PATH = join(EXTENSION_DIR, '..', 'src', 'data', 'tools.ts')
const OUTPUT_PATH = join(EXTENSION_DIR, 'tools.json')

const source = readFileSync(REGISTRY_PATH, 'utf8')

const ENTRY_RE = /slug:\s*'([^']+)'/g
const NAME_RE = /\bname:\s*'([^']+)'/
const CATEGORY_RE = /\bcategory:\s*'([^']+)'/
const KEYWORDS_RE = /\bkeywords:\s*\[([^\]]*)\]/

function parseKeywords(raw) {
  return raw
    .split(',')
    .map((keyword) => keyword.trim().replaceAll("'", ''))
    .filter(Boolean)
}

function parseRegistry(source) {
  const tools = []
  const slugMatches = [...source.matchAll(ENTRY_RE)]
  for (const [index, match] of slugMatches.entries()) {
    const slug = match[1]
    const start = match.index
    const end = index + 1 < slugMatches.length ? slugMatches[index + 1].index : source.length
    const block = source.slice(start, end)

    const name = NAME_RE.exec(block)?.[1]
    const category = CATEGORY_RE.exec(block)?.[1]
    const keywordsMatch = KEYWORDS_RE.exec(block)?.[1]
    const keywords = keywordsMatch === undefined ? [] : parseKeywords(keywordsMatch)

    if (!name || !category) {
      console.warn(`[sync-tools] skipping "${slug}" — could not extract name/category`)
      continue
    }
    tools.push({ slug, name, category, keywords })
  }
  return tools
}

const tools = parseRegistry(source)
if (tools.length === 0) {
  console.error(`[sync-tools] no tools found in ${REGISTRY_PATH} — aborting`)
  process.exit(1)
}

writeFileSync(OUTPUT_PATH, `${JSON.stringify(tools, null, 2)}\n`)
console.log(`[sync-tools] wrote ${tools.length} tools to ${OUTPUT_PATH}`)
