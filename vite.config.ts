import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { TOOL_SEO } from './src/data/tool-seo'

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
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
        let html = template
          .replace(/<title>.*<\/title>/, () => `<title>${escapeHtml(seo.title)}</title>`)
          .replace(/<meta name="description" content="[^"]*"/, () => `<meta name="description" content="${escapeHtml(seo.description)}"`)
          .replace(/<link rel="canonical" href="[^"]*"/, () => `<link rel="canonical" href="https://allin1place.app/${slug}"`)
          .replace(/<meta property="og:title" content="[^"]*"/, () => `<meta property="og:title" content="${escapeHtml(seo.title)}"`)
          .replace(/<meta property="og:description" content="[^"]*"/, () => `<meta property="og:description" content="${escapeHtml(seo.description)}"`)
          .replace(/<meta property="og:url" content="[^"]*"/, () => `<meta property="og:url" content="https://allin1place.app/${slug}"`)
        html = html.replace('</head>', () => `  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`)
        const routeDir = join(distDir, slug)
        mkdirSync(routeDir, { recursive: true })
        writeFileSync(join(routeDir, 'index.html'), html)
      }
      console.log(`[seo-prerender] wrote ${Object.keys(TOOL_SEO).length} route shells with unique metadata`)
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
