import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'
import { useAppStore } from '../hooks/useAppStore'
import { useBreakdown, useProducts } from '../hooks/useQueries'
import { Product } from '../types'
import { productLabel } from '../utils/product'

const COLORS = ['#1e293b', '#dc2626', '#64748b']

export const BreakdownScreen = () => {
  const { currentCountry, selectedProduct, setSelectedProduct, language } = useAppStore()
  const { data, isLoading } = useBreakdown(currentCountry?.code ?? null, selectedProduct)
  const { data: products = ['petrol', 'diesel'] as Product[] } = useProducts(currentCountry?.code ?? null)
  const isRTL = language === 'ur'

  if (isLoading || !currentCountry) {
    return <div className="flex items-center justify-center min-h-screen"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600" /></div>
  }

  if (!data) return null

  const { breakdown, split, official_price, gap, currency_symbol } = data

  // FR-09: layers with name, amount, % contribution
  const layers = [
    { name: 'Crude Cost',       value: breakdown.crude_cost,      pct: breakdown.crude_cost_pct },
    { name: 'Refining Margin',  value: breakdown.refining_margin,  pct: breakdown.refining_margin_pct },
    { name: 'Import/Shipping',  value: breakdown.import_shipping,  pct: breakdown.import_shipping_pct },
    { name: 'Port & Storage',   value: breakdown.port_storage,     pct: breakdown.port_storage_pct },
    { name: 'Distribution',     value: breakdown.distribution,     pct: breakdown.distribution_pct },
    { name: 'Petroleum Levy',   value: breakdown.petroleum_levy,   pct: breakdown.petroleum_levy_pct },
    { name: 'GST',              value: breakdown.gst,              pct: breakdown.gst_pct },
    { name: 'OMC Margin',       value: breakdown.omc_margin,       pct: breakdown.omc_margin_pct },
    { name: 'Dealer Margin',    value: breakdown.dealer_margin,    pct: breakdown.dealer_margin_pct },
  ]

  const pieData = [
    { name: 'Market Cost',      value: split.market_cost.amount },
    { name: 'Government Taxes', value: split.government_taxes.amount },
    { name: 'Margins',          value: split.margins.amount },
  ]

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6">
        <h1 className="text-3xl font-bold">Price Breakdown</h1>
        <p className="text-slate-400 text-sm mt-1">Layer-by-layer cost analysis</p>
      </div>

      {/* FR-12: Product toggle — dynamic per country */}
      <div className="p-4 pb-0">
        <div className={`grid gap-2`} style={{ gridTemplateColumns: `repeat(${products.length}, minmax(0, 1fr))` }}>
          {products.map((p) => (
            <button key={p} onClick={() => setSelectedProduct(p)}
              className={`py-2 rounded-lg font-medium text-sm min-h-[44px] transition-all ${
                selectedProduct === p ? 'bg-red-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
              }`}>
              {productLabel(p)}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* FR-08: Waterfall bar chart */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <h2 className="font-bold text-slate-900 dark:text-white mb-4 text-sm">Cost Waterfall</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={layers} margin={{ bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v: number) => [`${v.toFixed(2)} ${currency_symbol}`, '']} />
              <Bar dataKey="value" fill="#dc2626" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* FR-11: Should Be vs Currently Is */}
        {official_price && gap && (
          <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4 text-sm">Should Be vs Currently Is</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                <p className="text-green-700 dark:text-green-300 text-xs font-medium mb-1">Should Be</p>
                <p className="text-2xl font-bold text-green-800 dark:text-green-200">{breakdown.total.toFixed(2)}</p>
                <p className="text-xs text-green-600 dark:text-green-400">{currency_symbol}/liter</p>
              </div>
              <div className="text-center p-3 bg-red-50 dark:bg-red-950 rounded-lg">
                <p className="text-red-700 dark:text-red-300 text-xs font-medium mb-1">Currently Is</p>
                <p className="text-2xl font-bold text-red-800 dark:text-red-200">{official_price.toFixed(2)}</p>
                <p className="text-xs text-red-600 dark:text-red-400">{currency_symbol}/liter</p>
              </div>
            </div>
            <div className={`mt-3 text-center py-2 rounded-lg text-sm font-semibold ${
              gap.type === 'overcharge' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
              : gap.type === 'undercharge' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
            }`}>
              Gap: {gap.gap > 0 ? '+' : ''}{gap.gap.toFixed(2)} {currency_symbol} — {gap.consumer_impact}
            </div>
          </div>
        )}

        {/* FR-09: Layer table with % contribution */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <h3 className="font-bold text-slate-900 dark:text-white mb-3 text-sm">Cost Layers</h3>
          <div className="space-y-2">
            {layers.map((layer) => (
              <div key={layer.name} className="flex items-center gap-2">
                <div className="flex-1">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 dark:text-slate-400">{layer.name}</span>
                    <span className="font-medium text-slate-900 dark:text-white">
                      {layer.value.toFixed(2)} {currency_symbol}
                      <span className="text-slate-400 ml-1">({layer.pct}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full">
                    <div className="h-full bg-red-500 rounded-full" style={{ width: `${Math.min(layer.pct, 100)}%` }} />
                  </div>
                </div>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-600 font-bold text-sm">
              <span className="text-slate-900 dark:text-white">Total (Theoretical)</span>
              <span className="text-slate-900 dark:text-white">{breakdown.total.toFixed(2)} {currency_symbol}</span>
            </div>
          </div>
        </div>

        {/* FR-13: Pie chart — Market Cost vs Gov Taxes vs Margins */}
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
          <h3 className="font-bold text-slate-900 dark:text-white mb-4 text-sm">Cost Split</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={false}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v.toFixed(2)} ${currency_symbol}`, '']} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-around mt-2">
            {pieData.map((item, i) => (
              <div key={item.name} className="flex items-center gap-1 text-xs">
                <span className="w-3 h-3 rounded-full inline-block flex-shrink-0" style={{ backgroundColor: COLORS[i] }} />
                <span className="text-slate-600 dark:text-slate-400">{item.name}</span>
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {split[item.name === 'Market Cost' ? 'market_cost' : item.name === 'Government Taxes' ? 'government_taxes' : 'margins'].percent.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
