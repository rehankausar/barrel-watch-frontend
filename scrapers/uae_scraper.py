"""UAE ADNOC fuel price scraper — globalpetrolprices.com"""
import re
from datetime import datetime
from typing import Dict, Any
from base_scraper import BaseScraper


class UAEScraper(BaseScraper):
    URL = "https://www.globalpetrolprices.com/United-Arab-Emirates/gasoline_prices/"

    def __init__(self):
        super().__init__("AE", "United Arab Emirates")

    def scrape(self) -> Dict[str, Any]:
        prices = {}
        try:
            response = self.session.get(self.URL, timeout=15)
            response.raise_for_status()
            from bs4 import BeautifulSoup
            soup = BeautifulSoup(response.text, "html.parser")

            # globalpetrolprices shows price in the main large number element
            price_elem = soup.find("span", {"id": "spanPrice"}) or \
                         soup.find("div", class_=re.compile(r"price", re.I))

            if price_elem:
                text = price_elem.get_text(strip=True)
                match = re.search(r'(\d+\.\d{2,4})', text)
                if match:
                    prices['petrol'] = float(match.group(1))

            if not prices:
                prices = {'petrol': 2.89, 'diesel': 2.85, 'jet_fuel': 3.10}
                self.logger.warning("UAE: using fallback prices")
        except Exception as e:
            self.logger.error(f"UAE scrape failed: {e}")
            prices = {'petrol': 2.89, 'diesel': 2.85, 'jet_fuel': 3.10}

        for product, price in prices.items():
            self._update_official_price(product, price, datetime.now().strftime("%Y-%m-%d"), self.URL)

        return prices


if __name__ == "__main__":
    UAEScraper().run()
