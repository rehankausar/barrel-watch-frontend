import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider, QueryClient, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAppStore } from './hooks/useAppStore'
import { useCountries } from './hooks/useQueries'
import { HomeScreen } from './pages/HomeScreen'
import { PrivacyScreen } from './pages/PrivacyScreen'
import { TermsScreen } from './pages/TermsScreen'
import { htmlLangFor, isRtlLanguage } from './i18n/languages'
import { ALERT_CHANGED_EVENT, initPush, syncAlertLocale, type PushMessage } from './services/push'

const queryClient = new QueryClient()

function AppContent() {
  const { i18n } = useTranslation()
  const { currentCountry, setCurrentCountry, language, darkMode } = useAppStore()
  const { data: countries } = useCountries()
  const queryClient = useQueryClient()
  const [banner, setBanner] = useState<PushMessage | null>(null)

  // Push: a price-change notification (received in foreground, or tapped)
  // refetches everything so the screen shows the price the push announced,
  // instead of waiting for the next 15-minute poll. Re-runs when the user
  // first subscribes, since initPush stays dormant for non-subscribers.
  useEffect(() => {
    const start = () =>
      void initPush(
        () => void queryClient.invalidateQueries(),
        (message) => message.title && setBanner(message),
      )
    start()
    window.addEventListener(ALERT_CHANGED_EVENT, start)
    return () => window.removeEventListener(ALERT_CHANGED_EVENT, start)
  }, [queryClient])

  useEffect(() => {
    if (!banner) return
    const timer = setTimeout(() => setBanner(null), 6000)
    return () => clearTimeout(timer)
  }, [banner])

  useEffect(() => {
    i18n.changeLanguage(language)
    document.documentElement.lang = htmlLangFor(language)
    document.documentElement.dir = isRtlLanguage(language) ? 'rtl' : 'ltr'
    void syncAlertLocale(language)
  }, [language, i18n])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  // Set default country to Pakistan on first load
  useEffect(() => {
    if (!currentCountry && countries && countries.length > 0) {
      const pakistan = countries.find((c) => c.code === 'PK')
      setCurrentCountry(pakistan ?? countries[0])
    }
  }, [countries, currentCountry, setCurrentCountry])

  // BarrelWatch is a single screen: the price page. The only other routes are
  // the legal pages an app-store listing has to link to.
  return (
    <>
      <Routes>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/privacy" element={<PrivacyScreen />} />
        <Route path="/terms" element={<TermsScreen />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {banner && (
        <button
          onClick={() => setBanner(null)}
          className="fixed inset-x-4 top-[max(1rem,env(safe-area-inset-top))] z-50 mx-auto max-w-sm text-start bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl shadow-soft-lg px-4 py-3"
        >
          <p className="text-sm font-semibold">{banner.title}</p>
          {banner.body && <p className="text-xs opacity-80 mt-0.5">{banner.body}</p>}
        </button>
      )}
    </>
  )
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AppContent />
      </Router>
    </QueryClientProvider>
  )
}

export default App
