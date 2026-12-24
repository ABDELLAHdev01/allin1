import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { TOOL_SEO } from './src/data/tool-seo'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/**
 * slug -> { name, category } parsed straight from the registry source. Importing
 * `src/data/tools` here would pull the entire lazy tool graph into the node
 * config bundle (and breaks on CJS deps), so the well-formed registry file is
 * read as the single source of truth instead.
 */
function toolMeta(): Map<string, { name: string; category: string }> {
  const source = readFileSync(join(process.cwd(), 'src', 'data', 'tools.ts'), 'utf8')
  const meta = new Map<string, { name: string; category: string }>()
  for (const match of source.matchAll(/slug:\s*'([^']+)'[\s\S]*?name:\s*'([^']+)'[\s\S]*?category:\s*'([^']+)'/g)) {
    meta.set(match[1], { name: match[2], category: match[3] })
  }
  return meta
}

/** schema.org applicationCategory per registry category. */
const APPLICATION_CATEGORY: Record<string, string> = {
  Calculators: 'UtilitiesApplication',
  Images: 'MultimediaApplication',
  Text: 'UtilitiesApplication',
  Dev: 'DeveloperApplication',
  PDF: 'ProductivityApplication',
  'Video & Audio': 'MultimediaApplication',
  Security: 'SecurityApplication',
  Network: 'UtilitiesApplication',
}

/** Writes a static per-route shell so crawlers see unique title/description/canonical/FAQ JSON-LD without JS. */
function seoPrerender(): Plugin {
  return {
    name: 'seo-prerender',
    apply: 'build',
    closeBundle() {
      const distDir = join(process.cwd(), 'dist')
      let template: string
      try {
        template = readFileSync(join(distDir, 'index.html'), 'utf8')
      } catch {
        console.warn('[seo-prerender] dist/index.html not found — skipping route shells')
        return
      }
      const titles = new Set<string>()
      const meta = toolMeta()
      for (const [slug, seo] of Object.entries(TOOL_SEO)) {
        if (titles.has(seo.title)) throw new Error(`seo-prerender: duplicate title "${seo.title}"`)
        titles.add(seo.title)
        const jsonLd = {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: seo.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        }
        const tool = meta.get(slug)
        const category = tool?.category ?? 'Calculators'
        const breadcrumbLd = {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://allin1place.app/' },
            {
              '@type': 'ListItem',
              position: 2,
              name: category,
              item: `https://allin1place.app/#category-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
            },
            { '@type': 'ListItem', position: 3, name: tool?.name ?? seo.title, item: `https://allin1place.app/${slug}` },
          ],
        }
        const webAppLd = {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: tool?.name ?? seo.title,
          url: `https://allin1place.app/${slug}`,
          applicationCategory: APPLICATION_CATEGORY[category] ?? 'UtilitiesApplication',
          operatingSystem: 'Any',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        }
        let html = template
          .replace(/<title>.*<\/title>/, () => `<title>${escapeHtml(seo.title)}</title>`)
          .replace(/<meta name="description" content="[^"]*"/, () => `<meta name="description" content="${escapeHtml(seo.description)}"`)
          .replace(/<link rel="canonical" href="[^"]*"/, () => `<link rel="canonical" href="https://allin1place.app/${slug}"`)
          .replace(/<meta property="og:title" content="[^"]*"/, () => `<meta property="og:title" content="${escapeHtml(seo.title)}"`)
          .replace(/<meta property="og:description" content="[^"]*"/, () => `<meta property="og:description" content="${escapeHtml(seo.description)}"`)
          .replace(/<meta property="og:url" content="[^"]*"/, () => `<meta property="og:url" content="https://allin1place.app/${slug}"`)
        html = html.replace(
          '</head>',
          () =>
            `  <script type="application/ld+json" id="ld-breadcrumbs">${JSON.stringify(breadcrumbLd)}</script>\n` +
            `  <script type="application/ld+json" id="ld-webapp">${JSON.stringify(webAppLd)}</script>\n` +
            `  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`,
        )
        const routeDir = join(distDir, slug)
        mkdirSync(routeDir, { recursive: true })
        writeFileSync(join(routeDir, 'index.html'), html)
      }

      // Single-source-of-truth sitemap + robots generated from the same registry
      // so new tools can never drift from the crawlable route list.
      const slugs = Object.keys(TOOL_SEO)
      const urls = ['/', ...slugs.map((entry) => `/${entry}`)]
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((path) => `  <url><loc>https://allin1place.app${path === '/' ? '/' : path}</loc></url>`)
        .join('\n')}\n</urlset>\n`
      writeFileSync(join(distDir, 'sitemap.xml'), sitemap)
      writeFileSync(
        join(distDir, 'robots.txt'),
        `User-agent: *\nAllow: /\n\nSitemap: https://allin1place.app/sitemap.xml\n`,
      )
      console.log(`[seo-prerender] wrote ${slugs.length} route shells with unique metadata`)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seoPrerender()],
  server: {
    proxy: {
      // During `npm run dev`, edge tool calls to /api/* are proxied to the
      // local wrangler worker started with `npm run dev:worker`.
      '/api': {
        target: 'http://127.0.0.1:8787',
        changeOrigin: true,
      },
    },
  },
})
