import { Droplet, Factory, Ship, Warehouse, Truck, Landmark, Receipt, Building2, Store, Percent, Anchor, Leaf, LucideIcon } from 'lucide-react'
import { BreakdownLayer } from '../../services/apiService'

const LAYER_META: { key: string; pctKey: string; name: string; icon: LucideIcon }[] = [
  { key: 'crude_cost',            pctKey: 'crude_cost_pct',            name: 'Crude Cost',            icon: Droplet },
  { key: 'refining_margin',       pctKey: 'refining_margin_pct',       name: 'Refining Margin',       icon: Factory },
  { key: 'import_shipping',       pctKey: 'import_shipping_pct',       name: 'Import/Shipping',       icon: Ship },
  { key: 'port_storage',          pctKey: 'port_storage_pct',          name: 'Port & Storage',        icon: Warehouse },
  { key: 'distribution',          pctKey: 'distribution_pct',          name: 'Distribution',          icon: Truck },
  { key: 'ifem',                  pctKey: 'ifem_pct',                  name: 'IFEM',                  icon: Percent },
  { key: 'customs_duty',          pctKey: 'customs_duty_pct',          name: 'Customs Duty',          icon: Anchor },
  { key: 'climate_support_levy',  pctKey: 'climate_support_levy_pct',  name: 'Climate Support Levy',  icon: Leaf },
  { key: 'petroleum_levy',        pctKey: 'petroleum_levy_pct',        name: 'Petroleum Levy',        icon: Landmark },
  { key: 'gst',                   pctKey: 'gst_pct',                   name: 'GST',                   icon: Receipt },
  { key: 'omc_margin',            pctKey: 'omc_margin_pct',            name: 'OMC Margin',            icon: Building2 },
  { key: 'dealer_margin',         pctKey: 'dealer_margin_pct',         name: 'Dealer Margin',         icon: Store },
]

interface CostLayersProps {
  breakdown: BreakdownLayer
  currencySymbol: string
  variant?: 'compact' | 'full'
  showTotal?: boolean
}

export const CostLayers = ({ breakdown, currencySymbol, variant = 'full', showTotal = true }: CostLayersProps) => {
  const compact = variant === 'compact'
  const b = breakdown as unknown as Record<string, number>

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
      {LAYER_META.filter((layer) => (b[layer.key] ?? 0) !== 0).map((layer) => {
        const Icon = layer.icon
        const value = b[layer.key] ?? 0
        const pct = b[layer.pctKey] ?? 0
        return (
          <div key={layer.name} className="flex items-start gap-2.5">
            <div className={`flex-shrink-0 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center ${compact ? 'w-7 h-7' : 'w-8 h-8'}`}>
              <Icon className={`text-slate-500 dark:text-slate-400 ${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className={`flex justify-between ${compact ? 'text-xs' : 'text-sm'} mb-1`}>
                <span className="text-slate-600 dark:text-slate-400">{layer.name}</span>
                <span className="font-medium text-slate-900 dark:text-white tabular-nums">
                  {value.toFixed(2)} {currencySymbol}
                  <span className="text-slate-400 ml-1">({pct}%)</span>
                </span>
              </div>
              <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full">
                <div className="h-full bg-red-500 rounded-full" style={{ width: `${Math.min(pct, 100)}%` }} />
              </div>
            </div>
          </div>
        )
      })}
      {showTotal && (
        <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-600 font-bold text-sm">
          <span className="text-slate-900 dark:text-white">Total (Theoretical)</span>
          <span className="text-slate-900 dark:text-white tabular-nums">{breakdown.total.toFixed(2)} {currencySymbol}</span>
        </div>
      )}
    </div>
  )
}
