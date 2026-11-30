import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Share2 } from 'lucide-react'
import { useAppStore } from '../hooks/useAppStore'
import { isRtlLanguage } from '../i18n/languages'
import { useDashboard, useProducts, useBreakdown, useCountries } from '../hooks/useQueries'
import { useShareImage } from '../hooks/useShareImage'
import { Product } from '../types'
import { productUnit } from '../utils/product'
import { formatDate, formatUpdated } from '../utils/time'
import { PriceHero, VerdictTone } from '../components/ui/PriceHero'
import { CountrySelect } from '../components/ui/CountrySelect'
import { NotifyButton } from '../components/ui/NotifyButton'
import { ProductToggle } from '../components/ui/ProductToggle'
import { CostLayers } from '../components/ui/CostLayers'
import { TaxImpact } from '../components/ui/TaxImpact'
import { MarketStrip } from '../components/ui/MarketStrip'
import { AppFooter } from '../components/ui/AppFooter'
import { LoadingState } from '../components/ui/LoadingState'
import { ErrorState } from '../components/ui/ErrorState'
import { ShareCard } from '../components/share/ShareCard'

// Stable identity so the product-availability effect below doesn't re-run on
// every render while the real list is still loading.
const DEFAULT_PRODUCTS: Product[] = ['petrol', 'diesel']

const VERDICT_TONE: Record<string, VerdictTone> = {
  tax_burden: 'tax',
  overcharge: 'over',
  undercharge: 'under',
  aligned: 'neutral',
}

