# BarrelWatch - From Barrel to Pump, Every Rupee Explained

BarrelWatch is a cross-platform fuel price transparency platform that breaks down the complete cost chain from crude oil barrel to consumer pump price. Built with React + Vite, TypeScript, Supabase, and Python scrapers.

## Features

- **Live Dashboard**: Real-time WTI/Brent crude prices, exchange rates, and transparency gap
- **Price Breakdown**: Detailed waterfall chart showing all 12 cost layers
- **What-If Simulator**: Model pump prices at hypothetical barrel prices and exchange rates
- **Historical Trends**: Dual-line charts showing barrel vs pump price movements
- **Country Comparison**: Compare fuel prices and tax burdens across 5 countries
- **Price Alerts**: Set barrel price thresholds and receive notifications
- **Multi-language Support**: English and Urdu with full RTL layout
- **Dark Mode**: Full dark mode support with persistent settings
- **Python Scrapers**: Automated local scrapers to keep official prices fresh in Supabase

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.8+ (for scrapers)
- Supabase project (free tier available at https://supabase.com)

### Frontend Setup

```bash
# Install dependencies
npm install --legacy-peer-deps

# Set up environment variables
cp .env.example .env
# Edit .env with your Supabase credentials:
# VITE_SUPABASE_URL=https://your-project.supabase.co
# VITE_SUPABASE_ANON_KEY=your_anon_key

# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Backend Setup (Python Scrapers)

```bash
cd scrapers

# Install dependencies
pip install -r requirements.txt

# Create .env file with Supabase credentials
echo "SUPABASE_URL=https://your-project.supabase.co" > .env
echo "SUPABASE_SERVICE_ROLE_KEY=your_service_role_key" >> .env

# Run scrapers once
python main.py --run-once

# Run scrapers every 6 hours (background)
python main.py --run-every 6
```

See [scrapers/README.md](./scrapers/README.md) for detailed setup instructions.

## Project Structure

```
barrelwatch/
├── src/
│   ├── components/        # Reusable UI components
│   ├── pages/             # Screen components (8 screens)
│   ├── services/          # API and data services
│   ├── hooks/             # Custom React hooks
│   ├── utils/             # Utility functions
│   ├── types/             # TypeScript type definitions
│   ├── i18n/              # Internationalization (EN/UR)
│   ├── styles/            # Global Tailwind CSS
│   ├── App.tsx            # Main app component with routing
│   └── main.tsx           # Entry point
├── scrapers/              # Python scrapers for 5 countries
│   ├── base_scraper.py    # Base scraper class
│   ├── ogra_scraper.py    # Pakistan OGRA
│   ├── uae_scraper.py     # UAE ADNOC
│   ├── ksa_scraper.py     # Saudi Arabia Aramco
│   ├── uk_scraper.py      # UK RAC/BEIS
│   ├── us_scraper.py      # USA EIA
│   ├── main.py            # Orchestrator
│   └── requirements.txt    # Python dependencies
├── dist/                  # Built frontend (after npm run build)
├── tailwind.config.js     # Tailwind CSS configuration
├── vite.config.ts         # Vite configuration
├── tsconfig.json          # TypeScript configuration
└── package.json           # Frontend dependencies
```

## Screens

1. **Home Dashboard** - Live barrel prices, exchange rates, theoretical vs official price, transparency gap
2. **Price Breakdown** - Waterfall chart with all 12 cost layers, comparison table, pie chart
3. **What-If Simulator** - Barrel price slider, exchange rate override, real-time calculations
4. **Historical Trends** - Dual-line chart, time range selector, gap timeline
5. **Country Comparison** - Compare prices across PK, AE, SA, GB, US
6. **Price Alerts** - Set barrel price thresholds, manage alerts
7. **Settings** - Country, currency, language (EN/UR), dark mode
8. **About & Methodology** - Full documentation of the 12-step formula, data sources, disclaimer

## Core Technology Stack

### Frontend
- **React 19** + TypeScript - UI framework
- **Vite 8** - Build tool
- **Tailwind CSS 3** - Styling
- **React Router** - Navigation
- **TanStack Query** - Data fetching & caching
- **Zustand** - State management
- **Recharts** - Data visualization
- **react-i18next** - Internationalization
- **Supabase JS Client** - Backend integration
- **Lucide React** - Icons

### Backend
- **Supabase** - PostgreSQL database + auth
- **Python 3** - Scraper runtime
- **BeautifulSoup** - Web scraping
- **Requests** - HTTP client

### External APIs
- **EIA API** - WTI crude prices
- **ExchangeRate-API** - Foreign exchange rates
- **Official government APIs** - Fuel prices (OGRA, ADNOC, Aramco, RAC, EIA)

## Database Schema

### Tables
- `countries` - Supported countries with tax/margin configs
- `price_snapshots` - Time-series price history (append-only)
- `official_prices` - Latest official authority prices
- `price_alerts` - User price alert subscriptions

All tables have RLS enabled with public read access for price data.

## The 12-Step Price Conversion Formula

1. Crude Oil Barrel Price (USD/barrel) - Live from EIA
2. Crude Cost per Liter (USD/L) - Barrel price ÷ 158.987 liters
3. Currency Conversion (Local currency) - USD cost × exchange rate
4. Product Yield Adjustment - Gasoline ~46%, Diesel ~28%, Jet ~10%
5. Refining/Crack Spread Margin - Semi-variable cost
6. Import & Shipping Cost - Per-country configuration
7. Port & Storage Charges - Per-country configuration
8. Distribution to Depots - Per-country configuration
9. Petroleum Levy/Tax - Government policy (e.g., PKR 60/L in Pakistan)
10. Sales Tax/VAT/GST - Applied to base + levy (e.g., 18% in Pakistan)
11. OMC (Oil Marketing Company) Margin - Per-country configuration
12. Dealer/Retailer Margin - Per-country configuration

**Transparency Gap** = Official Authority Price − Theoretical Calculated Price

## Internationalization (i18n)

- **English (en)** - LTR (Left-to-Right)
- **Urdu (ur)** - RTL (Right-to-Left)

All UI strings, product names, and explanations are fully localized. Language preference and RTL layout toggle automatically on selection.

## Build & Deployment

### Local Development
```bash
npm run dev
```
Development server runs on http://localhost:5173

### Production Build
```bash
npm run build
```
Creates optimized `dist/` folder ready for deployment

### Deploy to Vercel/Netlify
```bash
# Vercel
vercel deploy

# Netlify
netlify deploy --prod --dir dist
```

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

Get these from your Supabase Dashboard:
- Settings > API > Project URL
- Settings > API > anon public key

## Styling & Design

- **Color Scheme**: Navy (#001a33, #003d66, #005c99) + Red (#dc2626) primary colors
- **Dark Mode**: Full Tailwind CSS dark mode support with class-based toggle
- **Responsive**: Mobile-first design with breakpoints for all screen sizes
- **Accessibility**: 44×44pt minimum tap targets, color-blind safe indicators, full keyboard navigation
- **RTL**: Complete RTL layout support for Urdu language

## Non-Functional Requirements

| Requirement | Target |
|---|---|
| API Response Time | < 300ms |
| App Cold Start | < 2s (mid-range Android) |
| Chart Render | < 500ms (365 data points) |
| Scraper Completion | < 30s per country |
| Backend Uptime | 99.5% monthly |
| Data Freshness | < 15 min lag on barrel price |
| Scraper Success Rate | > 95% |

## Troubleshooting

### "Cannot find module '@supabase/supabase-js'"
```bash
npm install --legacy-peer-deps
```

### Build errors with Tailwind CSS
```bash
npm install -D tailwindcss@3 --legacy-peer-deps
```

### TypeScript errors
Disable strict mode if needed:
```json
// tsconfig.json
"strict": false
```

### Python scraper "Missing Supabase credentials"
Ensure `.env` file exists in `scrapers/` directory with correct credentials:
```bash
cd scrapers
echo "SUPABASE_URL=..." > .env
echo "SUPABASE_SERVICE_ROLE_KEY=..." >> .env
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Test locally (`npm run dev` and `npm run build`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch
7. Open a Pull Request

## License

This project is open source. See LICENSE file for details.

## Disclaimer

BarrelWatch provides estimated fuel prices based on publicly available data and a structured calculation model. The figures shown are intended to be educational and indicative only. They are not official prices and should not be used for commercial or legal purposes.

The transparency gap metric represents the difference between BarrelWatch's calculated theoretical price and the government authority's declared price. A positive gap does not necessarily indicate wrongdoing — it may reflect strategic reserve costs, subsidy offsets, currency hedging, or other legitimate policy factors not captured in the model.

## Support & Contact

For bugs, feature requests, or questions:
- Open an issue on GitHub
- Contact: support@barrelwatch.pk
- Website: https://barrelwatch.pk

---

**BarrelWatch v1.0.0** | Built with React + Vite + Supabase | June 2025
