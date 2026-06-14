# BarrelWatch Python Scrapers

Local fuel price scrapers that run on your PC to keep official prices fresh in Supabase.

## Setup

### 1. Install Dependencies

```bash
cd scrapers
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Create a `.env` file in the `scrapers/` directory with your Supabase credentials:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

**Get these from your Supabase Dashboard:**
- Go to Settings > API
- Copy the Project URL
- Copy the Service Role Secret (NOT the anon key)

### 3. Run Scrapers

#### Run Once (Manual)
```bash
python main.py --run-once
```

#### Run Every 6 Hours (Background)
```bash
python main.py --run-every 6
```

#### Run on a Schedule (Cron/Task Scheduler)

**Linux/Mac (Crontab):**
```bash
crontab -e
```
Add this line to run every 6 hours:
```
0 */6 * * * cd /path/to/barrelwatch/scrapers && python main.py --run-once >> logs/cron.log 2>&1
```

**Windows (Task Scheduler):**
1. Open Task Scheduler
2. Create Basic Task
3. Set trigger to repeat every 6 hours
4. Action: Start a program
5. Program: `C:\Python3\python.exe`
6. Arguments: `C:\path\to\barrelwatch\scrapers\main.py --run-once`
7. Start in: `C:\path\to\barrelwatch\scrapers`

## Scrapers

- **ogra_scraper.py** - Pakistan (OGRA)
- **uae_scraper.py** - United Arab Emirates (ADNOC)
- **ksa_scraper.py** - Saudi Arabia (Aramco)
- **uk_scraper.py** - United Kingdom (RAC/BEIS)
- **us_scraper.py** - United States (EIA)

## Logs

All scraper activity is logged to `logs/` directory:
- `scraper_PK.log` - Pakistan scraper log
- `scraper_AE.log` - UAE scraper log
- `scraper_SA.log` - Saudi Arabia scraper log
- `scraper_GB.log` - UK scraper log
- `scraper_US.log` - US scraper log
- `orchestrator.log` - Main orchestrator log

## Notes

- Each scraper updates only the `official_prices` table in Supabase
- Failed scrapes are logged but don't crash the system
- Stale data (not updated in 48 hours) is flagged with `is_stale=true`
- Frontend displays a warning banner when prices are stale
- For production use, implement actual HTML parsing for each country's official source

## Troubleshooting

**"Missing Supabase credentials":**
- Check `.env` file exists in `scrapers/` directory
- Verify SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set correctly

**"Connection refused":**
- Check internet connection
- Verify Supabase project is online

**"Timeout":**
- Some websites may block or rate-limit requests
- Scrapers have built-in retries with exponential backoff
