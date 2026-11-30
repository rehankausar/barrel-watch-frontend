import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ExternalLink, Moon, Sun } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import { LANGUAGES, LANGUAGE_LABELS, type Language } from '../../i18n/languages'

interface AppFooterProps {
  authorityName: string
  sourceUrl?: string | null
  sourceDate?: string | null
}

/**
 * Everything that used to justify a Settings/About/legal screen, folded into
 * the bottom of the one page: preferences, methodology, source and legal links.
 */
export const AppFooter = ({ authorityName, sourceUrl, sourceDate }: AppFooterProps) => {
  const { t, i18n } = useTranslation()
  const { language, setLanguage, darkMode, setDarkMode } = useAppStore()

  const handleLanguage = (lang: Language) => {
    setLanguage(lang)
    i18n.changeLanguage(lang)
  }

  return (
    <footer className="px-4 pb-safe-10 pt-1 space-y-3">
      <details className="bg-white dark:bg-slate-800 rounded-2xl shadow-soft overflow-hidden">
        <summary className="px-4 py-3 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none min-h-[44px] flex items-center">
          {t('footer.how_calculated')}
        </summary>
        <p className="px-4 pb-4 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          {t('footer.methodology')}
        </p>
      </details>

      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl" role="group" aria-label={t('settings.language')}>
          {LANGUAGES.map((lang) => (
            <button
              key={lang}
              onClick={() => handleLanguage(lang)}
              aria-pressed={language === lang}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium min-h-[36px] transition-all ${
                language === lang ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-soft' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {LANGUAGE_LABELS[lang]}
            </button>
          ))}
        </div>

        <button
          onClick={() => setDarkMode(!darkMode)}
          aria-label={t('settings.dark_mode')}
          aria-pressed={darkMode}
          className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 flex items-center justify-center flex-shrink-0"
        >
          {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>
      </div>

      <p className="text-[11px] text-slate-400 text-center">
        {t('footer.source', { authority: authorityName })}
        {sourceDate ? ` · ${sourceDate}` : ''}
        {sourceUrl && (
          <>
            {' · '}
            <a
              href={sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 text-red-600 dark:text-red-400 underline"
            >
              {t('footer.view_source')}
              <ExternalLink className="w-3 h-3" />
            </a>
          </>
        )}
      </p>

      <p className="flex items-center justify-center gap-3 text-[11px] text-slate-400">
        <Link to="/privacy" className="underline">{t('footer.privacy')}</Link>
        <Link to="/terms" className="underline">{t('footer.terms')}</Link>
      </p>
    </footer>
  )
}
