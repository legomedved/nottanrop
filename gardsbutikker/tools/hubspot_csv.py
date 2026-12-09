#!/usr/bin/env python3
"""Write HubSpot company-import files from the merged farm-shop CSV.

Usage: python3 hubspot_csv.py <gardsbutikker.csv> <out_dir>

Writes:
    hubspot_gardsbutikker.csv   tier A and W: confirmed farm shops
    hubspot_kandidater.csv      tier B: local-food candidates, to check before outreach

Standard HubSpot company columns map on their own in the import wizard. The others
(Organisasjonsnummer, Kommune, Gårdsbutikk nivå ...) are new custom properties: choose
"Create new property" for each in the wizard, or create them first (see README).
"""
import csv
import re
import sys
from urllib.parse import urlparse

COLS = [
    ("Company name", "navn"), ("Company Domain Name", None), ("Website URL", "hjemmeside"),
    ("Phone Number", "telefon"), ("Street Address", "adresse"), ("Postal Code", "postnummer"),
    ("City", "poststed"), ("State/Region", "fylke"), ("Country/Region", None),
    ("Organisasjonsnummer", "organisasjonsnummer"), ("Foretak", "foretak_navn"), ("Kommune", "kommune"),
    ("Mobil", "mobil"), ("Generell e-post", "epost"), ("Gårdsbutikk nivå", "tier"),
    ("Næringskode", "naeringskode"), ("Næring", "naering"), ("Registrert aktivitet", "aktivitet"),
    ("Funnet via", "kilde"), ("Kilde-URL", "kilde_url"), ("Breddegrad", "lat"), ("Lengdegrad", "lon"),
    ("Outreach status", None), ("Type", None),
]


UPPER = {"As", "Da", "Ans", "Sa", "Ba", "Enk", "Nuf", "Avd", "Ks", "Iks"}


def nice(name):
    """BRØNNØYSUND CAPITALS -> Title Case, keeping company-form suffixes in capitals."""
    if not name.isupper():
        return name
    words = re.split(r"(\s+|-|/|&|\()", name.title())
    return "".join(w.upper() if w in UPPER else ("v/" if w == "V" else w) for w in words).replace("V/", "v/")


def domain(url):
    url = (url or "").strip()
    if not url:
        return ""
    if not re.match(r"https?://", url, re.I):
        url = "http://" + url
    host = (urlparse(url).hostname or "").lower()
    return host[4:] if host.startswith("www.") else host


def main(src, out_dir):
    rows = list(csv.DictReader(open(src, encoding="utf-8")))
    files = {"hubspot_gardsbutikker.csv": ("A", "W"), "hubspot_kandidater.csv": ("B",)}
    for name, tiers in files.items():
        with open(f"{out_dir}/{name}", "w", encoding="utf-8", newline="") as f:
            w = csv.writer(f)
            w.writerow([c for c, _ in COLS])
            n = 0
            for r in rows:
                if r["tier"] not in tiers:
                    continue
                vals = []
                for col, key in COLS:
                    if col == "Company Domain Name":
                        vals.append(domain(r.get("hjemmeside")))
                    elif col == "Country/Region":
                        vals.append("Norway")
                    elif col == "Outreach status":
                        vals.append("Ikke kontaktet")
                    elif col == "Type":
                        vals.append("Prospect")
                    elif col == "Company name":
                        vals.append(nice(r["navn"]))
                    elif col == "Foretak":
                        vals.append(nice(r.get(key, "")))
                    else:
                        vals.append(r.get(key, ""))
                w.writerow(vals)
                n += 1
        print(name, n)


if __name__ == "__main__":
    main(*sys.argv[1:3])
