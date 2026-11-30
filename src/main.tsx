import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './styles/globals.css'
import './i18n/config.ts'
import { Capacitor } from '@capacitor/core'

// Native builds ship their files inside the APK/IPA, so a web service worker
// there only causes harm: it can keep serving the previous version's cached
// files after an app update. Older APKs were built with the PWA worker
// included (cap:* scripts used build:prod) — remove any it left behind.
if (Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
  void navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => registrations.forEach((registration) => void registration.unregister()))
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
