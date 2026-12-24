import { useEffect } from 'react'
import { findTool } from '../data/tools'
import { TOOL_SEO } from '../data/tool-seo'
import { findSpoke } from '../data/seo-spokes'

export const SITE_URL = 'https://allin1place.app'
export const SITE_NAME = 'allin1place.app'

const HOME_TITLE = `${SITE_NAME} — The everyday toolkit`
const HOME_DESCRIPTION = '100% free, no-login everyday utilities. Files never leave your browser.'
const NOT_FOUND_TITLE = `Page not found — ${SITE_NAME}`

function setMeta(attribute: 'name' | 'property', key: string, content: string): void {
  let meta = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (meta === null) {
    meta = document.createElement('meta')
    meta.setAttribute(attribute, key)
    document.head.append(meta)
  }
  meta.setAttribute('content', content)
}

function setCanonical(path: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (link === null) {
    link = document.createElement('link')
    link.rel = 'canonical'
    document.head.append(link)
  }
  link.href = `${SITE_URL}${path}`
}

function toolTitleSuffix(tool: NonNullable<ReturnType<typeof findTool>>): string {
  return tool.mode === 'client' ? 'Free & 100% browser-based.' : 'Free, no login, served from the edge.'
}

/** Syncs document title, description, canonical and Open Graph tags to the active route. */
export function useDocumentMeta(path: string): void {
  useEffect(() => {
    const slug = path === '/' ? undefined : path.slice(1)
    const spoke = slug === undefined ? undefined : findSpoke(slug)
    const tool = slug === undefined ? undefined : findTool(slug)
    const seo = slug === undefined ? undefined : TOOL_SEO[slug]
    const fallbackTitle = tool === undefined ? (path === '/' ? HOME_TITLE : NOT_FOUND_TITLE) : `${tool.name} — ${tool.shortDescription}`
    const fallbackDescription =
      tool === undefined
        ? HOME_DESCRIPTION
        : `${tool.shortDescription} ${toolTitleSuffix(tool)}`
    const title = spoke?.title ?? seo?.title ?? fallbackTitle
    const description = spoke?.description ?? seo?.description ?? fallbackDescription
    const url = `${SITE_URL}${path}`

    document.title = title
    setMeta('name', 'description', description)
    setCanonical(path)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', SITE_NAME)
    setMeta('name', 'twitter:card', 'summary')
  }, [path])
}
