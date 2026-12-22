/**
 * AllIn1Place — Quick Tools background.
 *
 * Runs as a classic MV3 service worker in Chromium (Chrome/Edge/Brave) and as
 * an event page in Firefox. BASE_URL is loaded from config.js:
 *  - Chromium: importScripts below pulls config.js into the worker.
 *  - Firefox:  the manifest's background.scripts array loads config.js first.
 */
if (typeof importScripts === 'function') {
  importScripts('config.js')
}

const BASE = typeof BASE_URL === 'string' && BASE_URL.length > 0 ? BASE_URL : 'https://allin1place.app'

/**
 * Right-click "Open in AllIn1Place" sub-items for selected text.
 * Keep slugs in sync with tools.json (run extension/sync-tools.mjs after
 * adding tools to src/data/tools.ts).
 */
const MENU_TOOLS = [
  { id: 'open-json-format', title: 'JSON Format', slug: 'json-formatter' },
  { id: 'open-base64-decode', title: 'Base64 Decode', slug: 'base64-codec' },
  { id: 'open-qr-generator', title: 'QR Generator', slug: 'qr-generator' },
  { id: 'open-json-yaml-diff', title: 'JSON/YAML Diff', slug: 'json-yaml-diff' },
]

const PARENT_MENU_ID = 'allin1-parent'

function buildMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: PARENT_MENU_ID,
      title: 'Open in AllIn1Place',
      contexts: ['selection'],
    })
    for (const item of MENU_TOOLS) {
      chrome.contextMenus.create({
        id: item.id,
        parentId: PARENT_MENU_ID,
        title: item.title,
        contexts: ['selection'],
      })
    }
  })
}

chrome.runtime.onInstalled.addListener(buildMenus)
chrome.contextMenus.onClicked.addListener((info) => {
  const item = MENU_TOOLS.find((entry) => entry.id === info.menuItemId)
  if (!item) return
  chrome.tabs.create({ url: `${BASE}/${item.slug}` })
})
