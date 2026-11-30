import { useTranslation } from 'react-i18next'
import { Globe } from 'lucide-react'

interface MarketStripProps {
  wtiPrice: number
  brentPrice: number
  exchangeRate: number
  currencyCode: string
  asOfLabel: string
}

/** The three world-market inputs every figure on this page is derived from. */
export const MarketStrip = ({ wtiPrice, brentPrice, exchangeRate, currencyCode, asOfLabel }: MarketStripProps) => {
  const { t } = useTranslation()

  const cells = [
    { label: t('market.wti'), value: `$${wtiPrice.toFixed(2)}` },
    { label: t('market.brent'), value: `$${brentPrice.toFixed(2)}` },
    { label: t('market.fx', { currency: currencyCode }), value: exchangeRate.toFixed(2) },
  ]

  return (
    <section className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        <Globe className="w-3.5 h-3.5" />
        {t('market.title')}
      </p>
      <div className="grid grid-cols-3 gap-2 mt-3">
        {cells.map((cell) => (
          <div key={cell.label}>
            <p className="text-[11px] text-slate-400 truncate">{cell.label}</p>
            <p dir="ltr" className="text-base font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">{cell.value}</p>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-slate-400 mt-2.5">{asOfLabel}</p>
    </section>
  )
}
