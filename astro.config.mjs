import sitemap from '@astrojs/sitemap'
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://sccoiffure83.fr',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap()],
  // kB, fits the lazy three.js chunk of the experience lock
  vite: { build: { chunkSizeWarningLimit: 560 } },
})
