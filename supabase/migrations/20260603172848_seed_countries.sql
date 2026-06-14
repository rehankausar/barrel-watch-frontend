/*
  # Seed Countries and Initial Configuration

  1. Insert all 5 supported countries with their configurations
  2. Insert realistic starting official prices for all countries and products
*/

INSERT INTO countries (code, name, currency_code, currency_symbol, authority_name, scraper_class, config_json)
VALUES
  (
    'PK',
    'Pakistan',
    'PKR',
    'Rs.',
    'OGRA',
    'OgraScraper',
    '{
      "petroleum_levy": 60,
      "gst_percent": 18,
      "omc_margin": 8,
      "dealer_margin": 6,
      "gasoline_yield": 0.46,
      "diesel_yield": 0.28,
      "jet_fuel_yield": 0.10,
      "refining_margin": 2.5,
      "import_shipping": 1.5,
      "port_storage": 1,
      "distribution": 2.5
    }'::jsonb
  ),
  (
    'AE',
    'United Arab Emirates',
    'AED',
    'د.إ',
    'ADNOC',
    'UAEScraper',
    '{
      "petroleum_levy": 0,
      "gst_percent": 5,
      "omc_margin": 0.3,
      "dealer_margin": 0.2,
      "gasoline_yield": 0.46,
      "diesel_yield": 0.28,
      "jet_fuel_yield": 0.10,
      "refining_margin": 1.5,
      "import_shipping": 0,
      "port_storage": 0,
      "distribution": 1
    }'::jsonb
  ),
  (
    'SA',
    'Saudi Arabia',
    'SAR',
    '﷼',
    'Aramco',
    'KSAScraper',
    '{
      "petroleum_levy": 0,
      "gst_percent": 15,
      "omc_margin": 0.4,
      "dealer_margin": 0.25,
      "gasoline_yield": 0.46,
      "diesel_yield": 0.28,
      "jet_fuel_yield": 0.10,
      "refining_margin": 1.5,
      "import_shipping": 0,
      "port_storage": 0,
      "distribution": 1
    }'::jsonb
  ),
  (
    'GB',
    'United Kingdom',
    'GBP',
    '£',
    'BEIS',
    'UKScraper',
    '{
      "petroleum_levy": 0,
      "gst_percent": 20,
      "omc_margin": 3,
      "dealer_margin": 4,
      "gasoline_yield": 0.46,
      "diesel_yield": 0.28,
      "jet_fuel_yield": 0.10,
      "refining_margin": 3,
      "import_shipping": 1,
      "port_storage": 0.5,
      "distribution": 2
    }'::jsonb
  ),
  (
    'US',
    'United States',
    'USD',
    '$',
    'EIA',
    'USScraper',
    '{
      "petroleum_levy": 0,
      "gst_percent": 0,
      "omc_margin": 4,
      "dealer_margin": 5,
      "gasoline_yield": 0.46,
      "diesel_yield": 0.28,
      "jet_fuel_yield": 0.10,
      "refining_margin": 2,
      "import_shipping": 0.5,
      "port_storage": 0.5,
      "distribution": 1.5
    }'::jsonb
  )
ON CONFLICT (code) DO NOTHING;
