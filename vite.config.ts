import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.jpeg', 'logo-definitivo.webp', 'icon-192x192.png', 'icon-512x512.png'],
      manifest: {
        name: 'Diana Ciganda | Desarrolladora Full Stack',
        short_name: 'Diana.ar',
        description: 'Portfolio profesional de Diana Ciganda - Desarrollo Web Full Stack y Diseño UI',
        theme_color: '#1a0b2e',
        background_color: '#0f071a',
        display: 'standalone',
        start_url: '/',
        icons: [
          {
            src: '/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
})