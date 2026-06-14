"""
Main scraper orchestrator
Runs all country scrapers in sequence every 6 hours
"""
import os
import sys
import logging
import time
from datetime import datetime
from pathlib import Path

from ogra_scraper import OgraScraper
from uae_scraper import UAEScraper
from ksa_scraper import KSAScraper
from uk_scraper import UKScraper
from us_scraper import USScraper

# Setup logging
logs_dir = Path("logs")
logs_dir.mkdir(exist_ok=True)

logger = logging.getLogger("scraper_orchestrator")
logger.setLevel(logging.INFO)
handler = logging.FileHandler("logs/orchestrator.log")
formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
handler.setFormatter(formatter)
logger.addHandler(handler)

SCRAPERS = [
    OgraScraper,
    UAEScraper,
    KSAScraper,
    UKScraper,
    USScraper,
]


def run_all_scrapers() -> None:
    logger.info("Starting all scrapers...")
    results = {}

    for ScraperClass in SCRAPERS:
        scraper = ScraperClass()
        logger.info(f"Running {scraper.country_name} scraper...")
        try:
            success = scraper.run()
            results[scraper.country_code] = {
                "success": success,
                "timestamp": datetime.utcnow().isoformat()
            }
            logger.info(f"{scraper.country_name}: {'SUCCESS' if success else 'FAILED'}")
        except Exception as e:
            logger.error(f"Error running {scraper.country_name} scraper: {str(e)}")
            results[scraper.country_code] = {
                "success": False,
                "error": str(e),
                "timestamp": datetime.utcnow().isoformat()
            }

        time.sleep(2)  # Brief delay between scrapers

    logger.info(f"All scrapers completed. Results: {results}")
    return results


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="BarrelWatch Scraper Orchestrator")
    parser.add_argument(
        "--run-once",
        action="store_true",
        help="Run scrapers once and exit"
    )
    parser.add_argument(
        "--run-every",
        type=int,
        default=6,
        help="Run scrapers every N hours (default: 6)"
    )

    args = parser.parse_args()

    if args.run_once:
        logger.info("Running scrapers once...")
        run_all_scrapers()
        logger.info("Done!")
    else:
        logger.info(f"Running scrapers every {args.run_every} hours...")
        interval_seconds = args.run_every * 3600

        while True:
            run_all_scrapers()
            logger.info(f"Next run in {args.run_every} hours...")
            time.sleep(interval_seconds)
