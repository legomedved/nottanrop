#!/usr/bin/env python3
"""Find Norwegian farm shops (gårdsbutikker) in the Brønnøysund registers.

Usage:
    python3 extract.py <enheter.csv.gz> <underenheter.csv.gz> <out.csv>

Both inputs are the full bulk downloads from data.brreg.no:
    https://data.brreg.no/enhetsregisteret/api/enheter/lastned/csv
    https://data.brreg.no/enhetsregisteret/api/underenheter/lastned/csv

Every match gets a tier:
    A  the register itself says farm shop: the name, the registered activity
       or the purpose names a gårdsbutikk / gardsutsal / gårdsysteri etc.
    B  a local-food producer that very likely sells direct: "lokalmat",
       "gårdsmat", "salg av egne produkter" and the like, in a farm, food
       production, food retail or market-stall industry code.
Tier B is a lead list, not a fact: check before outreach.
"""
import csv
import gzip
import re
import sys

csv.field_size_limit(10**9)

# Strong phrases: the register text says "farm shop" in one of its spellings
# (Bokmål and Nynorsk, with and without å).
STRONG = re.compile(
    r"\bg(?:å|aa|a)rds(?:butikk|butik|utsal|bu\b|bua\b|bui\b|budi\b|handel|krambu|ysteri|meieri|bakeri|slakteri|sjokolade|kafe|kafé|mat ?butikk)"
    r"|\bg(?:å|aa|a)rd(?:butikk|utsal)"
    r"|\bg(?:å|aa|a)rds?[\s-](?:butikk|utsal)"
    r"|salg\s+(?:fra|på)\s+g(?:å|a)rd(?:en)?\b|rett\s+fra\s+g(?:å|a)rd|\bgardssal|\bg(?:å|a)rdssalg"
    r"|selvbetjent\s+(?:butikk|utsalg)|sj[øo]lbetjent\s+(?:butikk|utsal)|bondens\s+butikk|bygdebutikk",
    re.I,
)

# Weaker signals: local food sold direct.
WEAK = re.compile(
    r"lokalmat|lokal\s+mat\b|g[åa]rdsmat|g[åa]rdsprodukt|gardsprodukt"
    r"|salg\s+av\s+egne\s+(?:produkt|var)|sal\s+av\s+eigne|direktesalg|direkte\s+salg"
    r"|foredling\s+og\s+salg|andelslandbruk",
    re.I,
)

# Industry codes where a farm shop plausibly sits (SN2007 / SN2025 prefixes).
NACE_OK = ("01.", "10.1", "10.3", "10.4", "10.5", "10.7", "10.8", "11.", "47.2", "47.11", "47.19", "47.8", "56.", "55.")

FYLKE = {
    "03": "Oslo", "31": "Østfold", "32": "Akershus", "33": "Buskerud", "34": "Innlandet",
    "39": "Vestfold", "40": "Telemark", "42": "Agder", "11": "Rogaland", "46": "Vestland",
    "15": "Møre og Romsdal", "50": "Trøndelag", "18": "Nordland", "55": "Troms", "56": "Finnmark",
    "21": "Svalbard",
}

OUT_FIELDS = [
    "tier", "kilde", "organisasjonsnummer", "overordnet_orgnr", "navn", "foretak_navn",
    "organisasjonsform", "naeringskode", "naering", "adresse", "postnummer", "poststed",
    "kommune", "kommunenummer", "fylke", "hjemmeside", "epost", "telefon", "mobil",
    "antall_ansatte", "stiftet", "treff", "aktivitet",
]


def rows(path):
    with gzip.open(path, "rt", encoding="utf-8", newline="") as f:
        yield from csv.DictReader(f)


def nace_ok(*codes):
    return any(c and c.startswith(NACE_OK) for c in codes)


def dead(r):
    return any(r.get(k) == "true" for k in ("konkurs", "underAvvikling", "underTvangsavviklingEllerTvangsopplosning"))


def clean(s):
    return re.sub(r"\s+", " ", (s or "").replace('"', "")).strip()


def classify(name, text, codes):
    m = STRONG.search(name) or STRONG.search(text)
    if m:
        return "A", m.group(0)
    m = WEAK.search(name) or WEAK.search(text)
    if m and nace_ok(*codes):
        return "B", m.group(0)
    return None, None


