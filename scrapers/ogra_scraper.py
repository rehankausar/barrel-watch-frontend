"""
Pakistan OGRA fuel price scraper.
Strategy:
  1. Fetch https://ogra.org.pk/price-publication — gets "Price Publication" PDFs (every ~15 days)
  2. Download the latest PDF
  3. Render each page to TIFF → run Tesseract OCR
  4. Parse price table: "High Speed Diesel (HSD)" and "Motor Spirit (MS)"
  5. Also get Kerosene from https://ogra.org.pk/notified-petroleum-prices

Requires: pdfplumber, pymupdf, pytesseract, tesseract-ocr installed
"""
import os
import re
import subprocess
import tempfile
from datetime import datetime
from typing import Dict, Optional, Any
from base_scraper import BaseScraper
from bs4 import BeautifulSoup
import requests

PRICE_PUBLICATION_URL = "https://ogra.org.pk/price-publication"
KEROSENE_URL = "https://ogra.org.pk/notified-petroleum-prices"
TESSERACT_BIN = "/usr/local/bin/tesseract"


class OgraScraper(BaseScraper):

    def __init__(self):
        super().__init__("PK", "Pakistan")

    # ─── public entry point ───────────────────────────────────────────────────

    def scrape(self) -> Dict[str, Any]:
        prices = {}

        # 1. Get Petrol (MS) + HSD from Price Publication page
        ms_hsd = self._scrape_price_publication()
        prices.update(ms_hsd)

        # 2. Get Kerosene from notified-petroleum-prices page
        kero = self._scrape_kerosene()
        if kero:
            prices['kerosene'] = kero

        # 3. Fallback if anything missing
        fallbacks = {'petrol': 381.78, 'diesel': 380.78, 'jet_fuel': 290.00}
        for product, fallback in fallbacks.items():
            if product not in prices:
                self.logger.warning(f"Using fallback for {product}: {fallback}")
                prices[product] = fallback

        # 4. Save to DB
        effective = datetime.now().strftime("%Y-%m-%d")
        for product, price in prices.items():
            if product in ('petrol', 'diesel', 'jet_fuel'):
                self._update_official_price(product, price, effective, PRICE_PUBLICATION_URL)

        return prices

    # ─── Price Publication (MS + HSD) ────────────────────────────────────────

    def _scrape_price_publication(self) -> Dict[str, float]:
        """Download latest Price Publication PDF and extract MS + HSD prices."""
        try:
            pdf_url = self._get_latest_download_url(PRICE_PUBLICATION_URL)
            if not pdf_url:
                self.logger.error("No Price Publication PDF found")
                return {}

            self.logger.info(f"Downloading Price Publication: {pdf_url}")
            text = self._pdf_to_text(pdf_url)
            if not text:
                return {}

            return self._parse_price_publication(text, pdf_url)
        except Exception as e:
            self.logger.error(f"Price Publication scrape failed: {e}")
            return {}

    def _parse_price_publication(self, text: str, source_url: str) -> Dict[str, float]:
        """
        Parse OCR text from Price Publication PDF.
        Expected format:
            High Speed Diesel (HSD)   402.78   380.78   -22.00
            Motor Spirit (MS)         403.78   381.78   -22.00
        We want the "New Price" column (column 2 of numbers).
        """
        prices = {}

        # Split into lines and find price table
        lines = [l.strip() for l in text.split('\n') if l.strip()]

        for line in lines:
            # Match: "High Speed Diesel (HSD)" followed by 2 or 3 numbers
            if re.search(r'High\s+Speed\s+Diesel|HSD', line, re.I):
                nums = re.findall(r'\d{2,3}(?:\.\d{1,2})?', line)
                if len(nums) >= 2:
                    # Second number = new price
                    price = float(nums[1])
                    if 100 <= price <= 700:
                        prices['diesel'] = price
                        self.logger.info(f"HSD price: {price}")

            elif re.search(r'Motor\s+Spirit|Motor\s+Gasoline|\bMS\b|\bPetrol\b', line, re.I):
                nums = re.findall(r'\d{2,3}(?:\.\d{1,2})?', line)
                if len(nums) >= 2:
                    price = float(nums[1])
                    if 100 <= price <= 700:
                        prices['petrol'] = price
                        self.logger.info(f"MS/Petrol price: {price}")

        # Fallback: maybe table spans two lines (product name on one line, numbers on next)
        if not prices:
            prices = self._parse_two_line_table(lines)

        return prices

    def _parse_two_line_table(self, lines: list) -> Dict[str, float]:
        """Handle OCR output where product name and prices are on separate lines."""
        prices = {}
        for i, line in enumerate(lines):
            is_hsd = bool(re.search(r'High\s+Speed\s+Diesel|HSD', line, re.I))
            is_ms = bool(re.search(r'Motor\s+Spirit|Motor\s+Gasoline|\bMS\b|\bPetrol\b', line, re.I))

            if is_hsd or is_ms:
                # Look for numbers in this line and the next 2 lines
                search_text = ' '.join(lines[i:i+3])
                nums = re.findall(r'\d{2,3}(?:\.\d{1,2})?', search_text)
                if len(nums) >= 2:
                    price = float(nums[1])
                    if 100 <= price <= 700:
                        if is_hsd:
                            prices['diesel'] = price
                        else:
                            prices['petrol'] = price

        return prices

    # ─── Kerosene ─────────────────────────────────────────────────────────────

    def _scrape_kerosene(self) -> Optional[float]:
        """Get latest Kerosene price from notified-petroleum-prices page."""
        try:
            pdf_url = self._get_latest_download_url(KEROSENE_URL)
            if not pdf_url:
                return None

            self.logger.info(f"Downloading Kerosene notification: {pdf_url}")
            text = self._pdf_to_text(pdf_url)
            if not text:
                return None

            # Pattern: "Kerosene Oil  261.45  20.36 ... 272.00"
            # We want Maximum Ex-Depot Sale Price (last number in row)
            lines = [l.strip() for l in text.split('\n') if l.strip()]
            for i, line in enumerate(lines):
                if re.search(r'Kerosene', line, re.I):
                    search_text = ' '.join(lines[i:i+3])
                    nums = re.findall(r'\d{3}(?:\.\d{1,2})?', search_text)
                    if nums:
                        # Last 3-digit number is usually max ex-depot price
                        price = float(nums[-1])
                        if 100 <= price <= 1000:
                            self.logger.info(f"Kerosene price: {price}")
                            return price
        except Exception as e:
            self.logger.error(f"Kerosene scrape failed: {e}")

        return None

    # ─── PDF → Text helpers ───────────────────────────────────────────────────

    def _get_latest_download_url(self, page_url: str) -> Optional[str]:
        """Get the first (latest) download link from an OGRA page."""
        resp = self.session.get(page_url, timeout=15)
        resp.raise_for_status()
        soup = BeautifulSoup(resp.text, "html.parser")
        link = soup.find('a', href=re.compile(r'/download/\d+'))
        if link:
            href = link['href']
            return href if href.startswith('http') else f"https://ogra.org.pk{href}"
        return None

    def _pdf_to_text(self, pdf_url: str) -> str:
        """Download PDF, render each page to TIFF, run Tesseract, return combined text.
        Note: Tesseract on this system requires working directory == file directory.
        We use the scrapers dir as workdir with relative filenames."""
        try:
            import fitz
            from PIL import Image

            resp = self.session.get(pdf_url, timeout=20)
            resp.raise_for_status()

            # Use the scrapers directory as working directory (required by tesseract on macOS)
            work_dir = os.path.dirname(os.path.abspath(__file__))
            pdf_path = os.path.join(work_dir, "_ocr_work.pdf")

            with open(pdf_path, 'wb') as f:
                f.write(resp.content)

            doc = fitz.open(pdf_path)
            full_text = []

            for page_num in range(len(doc)):
                page = doc[page_num]
                mat = fitz.Matrix(220/72, 220/72)
                pix = page.get_pixmap(matrix=mat, colorspace=fitz.csRGB)
                img = Image.frombytes('RGB', [pix.width, pix.height], pix.samples)

                # Save with relative name in work_dir — tesseract needs this
                tiff_name = f"_ocr_page_{page_num}.tiff"
                tiff_path = os.path.join(work_dir, tiff_name)
                img.save(tiff_path, 'TIFF')

                result = subprocess.run(
                    [TESSERACT_BIN, tiff_name, 'stdout'],
                    capture_output=True, text=True,
                    cwd=work_dir
                )
                full_text.append(result.stdout)
                # Cleanup temp TIFF
                try:
                    os.remove(tiff_path)
                except OSError:
                    pass

            # Cleanup temp PDF
            try:
                os.remove(pdf_path)
            except OSError:
                pass

            return '\n'.join(full_text)

        except Exception as e:
            self.logger.error(f"PDF to text failed: {e}")
            return ''


if __name__ == "__main__":
    scraper = OgraScraper()
    scraper.run()
