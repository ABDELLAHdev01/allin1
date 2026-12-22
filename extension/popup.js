// AllIn1Place — Quick Tools popup. No build step: plain ES2020 on purpose.
'use strict'

const FAVORITES_KEY = 'favorites'

let tools = []
let favorites = new Set()
let query = ''

const list = document.getElementById('tool-list')
const empty = document.getElementById('empty')
const search = document.getElementById('search')
const clearButton = document.getElementById('clear')
const favoriteNote = document.getElementById('favorite-note')
const openSiteLink = document.getElementById('open-site')

function loadTools() {
  return fetch(chrome.runtime.getURL('tools.json'))
    .then((response) => response.json())
    .catch(() => {
      console.warn('[allin1] tools.json missing — run extension/sync-tools.mjs')
      return []
    })
}

function storageGetFavorites() {
  return new Promise((resolve) => {
    if (!chrome.storage?.local) {
      resolve([])
      return
    }
    chrome.storage.local.get({ [FAVORITES_KEY]: [] }, (result) => resolve(result[FAVORITES_KEY] ?? []))
  })
}

function storageSetFavorites(slugs) {
  if (!chrome.storage?.local) return
  chrome.storage.local.set({ [FAVORITES_KEY]: slugs })
}

function toolUrl(slug) {
  return `${BASE_URL}/${slug}`
}

function isVisible(tool) {
  if (!query) return true
  const haystack = `${tool.name} ${tool.category} ${tool.keywords.join(' ')}`.toLowerCase()
  return haystack.includes(query)
}

function render() {
  list.textContent = ''
  const favoritesFirst = (tool) => (favorites.has(tool.slug) ? 0 : 1)
  const visible = tools.filter(isVisible).sort((a, b) => favoritesFirst(a) - favoritesFirst(b))

  for (const tool of visible) {
    const row = document.createElement('li')
    row.className = 'row'

    const link = document.createElement('a')
    link.href = toolUrl(tool.slug)
    link.target = '_blank'
    link.rel = 'noreferrer'
    link.textContent = tool.name

    const category = document.createElement('span')
    category.className = 'category'
    category.textContent = tool.category
    link.append(category)

    const pin = document.createElement('button')
    pin.type = 'button'
    pin.className = 'pin'
    pin.textContent = '★'
    const pinned = favorites.has(tool.slug)
    pin.setAttribute('aria-pressed', String(pinned))
    pin.setAttribute('aria-label', `Pin ${tool.name}`)
    pin.title = pinned ? 'Unpin' : 'Pin to top'
    pin.addEventListener('click', () => {
      const next = new Set(favorites)
      if (next.has(tool.slug)) next.delete(tool.slug)
      else next.add(tool.slug)
      favorites = next
      storageSetFavorites([...next])
      render()
    })

    row.append(link, pin)
    list.append(row)
  }

  empty.hidden = visible.length > 0
  favoriteNote.hidden = favorites.size === 0
}

search.addEventListener('input', () => {
  query = search.value.trim().toLowerCase()
  render()
})
search.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (search.value) {
      search.value = ''
      query = ''
      render()
    } else {
      window.close()
    }
  }
})
clearButton.addEventListener('click', () => {
  search.value = ''
  query = ''
  render()
  search.focus()
})
openSiteLink.addEventListener('click', (event) => {
  event.preventDefault()
  chrome.tabs.create({ url: BASE_URL })
  window.close()
})

loadTools().then((loaded) => {
  tools = loaded
  openSiteLink.href = BASE_URL
  storageGetFavorites().then((stored) => {
    favorites = new Set(stored)
    render()
    search.focus()
  })
})
