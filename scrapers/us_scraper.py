"""US EIA retail gasoline price scraper."""
import re
from datetime import datetime
from typing import Dict, Any
from base_scraper import BaseScraper


class USScraper(BaseScraper):
    # EIA weekly retail prices page
    URL = "https://www.eia.gov/petroleum/gasdiesel/"

    def __init__(self):
        super().__init__("US", "United States")

    def scrape(self) -> Dict[str, Any]:
        prices = {}
        try:
            response = self.session.get(self.URL, timeout=15)
            response.raise_for_status()
            from bs4 import BeautifulSoup
            text = BeautifulSoup(response.text, "html.parser").get_text()
            # EIA shows USD/gallon, e.g. "3.245" — convert to USD/liter (/3.78541)
            match = re.search(r'regular[^\d]*?(\d\.\d{2,3})', text, re.I)
            if match:
                usd_per_gallon = float(match.group(1))
                prices['petrol'] = round(usd_per_gallon / 3.78541, 4)
            diesel_match = re.search(r'diesel[^\d]*?(\d\.\d{2,3})', text, re.I)
            if diesel_match:
                prices['diesel'] = round(float(diesel_match.group(1)) / 3.78541, 4)
        except Exception as e:
            self.logger.error(f"US scrape failed: {e}")

        if not prices:
            prices = {'petrol': 0.979, 'diesel': 1.057, 'jet_fuel': 0.90}
            self.logger.warning("US: using fallback prices")

        for product, price in prices.items():
            self._update_official_price(product, price, datetime.now().strftime("%Y-%m-%d"), self.URL)

        return prices


if __name__ == "__main__":
    USScraper().run()
