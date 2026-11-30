export type Product = 'petrol' | 'diesel' | 'jet_fuel' | 'kerosene' | 'lpg'

export interface Country {
  id: number
  code: string
  name: string
  currency_code: string
  currency_symbol: string
  authority_name: string
  scraper_class: string
  is_active: boolean
  config_json: {
    petroleum_levy: number
    gst_percent: number
    omc_margin: number
    dealer_margin: number
    gasoline_yield: number
    diesel_yield: number
    jet_fuel_yield: number
    refining_margin: number
    import_shipping: number
    port_storage: number
    distribution: number
  }
}

export interface PriceSnapshot {
  id: number
  country_id: number
  product: Product
  barrel_price_usd: number
  exchange_rate: number
  theoretical_price: number
  official_price: number
  transparency_gap: number
  gap_type: 'overcharge' | 'undercharge' | 'aligned' | 'tax_burden'
  snapshotted_at: string
}

export interface OfficialPrice {
  id: number
  country_id: number
  product: Product
  price_local: number
  effective_date: string
  scraped_at: string
  source_url: string
  is_stale: boolean
}

export interface PriceAlert {
  id: number
  user_fcm_token: string
  barrel_threshold: number
  product: Product
  country_id: number
  alert_type: 'barrel_drop' | 'ogra_update'
  created_at: string
}

export interface LiveData {
  wti_price: number
  brent_price: number
  exchange_rate: number
  updated_at: string
}

export interface PriceBreakdown {
  crude_cost: number
  refining_margin: number
  import_shipping: number
  port_storage: number
  distribution: number
  petroleum_levy: number
  gst: number
  omc_margin: number
  dealer_margin: number
  total: number
}
