# Gårdsbutikker: every farm shop in Norway, for Nøttanrop's retail outreach

A prospect database of Norwegian farm shops, a map dashboard to work through it, and import files for HubSpot.

```
Brønnøysund bulk registers ─► tools/extract.py ─► tools/geocode.py ─┐
web directories (HANEN, visitnorway …) ─────────► tools/merge_web.py ─► data/gardsbutikker.csv
                                                                        ├─► tools/build_dashboard.js ─► dashboard/ (map + list + shared status)
                                                                        └─► tools/hubspot_csv.py ─► data/hubspot_*.csv (HubSpot import)
```

## Evidence levels

| Tier | Meaning | Use |
|---|---|---|
| **A** | The register's own text (name, registered activity or purpose) says *gårdsbutikk*, *gardsutsal*, *gårdsysteri*, *salg fra gården* …, or a web page calls it a farm shop and we matched it to its org number | Outreach list |
| **W** | A web page (HANEN, visitnorway, regional tourism sites) calls it a farm shop, but we could not match it in the register. The map point is the place, not the address | Outreach list; take contact details from the linked page |
| **B** | Keyword match only: *lokalmat*, *gårdsmat*, *direktesalg*, *foredling og salg* … in a farm, food-production or food-retail industry code | Leads: check before contacting. Many are producers without a shop, and some could be suppliers rather than retailers |

What the register **cannot** see: a farm that runs a shop under a generic activity text ("Jordbruk") and never wrote "gårdsbutikk" anywhere. The web sweep covers part of that gap. HANEN's farm-shop category (`hanen.no/utforsk/32/<fylke>`) and 1881.no's `/gaardsbutikk/` listing would close more of it, but neither host was reachable from the build machine. Run `merge_web.py` again with an export from those sources when you have one.

## Rebuild

```bash
# 1. Bulk registers (≈220 MB, updated nightly)
curl -o /tmp/enheter.csv.gz https://data.brreg.no/enhetsregisteret/api/enheter/lastned/csv
curl -o /tmp/underenheter.csv.gz https://data.brreg.no/enhetsregisteret/api/underenheter/lastned/csv
# 2. Extract, geocode (cache makes re-runs fast), merge web finds
python3 gardsbutikker/tools/extract.py /tmp/enheter.csv.gz /tmp/underenheter.csv.gz /tmp/brreg_hits.csv
python3 gardsbutikker/tools/geocode.py /tmp/brreg_hits.csv /tmp/brreg_geo.csv /tmp/geocache.json
python3 gardsbutikker/tools/merge_web.py /tmp/brreg_geo.csv gardsbutikker/data/web_hits.csv gardsbutikker/data/gardsbutikker.csv
# 3. Outputs
node gardsbutikker/tools/build_dashboard.js gardsbutikker/data/gardsbutikker.csv
python3 gardsbutikker/tools/hubspot_csv.py gardsbutikker/data/gardsbutikker.csv gardsbutikker/data
```

## HubSpot import

HubSpot → *CRM → Import → Start an import → File from computer → One file → One object → Companies*, then upload `data/hubspot_gardsbutikker.csv`. Then import `hubspot_kandidater.csv` separately, if you want the B leads in the CRM at all.

- These columns map to standard company properties on their own: Company name, Company Domain Name, Website URL, Phone Number, Street Address, Postal Code, City, State/Region, Country/Region and Type.
- For the rest (Organisasjonsnummer, Foretak, Kommune, Mobil, Generell e-post, Gårdsbutikk nivå, Næringskode, Næring, Registrert aktivitet, Funnet via, Kilde-URL, Breddegrad, Lengdegrad, Outreach status), pick **Create new property** in the mapping step, in a property group such as "Gårdsbutikk". Make *Gårdsbutikk nivå* and *Outreach status* dropdowns so you can filter and report on them. Outreach status options: Ikke kontaktet, Kontaktet, Interessert, Avtale, Nei, Feil / nedlagt.
- Deduplication: HubSpot matches companies on **Company Domain Name**. Only some shops have a website, so keep *Organisasjonsnummer* as a unique property to catch repeats on a later re-import.
- A shop's email is a company-level address (`Generell e-post`), not a person. Create a contact when you learn who runs the shop.

## Dashboard

`dashboard/` is a static page plus `shops.json` and `norge.json`, published as a private Claude artifact. Outreach status and notes are saved in the artifact's shared database, so everyone with access sees the same pipeline. The map uses the same Norway frame and projection as the shop map (`src/norge.json`).

## Sources and licence

- Enhetsregisteret / Underenhetsregisteret, Brønnøysundregistrene: open data under NLOD 2.0. Downloaded 9 Dec 2026.
- Kartverket address API (ws.geonorge.no), CC BY 4.0. Points are an address where one was found, otherwise a postal-code area.
- Web sources are listed per row in `kilde_url`. Those rows rest on search-result text, not on pages we opened, so check them before outreach.
- Contact details are business contact data from the public register. Check reservations against Brønnøysund's *Reservasjonsregisteret* before any phone sales calls, and include an opt-out line in every email.
