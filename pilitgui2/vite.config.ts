import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    ui({
      // Single-page app, so vue-router isn't needed
      router: false,
      // Always dark: see the class on <html> in index.html
      colorMode: false,
      // These palettes are defined in src/assets/main.css
      ui: { colors: { primary: 'marigold', secondary: 'sand' } },
      // Bundle the icons so that the app works without an internet connection
      icon: { clientBundle: { scan: true } },
    }),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // Local Storage is separate for each port. Using the old app's port lets this app
    // see shows saved by it, so fail rather than silently switch to another port.
    port: 1234,
    strictPort: true,
  },
})
