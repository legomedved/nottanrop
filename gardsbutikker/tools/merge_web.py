#!/usr/bin/env python3
"""Merge web-found farm shops into the register list.

Usage: python3 merge_web.py <brreg_geo.csv> <web_hits.csv> <out.csv>

For each web hit:
  1. If a register row already has the same core name in the same county, mark that row
     as confirmed by the web (kilde gets "+web", the source URL is kept).
  2. Otherwise look the name up in the Brønnøysund API (enheter and underenheter) and accept
     a hit only if its municipality or county agrees with the web page. That row becomes tier A
     (a page names it a farm shop, and the register gives its address and org number).
  3. Otherwise keep it as tier W: named as a farm shop on the web, not found in the register.
     Its map point is the place (poststed/kommune) only.
"""
import csv
import json
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from extract import FYLKE, OUT_FIELDS, nace_ok  # noqa: E402
from hubspot_csv import nice  # noqa: E402

BRREG = "https://data.brreg.no/enhetsregisteret/api/"
GEO = "https://ws.geonorge.no/adresser/v1/sok"
NOISE = r"\b(gårdsbutikk(en)?|gardsbutikk(en)?|gårdsutsalg(et)?|gardsutsal(et)?|gårdsbu(a)?|gardsbu(a|di)?|gård(en)?|gard(en)?|as|da|ans|enk|sa|v/.*|farm ?shop|og|&)\b"


def norm(s):
    s = re.sub(r"\(.*?\)|–.*|-\s.*", " ", s.lower())
    s = re.sub(NOISE, " ", s)
    s = unicodedata.normalize("NFKD", s.replace("ø", "o").replace("æ", "ae").replace("å", "a"))
    return " ".join(re.sub(r"[^a-z0-9 ]", " ", s).split())


def get(url):
    for i in range(3):
        try:
            with urllib.request.urlopen(url, timeout=20) as r:
                return json.load(r)
        except Exception:
            time.sleep(1 + i)
    return {}


def brreg_lookup(core, web):
    want_k = (web["kommune"] or "").upper()
    want_f = web["fylke"]
    for kind in ("underenheter", "enheter"):
        data = get(BRREG + kind + "?" + urllib.parse.urlencode({"navn": core, "size": 20}))
        for e in data.get("_embedded", {}).get(kind, []):
            if e.get("konkurs") or e.get("underAvvikling") or e.get("nedleggelsesdato"):
                continue
            a = e.get("beliggenhetsadresse") or e.get("forretningsadresse") or e.get("postadresse") or {}
            knr = a.get("kommunenummer", "")
            ok = (want_k and want_k in (a.get("kommune") or "")) or (want_f and FYLKE.get(knr[:2]) == want_f)
            en = norm(e["navn"]).split()
            nk = (e.get("naeringskode1") or {}).get("kode", "")
            farmish = nace_ok(nk) or re.search(r"g(?:å|aa|a)rd|gartneri|ysteri|bakeri|frukt|bær|egg", e["navn"], re.I)
            # every word of the shop's core name must be in the register name, and the unit must look like food or farming
            if ok and farmish and all(t in en for t in core.split()):
                return e, a, kind
    return None, None, None


def geocode_place(r):
    params = {"postnummer": r["postnummer"]} if r["postnummer"] else (
        {"poststed": r["poststed"]} if r["poststed"] else {"kommunenavn": r["kommune"]} if r["kommune"] else None)
    if not params:
        return "", ""
    d = get(GEO + "?" + urllib.parse.urlencode({**params, "treffPerSide": 1, "utkoordsys": 4258}))
    hits = d.get("adresser", [])
    if not hits:
        return "", ""
    p = hits[0]["representasjonspunkt"]
    return p["lat"], p["lon"]


