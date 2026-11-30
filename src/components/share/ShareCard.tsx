import { Droplet, Factory, Ship, Warehouse, Truck, Landmark, Receipt, Building2, Store, Percent, Anchor, Leaf, LucideIcon } from 'lucide-react'
import { BreakdownLayer } from '../../services/apiService'

interface ShareCardLabels {
  youPay: string
  shouldCost: string
  worldMarket: string
  asOf: string
  tagline: string
  appName: string
  breakdownTitle?: string
  total?: string
}

interface ShareCardProps {
  countryName: string
  productLabel: string
  currencySymbol: string
  currencyCode: string
  officialPrice: number
  theoreticalPrice: number
  gapType: 'overcharge' | 'undercharge' | 'aligned' | 'tax_burden'
  consumerImpact: string
  wtiPrice: number
  brentPrice: number
  exchangeRate: number
  updatedAtLabel: string
  isRTL: boolean
  labels: ShareCardLabels
  /** Optional — when present, renders the full line-item breakdown so the
   * card is self-explanatory without the app open (a shared image carries no
   * other context, and a bare total invites more suspicion than it resolves). */
  breakdown?: BreakdownLayer
  /** Translated row labels keyed by BreakdownLayer field (e.g. t('breakdown.crude_cost'))
   * — ShareCard deliberately has no hooks of its own (so it can later be
   * mounted server-side unchanged), so translation happens in the caller,
   * same as the rest of `labels`. Falls back to English if omitted. */
  breakdownLabels?: Partial<Record<string, string>>
}

const GAP_TONE = {
  overcharge: { text: 'text-red-500', border: 'border-red-500', bg: 'bg-red-500/10' },
  undercharge: { text: 'text-green-500', border: 'border-green-500', bg: 'bg-green-500/10' },
  aligned: { text: 'text-slate-300', border: 'border-slate-500', bg: 'bg-slate-500/10' },
  // "You're Paying" includes tax by definition here — this isn't an over/
  // undercharge verdict, so it gets its own neutral-amber tone rather than
  // borrowing red/green (which would wrongly imply a fairness judgment).
  tax_burden: { text: 'text-amber-500', border: 'border-amber-500', bg: 'bg-amber-500/10' },
} as const

// English fallback only — real labels come from the `breakdownLabels` prop
// (t('breakdown.<key>') in the caller), matching how `labels` is passed for
// every other string on this card.
const BREAKDOWN_ROWS: { key: string; pctKey: string; fallback: string; icon: LucideIcon }[] = [
  { key: 'crude_cost', pctKey: 'crude_cost_pct', fallback: 'Crude Cost', icon: Droplet },
  { key: 'refining_margin', pctKey: 'refining_margin_pct', fallback: 'Refining Margin', icon: Factory },
  { key: 'import_shipping', pctKey: 'import_shipping_pct', fallback: 'Import & Shipping', icon: Ship },
  { key: 'port_storage', pctKey: 'port_storage_pct', fallback: 'Port & Storage', icon: Warehouse },
  { key: 'distribution', pctKey: 'distribution_pct', fallback: 'Distribution', icon: Truck },
  { key: 'ifem', pctKey: 'ifem_pct', fallback: 'IFEM (Freight)', icon: Percent },
  { key: 'customs_duty', pctKey: 'customs_duty_pct', fallback: 'Customs Duty', icon: Anchor },
  { key: 'climate_support_levy', pctKey: 'climate_support_levy_pct', fallback: 'Climate Support Levy', icon: Leaf },
  { key: 'petroleum_levy', pctKey: 'petroleum_levy_pct', fallback: 'Petroleum Levy', icon: Landmark },
  { key: 'gst', pctKey: 'gst_pct', fallback: 'GST/VAT', icon: Receipt },
  { key: 'omc_margin', pctKey: 'omc_margin_pct', fallback: 'OMC Margin', icon: Building2 },
  { key: 'dealer_margin', pctKey: 'dealer_margin_pct', fallback: 'Dealer Margin', icon: Store },
]

/**
 * Self-contained card for WhatsApp Status / Instagram Story sharing —
 * 360px wide (fixed, sets the html2canvas scale reference), height is
 * content-driven (grows to fit the breakdown; useShareImage's html2canvas
 * capture just measures the rendered element, no fixed-height assumption).
 * No hooks, no `dark:` variants — always renders the same regardless of
 * device theme, so it can later be mounted server-side (Phase 2) unchanged.
 */
