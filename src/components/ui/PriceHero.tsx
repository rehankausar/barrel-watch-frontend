import { ReactNode } from 'react'
import { AlertTriangle, Landmark, Minus, RefreshCw, TrendingDown, TrendingUp } from 'lucide-react'

export type VerdictTone = 'tax' | 'over' | 'under' | 'neutral'

const VERDICT_STYLE: Record<VerdictTone, string> = {
  tax: 'bg-amber-400/15 text-amber-300 ring-amber-400/20',
  over: 'bg-red-500/15 text-red-300 ring-red-500/25',
  under: 'bg-green-500/15 text-green-300 ring-green-500/25',
  neutral: 'bg-white/10 text-slate-300 ring-white/10',
}

const VERDICT_ICON: Record<VerdictTone, typeof Landmark> = {
  tax: Landmark,
  over: TrendingUp,
  under: TrendingDown,
  neutral: Minus,
}

interface PriceHeroProps {
  brand: string
  /** Country picker + icon buttons, rendered at the top-right of the hero. */
  actions?: ReactNode
  /** Fuel selector — sits directly above the price it controls. */
  tabs?: ReactNode
  contextLabel: string
  currencySymbol: string
  price: string | null
  unit: string
  verdict?: { tone: VerdictTone; text: string } | null
  /** Secondary comparison line, e.g. "Pre-tax 251.03 · You pay 336.03". */
  compareLabel?: string
  updatedLabel: string
  onRefresh: () => void
  isRefreshing?: boolean
  staleLabel?: string | null
  emptyLabel?: string
}

export const PriceHero = ({
  brand, actions, tabs, contextLabel, currencySymbol, price, unit, verdict,
  compareLabel, updatedLabel, onRefresh, isRefreshing, staleLabel, emptyLabel,
}: PriceHeroProps) => {
  const VerdictIcon = verdict ? VERDICT_ICON[verdict.tone] : Minus

  return (
    <header className="relative bg-slate-950 text-white px-5 pt-safe-6 pb-7 rounded-b-3xl overflow-hidden">
      <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-red-600 via-red-500 to-red-600" />

      <div className="flex items-center justify-between gap-2">
        <p className="text-[15px] font-bold tracking-tight flex-shrink-0">{brand}</p>
        {actions && <div className="flex items-center gap-1.5">{actions}</div>}
      </div>

      {tabs && <div className="mt-4">{tabs}</div>}

      <div className="mt-5">
        <p className="text-[11px] uppercase tracking-widest text-slate-400">{contextLabel}</p>

        {price !== null ? (
          <div className="flex items-end gap-1.5 mt-1.5" dir="ltr">
            <span className="text-lg font-medium text-slate-400 mb-1.5">{currencySymbol}</span>
            <span className="text-[44px] leading-none font-bold tabular-nums">{price}</span>
            <span className="text-sm text-slate-400 mb-2">/{unit}</span>
          </div>
        ) : (
          <p className="text-lg font-semibold text-slate-300 mt-2">{emptyLabel}</p>
        )}

        {verdict && (
          <div className={`inline-flex items-center gap-1.5 mt-3 px-2.5 py-1.5 rounded-full ring-1 ${VERDICT_STYLE[verdict.tone]}`}>
            <VerdictIcon className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="text-xs font-medium">{verdict.text}</span>
          </div>
        )}

        {compareLabel && (
          <p className="text-[11px] text-slate-400 mt-2 tabular-nums">{compareLabel}</p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-3">
          <button
            onClick={onRefresh}
            className="flex items-center gap-1.5 text-[11px] text-slate-400 active:text-white transition-colors min-h-[24px]"
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            {updatedLabel}
          </button>
          {staleLabel && (
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-300">
              <AlertTriangle className="w-3 h-3 flex-shrink-0" />
              {staleLabel}
            </span>
          )}
        </div>
      </div>
    </header>
  )
}
