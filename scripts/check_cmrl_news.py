#!/usr/bin/env python3
"""
Checks CMRL official press releases / project update pages for new TBM breakthroughs,
viaduct launches, and trial-run milestones, logging candidate updates for stretches.json.
"""

import json
import os
import sys
from datetime import datetime, timezone

try:
    import requests
    from bs4 import BeautifulSoup
except ImportError:
    requests = None
    BeautifulSoup = None

CMRL_NEWS_URL = "https://chennaimetrorail.org/press-releases/"
KEYWORDS = ("breakthrough", "tbm", "u-girder", "viaduct", "trial", "cmrs", "nandanam", "thirumayilai")


def check_updates(stretches_path: str = "public/data/stretches.json") -> int:
    if requests is None or BeautifulSoup is None:
        print("Optional dependencies (requests, beautifulsoup4) not installed; skipping remote check.")
        return 0

    print(f"[{datetime.now(timezone.utc).isoformat()}] Checking {CMRL_NEWS_URL} ...")
    try:
        resp = requests.get(CMRL_NEWS_URL, timeout=20, headers={"User-Agent": "ChennaiInfraTracker/1.0"})
        resp.raise_for_status()
    except Exception as exc:
        print(f"Network fetch skipped or failed: {exc}")
        return 0

    soup = BeautifulSoup(resp.text, "html.parser")
    hits = []
    for link in soup.find_all("a"):
        text = " ".join(link.get_text(strip=True).split())
        if len(text) > 20 and any(kw in text.lower() for kw in KEYWORDS):
            hits.append({"title": text, "href": link.get("href")})

    if os.path.exists(stretches_path):
        with open(stretches_path, "r", encoding="utf-8") as f:
            stretches = json.load(f)
        print(f"Loaded {len(stretches)} tracked packages from {stretches_path}.")

    print(f"Found {len(hits)} relevant CMRL milestone headline(s).")
    for item in hits[:10]:
        print(f" - {item['title']} ({item['href']})")
    return 0


if __name__ == "__main__":
    sys.exit(check_updates())