export const ShareCard = ({
  countryName, productLabel, currencySymbol, currencyCode, officialPrice, theoreticalPrice,
  gapType, consumerImpact, wtiPrice, brentPrice, exchangeRate, updatedAtLabel,
  isRTL, labels, breakdown, breakdownLabels,
}: ShareCardProps) => {
  const tone = GAP_TONE[gapType]
  const b = breakdown as unknown as Record<string, number> | undefined
  const rows = b ? BREAKDOWN_ROWS.filter((row) => (b[row.key] ?? 0) !== 0) : []

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="w-[360px] bg-slate-950 text-white flex flex-col overflow-hidden"
    >
      {/* Header band */}
      <div className="relative px-6 pt-7 pb-5">
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-red-600 via-red-500 to-red-600" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-lg font-bold">{countryName}</p>
            <p className="text-slate-400 text-sm mt-0.5">{productLabel}</p>
          </div>
          <p className="text-red-500 font-bold text-sm tracking-wide">{labels.appName}</p>
        </div>
      </div>

      <div className="px-6 py-6 flex flex-col gap-5">
        {/* Hero price */}
        <div>
          {/* `uppercase`/`tracking-wide` are LTR-only flourishes — letter-spacing breaks
              Arabic/Urdu glyph joining when html2canvas paints this to a canvas. */}
          <p className={`text-xs font-medium text-slate-400 ${isRTL ? '' : 'uppercase tracking-wide'}`}>{labels.youPay}</p>
          <p className={`font-bold tabular-nums text-5xl mt-1 ${tone.text}`}>
            {currencySymbol}{officialPrice.toFixed(2)}
            <span className="text-lg text-slate-400 font-medium">/L</span>
          </p>
        </div>

        {/* Comparison row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 rounded-2xl p-3.5">
            <p className="text-[11px] font-medium text-slate-400">{labels.shouldCost}</p>
            <p className="font-bold tabular-nums text-xl mt-1">
              {currencySymbol}{theoreticalPrice.toFixed(2)}
            </p>
          </div>
          <div className="bg-white/5 rounded-2xl p-3.5">
            <p className="text-[11px] font-medium text-slate-400">{labels.worldMarket}</p>
            <p className="font-bold tabular-nums text-xl mt-1">
              ${wtiPrice.toFixed(2)}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">Brent ${brentPrice.toFixed(2)}</p>
          </div>
        </div>

        {/* Gap callout */}
        <div className={`rounded-xl border-l-4 ${tone.border} ${tone.bg} p-3.5`}>
          <p className="text-sm text-slate-200">{consumerImpact}</p>
        </div>

        {/* Full cost breakdown — every rupee accounted for, so the price
            above is verifiable from the image alone, not just asserted. */}
        {rows.length > 0 && (
          <div className="bg-white/[0.04] rounded-2xl p-4">
            <p className={`text-xs font-semibold text-slate-300 mb-3 ${isRTL ? '' : 'uppercase tracking-wide'}`}>
              {labels.breakdownTitle ?? 'Full Cost Breakdown'}
            </p>
            {/* flex+gap throughout, deliberately not margin utilities (space-y,
                mb) — html2canvas has previously rendered margins on this card
                unreliably (see the RTL letter-spacing fix note in project
                memory); gap-based flex spacing measures consistently. */}
            <div className="flex flex-col gap-3">
              {rows.map((row) => {
                const Icon = row.icon
                const value = b?.[row.key] ?? 0
                const pct = b?.[row.pctKey] ?? 0
                return (
                  <div key={row.key} className="flex items-center gap-2.5">
                    <div className="flex-shrink-0 w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5 text-slate-300" />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                      <div className="flex justify-between items-baseline text-xs">
                        <span className="text-slate-400">{breakdownLabels?.[row.key] ?? row.fallback}</span>
                        <span className="font-medium text-white tabular-nums">
                          {currencySymbol}{value.toFixed(2)}
                          <span className="text-slate-500 ml-1">({pct.toFixed(1)}%)</span>
                        </span>
                      </div>
                      <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500/80 rounded-full" style={{ width: `${Math.min(pct, 100)}%` }} />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="flex justify-between pt-3 mt-3 border-t border-white/10 text-sm font-bold">
              <span>{labels.total ?? 'Total'}</span>
              <span className="tabular-nums">{currencySymbol}{(breakdown?.total ?? 0).toFixed(2)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Footer band */}
      <div className="px-6 pt-4 pb-7 border-t border-white/10">
        <p className="text-[11px] text-slate-500">
          USD/{currencyCode} {exchangeRate.toFixed(2)} · {labels.asOf} {updatedAtLabel}
        </p>
        <p className="text-[11px] text-slate-400 mt-1">{labels.tagline}</p>
      </div>
    </div>
  )
}
