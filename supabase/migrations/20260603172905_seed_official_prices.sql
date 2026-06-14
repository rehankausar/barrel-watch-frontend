/*
  # Seed Initial Official Prices
  
  Insert realistic starting prices for all 5 countries and 3 products
*/

DO $$
DECLARE
  pk_id BIGINT;
  ae_id BIGINT;
  sa_id BIGINT;
  gb_id BIGINT;
  us_id BIGINT;
BEGIN
  SELECT id INTO pk_id FROM countries WHERE code = 'PK';
  SELECT id INTO ae_id FROM countries WHERE code = 'AE';
  SELECT id INTO sa_id FROM countries WHERE code = 'SA';
  SELECT id INTO gb_id FROM countries WHERE code = 'GB';
  SELECT id INTO us_id FROM countries WHERE code = 'US';

  INSERT INTO official_prices (country_id, product, price_local, effective_date, source_url)
  VALUES
    (pk_id, 'petrol', 278.50, CURRENT_DATE, 'https://ogra.org.pk'),
    (pk_id, 'diesel', 275.00, CURRENT_DATE, 'https://ogra.org.pk'),
    (pk_id, 'jet_fuel', 290.00, CURRENT_DATE, 'https://ogra.org.pk'),
    (ae_id, 'petrol', 2.85, CURRENT_DATE, 'https://adnoc.ae'),
    (ae_id, 'diesel', 2.95, CURRENT_DATE, 'https://adnoc.ae'),
    (ae_id, 'jet_fuel', 3.10, CURRENT_DATE, 'https://adnoc.ae'),
    (sa_id, 'petrol', 2.02, CURRENT_DATE, 'https://aramco.com'),
    (sa_id, 'diesel', 2.15, CURRENT_DATE, 'https://aramco.com'),
    (sa_id, 'jet_fuel', 2.35, CURRENT_DATE, 'https://aramco.com'),
    (gb_id, 'petrol', 1.58, CURRENT_DATE, 'https://rac.co.uk'),
    (gb_id, 'diesel', 1.72, CURRENT_DATE, 'https://rac.co.uk'),
    (gb_id, 'jet_fuel', 1.95, CURRENT_DATE, 'https://rac.co.uk'),
    (us_id, 'petrol', 3.25, CURRENT_DATE, 'https://eia.gov'),
    (us_id, 'diesel', 3.50, CURRENT_DATE, 'https://eia.gov'),
    (us_id, 'jet_fuel', 3.75, CURRENT_DATE, 'https://eia.gov')
  ON CONFLICT (country_id, product) DO UPDATE
  SET price_local = EXCLUDED.price_local, updated_at = now();
END $$;
