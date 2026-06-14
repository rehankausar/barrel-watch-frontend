import { useTranslation } from 'react-i18next'
import { useAppStore } from '../hooks/useAppStore'

export const AboutScreen = () => {
  const { t } = useTranslation()
  const { language } = useAppStore()

  const isRTL = language === 'ur'

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="bg-gradient-to-br from-navy-900 to-navy-800 text-white p-6">
        <h1 className="text-3xl font-bold">{t('about.title')}</h1>
      </div>

      <div className="p-4 space-y-4 max-w-2xl">
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{t('about.methodology')}</h2>
          <div className="text-slate-700 dark:text-slate-300 space-y-3 text-sm">
            <p>
              BarrelWatch calculates theoretical fuel pump prices using a transparent 12-step formula derived from public market data and government policy parameters.
            </p>
            <p>
              The calculation begins with the current crude oil barrel price (WTI or Brent), converts it to cost per liter, applies product-specific yield adjustments, and layers in refining margins, import costs, distribution charges, government levies, taxes, and retailer margins.
            </p>
            <p>
              The "Transparency Gap" represents the difference between this calculated theoretical price and the official price declared by government authorities.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">{t('about.data_sources')}</h2>
          <ul className="text-slate-700 dark:text-slate-300 space-y-2 text-sm list-disc list-inside">
            <li>WTI/Brent crude prices: U.S. Energy Information Administration (EIA)</li>
            <li>Exchange rates: ExchangeRate-API</li>
            <li>Official prices: Country-specific government authorities</li>
            <li>Refining margins: Industry averages and market data</li>
          </ul>
        </div>

        <div className="bg-red-50 dark:bg-red-950 rounded-lg p-6 border border-red-200 dark:border-red-800">
          <h2 className="text-xl font-bold text-red-900 dark:text-red-100 mb-3">{t('about.disclaimer')}</h2>
          <p className="text-red-800 dark:text-red-200 text-sm">
            BarrelWatch provides estimated fuel prices based on publicly available data and a structured calculation model. The figures shown are intended to be educational and indicative only. They are not official prices and should not be used for commercial or legal purposes.
          </p>
          <p className="text-red-800 dark:text-red-200 text-sm mt-3">
            A positive transparency gap does not necessarily indicate wrongdoing — it may reflect strategic reserve costs, subsidy offsets, currency hedging, or other legitimate policy factors not captured in the model.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-6 border border-slate-200 dark:border-slate-600 text-center text-sm text-slate-600 dark:text-slate-300">
          <p>BarrelWatch v1.0.0</p>
          <p className="mt-1">Last updated: June 2025</p>
          <p className="mt-3 text-xs">"From Barrel to Pump — Every Rupee Explained"</p>
        </div>
      </div>
    </div>
  )
}
