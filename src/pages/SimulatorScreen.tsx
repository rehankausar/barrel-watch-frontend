import { useState, useEffect } from 'react'
import { useAppStore } from '../hooks/useAppStore'
import { useSimulator, useSimulatorCalculate, useProducts } from '../hooks/useQueries'
import { Product } from '../types'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { ProductToggle } from '../components/ui/ProductToggle'
import { StatCard } from '../components/ui/StatCard'
import { LoadingState } from '../components/ui/LoadingState'

export const SimulatorScreen = () => {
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
    return <LoadingState />
  }

  // Use calc result if available, else fall back to the pre-calculated value from sim
  const hypotheticalTotal = calcResult?.results[selectedProduct]?.total
    ?? sim.current_prices[selectedProduct]?.theoretical
    ?? null

  const currentOfficial = sim.current_prices[selectedProduct]?.official ?? null
  const sliderBarrel = barrelPrice ?? sim.current_wti

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <ScreenHeader title="What-If Simulator" subtitle="Model pump price at any barrel price" />

      <div className="p-4 space-y-4">
        <ProductToggle products={products} selected={selectedProduct} onChange={setSelectedProduct} />

        {/* FR-14 + FR-15: Barrel price slider $30–$150 */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
          <label className="block text-slate-600 dark:text-slate-400 text-sm font-medium mb-3">
            Hypothetical Barrel Price: <span className="text-red-600 font-bold tabular-nums">${sliderBarrel.toFixed(2)}</span>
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
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
          <label className="block text-slate-600 dark:text-slate-400 text-sm font-medium mb-2">
            Hypothetical Exchange Rate (USD → {currentCountry.currency_code})
          </label>
          <input type="number" step="0.01" placeholder={sim.current_exchange_rate.toFixed(2)}
            value={exchangeRateOverride ?? ''}
            onChange={(e) => setExchangeRateOverride(e.target.value ? parseFloat(e.target.value) : null)}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm min-h-[44px]"
          />
          <p className="text-xs text-slate-400 mt-1">Active: {effectiveRate.toFixed(4)}</p>
        </div>

        {/* FR-16 + FR-17: Expected vs current official price */}
        <div className={`grid grid-cols-2 gap-3 transition-opacity ${isCalcFetching ? 'opacity-60' : 'opacity-100'}`}>
          <StatCard
            label="Expected Pump Price"
            value={hypotheticalTotal !== null ? hypotheticalTotal.toFixed(2) : '…'}
            sub={`${currentCountry.currency_symbol}/L at $${sliderBarrel.toFixed(2)}/bbl`}
            tone="success"
            size="lg"
          />
          {currentOfficial !== null && (
            <StatCard
              label="Current Official Price"
              value={currentOfficial.toFixed(2)}
              sub={`${currentCountry.currency_symbol}/L (at $${sim.current_wti.toFixed(2)}/bbl)`}
              size="lg"
            />
          )}
        </div>

        {/* FR-17: Summary sentence */}
        {currentOfficial !== null && hypotheticalTotal !== null && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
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
