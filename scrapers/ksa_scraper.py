"""Saudi Arabia Aramco fuel price scraper."""
import re
from datetime import datetime
from typing import Dict, Any
from base_scraper import BaseScraper


class KSAScraper(BaseScraper):
    URL = "https://www.globalpetrolprices.com/Saudi-Arabia/gasoline_prices/"

    def __init__(self):
        super().__init__("SA", "Saudi Arabia")

    def scrape(self) -> Dict[str, Any]:
        prices = {}
        try:
            response = self.session.get(self.URL, timeout=15)
            response.raise_for_status()
            from bs4 import BeautifulSoup
            text = BeautifulSoup(response.text, "html.parser").get_text()
            match = re.search(r'(?:price|SAR)[^\d]*?(\d+\.\d{2,4})', text, re.I)
            if match:
                val = float(match.group(1))
                if 0.5 <= val <= 10:
                    prices['petrol'] = val
        except Exception as e:
            self.logger.error(f"KSA scrape failed: {e}")

        if not prices:
            prices = {'petrol': 2.33, 'diesel': 1.08, 'jet_fuel': 2.80}
            self.logger.warning("KSA: using fallback prices")

        for product, price in prices.items():
            self._update_official_price(product, price, datetime.now().strftime("%Y-%m-%d"), self.URL)

        return prices


if __name__ == "__main__":
    KSAScraper().run()
