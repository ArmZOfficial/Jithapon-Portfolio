import { fileURLToPath, URL } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import glsl from 'vite-plugin-glsl'
import { projects, type Project } from './src/data/projects.ts'

/**
 * The site's public URL, for canonical / og:url / og:image (link previews need absolute URLs).
 * Set SITE_URL for a custom domain; falls back to Vercel's or Netlify's production URL env vars.
 * Empty in dev, so the tags become plain paths.
 */
function siteUrl() {
  const raw = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.URL || ''
  if (!raw) return ''
  return (raw.startsWith('http') ? raw : `https://${raw}`).replace(/\/+$/, '')
}

/** The built index.html with one project's title, text and picture in the tags that link previews read. */
function projectHtml(html: string, project: Project, url: string) {
  const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
  const title = escape(`${project.title} - Jithapon Sonpratas`)
  const text = escape(project.summary.en)
  const image = `${url}/og/${project.slug}.jpg`
  const set = (pattern: RegExp, value: string) => {
    if (!pattern.test(html)) throw new Error(`index.html no longer matches ${pattern}`)
    html = html.replace(pattern, (_, before: string, after: string) => before + value + after)
  }
  const setMeta = (key: string, value: string) =>
    set(new RegExp(`(<meta\\s+(?:name|property)="${key}"\\s+content=")[^"]*(")`), value)

  set(/(<title>)[^<]*(<\/title>)/, title)
  set(/(<link rel="canonical" href=")[^"]*(")/, `${url}/work/${project.slug}`)
  setMeta('og:url', `${url}/work/${project.slug}`)
  for (const key of ['og:title', 'twitter:title']) setMeta(key, title)
  for (const key of ['description', 'og:description', 'twitter:description']) setMeta(key, text)
  for (const key of ['og:image', 'twitter:image']) setMeta(key, image)
  setMeta('og:image:alt', escape(`Screenshot of ${project.title}`))
  return html
}

/** Fills __SITE_URL__ in index.html and writes work/<slug>/index.html and robots.txt (+ sitemap.xml when the URL is known). */
function seo(): Plugin {
  const url = siteUrl()
  return {
    name: 'portfolio-seo',
    enforce: 'post', // generateBundle needs the finished index.html
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', url),
    generateBundle(_, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset') throw new Error('index.html is missing from the build')
      for (const project of projects) {
        this.emitFile({
          type: 'asset',
          fileName: `work/${project.slug}/index.html`,
          source: projectHtml(String(index.source), project, url),
        })
      }
      const robots = ['User-agent: *', 'Allow: /', url && `Sitemap: ${url}/sitemap.xml`].filter(Boolean).join('\n')
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots}\n` })
      if (!url) return
      const today = new Date().toISOString().slice(0, 10)
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', ...projects.map(({ slug }) => `/work/${slug}`)].map((path) => `  <url><loc>${url}${path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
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
    // three.js alone is ~550 kB minified (~140 kB gzipped); keep vendor chunks split for better caching
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three/')) return 'vendor-three'
          if (id.includes('node_modules/gsap/')) return 'vendor-gsap'
          if (id.includes('node_modules/vue') || id.includes('node_modules/@vue/')) return 'vendor-vue'
          if (id.includes('node_modules/simple-icons/')) return 'vendor-icons'
        },
      },
    },
  },
})
