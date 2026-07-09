import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'
import { useAppStore } from '../hooks/useAppStore'
import { useBreakdown, useProducts } from '../hooks/useQueries'
import { Product } from '../types'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { ProductToggle } from '../components/ui/ProductToggle'
import { CostLayers } from '../components/ui/CostLayers'
import { TaxImpact } from '../components/ui/TaxImpact'
import { LoadingState } from '../components/ui/LoadingState'

const COLORS = ['#1e293b', '#dc2626', '#64748b']

export const BreakdownScreen = () => {
  const { currentCountry, selectedProduct, setSelectedProduct, language } = useAppStore()
  const { data, isLoading } = useBreakdown(currentCountry?.code ?? null, selectedProduct)
  const { data: products = ['petrol', 'diesel'] as Product[] } = useProducts(currentCountry?.code ?? null)
  const isRTL = language === 'ur'

  if (isLoading || !currentCountry) {
    return <LoadingState />
  }

  if (!data) return null

  const { breakdown, split, official_price, gap, currency_symbol } = data

  const pieData = [
    { name: 'Market Cost',      value: split.market_cost.amount },
    { name: 'Government Taxes', value: split.government_taxes.amount },
    { name: 'Margins',          value: split.margins.amount },
  ]

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <ScreenHeader title="Price Breakdown" subtitle="Layer-by-layer cost analysis" />

      <div className="p-4 space-y-4">
        <ProductToggle products={products} selected={selectedProduct} onChange={setSelectedProduct} />

        {/* Should Be vs Currently Is */}
        {official_price && gap && (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4 text-sm">Should Be vs Currently Is</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-3 bg-green-50 dark:bg-green-950 rounded-xl">
                <p className="text-green-700 dark:text-green-300 text-xs font-medium mb-1">Should Be</p>
                <p className="text-2xl font-bold text-green-800 dark:text-green-200 tabular-nums">{breakdown.total.toFixed(2)}</p>
                <p className="text-xs text-green-600 dark:text-green-400">{currency_symbol}/liter</p>
              </div>
              <div className="text-center p-3 bg-red-50 dark:bg-red-950 rounded-xl">
                <p className="text-red-700 dark:text-red-300 text-xs font-medium mb-1">Currently Is</p>
                <p className="text-2xl font-bold text-red-800 dark:text-red-200 tabular-nums">{official_price.toFixed(2)}</p>
                <p className="text-xs text-red-600 dark:text-red-400">{currency_symbol}/liter</p>
              </div>
            </div>
            <div className={`mt-3 text-center py-2 rounded-xl text-sm font-semibold ${
              gap.type === 'overcharge' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
              : gap.type === 'undercharge' ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
            }`}>
              Gap: {gap.gap > 0 ? '+' : ''}{gap.gap.toFixed(2)} {currency_symbol} — {gap.consumer_impact}
            </div>
          </div>
        )}

        {/* Government take: taxes as share of pump price + no-tax scenarios */}
        <TaxImpact breakdown={breakdown} split={split} officialPrice={official_price} currencySymbol={currency_symbol} />

        {/* Waterfall bar chart */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
          <h2 className="font-bold text-slate-900 dark:text-white mb-4 text-sm">Cost Waterfall</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={[
                { name: 'Crude Cost',            value: breakdown.crude_cost },
                { name: 'Refining Margin',       value: breakdown.refining_margin },
                { name: 'Import/Shipping',       value: breakdown.import_shipping },
                { name: 'Port & Storage',        value: breakdown.port_storage },
                { name: 'Distribution',          value: breakdown.distribution },
                { name: 'IFEM',                  value: breakdown.ifem },
                { name: 'Customs Duty',          value: breakdown.customs_duty },
                { name: 'Climate Support Levy',  value: breakdown.climate_support_levy },
                { name: 'Petroleum Levy',        value: breakdown.petroleum_levy },
                { name: 'GST',                   value: breakdown.gst },
                { name: 'OMC Margin',            value: breakdown.omc_margin },
                { name: 'Dealer Margin',         value: breakdown.dealer_margin },
              ].filter((d) => d.value !== 0)}
              margin={{ bottom: 60 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip formatter={(v: number) => [`${v.toFixed(2)} ${currency_symbol}`, '']} />
              <Bar dataKey="value" fill="#dc2626" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Layer list with icons + % contribution */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
          <h3 className="font-bold text-slate-900 dark:text-white mb-3 text-sm">Cost Layers</h3>
          <CostLayers breakdown={breakdown} currencySymbol={currency_symbol} variant="full" />
        </div>

        {/* Pie chart — Market Cost vs Gov Taxes vs Margins */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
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
