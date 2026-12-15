import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import glsl from 'vite-plugin-glsl'

export default defineConfig({
  plugins: [vue(), glsl()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // three.js alone is ~550 kB minified (~140 kB gzipped) and it is needed for the first paint
    // anyway, so splitting it would only add a request. Warn only above that.
    chunkSizeWarningLimit: 900,
  },
})
