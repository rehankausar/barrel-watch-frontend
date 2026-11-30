import { defineConfig, loadEnv, Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

const FIREBASE_SDK_VERSION = '12.14.0'

// Emits firebase-messaging-sw.js from VITE_FIREBASE_CONFIG at build time, so the service
// worker's Firebase config can never drift out of sync with the app's own config — the
// only thing left to do at launch is populate VITE_FIREBASE_CONFIG (RELEASE_READINESS_AUDIT.md C1).
// Firebase's web config values are safe to ship client-side; access is enforced by Firebase
// security rules / App Check, not by hiding this object.
function firebaseMessagingSW(firebaseConfigJson: string): Plugin {
  return {
    name: 'firebase-messaging-sw',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'firebase-messaging-sw.js',
        source: `// Auto-generated at build time from VITE_FIREBASE_CONFIG — do not edit directly.

// Registered BEFORE the Firebase scripts so it runs ahead of Firebase's own
// click handler: focus an open BarrelWatch tab (and tell it to refetch) or open one.
self.addEventListener('notificationclick', (event) => {
  event.stopImmediatePropagation()
  event.notification.close()
  const payload = event.notification.data || {}
  const data = payload.FCM_MSG ? payload.FCM_MSG.data || {} : payload
  event.waitUntil((async () => {
    const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    const tab = tabs.find((c) => new URL(c.url).origin === self.location.origin)
    if (tab) {
      tab.postMessage({ type: 'barrelwatch:notification-click', data })
      return tab.focus()
    }
    return self.clients.openWindow('/')
  })())
})

importScripts('https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-messaging-compat.js')

const firebaseConfig = ${firebaseConfigJson}

if (firebaseConfig.apiKey) {
  firebase.initializeApp(firebaseConfig)
  // Server pushes always carry a \`notification\` payload, which the SDK displays
  // by itself in the background — showing it again here would double it.
  firebase.messaging()
}
`,
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const isMobileBuild = process.env.BUILD_TARGET === 'mobile'

  return {
    plugins: [
      react(),
      // Service Worker is not supported inside Capacitor WebView — disable for mobile builds.
      // Native push there is handled by @capacitor-firebase/messaging (src/services/push.ts).
      ...(!isMobileBuild
        ? [
            VitePWA({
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
            }),
            firebaseMessagingSW(env.VITE_FIREBASE_CONFIG || '{}'),
          ]
        : []),
    ],
    server: {
      port: 5173,
    },
  }
})
