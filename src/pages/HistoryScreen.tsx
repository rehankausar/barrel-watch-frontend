import { useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Share2 } from 'lucide-react'
import { useAppStore } from '../hooks/useAppStore'
import { useHistory, useProducts } from '../hooks/useQueries'
import { useShareImage } from '../hooks/useShareImage'
import { Product } from '../types'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { ProductToggle } from '../components/ui/ProductToggle'
import { StatCard } from '../components/ui/StatCard'
import { LoadingState } from '../components/ui/LoadingState'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ReferenceLine, ReferenceArea, ResponsiveContainer,
} from 'recharts'

type Range = '1m' | '3m' | '6m' | '1y'

export const HistoryScreen = () => {
  const { t } = useTranslation()
  const { currentCountry, selectedProduct, setSelectedProduct, language } = useAppStore()
  const [range, setRange] = useState<Range>('1m')
  const chartRef = useRef<HTMLDivElement>(null)

  const { data, isLoading } = useHistory(currentCountry?.code ?? null, selectedProduct, range)
  const { data: products = ['petrol', 'diesel'] as Product[] } = useProducts(currentCountry?.code ?? null)
  const { shareImage } = useShareImage()
  const isRTL = language === 'ur'

  if (isLoading || !currentCountry) {
    return <LoadingState />
  }

  const history = data?.data ?? []
  const currency_symbol = data?.currency_symbol ?? currentCountry.currency_symbol

  // FR-21: find asymmetric periods
  const asymmetricPeriods: { start: string; end: string }[] = []
  let inAsymmetric = false
  let periodStart = ''
  history.forEach((point, i) => {
    if (point.is_asymmetric && !inAsymmetric) {
      inAsymmetric = true
      periodStart = point.date
    } else if (!point.is_asymmetric && inAsymmetric) {
      asymmetricPeriods.push({ start: periodStart, end: history[i - 1].date })
      inAsymmetric = false
    }
  })
  if (inAsymmetric && history.length > 0) {
    asymmetricPeriods.push({ start: periodStart, end: history[history.length - 1].date })
  }

  // Quick stats over the visible range — more info per screen, no extra tap
  const officialPrices = history.map((h) => h.official_price)
  const rangeMin = officialPrices.length ? Math.min(...officialPrices) : null
  const rangeMax = officialPrices.length ? Math.max(...officialPrices) : null
  const rangeAvg = officialPrices.length ? officialPrices.reduce((a, b) => a + b, 0) / officialPrices.length : null

  // FR-23: share chart as image
  const handleShare = () => shareImage({
    element: chartRef.current,
    filename: 'barrelwatch-chart.png',
    title: 'BarrelWatch Price History',
  })

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <ScreenHeader
        title="History & Trends"
        subtitle="Barrel vs pump price over time"
        right={
          <button onClick={handleShare}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all min-h-[44px] min-w-[44px] flex items-center justify-center">
            <Share2 className="w-5 h-5" />
          </button>
        }
      />

      <div className="p-4 space-y-4">
        <ProductToggle products={products} selected={selectedProduct} onChange={setSelectedProduct} />

        {/* FR-20: Time range selector */}
        <div className="flex gap-2">
          {(['1m', '3m', '6m', '1y'] as Range[]).map((r) => (
            <button key={r} onClick={() => setRange(r)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium min-h-[44px] transition-all ${
                range === r ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}>
              {r === '1m' ? '1M' : r === '3m' ? '3M' : r === '6m' ? '6M' : '1Y'}
            </button>
          ))}
        </div>

        {/* Quick stats over the selected range */}
        {rangeMin !== null && rangeMax !== null && rangeAvg !== null && (
          <div className="grid grid-cols-3 gap-2.5">
            <StatCard label={t('history.range_low')} value={rangeMin.toFixed(2)} sub={`${currency_symbol}/L`} tone="success" />
            <StatCard label={t('history.range_avg')} value={rangeAvg.toFixed(2)} sub={`${currency_symbol}/L`} />
            <StatCard label={t('history.range_high')} value={rangeMax.toFixed(2)} sub={`${currency_symbol}/L`} tone="danger" />
          </div>
        )}

        {/* FR-19 + FR-21 + FR-22: Dual line chart with asymmetry highlights */}
        <div ref={chartRef} className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
          {history.length > 0 ? (
            <>
              <div className="flex items-center gap-3 mb-3 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="w-4 h-0.5 bg-red-500 inline-block" /> Crude (USD/bbl)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-4 h-0.5 bg-slate-800 dark:bg-slate-300 inline-block" /> Pump ({currency_symbol}/L)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-4 h-0.5 bg-green-500 inline-block" /> Theoretical
                </span>
                {asymmetricPeriods.length > 0 && (
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 bg-orange-200 inline-block rounded-sm" /> Asymmetric
                  </span>
                )}
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={history}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 9 }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v: number, name: string) => [v.toFixed(2), name]} />
                  <Legend />
                  {/* FR-21: Highlight asymmetric periods in orange */}
                  {asymmetricPeriods.map((p, i) => (
                    <ReferenceArea key={i} yAxisId="left" x1={p.start} x2={p.end}
                      fill="orange" fillOpacity={0.15} />
                  ))}
                  <Line yAxisId="left" type="monotone" dataKey="barrel_price_usd" stroke="#dc2626"
                    name="Crude (USD/bbl)" dot={false} strokeWidth={2} />
                  <Line yAxisId="right" type="monotone" dataKey="official_price" stroke="#1e293b"
                    name={`Official (${currency_symbol}/L)`} dot={false} strokeWidth={2} />
                  <Line yAxisId="right" type="monotone" dataKey="theoretical_price" stroke="#16a34a"
                    name={`Theoretical (${currency_symbol}/L)`} dot={false} strokeWidth={1.5} strokeDasharray="4 2" />
                </LineChart>
              </ResponsiveContainer>
              {asymmetricPeriods.length > 0 && (
                <p className="text-xs text-orange-600 dark:text-orange-400 mt-2 text-center">
                  Orange zones: barrel fell but pump price didn't follow proportionally
                </p>
              )}
            </>
          ) : (
            <p className="text-slate-500 dark:text-slate-400 text-center py-12 text-sm">
              No historical data yet. Data accumulates every 15 minutes.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
