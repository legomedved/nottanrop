#!/usr/bin/env python3
"""Add lat/lon to a farm-shop CSV with Kartverket's open address API (Geonorge).

Usage: python3 geocode.py <in.csv> <out.csv> [cache.json]

Precision column:
    adresse     the street address was found
    postnummer  only the postal code was found: the point is some address in that
                postal code area, good enough for a map, not for driving there
"""
import csv
import json
import os
import sys
import time
import urllib.parse
import urllib.request

API = "https://ws.geonorge.no/adresser/v1/sok"


def lookup(params):
    url = API + "?" + urllib.parse.urlencode({**params, "treffPerSide": 1, "utkoordsys": 4258})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                hits = json.load(r).get("adresser", [])
            if hits:
                p = hits[0]["representasjonspunkt"]
                return [p["lat"], p["lon"]]
            return None
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return None


def main(src, dst, cache_path="geocache.json"):
    cache = json.load(open(cache_path)) if os.path.exists(cache_path) else {}
    rows = list(csv.DictReader(open(src, encoding="utf-8")))
    for i, r in enumerate(rows):
        pn, adr = r.get("postnummer", ""), r.get("adresse", "")
        key = f"{adr}|{pn}"
        if key not in cache:
            hit = None
            if adr and pn:
                hit = lookup({"sok": adr, "postnummer": pn})
                prec = "adresse"
            if not hit and pn:
                hit = lookup({"postnummer": pn})
                prec = "postnummer"
            cache[key] = [hit, prec] if hit else [None, ""]
            if i % 50 == 0:
                json.dump(cache, open(cache_path, "w"))
                print(i, "/", len(rows), flush=True)
        hit, prec = cache[key]
        r["lat"], r["lon"] = (hit or ["", ""])
        r["geo_presisjon"] = prec
    json.dump(cache, open(cache_path, "w"))
    fields = list(rows[0].keys())
    with open(dst, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows(rows)
    print("geocoded", sum(1 for r in rows if r["lat"]), "of", len(rows))


if __name__ == "__main__":
    main(*sys.argv[1:4])
