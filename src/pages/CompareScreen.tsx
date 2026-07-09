import { useState } from 'react'
import { useAppStore } from '../hooks/useAppStore'
import { useCountries, useCompare } from '../hooks/useQueries'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { LoadingState } from '../components/ui/LoadingState'

export const CompareScreen = () => {
  const { language, currentCountry } = useAppStore()
  const { data: countries } = useCountries()
  const [selectedCodes, setSelectedCodes] = useState<string[]>(['PK'])
  const { data, isLoading } = useCompare(selectedCodes, 'petrol')
  const isRTL = language === 'ur'

  if (!countries) {
    return <LoadingState />
  }

  const toggle = (code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : prev.length < 4 ? [...prev, code] : prev
    )
  }

  // FR-26: horizontal bar chart ranked by USD price
  const chartData = (data?.countries ?? [])
    .filter((c) => c.pump_price_usd !== null)
    .sort((a, b) => (b.pump_price_usd ?? 0) - (a.pump_price_usd ?? 0))
    .map((c) => ({ name: c.country_code, usd_per_liter: c.pump_price_usd ?? 0 }))

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <ScreenHeader title="Country Compare" subtitle="Petrol prices across countries" />

      <div className="p-4 space-y-4">
        {/* FR-24: Country multi-selector up to 4 */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
          <p className="text-slate-500 dark:text-slate-400 text-xs font-medium mb-3">Select up to 4 countries</p>
          <div className="flex flex-wrap gap-2">
            {countries.map((c) => (
              <button key={c.code} onClick={() => toggle(c.code)}
                className={`px-3 py-2 rounded-xl text-sm font-medium min-h-[44px] transition-all ${
                  selectedCodes.includes(c.code)
                    ? 'bg-red-600 text-white'
                    : selectedCodes.length >= 4
                      ? 'bg-slate-100 dark:bg-slate-700 text-slate-400 cursor-not-allowed'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white'
                }`}>
                {c.code} — {c.name}
              </button>
            ))}
          </div>
        </div>

        {isLoading && <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600" /></div>}

        {/* FR-26: Horizontal bar chart — ranked by USD/liter */}
        {chartData.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4 text-sm">Pump Price in USD/liter (ranked)</h3>
            <ResponsiveContainer width="100%" height={Math.max(160, chartData.length * 50)}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `$${v.toFixed(3)}`} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={35} />
                <Tooltip formatter={(v: number) => [`$${v.toFixed(4)}/L`, 'USD Price']} />
                <Bar dataKey="usd_per_liter" fill="#dc2626" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* FR-25 + FR-27: Side-by-side comparison table */}
        {data?.countries && data.countries.length > 0 && (
          <div className="space-y-3">
            {data.countries.map((c) => {
              const isMine = c.country_code === currentCountry?.code
              return (
                <div key={c.country_code}
                  className={`bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft ${isMine ? 'ring-2 ring-red-500' : ''}`}>
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {c.country_name}
                        {isMine && <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 font-medium">You</span>}
                      </p>
                      <p className="text-xs text-slate-400">{c.authority_name}</p>
                    </div>
                    <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs px-2 py-1 rounded font-mono">{c.country_code}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-slate-400 text-xs">Local Price</p>
                      <p className="font-semibold text-slate-900 dark:text-white tabular-nums">
                        {c.pump_price_local.toFixed(2)} {c.currency_symbol}/L
                      </p>
                    </div>
                    {/* FR-25: USD/liter */}
                    <div>
                      <p className="text-slate-400 text-xs">USD/liter</p>
                      <p className="font-semibold text-slate-900 dark:text-white tabular-nums">
                        ${c.pump_price_usd?.toFixed(4) ?? '—'}
                      </p>
                    </div>
                    {/* FR-25: Tax burden % */}
                    <div>
                      <p className="text-slate-400 text-xs">Tax Burden</p>
                      <p className="font-semibold text-red-600 dark:text-red-400 tabular-nums">{c.tax_burden_pct.toFixed(1)}%</p>
                    </div>
                    {/* FR-25: Government levy */}
                    <div>
                      <p className="text-slate-400 text-xs">Govt Levy/L</p>
                      <p className="font-semibold text-slate-900 dark:text-white tabular-nums">
                        {c.levy_per_liter.toFixed(2)} {c.currency_symbol}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
