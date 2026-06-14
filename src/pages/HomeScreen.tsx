import { useTranslation } from 'react-i18next'
import { AlertCircle, TrendingDown, TrendingUp, Clock, RefreshCw } from 'lucide-react'
import { useAppStore } from '../hooks/useAppStore'
import { useCountries, useDashboard, useProducts } from '../hooks/useQueries'
import { Product } from '../types'
import { productLabel } from '../utils/product'

export const HomeScreen = () => {
  const { t } = useTranslation()
  const { currentCountry, setCurrentCountry, selectedProduct, setSelectedProduct, language } = useAppStore()
  const { data: countries } = useCountries()
  const { data: dashboard, isLoading, isError, dataUpdatedAt } = useDashboard(currentCountry?.code ?? null)
  const { data: products = ['petrol', 'diesel'] as Product[] } = useProducts(currentCountry?.code ?? null)
  const isRTL = language === 'ur'

  if (!currentCountry && countries?.length) {
    const pk = countries.find((c) => c.code === 'PK') ?? countries[0]
    setCurrentCountry(pk)
  }

  if (isLoading || !currentCountry) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto" />
          <p className="mt-4 text-slate-600 dark:text-slate-300">{t('common.loading')}</p>
        </div>
      </div>
    )
  }

  if (isError || !dashboard) {
    return (
      <div className="flex items-center justify-center min-h-screen p-6">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <p className="text-slate-700 dark:text-slate-300 font-medium">Live data unavailable</p>
          <p className="text-sm text-slate-500 mt-1">Check API keys or network connection</p>
        </div>
      </div>
    )
  }

  const price = dashboard.prices[selectedProduct]
  const live = dashboard.live_data
  const lastUpdated = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : '—'
  const gapColor = price?.gap_type === 'overcharge' ? 'text-red-600 dark:text-red-400'
    : price?.gap_type === 'undercharge' ? 'text-green-600 dark:text-green-400'
    : 'text-slate-600 dark:text-slate-400'
  const gapBg = price?.gap_type === 'overcharge' ? 'bg-red-50 dark:bg-red-950 border-red-400'
    : price?.gap_type === 'undercharge' ? 'bg-green-50 dark:bg-green-950 border-green-400'
    : 'bg-slate-50 dark:bg-slate-800 border-slate-300'

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6">
        <h1 className="text-3xl font-bold mb-1">BarrelWatch</h1>
        <p className="text-slate-400 text-sm">From Barrel to Pump — Every Rupee Explained</p>
      </div>

      {price?.is_stale && (
        <div className="bg-yellow-50 dark:bg-yellow-950 border-l-4 border-yellow-500 p-3 mx-4 mt-4 rounded-r-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0" />
          <p className="text-yellow-800 dark:text-yellow-200 text-sm">Official price data may be outdated (&gt;48h)</p>
        </div>
      )}

      <div className="p-4 space-y-4">
        {/* FR-01: WTI + Brent, FR-02: Exchange Rate */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'WTI', value: `$${live.wti_price.toFixed(2)}`, sub: 'USD/bbl' },
            { label: 'Brent', value: `$${live.brent_price.toFixed(2)}`, sub: 'USD/bbl' },
            { label: `USD/${currentCountry.currency_code}`, value: live.exchange_rate.toFixed(2), sub: 'Exchange' },
          ].map((card) => (
            <div key={card.label} className="bg-white dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
              <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">{card.label}</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{card.value}</p>
              <p className="text-xs text-slate-400 mt-1">{card.sub}</p>
            </div>
          ))}
        </div>

        {/* FR-07: Last updated */}
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <Clock className="w-3 h-3" />
          <span>Updated: {lastUpdated}</span>
        </div>

        {/* FR-03 + FR-04: Theoretical vs Official */}
        {price && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                <p className="text-slate-500 dark:text-slate-400 text-xs font-medium mb-2">Should Be</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{price.theoretical_price.toFixed(2)}</p>
                <p className="text-xs text-slate-400 mt-1">{currentCountry.currency_symbol}/liter</p>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                <p className="text-slate-500 dark:text-slate-400 text-xs font-medium mb-2">{currentCountry.authority_name} Price</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{price.official_price.toFixed(2)}</p>
                <p className="text-xs text-slate-400 mt-1">{currentCountry.currency_symbol}/liter</p>
              </div>
            </div>

            {/* FR-05 + FR-06: Transparency Gap with color + icon (NFR-16 accessible) */}
            <div className={`rounded-xl p-4 border-l-4 ${gapBg}`}>
              <div className="flex items-start gap-3">
                <div className={gapColor}>
                  {price.gap_type === 'overcharge' ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
                </div>
                <div className="flex-1">
                  <p className="text-slate-500 dark:text-slate-400 text-xs font-medium">Transparency Gap</p>
                  <p className={`text-2xl font-bold ${gapColor}`}>
                    {price.transparency_gap > 0 ? '+' : ''}{price.transparency_gap.toFixed(2)} {currentCountry.currency_symbol}
                  </p>
                  <p className={`text-xs mt-1 font-semibold ${gapColor}`}>{price.consumer_impact}</p>
                  {price.official_updated && (
                    <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                      <RefreshCw className="w-3 h-3" />
                      {currentCountry.authority_name} updated: {new Date(price.official_updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* FR-12: Product selector — dynamic per country */}
        <div>
          <p className="text-slate-500 dark:text-slate-400 text-xs font-medium mb-2">Select Fuel Type</p>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${products.length}, minmax(0, 1fr))` }}>
            {products.map((p) => (
              <button key={p} onClick={() => setSelectedProduct(p)}
                className={`py-2 px-3 rounded-lg font-medium text-sm transition-all min-h-[44px] ${
                  selectedProduct === p ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                }`}>
                {productLabel(p)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
