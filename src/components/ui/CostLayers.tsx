import { useTranslation } from 'react-i18next'
import { Droplet, Factory, Ship, Warehouse, Truck, Landmark, Receipt, Building2, Store, Percent, Anchor, Leaf, LucideIcon } from 'lucide-react'
import { BreakdownLayer } from '../../services/apiService'

const LAYER_META: { key: string; pctKey: string; icon: LucideIcon }[] = [
  { key: 'crude_cost',            pctKey: 'crude_cost_pct',            icon: Droplet },
  { key: 'refining_margin',       pctKey: 'refining_margin_pct',       icon: Factory },
  { key: 'import_shipping',       pctKey: 'import_shipping_pct',       icon: Ship },
  { key: 'port_storage',          pctKey: 'port_storage_pct',          icon: Warehouse },
  { key: 'distribution',          pctKey: 'distribution_pct',          icon: Truck },
  { key: 'ifem',                  pctKey: 'ifem_pct',                  icon: Percent },
  { key: 'customs_duty',          pctKey: 'customs_duty_pct',          icon: Anchor },
  { key: 'climate_support_levy',  pctKey: 'climate_support_levy_pct',  icon: Leaf },
  { key: 'petroleum_levy',        pctKey: 'petroleum_levy_pct',        icon: Landmark },
  { key: 'gst',                   pctKey: 'gst_pct',                   icon: Receipt },
  { key: 'omc_margin',            pctKey: 'omc_margin_pct',            icon: Building2 },
  { key: 'dealer_margin',         pctKey: 'dealer_margin_pct',         icon: Store },
]

interface CostLayersProps {
  breakdown: BreakdownLayer
  currencySymbol: string
  variant?: 'compact' | 'full'
  showTotal?: boolean
}

export const CostLayers = ({ breakdown, currencySymbol, variant = 'full', showTotal = true }: CostLayersProps) => {
  const { t } = useTranslation()
  const compact = variant === 'compact'
  const b = breakdown as unknown as Record<string, number>

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
      {LAYER_META.filter((layer) => (b[layer.key] ?? 0) !== 0).map((layer) => {
        const Icon = layer.icon
        const value = b[layer.key] ?? 0
        const pct = b[layer.pctKey] ?? 0
        return (
          <div key={layer.key} className="flex items-start gap-2.5">
            <div className={`flex-shrink-0 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center ${compact ? 'w-7 h-7' : 'w-8 h-8'}`}>
              <Icon className={`text-slate-500 dark:text-slate-400 ${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className={`flex justify-between gap-2 ${compact ? 'text-xs' : 'text-sm'} mb-1`}>
                <span className="text-slate-600 dark:text-slate-400">{t(`breakdown.${layer.key}`)}</span>
                <span dir="ltr" className="inline-block font-medium text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
                  {value.toFixed(2)} {currencySymbol}
                  <span className="text-slate-400 ml-1">({pct}%)</span>
                </span>
              </div>
              <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full" dir="ltr">
                <div className="h-full bg-red-500 rounded-full" style={{ width: `${Math.min(pct, 100)}%` }} />
              </div>
            </div>
          </div>
        )
      })}
      {showTotal && (
        <div className="flex justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-600 font-bold text-sm">
          <span className="text-slate-900 dark:text-white">{t('breakdown.total')}</span>
          <span dir="ltr" className="inline-block text-slate-900 dark:text-white tabular-nums whitespace-nowrap">
            {breakdown.total.toFixed(2)} {currencySymbol}
          </span>
        </div>
      )}
    </div>
  )
}