export const HomeScreen = () => {
  const { t } = useTranslation()
  const { currentCountry, setCurrentCountry, selectedProduct, setSelectedProduct, language } = useAppStore()
  const { data: countries = [] } = useCountries()
  const { data: dashboard, isLoading, isError, refetch, isFetching } = useDashboard(currentCountry?.code ?? null)
  const { data: products = DEFAULT_PRODUCTS } = useProducts(currentCountry?.code ?? null)
  const productAvailable = products.includes(selectedProduct)
  const { data: breakdownData } = useBreakdown(currentCountry?.code ?? null, selectedProduct, productAvailable)
  const { shareImage } = useShareImage()
  const shareCardRef = useRef<HTMLDivElement>(null)
  const isRTL = isRtlLanguage(language)

  // Countries sell different fuels — switching to one that doesn't sell the
  // selected product must land on something real, not an empty screen.
  useEffect(() => {
    if (products.length > 0 && !productAvailable) {
      setSelectedProduct(products[0])
    }
  }, [products, productAvailable, setSelectedProduct])

  if (isLoading || !currentCountry) {
    return <LoadingState />
  }

  if (isError || !dashboard) {
    return (
      <ErrorState
        title={t('home.data_unavailable')}
        detail={t('home.data_unavailable_detail')}
        retryLabel={t('common.retry')}
        onRetry={() => void refetch()}
        isRTL={isRTL}
      />
    )
  }

  const price = dashboard.prices[selectedProduct]
  const live = dashboard.live_data
  const unit = productUnit(selectedProduct)
  const currency = currentCountry.currency_symbol
  const productName = t(`home.${selectedProduct}`)

  // The headline verdict, built from the numbers rather than the API's English
  // prose, so it reads correctly in Urdu too.
  const verdict = price
    ? (() => {
        const tone = VERDICT_TONE[price.gap_type] ?? 'neutral'
        const amount = `${Math.abs(price.transparency_gap).toFixed(2)} ${currency}`
        const pct = price.official_price > 0
          ? ((Math.abs(price.transparency_gap) / price.official_price) * 100).toFixed(1)
          : '0'
        if (tone === 'tax') return { tone, text: t('home.verdict_tax', { amount, unit, pct }) }
        if (tone === 'over') return { tone, text: t('home.verdict_over', { amount, unit }) }
        if (tone === 'under') return { tone, text: t('home.verdict_under', { amount, unit }) }
        return { tone, text: t('home.verdict_aligned') }
      })()
    : null

  const compareLabel = price
    ? `${price.gap_type === 'tax_burden' ? t('home.pre_tax') : t('home.should_cost')} ${price.theoretical_price.toFixed(2)} · ${t('home.youre_paying')} ${price.official_price.toFixed(2)}`
    : undefined

  // Any regulatory component carries the document it was published in — use it
  // to credit (and link) the actual source under the page.
  const regulatory = breakdownData?.breakdown.regulatory_components
  const sourceEntry = regulatory ? Object.values(regulatory).find((c) => c.source_url) : undefined

  const handleShare = () => shareImage({
    element: shareCardRef.current,
    filename: 'barrelwatch-price-card.png',
    title: t('share.share_title'),
    backgroundColor: '#020617',
  })

  return (
    <div className={isRTL ? 'rtl' : 'ltr'} dir={isRTL ? 'rtl' : 'ltr'}>
      <PriceHero
        brand="BarrelWatch"
        actions={
          <>
            <CountrySelect
              countries={countries}
              selected={currentCountry}
              onChange={setCurrentCountry}
              label={t('settings.select_country')}
            />
            <NotifyButton
              countryCode={currentCountry.code}
              product={selectedProduct}
              barrelPrice={live.wti_price}
            />
            {price && (
              <button
                onClick={handleShare}
                aria-label={t('share.share_title')}
                className="w-9 h-9 rounded-full bg-white/10 text-slate-200 active:bg-white/20 flex items-center justify-center transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
            )}
          </>
        }
        tabs={
          <ProductToggle
            products={products}
            selected={selectedProduct}
            onChange={setSelectedProduct}
            variant="dark"
          />
        }
        contextLabel={`${productName} · ${t('home.pump_price_today')}`}
        currencySymbol={currency}
        price={price ? price.official_price.toFixed(2) : null}
        unit={unit}
        verdict={verdict}
        compareLabel={compareLabel}
        updatedLabel={
          // "In effect since 28 Nov" — a scrape timestamp ("16 minutes ago")
          // read as if a month-old LPG rate had just changed.
          price?.effective_date
            ? t('home.effective_since', { date: formatDate(`${price.effective_date}T00:00:00`, language) })
            : t('home.updated', { time: formatUpdated(price?.official_updated ?? live.updated_at, language) })
        }
        onRefresh={() => void refetch()}
        isRefreshing={isFetching}
        staleLabel={
          price?.awaiting_new_rate
            ? t('home.awaiting_new_rate')
            : price?.is_stale
              ? t('home.stale_warning')
              : null
        }
        emptyLabel={t('home.no_price', { product: productName })}
      />

      <main className="p-4 space-y-3">
        {!price ? (
          <p className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft text-sm text-slate-500 dark:text-slate-400">
            {t('home.no_price_detail')}
          </p>
        ) : breakdownData ? (
          <TaxImpact
            breakdown={breakdownData.breakdown}
            split={breakdownData.split}
            officialPrice={price.official_price}
            currencySymbol={currency}
            unit={unit}
          >
            <CostLayers breakdown={breakdownData.breakdown} currencySymbol={currency} variant="compact" />
          </TaxImpact>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-soft animate-pulse space-y-3">
            <div className="h-3 w-1/3 rounded bg-slate-100 dark:bg-slate-700" />
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-700" />
            <div className="h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-700" />
            <div className="h-3 w-1/2 rounded bg-slate-100 dark:bg-slate-700" />
          </div>
        )}

        <MarketStrip
          wtiPrice={live.wti_price}
          brentPrice={live.brent_price}
          exchangeRate={live.exchange_rate}
          currencyCode={currentCountry.currency_code}
          asOfLabel={t('market.as_of', { date: formatDate(live.data_date ?? live.updated_at, language) })}
        />
      </main>

      <AppFooter
        authorityName={dashboard.country.authority_name}
        sourceUrl={sourceEntry?.source_url}
        sourceDate={sourceEntry?.effective_date ? formatDate(sourceEntry.effective_date, language) : null}
      />

      {/* Off-viewport, always mounted so the ref is capture-ready the instant Share is tapped */}
      {price && (
        <div className="fixed top-0 -left-[9999px]" aria-hidden="true">
          <div ref={shareCardRef}>
            <ShareCard
              countryName={currentCountry.name}
              productLabel={productName}
              currencySymbol={currency}
              currencyCode={currentCountry.currency_code}
              officialPrice={price.official_price}
              theoreticalPrice={price.theoretical_price}
              gapType={price.gap_type}
              consumerImpact={verdict?.text ?? price.consumer_impact}
              wtiPrice={live.wti_price}
              brentPrice={live.brent_price}
              exchangeRate={live.exchange_rate}
              updatedAtLabel={formatDate(price.official_updated ?? live.updated_at, language)}
              isRTL={isRTL}
              breakdown={breakdownData?.breakdown}
              breakdownLabels={{
                crude_cost: t('breakdown.crude_cost'),
                refining_margin: t('breakdown.refining_margin'),
                import_shipping: t('breakdown.import_shipping'),
                port_storage: t('breakdown.port_storage'),
                distribution: t('breakdown.distribution'),
                ifem: t('breakdown.ifem'),
                customs_duty: t('breakdown.customs_duty'),
                climate_support_levy: t('breakdown.climate_support_levy'),
                petroleum_levy: t('breakdown.petroleum_levy'),
                gst: t('breakdown.gst'),
                omc_margin: t('breakdown.omc_margin'),
                dealer_margin: t('breakdown.dealer_margin'),
              }}
              labels={{
                youPay: t('share.you_pay'),
                // Same distinction the hero makes: with a live regulator buildup
                // the comparison figure is the pre-tax price, not an estimate.
                shouldCost: price.gap_type === 'tax_burden' ? t('home.pre_tax') : t('share.should_cost'),
                worldMarket: t('share.world_market'),
                asOf: t('share.as_of'),
                tagline: t('share.tagline'),
                appName: 'BarrelWatch',
                breakdownTitle: t('share.breakdown_title'),
                total: t('share.total'),
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
