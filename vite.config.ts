import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const isMobileBuild = process.env.BUILD_TARGET === 'mobile'

export default defineConfig({
  plugins: [
    react(),
    // Service Worker is not supported inside Capacitor WebView — disable for mobile builds
    ...(!isMobileBuild ? [VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'icons/*.png'],
      manifest: {
        name: 'BarrelWatch',
        short_name: 'BarrelWatch',
        description: 'From Barrel to Pump — Every Rupee Explained',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        // Cache API responses for offline fallback (NFR-06)
        runtimeCaching: [
          {
            urlPattern: /\/api\/v1\/countries/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'api-countries', expiration: { maxAgeSeconds: 86400 } },
          },
          {
            urlPattern: /\/api\/v1\/dashboard/,
            handler: 'NetworkFirst',
            options: { cacheName: 'api-dashboard', expiration: { maxAgeSeconds: 900 } },
          },
          {
            urlPattern: /\/api\/v1\//,
            handler: 'NetworkFirst',
            options: { cacheName: 'api-other', expiration: { maxAgeSeconds: 1800 } },
          },
        ],
      },
    })] : []),
  ],
  server: {
    port: 5173,
  },
})
