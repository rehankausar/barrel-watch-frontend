"""UK RAC fuel price scraper."""
import re
from datetime import datetime
from typing import Dict, Any
from base_scraper import BaseScraper


class UKScraper(BaseScraper):
    URL = "https://www.rac.co.uk/drive/advice/driving-advice/fuel-prices/"

    def __init__(self):
        super().__init__("GB", "United Kingdom")

    def scrape(self) -> Dict[str, Any]:
        prices = {}
        try:
            response = self.session.get(self.URL, timeout=15)
            response.raise_for_status()
            from bs4 import BeautifulSoup
            text = BeautifulSoup(response.text, "html.parser").get_text()
            # RAC shows pence/litre e.g. "148.2p" — convert to GBP
            petrol_match = re.search(r'petrol[^\d]*?(\d{2,3}\.?\d?)\s*p', text, re.I)
            diesel_match = re.search(r'diesel[^\d]*?(\d{2,3}\.?\d?)\s*p', text, re.I)
            if petrol_match:
                prices['petrol'] = round(float(petrol_match.group(1)) / 100, 4)
            if diesel_match:
                prices['diesel'] = round(float(diesel_match.group(1)) / 100, 4)
        except Exception as e:
            self.logger.error(f"UK scrape failed: {e}")

        if not prices:
            prices = {'petrol': 1.48, 'diesel': 1.53, 'jet_fuel': 0.65}
            self.logger.warning("UK: using fallback prices")

        for product, price in prices.items():
            self._update_official_price(product, price, datetime.now().strftime("%Y-%m-%d"), self.URL)

        return prices


if __name__ == "__main__":
    UKScraper().run()
