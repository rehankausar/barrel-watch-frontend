interface ShareCardLabels {
  youPay: string
  shouldCost: string
  worldMarket: string
  asOf: string
  tagline: string
  appName: string
}

interface ShareCardProps {
  countryName: string
  productLabel: string
  currencySymbol: string
  currencyCode: string
  officialPrice: number
  theoreticalPrice: number
  gapType: 'overcharge' | 'undercharge' | 'aligned'
  consumerImpact: string
  wtiPrice: number
  brentPrice: number
  exchangeRate: number
  updatedAtLabel: string
  isRTL: boolean
  labels: ShareCardLabels
}

const GAP_TONE = {
  overcharge: { text: 'text-red-500', border: 'border-red-500', bg: 'bg-red-500/10' },
  undercharge: { text: 'text-green-500', border: 'border-green-500', bg: 'bg-green-500/10' },
  aligned: { text: 'text-slate-300', border: 'border-slate-500', bg: 'bg-slate-500/10' },
} as const

/**
 * Fixed-size (360x640 CSS px -> 1080x1920 PNG at scale:3), self-contained
 * card for WhatsApp Status / Instagram Story sharing. No hooks, no `dark:`
 * variants — always renders the same regardless of device theme, so it can
 * later be mounted server-side (Phase 2) without changes.
 */
export const ShareCard = ({
  countryName, productLabel, currencySymbol, currencyCode, officialPrice, theoreticalPrice,
  gapType, consumerImpact, wtiPrice, brentPrice, exchangeRate, updatedAtLabel,
  isRTL, labels,
}: ShareCardProps) => {
  const tone = GAP_TONE[gapType]

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="w-[360px] h-[640px] bg-slate-950 text-white flex flex-col overflow-hidden"
    >
      {/* Header band */}
      <div className="relative px-5 pt-6 pb-5">
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-red-600 via-red-500 to-red-600" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-lg font-bold">{countryName}</p>
            <p className="text-slate-400 text-sm mt-0.5">{productLabel}</p>
          </div>
          <p className="text-red-500 font-bold text-sm tracking-wide">{labels.appName}</p>
        </div>
      </div>

      <div className="flex-1 px-5 py-6 flex flex-col gap-5">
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
      </div>

      {/* Footer band */}
      <div className="px-5 pt-4 pb-6 border-t border-white/10">
        <p className="text-[11px] text-slate-500">
          USD/{currencyCode} {exchangeRate.toFixed(2)} · {labels.asOf} {updatedAtLabel}
        </p>
        <p className="text-[11px] text-slate-400 mt-1">{labels.tagline}</p>
      </div>
    </div>
  )
}
