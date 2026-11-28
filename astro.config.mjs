import { defineConfig, fontProviders } from 'astro/config';

// One canonical origin for canonical tags, sitemap, JSON-LD and OG images. Change it here only.
export default defineConfig({
  site: 'https://shivsagarkumarsinha.netlify.app',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' }, // no render-blocking CSS request -> faster FCP
  // Self-hosted at build time, with metric-matched fallbacks so text doesn't shift when fonts load (CLS)
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Geist',
      cssVariable: '--font-sans',
      weights: ['300 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Geist Mono',
      cssVariable: '--font-mono',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],
  // three.js (About photo shader) is one ~530 KB chunk, loaded only when you scroll near it
  vite: { build: { chunkSizeWarningLimit: 600 } },
});
