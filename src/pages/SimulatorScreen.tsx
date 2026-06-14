import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppStore } from '../hooks/useAppStore'
import { useSimulator, useSimulatorCalculate, useProducts } from '../hooks/useQueries'
import { Product } from '../types'
import { productLabel } from '../utils/product'

export const SimulatorScreen = () => {
  const { t } = useTranslation()
  const { currentCountry, selectedProduct, setSelectedProduct, language } = useAppStore()
  const { data: sim, isLoading } = useSimulator(currentCountry?.code ?? null)
  const { data: products = ['petrol', 'diesel'] as Product[] } = useProducts(currentCountry?.code ?? null)

  const [barrelPrice, setBarrelPrice] = useState<number | null>(null)
  const [exchangeRateOverride, setExchangeRateOverride] = useState<number | null>(null)
  const [debouncedBarrel, setDebouncedBarrel] = useState<number | null>(null)
  const [debouncedRate, setDebouncedRate] = useState<number | null>(null)

  const isRTL = language === 'ur'

  // Debounce slider changes — avoid firing API on every pixel
  useEffect(() => {
    const t = setTimeout(() => setDebouncedBarrel(barrelPrice), 300)
    return () => clearTimeout(t)
  }, [barrelPrice])

  useEffect(() => {
    const t = setTimeout(() => setDebouncedRate(exchangeRateOverride), 300)
    return () => clearTimeout(t)
  }, [exchangeRateOverride])

  const effectiveBarrel = debouncedBarrel ?? sim?.current_wti ?? 80
  const effectiveRate   = debouncedRate   ?? sim?.current_exchange_rate ?? 1

  const { data: calcResult, isFetching: isCalcFetching } = useSimulatorCalculate(
    currentCountry?.code ?? null,
    effectiveBarrel,
    effectiveRate,
    !!sim
  )

  if (isLoading || !currentCountry || !sim) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600" />
      </div>
    )
  }

  // Use calc result if available, else fall back to the pre-calculated value from sim
  const hypotheticalTotal = calcResult?.results[selectedProduct]?.total
    ?? sim.current_prices[selectedProduct]?.theoretical
    ?? null

  const currentOfficial = sim.current_prices[selectedProduct]?.official ?? null
  const sliderBarrel = barrelPrice ?? sim.current_wti

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6">
        <h1 className="text-3xl font-bold">What-If Simulator</h1>
        <p className="text-slate-400 text-sm mt-1">Model pump price at any barrel price</p>
      </div>

      <div className="p-4 space-y-5">
        {/* FR-12: Product toggle — dynamic per country */}
        <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${products.length}, minmax(0, 1fr))` }}>
          {products.map((p) => (
            <button key={p} onClick={() => setSelectedProduct(p)}
              className={`py-2 rounded-lg font-medium text-sm min-h-[44px] transition-all ${
                selectedProduct === p ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
              }`}>
              {productLabel(p)}
            </button>
          ))}
        </div>

        {/* FR-14 + FR-15: Barrel price slider $30–$150 */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <label className="block text-slate-600 dark:text-slate-400 text-sm font-medium mb-3">
            Hypothetical Barrel Price: <span className="text-red-600 font-bold">${sliderBarrel.toFixed(2)}</span>
          </label>
          <input type="range" min={sim.barrel_range.min} max={sim.barrel_range.max} step="0.5"
            value={sliderBarrel}
            onChange={(e) => setBarrelPrice(parseFloat(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-600"
          />
          <div className="flex justify-between text-xs text-slate-400 mt-2">
            <span>${sim.barrel_range.min}</span>
            <span className="text-slate-500">Current WTI: ${sim.current_wti.toFixed(2)}</span>
            <span>${sim.barrel_range.max}</span>
          </div>
        </div>

        {/* FR-18: Hypothetical exchange rate */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <label className="block text-slate-600 dark:text-slate-400 text-sm font-medium mb-2">
            Hypothetical Exchange Rate (USD → {currentCountry.currency_code})
          </label>
          <input type="number" step="0.01" placeholder={sim.current_exchange_rate.toFixed(2)}
            value={exchangeRateOverride ?? ''}
            onChange={(e) => setExchangeRateOverride(e.target.value ? parseFloat(e.target.value) : null)}
            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm"
          />
          <p className="text-xs text-slate-400 mt-1">Active: {effectiveRate.toFixed(4)}</p>
        </div>

        {/* FR-16 + FR-17: Expected vs current official price */}
        <div className={`space-y-3 transition-opacity ${isCalcFetching ? 'opacity-60' : 'opacity-100'}`}>
          <div className="bg-green-50 dark:bg-green-950 rounded-xl p-4 border border-green-200 dark:border-green-800">
            <p className="text-green-700 dark:text-green-300 text-xs font-medium mb-1">Expected Pump Price</p>
            {hypotheticalTotal !== null ? (
              <>
                <p className="text-3xl font-bold text-green-800 dark:text-green-200">{hypotheticalTotal.toFixed(2)}</p>
                <p className="text-xs text-green-600 dark:text-green-400 mt-1">{currentCountry.currency_symbol}/liter at ${sliderBarrel.toFixed(2)}/bbl</p>
              </>
            ) : (
              <p className="text-lg text-green-700 dark:text-green-400">Calculating…</p>
            )}
          </div>

          {currentOfficial !== null && (
            <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-4 border border-slate-300 dark:border-slate-700">
              <p className="text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">Current Official Price</p>
              <p className="text-3xl font-bold text-slate-900 dark:text-white">{currentOfficial.toFixed(2)}</p>
              <p className="text-xs text-slate-500 mt-1">{currentCountry.currency_symbol}/liter (at ${sim.current_wti.toFixed(2)}/bbl)</p>
            </div>
          )}
        </div>

        {/* FR-17: Summary sentence */}
        {currentOfficial !== null && hypotheticalTotal !== null && (
          <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
            <p className="text-slate-700 dark:text-slate-300 text-sm text-center leading-relaxed">
              If barrel was <strong>${sliderBarrel.toFixed(2)}</strong>, pump price should be{' '}
              <strong className="text-green-700 dark:text-green-400">{hypotheticalTotal.toFixed(2)} {currentCountry.currency_symbol}</strong>
              {' '}— currently it is{' '}
              <strong className="text-red-700 dark:text-red-400">{currentOfficial.toFixed(2)} {currentCountry.currency_symbol}</strong>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
