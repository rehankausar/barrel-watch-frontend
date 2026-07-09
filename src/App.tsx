import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAppStore } from './hooks/useAppStore'
import { useCountries } from './hooks/useQueries'
import { HomeScreen } from './pages/HomeScreen'
import { BreakdownScreen } from './pages/BreakdownScreen'
import { SimulatorScreen } from './pages/SimulatorScreen'
import { HistoryScreen } from './pages/HistoryScreen'
import { CompareScreen } from './pages/CompareScreen'
import { AlertsScreen } from './pages/AlertsScreen'
import { SettingsScreen } from './pages/SettingsScreen'
import { AboutScreen } from './pages/AboutScreen'
import { MoreSheet } from './components/ui/MoreSheet'
import { Home, Zap, TrendingUp, BarChart3, Bell, MoreHorizontal } from 'lucide-react'

const queryClient = new QueryClient()

interface NavItem {
  id: string
  icon: React.ComponentType<{ className?: string }>
  path: string
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', icon: Home, path: '/' },
  { id: 'breakdown', icon: BarChart3, path: '/breakdown' },
  { id: 'history', icon: TrendingUp, path: '/history' },
  { id: 'compare', icon: Zap, path: '/compare' },
  { id: 'alerts', icon: Bell, path: '/alerts' },
]

function Navigation() {
  const location = useLocation()
  const { t } = useTranslation()
  const { language } = useAppStore()
  const [moreOpen, setMoreOpen] = useState(false)
  const isRTL = language === 'ur'
  const isMoreActive = ['/simulator', '/settings', '/about'].includes(location.pathname)

  return (
    <>
      <nav
        className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-800/95 backdrop-blur border-t border-slate-100 dark:border-slate-700 z-40"
        dir={isRTL ? 'rtl' : 'ltr'}
      >
        <div className="grid grid-cols-6 gap-1 max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.path
            return (
              <Link
                key={item.id}
                to={item.path}
                className={`flex flex-col items-center justify-center gap-0.5 py-2 px-1 transition-all min-h-[52px] ${
                  isActive
                    ? 'text-red-600 dark:text-red-500'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span className="text-[10px] leading-tight font-medium">{t(`common.${item.id}`)}</span>
              </Link>
            )
          })}
          <button
            onClick={() => setMoreOpen(true)}
            className={`flex flex-col items-center justify-center gap-0.5 py-2 px-1 transition-all min-h-[52px] ${
              isMoreActive ? 'text-red-600 dark:text-red-500' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MoreHorizontal className="w-5 h-5 flex-shrink-0" />
            <span className="text-[10px] leading-tight font-medium">{t('common.more')}</span>
          </button>
        </div>
      </nav>
      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} />
    </>
  )
}

function AppContent() {
  const { i18n } = useTranslation()
  const { currentCountry, setCurrentCountry, language, darkMode } = useAppStore()
  const { data: countries } = useCountries()

  useEffect(() => {
    i18n.changeLanguage(language)
  }, [language, i18n])

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  // Set default country to Pakistan on first load
  useEffect(() => {
    if (!currentCountry && countries && countries.length > 0) {
      const pakistan = countries.find((c) => c.code === 'PK')
      if (pakistan) {
        setCurrentCountry(pakistan)
      } else {
        setCurrentCountry(countries[0])
      }
    }
  }, [countries, currentCountry, setCurrentCountry])

  return (
    <>
      <Routes>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/breakdown" element={<BreakdownScreen />} />
        <Route path="/simulator" element={<SimulatorScreen />} />
        <Route path="/history" element={<HistoryScreen />} />
        <Route path="/compare" element={<CompareScreen />} />
        <Route path="/alerts" element={<AlertsScreen />} />
        <Route path="/settings" element={<SettingsScreen />} />
        <Route path="/about" element={<AboutScreen />} />
      </Routes>
      <Navigation />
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
