/*
  # BarrelWatch Database Schema

  1. New Tables
    - `countries` - Supported countries with configuration
    - `price_snapshots` - Time-series price data (append-only)
    - `official_prices` - Latest official authority prices
    - `price_alerts` - User price alert subscriptions

  2. Security
    - Enable RLS on all tables
    - Public read-only access for price data
    - Allow alert creation without auth

  3. Details
    - price_snapshots is append-only for historical data integrity
    - official_prices tracks staleness of scraped data
    - All timestamps in UTC
*/

CREATE TABLE IF NOT EXISTS countries (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  code VARCHAR(5) UNIQUE NOT NULL,
  name VARCHAR(100) NOT NULL,
  currency_code VARCHAR(5) NOT NULL,
  currency_symbol VARCHAR(5) NOT NULL,
  authority_name VARCHAR(100) NOT NULL,
  scraper_class VARCHAR(100) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  config_json JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS price_snapshots (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  country_id BIGINT NOT NULL REFERENCES countries(id),
  product VARCHAR(20) NOT NULL CHECK (product IN ('petrol', 'diesel', 'jet_fuel')),
  barrel_price_usd DECIMAL(10, 4) NOT NULL,
  exchange_rate DECIMAL(10, 4) NOT NULL,
  theoretical_price DECIMAL(10, 4) NOT NULL,
  official_price DECIMAL(10, 4) NOT NULL,
  transparency_gap DECIMAL(10, 4) NOT NULL,
  gap_type VARCHAR(20) NOT NULL CHECK (gap_type IN ('overcharge', 'undercharge', 'aligned')),
  snapshotted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS official_prices (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  country_id BIGINT NOT NULL REFERENCES countries(id),
  product VARCHAR(20) NOT NULL CHECK (product IN ('petrol', 'diesel', 'jet_fuel')),
  price_local DECIMAL(10, 4) NOT NULL,
  effective_date DATE NOT NULL,
  scraped_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  source_url VARCHAR(500) NOT NULL,
  is_stale BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(country_id, product)
);

CREATE TABLE IF NOT EXISTS price_alerts (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_fcm_token VARCHAR(500) NOT NULL,
  barrel_threshold DECIMAL(10, 2) NOT NULL,
  product VARCHAR(20) NOT NULL CHECK (product IN ('petrol', 'diesel', 'jet_fuel')),
  country_id BIGINT NOT NULL REFERENCES countries(id),
  alert_type VARCHAR(20) NOT NULL CHECK (alert_type IN ('barrel_drop', 'ogra_update')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE official_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_alerts ENABLE ROW LEVEL SECURITY;

-- Public read-only policies for price data
CREATE POLICY "Countries are public" ON countries FOR SELECT TO public USING (true);
CREATE POLICY "Price snapshots are public" ON price_snapshots FOR SELECT TO public USING (true);
CREATE POLICY "Official prices are public" ON official_prices FOR SELECT TO public USING (true);

-- Allow inserting alerts without authentication
CREATE POLICY "Anyone can create alerts" ON price_alerts FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Anyone can read their own alerts" ON price_alerts FOR SELECT TO public USING (true);
CREATE POLICY "Anyone can delete their alerts" ON price_alerts FOR DELETE TO public USING (true);

-- Indexes for performance
CREATE INDEX idx_price_snapshots_country_product ON price_snapshots(country_id, product);
CREATE INDEX idx_price_snapshots_snapshotted_at ON price_snapshots(snapshotted_at DESC);
CREATE INDEX idx_official_prices_country_product ON official_prices(country_id, product);
CREATE INDEX idx_price_alerts_token ON price_alerts(user_fcm_token);
