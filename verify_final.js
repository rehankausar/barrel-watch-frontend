const { chromium } = require('playwright');
const MOCK = {
  countries: { countries: [
    { id:1, code:'PK', name:'Pakistan', currency_code:'PKR', currency_symbol:'Rs.',
      authority_name:'OGRA', scraper_class:'OgraScraper', is_active:true,
      config_json:{ omc_margin:8,gst_percent:18,diesel_yield:0.28,distribution:2.5,
        port_storage:1,dealer_margin:6,gasoline_yield:0.46,jet_fuel_yield:0.1,
        petroleum_levy:60,import_shipping:1.5,refining_margin:2.5 },
      created_at:'2026-06-03T21:27:00Z', updated_at:'2026-06-03T21:27:00Z' }
  ]},
  dashboard: { country:{code:'PK',name:'Pakistan',currency_code:'PKR',currency_symbol:'Rs.',authority_name:'OGRA'},
    live_data:{ wti_price:72.45, brent_price:75.12, exchange_rate:278.50, updated_at:'2026-06-04T02:30:00Z' },
    prices:{
      petrol:{ theoretical_price:241.30, official_price:265.50, transparency_gap:24.20,
        gap_type:'overcharge', consumer_impact:'Consumer overcharged by Rs. 24.20/liter',
        official_updated:'2026-05-16T00:00:00Z', is_stale:false }
    }
  },
  breakdown: { country_code:'PK', currency_symbol:'Rs.', product:'petrol',
    wti_price:72.45, exchange_rate:278.50,
    breakdown:{ crude_cost:44.21,crude_cost_pct:18.3,refining_margin:6.96,refining_margin_pct:2.9,
      import_shipping:4.18,import_shipping_pct:1.7,port_storage:2.79,port_storage_pct:1.2,
      distribution:6.96,distribution_pct:2.9,petroleum_levy:60.00,petroleum_levy_pct:24.9,
      gst:22.58,gst_pct:9.4,omc_margin:10.14,omc_margin_pct:4.2,dealer_margin:7.60,dealer_margin_pct:3.2,
      total:241.30 },
    split:{ market_cost:{amount:65.10,percent:27.0}, government_taxes:{amount:82.58,percent:34.2}, margins:{amount:17.74,percent:7.4} },
    official_price:265.50,
    gap:{ gap:24.20, type:'overcharge', theoretical:241.30, official:265.50, consumer_impact:'Consumer overcharged by Rs. 24.20/liter' }
  },
  simulator: { country_code:'PK', currency_symbol:'Rs.', current_wti:72.45,
    current_exchange_rate:278.50, config:{ omc_margin:8,gst_percent:18,diesel_yield:0.28,
      distribution:2.5,port_storage:1,dealer_margin:6,gasoline_yield:0.46,jet_fuel_yield:0.1,
      petroleum_levy:60,import_shipping:1.5,refining_margin:2.5 },
    current_prices:{ petrol:{theoretical:241.30,official:265.50} },
    barrel_range:{min:30,max:150}
  },
};
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/v1/**', async (route) => {
    const url = route.request().url();
    if (url.includes('/countries')) return route.fulfill({ json: MOCK.countries });
    if (url.includes('/dashboard/')) return route.fulfill({ json: MOCK.dashboard });
    if (url.includes('/breakdown/')) return route.fulfill({ json: MOCK.breakdown });
    if (url.includes('/simulator/')) return route.fulfill({ json: MOCK.simulator });
    if (url.includes('/history/')) return route.fulfill({ json: { currency_symbol:'Rs.',data:[] } });
    if (url.includes('/compare')) return route.fulfill({ json: { wti_price:72.45,countries:[] } });
    if (url.includes('/products/')) return route.fulfill({ json: { products:['petrol','diesel','jet_fuel'] } });
    route.continue();
  });

  // Home — check nav labels
  await page.goto('http://localhost:5179/');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: '/tmp/fix_home.png', fullPage: false });

  // Simulator — check price
  await page.goto('http://localhost:5179/simulator');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: '/tmp/fix_sim.png', fullPage: true });

  // Breakdown — check pie chart
  await page.goto('http://localhost:5179/breakdown');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: '/tmp/fix_breakdown.png', fullPage: true });

  // Nav click test (should not full reload)
  await page.goto('http://localhost:5179/');
  await page.waitForTimeout(2000);
  const navLinks = await page.$$eval('nav a, nav [href]', els => els.map(e => e.tagName + ':' + e.getAttribute('href')));
  console.log('Nav elements:', navLinks);

  await browser.close();
  console.log('done');
})();
