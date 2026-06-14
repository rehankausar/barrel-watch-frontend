import { useTranslation } from 'react-i18next'
import { Moon, Sun } from 'lucide-react'
import { useAppStore } from '../hooks/useAppStore'
import { useCountries } from '../hooks/useQueries'

export const SettingsScreen = () => {
  const { t, i18n } = useTranslation()
  const {
    currentCountry, setCurrentCountry,
    language, setLanguage,
    darkMode, setDarkMode,
    currencyOverride, setCurrencyOverride,
  } = useAppStore()
  const { data: countries } = useCountries()

  if (!countries) {
    return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600" /></div>
  }

  const handleLanguage = (lang: 'en' | 'ur') => {
    setLanguage(lang)
    i18n.changeLanguage(lang)
  }

  const handleDarkMode = () => {
    const next = !darkMode
    setDarkMode(next)
    document.documentElement.classList.toggle('dark', next)
  }

  const selectedCountry = currentCountry

  // FR-35: Currency override options — default is country currency, allow override
  const currencyOptions = ['PKR', 'USD', 'AED', 'SAR', 'GBP', 'EUR']

  return (
    <div className={`pb-24 ${language === 'ur' ? 'rtl' : 'ltr'}`} dir={language === 'ur' ? 'rtl' : 'ltr'}>
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6">
        <h1 className="text-3xl font-bold">Settings</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* FR-32/33: Country selector — default Pakistan */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <label className="block text-slate-600 dark:text-slate-400 text-sm font-medium mb-2">Country</label>
          <select value={selectedCountry?.code ?? 'PK'}
            onChange={(e) => {
              const c = countries.find((x) => x.code === e.target.value)
              if (c) setCurrentCountry(c)
            }}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white min-h-[44px]">
            {countries.map((c) => (
              <option key={c.code} value={c.code}>{c.name} ({c.code})</option>
            ))}
          </select>
        </div>

        {/* FR-35: Currency override */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <label className="block text-slate-600 dark:text-slate-400 text-sm font-medium mb-2">
            Currency Display
          </label>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setCurrencyOverride(null)}
              className={`px-3 py-2 rounded-lg text-sm font-medium min-h-[44px] ${
                !currencyOverride ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white'
              }`}>
              Auto ({selectedCountry?.currency_code ?? 'PKR'})
            </button>
            {currencyOptions.map((cur) => (
              <button key={cur} onClick={() => setCurrencyOverride(cur)}
                className={`px-3 py-2 rounded-lg text-sm font-medium min-h-[44px] ${
                  currencyOverride === cur ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white'
                }`}>
                {cur}
              </button>
            ))}
          </div>
        </div>

        {/* FR-34: Language */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <label className="block text-slate-600 dark:text-slate-400 text-sm font-medium mb-2">Language</label>
          <div className="flex gap-2">
            {(['en', 'ur'] as const).map((lang) => (
              <button key={lang} onClick={() => handleLanguage(lang)}
                className={`flex-1 py-2 rounded-lg font-medium min-h-[44px] transition-all ${
                  language === lang ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white'
                }`}>
                {lang === 'en' ? 'English' : 'اردو'}
              </button>
            ))}
          </div>
        </div>

        {/* Dark mode */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <span className="text-slate-700 dark:text-slate-300 font-medium flex items-center gap-2 text-sm">
            {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            Dark Mode
          </span>
          <button onClick={handleDarkMode}
            className={`px-4 py-2 rounded-lg font-medium min-h-[44px] transition-all ${
              darkMode ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-900'
            }`}>
            {darkMode ? 'On' : 'Off'}
          </button>
        </div>
      </div>
    </div>
  )
}
