import { ChevronDown, ChevronUp, TrendingDown, TrendingUp } from 'lucide-react'
import { ReactNode } from 'react'

interface GapGaugeProps {
  theoretical: number
  official: number
  currencySymbol: string
  gapType: 'overcharge' | 'undercharge' | 'aligned'
  gapValue: number
  consumerImpact: string
  expanded: boolean
  onToggle: () => void
  children?: ReactNode
  labels?: { should: string; youPay: string; tapToExpand: string; hideBreakdown: string }
}

const DEFAULT_LABELS = { should: 'Should Cost', youPay: 'You Pay', tapToExpand: 'Tap to see full cost breakdown', hideBreakdown: 'Hide full cost breakdown' }

export const GapGauge = ({
  theoretical, official, currencySymbol, gapType, gapValue, consumerImpact, expanded, onToggle, children,
  labels = DEFAULT_LABELS,
}: GapGaugeProps) => {
  const isOver = gapType === 'overcharge'
  const isUnder = gapType === 'undercharge'
  const accent = isOver ? 'red' : isUnder ? 'green' : 'slate'

  const max = Math.max(theoretical, official) * 1.12 || 1
  const theoreticalPct = Math.min(100, (theoretical / max) * 100)
  const officialPct = Math.min(100, (official / max) * 100)
  const fillPct = Math.min(theoreticalPct, officialPct)
  const spanPct = Math.abs(theoreticalPct - officialPct)

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-soft overflow-hidden">
      <button onClick={onToggle} className="w-full text-left p-4 active:bg-slate-50 dark:active:bg-slate-700/50 transition-colors">
        <div className="flex items-start justify-between gap-3">
          <div className={`flex items-center gap-1.5 ${
            accent === 'red' ? 'text-red-600 dark:text-red-400' : accent === 'green' ? 'text-green-600 dark:text-green-400' : 'text-slate-500'
          }`}>
            {isOver ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            <p className="text-xs font-semibold uppercase tracking-wide">Transparency Gap</p>
          </div>
          {expanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>

        <p className={`text-2xl font-bold tabular-nums mt-1 ${
          accent === 'red' ? 'text-red-600 dark:text-red-400' : accent === 'green' ? 'text-green-600 dark:text-green-400' : 'text-slate-700 dark:text-slate-300'
        }`}>
          {gapValue > 0 ? '+' : ''}{gapValue.toFixed(2)} {currencySymbol}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{consumerImpact}</p>

        {/* Gauge track: theoretical vs official position */}
        <div className="relative mt-4 h-2 rounded-full bg-slate-100 dark:bg-slate-700">
          <div
            className={`absolute inset-y-0 rounded-full ${accent === 'red' ? 'bg-red-500/70' : accent === 'green' ? 'bg-green-500/70' : 'bg-slate-400'}`}
            style={{ left: `${fillPct}%`, width: `${Math.max(spanPct, 1)}%` }}
          />
          <div className="absolute inset-y-[-3px] w-0.5 bg-slate-900 dark:bg-white" style={{ left: `${theoreticalPct}%` }} />
        </div>
        <div className="flex justify-between text-[11px] text-slate-400 mt-1.5">
          <span>{labels.should}: {theoretical.toFixed(2)}</span>
          <span>{labels.youPay}: {official.toFixed(2)}</span>
        </div>

        <p className="text-[11px] text-slate-400 mt-2 flex items-center gap-1">
          {expanded ? labels.hideBreakdown : labels.tapToExpand}
        </p>
      </button>

      {expanded && <div className="border-t border-slate-100 dark:border-slate-700 p-4">{children}</div>}
    </div>
  )
}