def main(enheter_path, under_path, out_path):
    hits = {}
    parents = {}  # orgnr -> row, for contact details of sub-units

    for r in rows(enheter_path):
        orgnr = r["organisasjonsnummer"]
        parents[orgnr] = {
            k: r.get(k, "") for k in ("navn", "hjemmeside", "epostadresse", "telefon", "mobil", "aktivitet", "vedtektsfestetFormaal")
        }
        if dead(r):
            continue
        codes = (r["naeringskode1.kode"], r["naeringskode2.kode"], r["naeringskode3.kode"])
        text = " ".join((r.get("aktivitet", ""), r.get("vedtektsfestetFormaal", ""), r["naeringskode1.beskrivelse"]))
        tier, why = classify(r["navn"], text, codes)
        if not tier:
            continue
        a = "forretningsadresse"
        if not r[f"{a}.postnummer"]:
            a = "postadresse"
        knr = r[f"{a}.kommunenummer"]
        hits[orgnr] = {
            "tier": tier, "kilde": "Enhetsregisteret", "organisasjonsnummer": orgnr, "overordnet_orgnr": "",
            "navn": clean(r["navn"]), "foretak_navn": clean(r["navn"]),
            "organisasjonsform": r["organisasjonsform.kode"], "naeringskode": r["naeringskode1.kode"],
            "naering": r["naeringskode1.beskrivelse"], "adresse": clean(r[f"{a}.adresse"]),
            "postnummer": r[f"{a}.postnummer"], "poststed": r[f"{a}.poststed"], "kommune": r[f"{a}.kommune"],
            "kommunenummer": knr, "fylke": FYLKE.get(knr[:2], ""), "hjemmeside": r["hjemmeside"],
            "epost": r["epostadresse"], "telefon": r["telefon"], "mobil": r["mobil"],
            "antall_ansatte": r["antallAnsatte"], "stiftet": r["stiftelsesdato"], "treff": why,
            "aktivitet": clean(r.get("aktivitet", ""))[:300],
        }

    # Sub-units: the physical shop is often a sub-unit of a farm (ENK/AS).
    for r in rows(under_path):
        if r.get("nedleggelsesdato"):
            continue
        parent = parents.get(r["overordnetEnhet"], {})
        codes = (r["naeringskode1.kode"], r["naeringskode2.kode"], r["naeringskode3.kode"])
        text = " ".join((r["naeringskode1.beskrivelse"], parent.get("aktivitet", "") if STRONG.search(r["navn"]) else ""))
        tier, why = classify(r["navn"], text, codes)
        if not tier:
            continue
        # The sub-unit's own name must carry the signal; otherwise the parent row covers it.
        if not (STRONG.search(r["navn"]) or WEAK.search(r["navn"])):
            continue
        a = "beliggenhetsadresse"
        if not r[f"{a}.postnummer"]:
            a = "postadresse"
        knr = r[f"{a}.kommunenummer"]
        orgnr = r["organisasjonsnummer"]
        hits[orgnr] = {
            "tier": tier, "kilde": "Underenhet", "organisasjonsnummer": orgnr,
            "overordnet_orgnr": r["overordnetEnhet"], "navn": clean(r["navn"]),
            "foretak_navn": clean(parent.get("navn", "")), "organisasjonsform": r["organisasjonsform.kode"],
            "naeringskode": r["naeringskode1.kode"], "naering": r["naeringskode1.beskrivelse"],
            "adresse": clean(r[f"{a}.adresse"]), "postnummer": r[f"{a}.postnummer"],
            "poststed": r[f"{a}.poststed"], "kommune": r[f"{a}.kommune"], "kommunenummer": knr,
            "fylke": FYLKE.get(knr[:2], ""),
            "hjemmeside": r["hjemmeside"] or parent.get("hjemmeside", ""),
            "epost": r["epostadresse"] or parent.get("epostadresse", ""),
            "telefon": r["telefon"] or parent.get("telefon", ""),
            "mobil": r["mobil"] or parent.get("mobil", ""),
            "antall_ansatte": r["antallAnsatte"], "stiftet": r.get("oppstartsdato", ""), "treff": why,
            "aktivitet": clean(parent.get("aktivitet", ""))[:300],
        }

    # A parent whose sub-unit is the shop: keep the sub-unit (it has the shop address).
    sub_parents = {h["overordnet_orgnr"] for h in hits.values() if h["kilde"] == "Underenhet" and h["tier"] == "A"}
    out = [h for h in hits.values() if not (h["kilde"] == "Enhetsregisteret" and h["organisasjonsnummer"] in sub_parents)]
    out.sort(key=lambda h: (h["tier"], h["postnummer"] or "9999", h["navn"]))

    with open(out_path, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=OUT_FIELDS)
        w.writeheader()
        w.writerows(out)

    from collections import Counter
    print("total", len(out), Counter(h["tier"] for h in out))
    print(Counter((h["tier"], h["fylke"]) for h in out).most_common())


if __name__ == "__main__":
    main(*sys.argv[1:4])
