import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

// ── Types ──────────────────────────────────────────────────────────────────

export interface Country {
  id: number
  code: string
  name: string
  currency_code: string
  currency_symbol: string
  authority_name: string
  scraper_class: string
  is_active: boolean
  config_json: CountryConfig
  created_at: string
  updated_at: string
}

export interface CountryConfig {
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

export interface DashboardResponse {
  country: {
    code: string
    name: string
    currency_code: string
    currency_symbol: string
    authority_name: string
  }
  live_data: {
    wti_price: number
    brent_price: number
    exchange_rate: number
    updated_at: string
    /** Trading day the crude/FX figures belong to — not the ingestion time. */
    data_date?: string
    data_available?: boolean
  }
  prices: {
    [product: string]: {
      theoretical_price: number
      official_price: number
      // Actual last-synced retail price — always present, even when
      // official_price above is showing OGRA's own declared figure instead
      // (PK petrol/diesel with a live daily buildup; see gap_type below).
      // Compare the two to see if retail has lagged OGRA's latest figure.
      retail_price?: number
      transparency_gap: number
      // 'tax_burden' (PK petrol/diesel, when OGRA's own live daily cost
      // buildup is available): transparency_gap is the tax amount baked
      // into official_price, not an over/undercharge verdict — theoretical_price
      // here is OGRA's own pre-tax figure, not an independent estimate.
      gap_type: 'overcharge' | 'undercharge' | 'aligned' | 'tax_burden'
      consumer_impact: string
      // YYYY-MM-DD the shown price took effect — what users mean by "updated".
      effective_date?: string | null
      // When the backend last fetched it (pipeline freshness, not a price date).
      official_updated: string | null
      is_stale: boolean
      // Monthly product (LPG) still on last month's rate because this
      // month's hasn't been announced (Dec 2026: OGRA notifies only the
      // producer price; PSO/SSGC haven't published a consumer price yet).
      awaiting_new_rate?: boolean
    }
  }
}

export interface BreakdownLayer {
  crude_cost: number;             crude_cost_pct: number
  refining_margin: number;        refining_margin_pct: number
  import_shipping: number;        import_shipping_pct: number
  port_storage: number;           port_storage_pct: number
  distribution: number;           distribution_pct: number
  ifem: number;                   ifem_pct: number
  customs_duty: number;           customs_duty_pct: number
  climate_support_levy: number;   climate_support_levy_pct: number
  petroleum_levy: number;         petroleum_levy_pct: number
  gst: number;                    gst_pct: number
  omc_margin: number;             omc_margin_pct: number
  dealer_margin: number;          dealer_margin_pct: number
  total: number
  // Present only when calculation_method === 'ogra_declared_buildup' — OGRA's
  // own "price before Petroleum Levy, Climate Support Levy & Sales Tax" row.
  total_before_tax?: number
  // 'ogra_declared_buildup' (PK petrol/diesel, when a live OGRA daily cost
  // buildup exists for today) vs 'independent_estimate' (crack_ratio × WTI,
  // used everywhere else, or as the fallback when no live buildup exists).
  calculation_method?: 'ogra_declared_buildup' | 'independent_estimate'
  // Present with a live buildup: every component exactly as the regulator
  // published it, each carrying the document it was read from.
  regulatory_components?: Record<string, {
    label: string
    amount: number
    unit?: string
    effective_date?: string
    source_url?: string
    document_type?: string
  }>
}

export interface BreakdownResponse {
  country_code: string
  currency_symbol: string
  product: string
  wti_price: number
  exchange_rate: number
  breakdown: BreakdownLayer
  split: {
    market_cost:      { amount: number; percent: number }
    government_taxes: { amount: number; percent: number }
    margins:          { amount: number; percent: number }
  }
  official_price: number | null
  retail_price?: number | null
  gap: { gap: number; type: string; theoretical: number; official: number; consumer_impact: string } | null
}

export interface SimulatorResponse {
  country_code: string
  currency_symbol: string
  current_wti: number
  current_exchange_rate: number
  config: CountryConfig
  current_prices: {
    [product: string]: { theoretical: number; official: number | null }
  }
  barrel_range: { min: number; max: number }
}

export interface HistoryPoint {
  date: string
  barrel_price_usd: number
  exchange_rate: number
  theoretical_price: number
  official_price: number
  transparency_gap: number
  gap_type: string
  is_asymmetric: boolean
}

export interface CompareCountry {
  country_code: string
  country_name: string
  authority_name: string
  currency_code: string
  currency_symbol: string
  pump_price_local: number
  pump_price_usd: number | null
  theoretical_price: number
  tax_burden_pct: number
  levy_per_liter: number
  gst_pct: number
  is_official: boolean
}

export interface SimulatorCalculateResponse {
  country_code: string
  currency_symbol: string
  barrel_price: number
  exchange_rate: number
  results: {
    petrol:   { breakdown: BreakdownLayer; total: number }
    diesel:   { breakdown: BreakdownLayer; total: number }
    jet_fuel: { breakdown: BreakdownLayer; total: number }
  }
}

// ── API calls ──────────────────────────────────────────────────────────────

export const apiService = {
  // Countries
  async getCountries(): Promise<Country[]> {
    const { data } = await api.get('/countries')
    return data.countries
  },

  // Dashboard (FR-01 to FR-07)
  async getDashboard(countryCode: string): Promise<DashboardResponse> {
    const { data } = await api.get(`/dashboard/${countryCode}`)
    return data
  },

  // Breakdown (FR-08 to FR-13)
  async getBreakdown(countryCode: string, product: string): Promise<BreakdownResponse> {
    const { data } = await api.get(`/breakdown/${countryCode}/${product}`)
    return data
  },

  // Simulator constants (FR-14 to FR-18)
  async getSimulator(countryCode: string): Promise<SimulatorResponse> {
    const { data } = await api.get(`/simulator/${countryCode}`)
    return data
  },

  // History (FR-19 to FR-23)
  async getHistory(countryCode: string, product: string, range: string): Promise<{ data: HistoryPoint[]; currency_symbol: string }> {
    const { data } = await api.get(`/history/${countryCode}/${product}`, { params: { range } })
    return data
  },

  // Compare (FR-24 to FR-27)
  async getCompare(countries: string[], product = 'petrol'): Promise<{ countries: CompareCountry[]; wti_price: number }> {
    const { data } = await api.get('/compare', { params: { countries: countries.join(','), product } })
    return data
  },

  // Products for a country
  async getProducts(countryCode: string): Promise<string[]> {
    const { data } = await api.get(`/products/${countryCode}`)
    return data.products
  },

  // Alerts (FR-28 to FR-31)
  async createAlert(payload: {
    fcm_token: string
    barrel_threshold: number
    product: string
    country_code: string
    alert_type?: string
    locale?: string
  }): Promise<{ alert: object; delete_token: string }> {
    const { data } = await api.post('/alerts', payload)
    return { alert: data.alert, delete_token: data.delete_token }
  },

  /** Switch the language this alert's pushes are written in. */
  async updateAlertLocale(id: number, deleteToken: string, locale: string): Promise<void> {
    await api.patch(`/alerts/${id}`, { delete_token: deleteToken, locale })
  },

  async deleteAlert(id: number, deleteToken: string): Promise<void> {
    await api.delete(`/alerts/${id}`, { data: { delete_token: deleteToken } })
  },

  // Health
  async getHealth() {
    const { data } = await api.get('/health')
    return data
  },

  // Simulator on-demand calculation (FR-14 to FR-18)
  async calculateSimulator(
    countryCode: string,
    barrelPrice: number,
    exchangeRate: number
  ): Promise<SimulatorCalculateResponse> {
    const { data } = await api.post(`/simulator/${countryCode}/calculate`, {
      barrel_price: barrelPrice,
      exchange_rate: exchangeRate,
    })
    return data
  },
}
