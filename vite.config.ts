import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Relatieve paden, zodat de app onder elke map op GitHub Pages werkt (ADR-0003).
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'favicon.ico', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Charitas',
        short_name: 'Charitas',
        description: 'Overgebleven eten van winkels, betaald met tegoed dat alleen aan eten besteed kan worden.',
        lang: 'nl',
        // Vaste identiteit voor de geïnstalleerde app, los van de andere web-apps op hetzelfde adres.
        id: './',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#fcf7f6',
        theme_color: '#f7d8e2',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024
      }
    })
  ],
  build: {
    // De demodata zit in de bundel; dat maakt hem groter dan de standaardgrens.
    chunkSizeWarningLimit: 1000
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/tests/opzet.ts']
  }
});
