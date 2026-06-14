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
import { Home, Zap, Sliders, TrendingUp, BarChart3, Bell, Settings, Info } from 'lucide-react'

const queryClient = new QueryClient()

interface NavItem {
  id: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  path: string
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: Home, path: '/' },
  { id: 'breakdown', label: 'Breakdown', icon: BarChart3, path: '/breakdown' },
  { id: 'simulator', label: 'Simulator', icon: Sliders, path: '/simulator' },
  { id: 'history', label: 'History', icon: TrendingUp, path: '/history' },
  { id: 'compare', label: 'Compare', icon: Zap, path: '/compare' },
  { id: 'alerts', label: 'Alerts', icon: Bell, path: '/alerts' },
  { id: 'settings', label: 'Settings', icon: Settings, path: '/settings' },
  { id: 'about', label: 'About', icon: Info, path: '/about' },
]

function Navigation() {
  const location = useLocation()
  const { language } = useAppStore()
  const isRTL = language === 'ur'

  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 z-40`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="grid grid-cols-8 gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`flex flex-col items-center justify-center py-2 px-1 transition-all min-h-[44px] ${
                isActive
                  ? 'text-red-600 dark:text-red-500 bg-red-50 dark:bg-red-950'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {isActive && <span className="text-[10px] mt-0.5 leading-tight font-medium">{item.label}</span>}
            </Link>
          )
        })}
      </div>
    </nav>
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
