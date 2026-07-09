import { useTranslation } from 'react-i18next'
import { Landmark } from 'lucide-react'
import { BreakdownLayer } from '../../services/apiService'

interface Split {
  market_cost: { amount: number; percent: number }
  government_taxes: { amount: number; percent: number }
  margins: { amount: number; percent: number }
}

interface TaxImpactProps {
  breakdown: BreakdownLayer
  split: Split
  officialPrice: number | null
  currencySymbol: string
}

// Every government-imposed component the backend may return (zero rows are hidden)
const TAX_KEYS = ['petroleum_levy', 'gst', 'ifem', 'customs_duty', 'climate_support_levy'] as const

export const TaxImpact = ({ breakdown, split, officialPrice, currencySymbol }: TaxImpactProps) => {
  const { t } = useTranslation()
  const b = breakdown as unknown as Record<string, number>

  const taxTotal = split.government_taxes.amount
  const basePrice = officialPrice ?? breakdown.total
  const taxPctOfPump = basePrice > 0 ? (taxTotal / basePrice) * 100 : 0
  const items = TAX_KEYS.map((key) => ({ key, value: b[key] ?? 0 })).filter((i) => i.value !== 0)

  const scenarios = [
    { label: t('tax.scenario_current'), value: basePrice, cls: 'text-slate-900 dark:text-white', save: null as number | null },
    { label: t('tax.scenario_half'), value: basePrice - taxTotal / 2, cls: 'text-slate-700 dark:text-slate-300', save: taxTotal / 2 },
    { label: t('tax.scenario_none'), value: basePrice - taxTotal, cls: 'text-green-600 dark:text-green-400', save: taxTotal },
  ]

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400">
          <Landmark className="w-4 h-4" />
          <p className="text-xs font-semibold uppercase tracking-wide">{t('tax.government_take')}</p>
        </div>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300 tabular-nums">
          {taxPctOfPump.toFixed(0)}% {t('tax.of_pump_price')}
        </span>
      </div>

      <p className="text-2xl font-bold tabular-nums mt-1 text-red-600 dark:text-red-400">
        {taxTotal.toFixed(2)} {currencySymbol}
        <span className="text-sm font-medium text-slate-400 ml-1">/L</span>
      </p>

      {/* Where each rupee goes: market vs taxes vs margins */}
      <div className="flex h-2.5 rounded-full overflow-hidden mt-3">
        <div className="bg-slate-800 dark:bg-slate-300" style={{ width: `${split.market_cost.percent}%` }} />
        <div className="bg-red-600" style={{ width: `${split.government_taxes.percent}%` }} />
        <div className="bg-slate-400" style={{ width: `${split.margins.percent}%` }} />
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-slate-800 dark:bg-slate-300 inline-block" />
          {t('tax.market_cost')} {split.market_cost.percent.toFixed(1)}%
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-red-600 inline-block" />
          {t('tax.taxes')} {split.government_taxes.percent.toFixed(1)}%
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />
          {t('tax.margins')} {split.margins.percent.toFixed(1)}%
        </span>
      </div>

      {/* Itemized government components */}
      <div className="mt-3 space-y-1.5">
        {items.map((item) => (
          <div key={item.key} className="flex justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400">{t(`breakdown.${item.key}`)}</span>
            <span className="font-medium text-slate-900 dark:text-white tabular-nums">
              {item.value.toFixed(2)} {currencySymbol}
            </span>
          </div>
        ))}
      </div>

      {/* With tax / half tax / no tax */}
      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 space-y-2">
        {scenarios.map((s) => (
          <div key={s.label} className="flex items-center justify-between">
            <span className="text-xs text-slate-600 dark:text-slate-400">{s.label}</span>
            <span className={`text-sm font-bold tabular-nums ${s.cls}`}>
              {s.value.toFixed(2)} {currencySymbol}
              {s.save !== null && (
                <span className="text-[11px] font-medium text-green-600 dark:text-green-400 ml-1.5">
                  (−{s.save.toFixed(2)})
                </span>
              )}
            </span>
          </div>
        ))}
      </div>

      <p className="text-[11px] text-slate-400 mt-2">{t('tax.estimate_note')}</p>
    </div>
  )
}
