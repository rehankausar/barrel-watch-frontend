"""
Base scraper — MySQL backend, try/except wrapper, 30s timeout, scraper_logs integration.
"""
import os
import signal
import logging
import time
from datetime import datetime
from typing import Optional, Dict, Any
from abc import ABC, abstractmethod

import mysql.connector
import requests
from bs4 import BeautifulSoup
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

# 30-second timeout per scraper (NFR-04)
def _timeout_handler(signum, frame):
    raise TimeoutError("Scraper exceeded 30-second limit")


class BaseScraper(ABC):
    def __init__(self, country_code: str, country_name: str):
        self.country_code = country_code
        self.country_name = country_name
        self.session = self._create_session()
        self.logger = self._setup_logger()
        self.db = None
        self.country_id = None

    def _create_session(self) -> requests.Session:
        session = requests.Session()
        retry = Retry(total=3, backoff_factor=1, status_forcelist=[429, 500, 502, 503, 504])
        adapter = HTTPAdapter(max_retries=retry)
        session.mount("http://", adapter)
        session.mount("https://", adapter)
        session.headers.update({'User-Agent': 'Mozilla/5.0 (compatible; BarrelWatch/1.0)'})
        return session

    def _setup_logger(self) -> logging.Logger:
        os.makedirs("logs", exist_ok=True)
        logger = logging.getLogger(f"scraper_{self.country_code}")
        logger.setLevel(logging.INFO)
        if not logger.handlers:
            fh = logging.FileHandler(f"logs/scraper_{self.country_code}.log")
            fh.setFormatter(logging.Formatter('%(asctime)s %(levelname)s %(message)s'))
            logger.addHandler(fh)
            logger.addHandler(logging.StreamHandler())
        return logger

    def _connect_db(self):
        self.db = mysql.connector.connect(
            host=os.getenv("MYSQL_HOST", "127.0.0.1"),
            port=int(os.getenv("MYSQL_PORT", "3306")),
            database=os.getenv("MYSQL_DATABASE", "barrelwatch"),
            user=os.getenv("MYSQL_USER", "root"),
            password=os.getenv("MYSQL_PASSWORD", "password"),
            autocommit=True,
        )

    def _get_country_id(self) -> Optional[int]:
        cursor = self.db.cursor(dictionary=True)
        cursor.execute("SELECT id FROM countries WHERE code = %s", (self.country_code,))
        row = cursor.fetchone()
        cursor.close()
        return row["id"] if row else None

    def _update_official_price(self, product: str, price: float, effective_date: str, source_url: str) -> bool:
        try:
            cursor = self.db.cursor()
            cursor.execute("""
                INSERT INTO official_prices
                    (country_id, product, price_local, effective_date, scraped_at, source_url, is_stale, created_at, updated_at)
                VALUES (%s, %s, %s, %s, NOW(), %s, 0, NOW(), NOW())
                ON DUPLICATE KEY UPDATE
                    price_local = VALUES(price_local),
                    effective_date = VALUES(effective_date),
                    scraped_at = NOW(),
                    source_url = VALUES(source_url),
                    is_stale = 0,
                    updated_at = NOW()
            """, (self.country_id, product, price, effective_date, source_url))
            cursor.close()
            self.logger.info(f"Updated {product}: {price}")
            return True
        except Exception as e:
            self.logger.error(f"DB update failed: {e}")
            return False

    def _log_result(self, status: str, prices_updated: int, error_msg: Optional[str], duration_ms: int):
        try:
            cursor = self.db.cursor()
            cursor.execute("""
                INSERT INTO scraper_logs (scraper_class, country_code, status, prices_updated, error_message, duration_ms, ran_at)
                VALUES (%s, %s, %s, %s, %s, %s, NOW())
            """, (self.__class__.__name__, self.country_code, status, prices_updated, error_msg, duration_ms))
            cursor.close()
        except Exception:
            pass  # Don't fail if logging fails

    @abstractmethod
    def scrape(self) -> Dict[str, Any]:
        pass

    def run(self) -> bool:
        start_ms = int(time.time() * 1000)
        # Set 30-second timeout (NFR-04)
        signal.signal(signal.SIGALRM, _timeout_handler)
        signal.alarm(30)
        try:
            self._connect_db()
            self.country_id = self._get_country_id()
            if not self.country_id:
                self._log_result("failed", 0, f"Country {self.country_code} not in DB", 0)
                return False

            prices = self.scrape()
            duration = int(time.time() * 1000) - start_ms
            if prices:
                self._log_result("success", len(prices), None, duration)
                self.logger.info(f"[{self.country_code}] Scraped {len(prices)} prices in {duration}ms")
                return True
            else:
                self._log_result("partial", 0, "No prices extracted", duration)
                return False
        except TimeoutError:
            duration = int(time.time() * 1000) - start_ms
            self._log_result("failed", 0, "Timeout after 30s", duration)
            self.logger.error(f"[{self.country_code}] Scraper timeout")
            return False
        except Exception as e:
            duration = int(time.time() * 1000) - start_ms
            self._log_result("failed", 0, str(e), duration)
            self.logger.error(f"[{self.country_code}] Scraper error: {e}")
            return False
        finally:
            signal.alarm(0)
            if self.db and self.db.is_connected():
                self.db.close()
