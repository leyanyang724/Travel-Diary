import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['icon.svg'],

      manifest: {
        id: '/',
        name: 'Travel Diary',
        short_name: 'Travel Diary',
        description: 'Capture your journey and save your memories.',
        theme_color: '#14532d',
        background_color: '#f0f4f2',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',

        icons: [
          {
            src: 'icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any'
          }
        ]
      },

      workbox: {
        globPatterns: [
          '**/*.{js,css,html,svg,png,ico}'
        ],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true
      }
    })
  ]
})