def main(reg_path, web_path, out_path):
    reg = list(csv.DictReader(open(reg_path, encoding="utf-8")))
    for r in reg:
        r.setdefault("kilde_url", "")
    index = {}
    for r in reg:
        index.setdefault((norm(r["navn"]), r["fylke"]), r)
        if r.get("foretak_navn"):
            index.setdefault((norm(r["foretak_navn"]), r["fylke"]), r)

    stats = {"matched": 0, "api": 0, "web_only": 0}
    for w in csv.DictReader(open(web_path, encoding="utf-8")):
        core = norm(w["navn"])
        if not core:
            continue
        hit = index.get((core, w["fylke"]))
        if not hit:  # loose: core contained in a register name in the same county
            hit = next((r for (n, f), r in index.items() if f == w["fylke"] and len(core) > 4 and re.search(rf"\b{re.escape(core)}\b", n)), None)
        if hit:
            hit["kilde"] += "+web"
            hit["kilde_url"] = w["kilde_url"]
            hit["tier"] = "A"
            stats["matched"] += 1
            continue
        e, a, kind = brreg_lookup(core, w)
        if e and e["organisasjonsnummer"] not in {r["organisasjonsnummer"] for r in reg}:
            knr = a.get("kommunenummer", "")
            nk = e.get("naeringskode1") or {}
            row = {k: "" for k in OUT_FIELDS}
            row.update({
                "tier": "A", "kilde": ("Underenhet" if kind == "underenheter" else "Enhetsregisteret") + "+web",
                "organisasjonsnummer": e["organisasjonsnummer"], "overordnet_orgnr": e.get("overordnetEnhet", ""),
                "navn": w["navn"], "foretak_navn": e["navn"], "organisasjonsform": e["organisasjonsform"]["kode"],
                "naeringskode": nk.get("kode", ""), "naering": nk.get("beskrivelse", ""),
                "adresse": " ".join(a.get("adresse", [])), "postnummer": a.get("postnummer", ""),
                "poststed": a.get("poststed", ""), "kommune": a.get("kommune", ""), "kommunenummer": knr,
                "fylke": FYLKE.get(knr[:2], w["fylke"]), "hjemmeside": e.get("hjemmeside", "") or w["hjemmeside"],
                "epost": e.get("epostadresse", ""), "telefon": e.get("telefon", "") or w["telefon"],
                "mobil": e.get("mobil", ""), "antall_ansatte": e.get("antallAnsatte", ""), "treff": "nettside",
                "aktivitet": " ".join(e.get("aktivitet", []))[:300], "kilde_url": w["kilde_url"],
            })
            row["lat"], row["lon"] = geocode_place({"postnummer": row["postnummer"], "poststed": "", "kommune": ""})
            row["geo_presisjon"] = "postnummer" if row["lat"] else ""
            reg.append(row)
            stats["api"] += 1
            continue
        row = {k: "" for k in reg[0].keys()}
        row.update({
            "tier": "W", "kilde": "Nett", "navn": w["navn"], "adresse": w["adresse"],
            "postnummer": w["postnummer"], "poststed": w["poststed"], "kommune": w["kommune"],
            "fylke": w["fylke"], "hjemmeside": w["hjemmeside"], "telefon": w["telefon"], "epost": w["epost"],
            "treff": "nettside", "kilde_url": w["kilde_url"],
        })
        row["lat"], row["lon"] = geocode_place(row)
        row["geo_presisjon"] = "sted" if row["lat"] else ""
        reg.append(row)
        stats["web_only"] += 1

    for r in reg:
        r["navn"], r["foretak_navn"] = nice(r["navn"]), nice(r.get("foretak_navn", ""))
    fields = list(reg[0].keys())
    for extra in ("kilde_url", "lat", "lon", "geo_presisjon"):
        if extra not in fields:
            fields.append(extra)
    reg.sort(key=lambda r: ({"A": 0, "W": 1, "B": 2}.get(r["tier"], 3), r["postnummer"] or "9999", r["navn"]))
    with open(out_path, "w", encoding="utf-8", newline="") as f:
        wr = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        wr.writeheader()
        wr.writerows(reg)
    print(stats, "total", len(reg))


if __name__ == "__main__":
    main(*sys.argv[1:4])
