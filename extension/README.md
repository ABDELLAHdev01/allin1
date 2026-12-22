# AllIn1Place — Quick Tools (Manifest V3)

A zero-build browser extension that puts the allin1place.app toolkit one click
away: a searchable popup of every tool, per-tool pinning and right-click
shortcuts for selected text.

Works with **Chrome, Edge, Brave** (service worker) and **Firefox** (event
page) — no bundler, no dependencies, nothing to compile.

## Files

| File              | Purpose                                                        |
| ----------------- | -------------------------------------------------------------- |
| `manifest.json`   | MV3 manifest. Permissions: `storage` + `contextMenus` only.    |
| `config.js`       | Single `BASE_URL` constant used everywhere.                    |
| `tools.json`      | Tool catalogue the popup renders.                              |
| `popup.html/css/js` | Toolbar popup: search, pin (★) to top, open in a new tab.    |
| `background.js`   | Context-menu shortcuts for selected text.                      |
| `sync-tools.mjs`  | Regenerates `tools.json` from `src/data/tools.ts`.             |

## Load unpacked

**Chrome / Edge / Brave**

1. Open `chrome://extensions` (Edge: `edge://extensions`, Brave: `brave://extensions`).
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select this `extension/` folder.

**Firefox**

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and pick `extension/manifest.json`.
   (Temporary add-ons are removed when Firefox closes — reload after restart.)

## Swapping `BASE_URL` on cutover day

Open `extension/config.js` and change one line:

```js
// Pre-cutover / preview:
const BASE_URL = 'https://allin1-3mr.pages.dev'
// Production (current):
const BASE_URL = 'https://allin1place.app'
```

Then reload the extension (Chrome: refresh icon on the extension card,
Firefox: **Load Temporary Add-on…** again).

## Keeping the popup in sync with the site

The popup list comes from `tools.json`. After adding or changing tools in
`src/data/tools.ts`, regenerate it:

```sh
node extension/sync-tools.mjs
```

The right-click menu items in `background.js` (`MENU_TOOLS`) are curated by
hand — update them in the same pass.
