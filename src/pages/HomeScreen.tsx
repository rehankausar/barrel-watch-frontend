import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, Clock, Globe, Share2, Wallet, Scale } from 'lucide-react'
import { useAppStore } from '../hooks/useAppStore'
import { useDashboard, useProducts, useBreakdown } from '../hooks/useQueries'
import { useShareImage } from '../hooks/useShareImage'
import { Product } from '../types'
import { ScreenHeader } from '../components/ui/ScreenHeader'
import { StatCard } from '../components/ui/StatCard'
import { GapGauge } from '../components/ui/GapGauge'
import { CostLayers } from '../components/ui/CostLayers'
import { ProductToggle } from '../components/ui/ProductToggle'
import { LoadingState } from '../components/ui/LoadingState'
import { ErrorState } from '../components/ui/ErrorState'
import { TaxImpact } from '../components/ui/TaxImpact'
import { ShareCard } from '../components/share/ShareCard'

export const HomeScreen = () => {
  const { t } = useTranslation()
  const { currentCountry, selectedProduct, setSelectedProduct, language } = useAppStore()
  const { data: dashboard, isLoading, isError, refetch, dataUpdatedAt } = useDashboard(currentCountry?.code ?? null)
  const { data: products = ['petrol', 'diesel'] as Product[] } = useProducts(currentCountry?.code ?? null)
  const [gaugeExpanded, setGaugeExpanded] = useState(false)
  const { data: breakdownData } = useBreakdown(currentCountry?.code ?? null, selectedProduct)
  const { shareImage } = useShareImage()
  const shareCardRef = useRef<HTMLDivElement>(null)
  const isRTL = language === 'ur'

  if (isLoading || !currentCountry) {
    return <LoadingState />
  }

  if (isError || !dashboard) {
    return (
      <ErrorState
        title={t('home.data_unavailable')}
        extra={isRTL ? <p className="text-slate-700 dark:text-slate-300 font-medium mt-1">قیمتوں کا ڈیٹا عارضی طور پر دستیاب نہیں</p> : undefined}
        detail={t('home.data_unavailable_detail')}
        retryLabel={t('common.retry')}
        onRetry={() => void refetch()}
        isRTL={isRTL}
      />
    )
  }

  const price = dashboard.prices[selectedProduct]
  const live = dashboard.live_data
  const lastUpdated = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString() : '—'
  const payingTone = price?.gap_type === 'overcharge' ? 'danger' : price?.gap_type === 'undercharge' ? 'success' : 'default'

  const handleShare = () => shareImage({
    element: shareCardRef.current,
    filename: 'barrelwatch-price-card.png',
    title: t('share.share_title'),
    backgroundColor: '#020617',
  })

  return (
    <div className={`pb-24 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <ScreenHeader
        title={t('home.title')}
        subtitle={t('home.subtitle')}
        right={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <Clock className="w-3 h-3" />
              <span>{lastUpdated}</span>
            </div>
            {price && (
              <button
                onClick={handleShare}
                aria-label={t('share.share_title')}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <Share2 className="w-5 h-5" />
              </button>
            )}
          </div>
        }
      />

      {price?.is_stale && (
        <div className="bg-yellow-50 dark:bg-yellow-950 border-l-4 border-yellow-500 p-3 mx-4 mt-4 rounded-r-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-yellow-600 flex-shrink-0" />
          <p className="text-yellow-800 dark:text-yellow-200 text-sm">Official price data may be outdated (&gt;48h)</p>
        </div>
      )}

      <div className="p-4 space-y-4">
        {/* Hero: World price vs what you pay vs what it should cost */}
        {price && (
          <div className="grid grid-cols-3 gap-2.5">
            <StatCard
              label={t('home.world_market')}
              icon={<Globe className="w-3.5 h-3.5" />}
              value={`$${live.wti_price.toFixed(2)}`}
              sub={`Brent $${live.brent_price.toFixed(2)}`}
            />
            <StatCard
              label={t('home.youre_paying')}
              icon={<Wallet className="w-3.5 h-3.5" />}
              value={price.official_price.toFixed(2)}
              sub={`${currentCountry.currency_symbol}/L`}
              tone={payingTone}
            />
            <StatCard
              label={t('home.should_cost')}
              icon={<Scale className="w-3.5 h-3.5" />}
              value={price.theoretical_price.toFixed(2)}
              sub={`${currentCountry.currency_symbol}/L`}
            />
          </div>
        )}

        <p className="text-xs text-slate-400 text-center">
          USD/{currentCountry.currency_code} exchange rate: {live.exchange_rate.toFixed(2)}
        </p>

        {/* Transparency gap — tap to reveal the full cost breakdown inline */}
        {price && (
          <GapGauge
            theoretical={price.theoretical_price}
            official={price.official_price}
            currencySymbol={currentCountry.currency_symbol}
            gapType={price.gap_type}
            gapValue={price.transparency_gap}
            consumerImpact={price.consumer_impact}
            expanded={gaugeExpanded}
            onToggle={() => setGaugeExpanded((v) => !v)}
            labels={{
              should: t('home.should_cost'),
              youPay: t('home.youre_paying'),
              tapToExpand: t('home.tap_to_see_breakdown'),
              hideBreakdown: t('home.hide_breakdown'),
            }}
          >
            {breakdownData ? (
              <CostLayers breakdown={breakdownData.breakdown} currencySymbol={currentCountry.currency_symbol} variant="compact" />
            ) : (
              <div className="flex justify-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-600" />
              </div>
            )}
          </GapGauge>
        )}

        {/* Government take: how much of the pump price is tax, and what you'd pay without it */}
        {price && breakdownData && (
          <TaxImpact
            breakdown={breakdownData.breakdown}
            split={breakdownData.split}
            officialPrice={price.official_price}
            currencySymbol={currentCountry.currency_symbol}
          />
        )}

        {/* Product selector — dynamic per country */}
        <div>
          <p className="text-slate-500 dark:text-slate-400 text-xs font-medium mb-2">{t('home.select_fuel_type')}</p>
          <ProductToggle products={products} selected={selectedProduct} onChange={setSelectedProduct} />
        </div>
      </div>

      {/* Off-viewport, always mounted so the ref is capture-ready the instant Share is tapped */}
      {price && (
        <div className="fixed top-0 -left-[9999px]" aria-hidden="true">
          <div ref={shareCardRef}>
            <ShareCard
              countryName={currentCountry.name}
              productLabel={t(`home.${selectedProduct}`)}
              currencySymbol={currentCountry.currency_symbol}
              currencyCode={currentCountry.currency_code}
              officialPrice={price.official_price}
              theoreticalPrice={price.theoretical_price}
              gapType={price.gap_type}
              consumerImpact={price.consumer_impact}
              wtiPrice={live.wti_price}
              brentPrice={live.brent_price}
              exchangeRate={live.exchange_rate}
              updatedAtLabel={lastUpdated}
              isRTL={isRTL}
              labels={{
                youPay: t('share.you_pay'),
                shouldCost: t('share.should_cost'),
                worldMarket: t('share.world_market'),
                asOf: t('share.as_of'),
                tagline: t('share.tagline'),
                appName: 'BarrelWatch',
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
