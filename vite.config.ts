import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import glsl from 'vite-plugin-glsl'

/**
 * The site's public URL, for canonical / og:url / og:image (link previews need absolute URLs).
 * Set SITE_URL for a custom domain; on Vercel it falls back to the project's production domain.
 * Empty in dev, so the tags become plain paths.
 */
function siteUrl() {
  const raw = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || ''
  if (!raw) return ''
  return (raw.startsWith('http') ? raw : `https://${raw}`).replace(/\/+$/, '')
}

/** Fills __SITE_URL__ in index.html and writes robots.txt (+ sitemap.xml when the URL is known). */
function seo(): Plugin {
  const url = siteUrl()
  return {
    name: 'portfolio-seo',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', url),
    generateBundle() {
      const robots = ['User-agent: *', 'Allow: /', url && `Sitemap: ${url}/sitemap.xml`].filter(Boolean).join('\n')
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots}\n` })
      if (!url) return
      const today = new Date().toISOString().slice(0, 10)
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${url}/</loc><lastmod>${today}</lastmod></url>
</urlset>
`,
      })
    },
  }
}

export default defineConfig({
  plugins: [vue(), glsl(), seo()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // three.js alone is ~550 kB minified (~140 kB gzipped) and it is needed for the first paint
    // anyway, so splitting it would only add a request. Warn only above that.
    chunkSizeWarningLimit: 900,
  },
})
