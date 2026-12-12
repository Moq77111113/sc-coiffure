import netlify from '@astrojs/netlify'
import { cacheNetlify } from '@astrojs/netlify/cache'
import sitemap from '@astrojs/sitemap'
import { defineConfig } from 'astro/config'
import { listed } from './src/app/site/sitemap-page'

export default defineConfig({
  site: 'https://sccoiffure83.fr',
  trailingSlash: 'never',
  build: { format: 'file' },
  adapter: netlify(),
  cache: { provider: cacheNetlify() },
  integrations: [sitemap({ filter: listed, customSitemaps: ['https://sccoiffure83.fr/sitemap-actus.xml'] })],
  // kB, fits the lazy three.js chunk shared by the lock and the port
  vite: { build: { chunkSizeWarningLimit: 600 } },
})
