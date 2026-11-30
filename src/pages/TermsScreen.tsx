import { useTranslation } from 'react-i18next'
import { useAppStore } from '../hooks/useAppStore'
import { isRtlLanguage } from '../i18n/languages'
import { ScreenHeader } from '../components/ui/ScreenHeader'

const LAST_UPDATED = 'July 2026'

export const TermsScreen = () => {
  const { t } = useTranslation()
  const { language } = useAppStore()
  const isRTL = isRtlLanguage(language)

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <ScreenHeader
        title="Terms of Service"
        subtitle={`Last updated: ${LAST_UPDATED}`}
        backTo="/"
        backLabel={t('common.back')}
      />

      <div className="p-4 space-y-4 max-w-2xl">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-soft">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Acceptance of terms</h2>
          <p className="text-slate-700 dark:text-slate-300 text-sm">
            By using BarrelWatch, you agree to these terms. If you do not agree, please do not use the app.
          </p>
        </div>

        <div className="bg-red-50 dark:bg-red-950 rounded-2xl p-6 shadow-soft border border-red-100 dark:border-red-900">
          <h2 className="text-lg font-bold text-red-900 dark:text-red-100 mb-3">Educational, not official, data</h2>
          <p className="text-red-800 dark:text-red-200 text-sm">
            BarrelWatch's "theoretical price" and "transparency gap" figures are estimates calculated from
            public crude-oil, exchange-rate, and tax data using a documented formula (see "How is this
            calculated?" on the main screen).
            They are indicative and educational only — they are not official government prices, not financial
            or investment advice, and must not be relied on for commercial, legal, or regulatory purposes.
          </p>
          <p className="text-red-800 dark:text-red-200 text-sm mt-3">
            Official pump prices shown in the app are sourced from government regulators (such as OGRA for
            Pakistan) and other public sources. BarrelWatch does not set, endorse, or guarantee the accuracy of
            any price and is not affiliated with any government or regulatory body.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-soft">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">No warranty</h2>
          <p className="text-slate-700 dark:text-slate-300 text-sm">
            BarrelWatch is provided "as is," without warranty of any kind. Prices, alerts, and breakdown data
            depend on third-party sources and scrapers that can be delayed, incomplete, or temporarily
            unavailable. We do not guarantee uninterrupted access, real-time accuracy, or that price alerts will
            always be delivered.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-soft">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Limitation of liability</h2>
          <p className="text-slate-700 dark:text-slate-300 text-sm">
            To the maximum extent permitted by law, BarrelWatch and its developers are not liable for any
            decision made, or loss incurred, in reliance on figures shown in the app.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-soft">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Price alerts</h2>
          <p className="text-slate-700 dark:text-slate-300 text-sm">
            Price alerts are a best-effort notification feature, not a guaranteed service. Delivery depends on
            your device, network, and third-party push infrastructure (Firebase Cloud Messaging). See the{' '}
            <a href="/privacy" className="text-red-600 dark:text-red-400 underline">Privacy Policy</a> for what
            data an alert stores.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-soft">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">Changes</h2>
          <p className="text-slate-700 dark:text-slate-300 text-sm">
            These terms may be updated as the app evolves. Continued use after a change means you accept the
            updated terms.
          </p>
        </div>
      </div>
    </div>
  )
}
