import { ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, ChevronUp, Landmark } from 'lucide-react'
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
  unit: string
  /** Full line-item breakdown, revealed by the expander at the bottom. */
  children?: ReactNode
}

// Government-imposed components as OGRA's own daily buildup counts them: levies
// and sales tax only. IFEM and customs duty sit *before* the tax line in that
// document, so they are counted as cost — see `precise` below.
const TAX_KEYS_PRECISE = ['petroleum_levy', 'climate_support_levy', 'gst'] as const
const TAX_KEYS_ESTIMATED = ['petroleum_levy', 'gst', 'ifem', 'customs_duty', 'climate_support_levy'] as const

export const TaxImpact = ({ breakdown, split, officialPrice, currencySymbol, unit, children }: TaxImpactProps) => {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(false)
  const b = breakdown as unknown as Record<string, number>

  const basePrice = officialPrice ?? breakdown.total

  // When OGRA publishes its own live daily buildup (PK petrol/diesel), it states
  // the exact pre-tax price — use it rather than split.government_taxes, which
  // bundles IFEM and customs duty in with actual tax. Everything below then
  // derives from the same figure, so the headline, the bar and the itemised
  // rows can never disagree with each other.
  const precise = breakdown.total_before_tax !== undefined
  const taxTotal = precise ? basePrice - (breakdown.total_before_tax ?? 0) : split.government_taxes.amount
  const marginsTotal = precise ? (b.omc_margin ?? 0) + (b.dealer_margin ?? 0) : split.margins.amount
  const costTotal = Math.max(0, basePrice - taxTotal - marginsTotal)

  const pct = (value: number) => (basePrice > 0 ? (value / basePrice) * 100 : 0)
  const taxPct = pct(taxTotal)

  const keys = precise ? TAX_KEYS_PRECISE : TAX_KEYS_ESTIMATED
  const items: { key: string; label: string; value: number }[] = keys
    .map((key) => ({ key, label: t(`breakdown.${key}`), value: b[key] ?? 0 }))
    .filter((item) => item.value !== 0)

  // Never let the rows silently under-explain the headline figure.
  const itemsSum = items.reduce((sum, item) => sum + item.value, 0)
  if (Math.abs(taxTotal - itemsSum) > 0.05) {
    items.push({ key: 'other', label: t('tax.other'), value: taxTotal - itemsSum })
  }

  const scenarios = [
    { label: t('tax.scenario_current'), value: basePrice, cls: 'text-slate-900 dark:text-white', save: null as number | null },
    { label: t('tax.scenario_half'), value: basePrice - taxTotal / 2, cls: 'text-slate-700 dark:text-slate-300', save: taxTotal / 2 },
    { label: t('tax.scenario_none'), value: basePrice - taxTotal, cls: 'text-green-600 dark:text-green-400', save: taxTotal },
  ]

  const legend = [
    { label: t('tax.cost'), percent: pct(costTotal), dot: 'bg-slate-800 dark:bg-slate-300' },
    { label: t('tax.taxes'), percent: taxPct, dot: 'bg-red-600' },
    { label: t('tax.margins'), percent: pct(marginsTotal), dot: 'bg-slate-400' },
  ]

  return (
    <section className="bg-white dark:bg-slate-800 rounded-2xl shadow-soft overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t('tax.where_money_goes')}
          </p>
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300 tabular-nums flex-shrink-0">
            {taxPct.toFixed(0)}% {t('tax.of_pump_price')}
          </span>
        </div>

        {/* Cost / tax / margin split of the price actually paid */}
        <div className="flex h-2.5 rounded-full overflow-hidden mt-3" dir="ltr">
          <div className="bg-slate-800 dark:bg-slate-300" style={{ width: `${pct(costTotal)}%` }} />
          <div className="bg-red-600" style={{ width: `${taxPct}%` }} />
          <div className="bg-slate-400" style={{ width: `${pct(marginsTotal)}%` }} />
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
          {legend.map((entry) => (
            <span key={entry.label} className="flex items-center gap-1">
              <span className={`w-2 h-2 rounded-full inline-block ${entry.dot}`} />
              {entry.label} {entry.percent.toFixed(1)}%
            </span>
          ))}
        </div>

        {/* Government take, itemised so the rows always add up to the headline */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
              <Landmark className="w-3.5 h-3.5" />
              {t('tax.government_take')}
            </span>
            <span dir="ltr" className="inline-block text-lg font-bold tabular-nums text-red-600 dark:text-red-400">
              {taxTotal.toFixed(2)} {currencySymbol}
              <span className="text-xs font-medium text-slate-400 ml-1">/{unit}</span>
            </span>
          </div>
          <div className="mt-2 space-y-1.5">
            {items.map((item) => (
              <div key={item.key} className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">{item.label}</span>
                <span dir="ltr" className="inline-block font-medium text-slate-900 dark:text-white tabular-nums">
                  {item.value.toFixed(2)} {currencySymbol}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* What the same litre would cost with less tax */}
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 space-y-2">
          {scenarios.map((scenario) => (
            <div key={scenario.label} className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-600 dark:text-slate-400">{scenario.label}</span>
              <span dir="ltr" className={`inline-block text-sm font-bold tabular-nums ${scenario.cls}`}>
                {scenario.value.toFixed(2)} {currencySymbol}
                {scenario.save !== null && (
                  <span className="text-[11px] font-medium text-green-600 dark:text-green-400 ml-1.5">
                    (−{scenario.save.toFixed(2)})
                  </span>
                )}
              </span>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-slate-400 mt-2.5">
          {precise ? t('tax.source_note') : t('tax.estimate_note')}
        </p>
      </div>

      {children && (
        <>
          <button
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="w-full flex items-center justify-between gap-2 px-4 py-3 border-t border-slate-100 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 active:bg-slate-50 dark:active:bg-slate-700/50 transition-colors min-h-[44px]"
          >
            {expanded ? t('tax.hide_breakdown') : t('tax.full_breakdown')}
            {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </button>
          {expanded && <div className="px-4 pb-4">{children}</div>}
        </>
      )}
    </section>
  )
}
