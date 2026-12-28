# Mandelykke: tekst og kilder (utkast)

Plan Task 6. Every line of copy on the Mandelykke page (`/produkt/mandelykke`), with its slot and its source.
Status of every line: **utkast** (draft) until Lego approves it. Anything he does not approve stays out; its slot hides
itself (`data-nan-kilde=""`). Written 3 Dec 2026.

**Where the copy lives (3 Dec, step 2):** in the **Produktunivers** CMS collection (item `mandelykke`), not in Produkter:
Produkter is at Webflow's field limit. All nine sections are on staging (`nottanrop-staging.webflow.io/produkt/mandelykke`);
none of it is on the live domains. How it is wired: `webflow/produktunivers/mal-kart.md`.

Rules applied: no fact without a source; no "kilde til protein"; no "økologisk" until certified; no competitor named;
no health or nutrition claims beyond the label.

Source labels: **[Lego]** said or confirmed by Lego · **[notter.json]** in the Nøtteverden ledger with sources that were
opened (`src/notter.json`, `mandel`) · **[etikett]** the jar's label · **[KILDE MANGLER]** needs a source that is not yet read.

---

## 1. Hero (`hero`)

| Line | Text | Source |
|---|---|---|
| Eyebrow | Håndlaget ved Oslofjorden | [Lego] (current page) |
| Name | Mandelykke | — |
| Line | 100% mandelsmør, 0% tull. | [Lego] (current page) — keep, or Lego's new line |
| Line, alternative | Mandler og en klype salt. Mer trengs ikke. | utkast, alternative only |
| Alt text | Et glass Mandelykke på et kjøkkenbord i skumringen, med Oslofjorden og blomstrende mandeltrær i vinduet. | describes the art |

**Shop: open** [Lego, 3 Dec]. `handlekurv.js` already swaps "Si ifra når vi åpner" for the buy block ("Velg størrelse",
"Legg i kurven"). The rebuilt hero keeps the `.nan-kjop` block as it is.

## 2. Timen (`time`)

| Line | Text | Source |
|---|---|---|
| Eyebrow | Tirsdag i skumringen | the spine (spec 2) |
| Heading | Hvert glass har sin time | utkast |
| Text | Seks glass, seks tider på døgnet. Mandelykke er en helt vanlig tirsdag hos en venn, når det begynner å mørkne. | utkast |
| Strip labels | Søndag morgen · Morgentåke · Midtsommer, middag · Gyllen time · Tirsdag i skumringen · Klokka to om natta | placeholders (`src/timer.js`), Lego's voice |

## 3. Feltet (`felt`)

| Line | Text | Source |
|---|---|---|
| Eyebrow | Feltet | — |
| Heading | Central Valley, California | [Lego] 2 Dec 2026: the almonds come from California, Central Valley |
| Text | Mandlene våre vokser i Central Valley i California. Over halvparten av verdens mandler kommer derfra. | origin [Lego]; share [notter.json] (Wikipedia: Almond, SNL: mandel, both opened) |
| Optional fact | Ville mandler er bitre og giftige. Den søte mandelen vi spiser, skyldes én liten mutasjon i ett gen, fant forskere i 2019, og det var den som ble dyrket. | Sánchez-Pérez et al., *Science* 364:1095 (2019), doi:10.1126/science.aav8197; abstract read on PubMed 31197015: «Wild almond species accumulate the bitter and toxic cyanogenic diglucoside amygdalin. Almond domestication was enabled by the selection of genotypes harboring sweet kernels.» … «A nonsynonymous point mutation (Leu to Phe) in the dimerization domain of bHLH2 … resulting in the sweet kernel trait.» |

`data-nan-kilde`: https://snl.no/mandel (the share). The optional fact: https://pubmed.ncbi.nlm.nih.gov/31197015/ (also added to
`mandel.fakta` in `src/notter.json`). Wording kept careful: one study ("fant forskere"), "bitre og giftige", not "deadly";
the gene sits in a cluster of five, so not "one gene decides the taste". When and where almonds were domesticated: no
source read, so not said.

**Three numbers disagree on the live site** for California's share: "over halvparten" (this page's card), "det meste
av verdens mandler" (Opphavet text) and "80%" (the old `/product/` page). Only "over halvparten" has an opened
source in the ledger. Proposal: use "over halvparten" everywhere.

## 4. Skapningen (`skapning`): sourced; on staging

| Line | Text | Source |
|---|---|---|
| Eyebrow | Skapningen | — |
| Heading | Honningbien | — |
| Text 1 | De fleste mandeltrær kan ikke befrukte seg selv. Bier må bære pollen fra tre til tre, ellers blir det ingen mandler. | UC ANR, *The Bee Gardener*, «No Bees, No Almonds» (2018): «the flower is self-infertile, so pollen must be transferred between plants by bees for nuts to be produced. Simply put: no bees, no almonds.» https://ucanr.edu/blog/bee-gardener/article/no-bees-no-almonds · "De fleste": self-fertile varieties such as Independence exist, and bees still raise their yield: UC ANR *Bug Squad* (2024): «access to honey bee pollination significantly improves nut set and whole tree yields» https://ucanr.edu/blog/bug-squad/article/researchers-announce-findings-self-compatible-almond-variety |
| Text 2 | Hver vår trenger mandellundene i California mer enn en million bikuber, omtrent én kube per to mål. | «California's almond orchards need more than a million honey bee colonies every season» (UC ANR *Bug Squad*, 2024, above) · «Two honey bee hives per acre of almond trees is required for good pollination» (UC ANR 2018, above; 1 acre ≈ 4 mål) |

`data-nan-kilde`: https://ucanr.edu/blog/bee-gardener/article/no-bees-no-almonds

Left out: the share of all US hives that go to the almond bloom (USDA ERS gives 60–75 %, but from 2014) and newer
colony counts (about 2.7 million in 2024, not opened). Numbers like these need their year beside them, and the page is
better without them.

## 5. Ingredienser (`ingredienser`): replaces "Hva er inni glasset?" and the duplicate "Ingredienser" card

| Ingredient | Why (one line) | Source |
|---|---|---|
| Mandel | Hele smaken. Vi rister dem sakte, til de dufter som et bakeri klokka seks om morgenen. | [Lego] (current "Opphavet" text) |
| Havsalt | En klype, så du kjenner mandelen. | [etikett] "Ristede mandler, havsalt" |
| Heading | To ting. Det er alt. | [etikett] |

**Removed from this page:** the Vitamin E card ("dekker nesten en tredjedel av dagsbehovet") and the Magnesium card
("Rik kilde til magnesium, viktig for muskel- og nervefunksjon. Særlig relevant etter trening."). Both are nutrition or
health claims beyond the label. Under the EU rules a claim like that has to meet exact conditions and use approved
wording [inference; not checked against the regulation here]. The "Sunt fett" card goes too, for the same reason.

## 6. Slik lages det (`prosess`)

| Line | Text | Source |
|---|---|---|
| Eyebrow | Slik lages det | — |
| Heading | Ristet, skilt, kvernet | utkast |
| Text 1 | Vi kjøper mandlene hele og rister dem selv, sakte. Skallrestene løsner og blåses bort. | [Lego] (current text, spec 5.3) |
| Text 2 | Så går de på stein i elleve timer, om natten, i en gammel iskiosk ved Oslofjorden. Lenger enn det, og smøret tykner. Det har vi lært på den harde måten. | [Lego] confirmed 11 hours (2 Dec); kiosk and the rest: current text |
| Text 3 | Barbora fyller alltid kverna litt ekstra. Da blir det et glass til overs, til noen du skal besøke. Bedre enn en kjedelig sjokolade fra kiosken. | [Lego] (spec 5, his story) |

**Resolved [Lego, 3 Dec]:** the 11 hours are the grinding ("1. grinding"), on the stone. Text 2 stands.

## 7. Skyggesiden (`skygge`): sourced; approved by Lego 4 Dec, on staging

| Line | Text | Source |
|---|---|---|
| Heading | Det koster vann | utkast |
| Text 1 | Mandeltrær er tørste. I store deler av California bærer de best med 1,4 til 1,5 meter vann i året. | Doll & Shackel, UC ANR Publication 8515 (2015): «they produce maximally with 54 to 58 inches in many areas of California» (54–58 in = 1.37–1.47 m) https://ucanr.edu/sites/default/files/2021-06/352380.pdf |
| Text 2 | Fra 2010 til 2019 vokste mandelarealet i California med 79 prosent, mye av det i områder som lever av grunnvann. I tiåret fram til 2020 sank vannet i langt flere brønner enn det steg i. | Ma et al., *California Agriculture* (UC ANR, peer-reviewed), 2022: «From 2010 to 2019, almond acreage in the state increased by 79%» · «The expansion of almond orchards has increased irrigation demand in areas that rely heavily on groundwater reserves» · «28.4% of monitored wells had a water level decrease of 5 to 25 feet and 9.6% … more than 25 feet. Over that same period, 14.8% of wells showed an increase» https://ucanr.edu/sites/default/files/2024-06/399025.pdf |
| Text 3 | Siden 2014 krever California at grunnvannet skal tas ut og fylles på i takt. | same paper: «SGMA requires groundwater-dependent regions to halt overdraft and develop plans to reach an annual balance of pumping and recharge» |
| What we do | Hva gjør vi med det? Foreløpig ingenting. Men vi bryr oss, og vi vil ikke late som det ikke finnes. | [Lego, 3 Dec]: "so far nothing, but we care". Wording **approved [Lego, 4 Dec]** |

`data-nan-kilde`: https://ucanr.edu/sites/default/files/2024-06/399025.pdf

**Left out on purpose:** a litres-per-kilo figure. The one in circulation (about 10,000 L/kg, Fulton et al., funded by
the Almond Board) could not be opened, and such figures swing with method (rain vs irrigation, how much is credited to
hulls and shells). Also left out: the industry's own claim of 33 % less water per pound (not readable from here; its
own pages give different time spans). Not allowed here until certified: that the almonds are organic.

## 8. Oppskrift (`oppskrift`)

| Line | Text | Source |
|---|---|---|
| Eyebrow | Oppskrift | — |
| Heading | En helt vanlig tirsdag | spec 5.3 |
| Text | Grovbrød, et tykt lag Mandelykke, tynne epleskiver og et lite dryss salt på toppen. Spis den ved vinduet mens det mørkner. | utkast (no claims) |

If Nøttekjøkkenet has a Mandelykke recipe, link it instead.

## 9. Gave (`gave`): text only, no button

| Line | Text | Source |
|---|---|---|
| Heading | Ta med et glass | spec 5.3 [Lego] |
| Text | Neste gang du skal på besøk. | utkast |

---

## "Økologisk": answered, not on the page

**Until Debio certifies Nøttanrop: no "økologisk", "øko" or "bio" anywhere**: not on the label, not in the ingredient
list, not on the product page, not in marketing, and no Ø-mark or EU logo. Grinding, packing and labelling are
processing, so the shop exemptions don't apply, and online sales are never exempt.

Sources (read 3 Dec 2026; the key Mattilsynet lines checked twice):
- Mattilsynet, *Hvem er kontrollpliktig etter økologiforskriften*: «Hvis dere produserer og/eller omsetter … bearbeidete
  produkter …, må dere være tilknyttet kontrollordningen og ha en gyldig sertifisering fra Debio.» · «"Bearbeiding"
  omfatter også merking av produkter … Hvis dere ompakker og merker maten, kan dere derfor ikke unntas»
  https://www.mattilsynet.no/mat-og-drikke/matproduksjon/okologisk-mat/veiledning-for-okologiske-naeringsmidler/hvem-er-kontrollpliktig-etter-okologiforskriften
- Mattilsynet, *Når kan du bruke betegnelsen "økologisk"*: «Bare produkter som er laget etter økologiregelverket kan
  merkes eller markedsføres som økologiske.» For the ingredient list: «Kontrollorganets kodenummer skal angis.»
  https://www.mattilsynet.no/mat-og-drikke/matproduksjon/okologisk-mat/veiledning-for-okologiske-naeringsmidler/nar-kan-du-bruke-betegnelsen-okologisk-i-okologisk-naeringsmiddelproduksjon
- Regulation (EU) 2018/848 (Norwegian EEA text on Lovdata), art. 30(1)–(2), 30(5)(b), 32(1)(a), 3(44), 34(2), 35(2), 35(8):
  https://lovdata.no/static/NLX3/32018r0848.pdf · økologiforskriften §§ 2, 5, 6: https://lovdata.no/dokument/SF/forskrift/2022-06-11-1171
- Debio, *Merkeguide*: «Markedsføring av produkter med henvisning til økologisk produksjon kan kun skje når hele
  produksjonen og håndteringsprosessen er godkjent av Debio.» https://debio.no/content/uploads/2025/12/Merkeguide.pdf

Also risky: hinting at it, e.g. "mandler fra en økologisk sertifisert leverandør" (art. 30(2) bans wording that suggests
the ingredients comply). How far that reaches for a neutral sourcing line is the open point: ask Debio, and apply for
approval at the same time. Once certified, "økologisk" in the ingredient list needs the percentage and code NO-ØKO-01.
Not legal advice.

## Lego's decisions, 3 Dec 2026

In his words: "kortsagt stays / shop is open / dont mention nutella / claims beyond the labels out / keeep only sourced infos".

Applied to the live CMS the same day (Produkter items published one by one; no site publish):

- **Kort sagt** stays, for every jar, below the spine. No `data-nan-slot` on it.
- **Nutella** is gone from Sunntella: "Nutella bruker 25% av det alene", "Betydelig mindre enn Nutella",
  "Nutella har 7 ingredienser. Vi har 4." and "Nutella-alternativet" (SEO).
- **Claims beyond the label** are gone from Mandelykke: the Vitamin E card, the Magnesium card ("særlig relevant etter
  trening") and "Sunt fett". The cards now say: Mandel · Havsalt · Søt, ikke bitter (the mutation fact, PubMed
  31197015) · Ingenting annet (what is not in the jar, i.e. the label).
- **Unsourced shares** replaced with what `notter.json` supports: "California produserer 80 %" and "Tyrkia produserer
  70 %" → "over halvparten". "det meste av verdens …" → "over halvparten".
- **Wrong origins** fixed: Sunntella's cocoa "fra Nederland" → "dyrket i Brasil"; strawberries "fra Tsjekkia" → "dyrket i
  Slovakia" (Jordbær and Gledespakke Cashew); "cashewens naturlige bitterhet" (unsourced) → "rørsukker fra Brasil".
- Matcha: "skyggedyrkede teblader, malt til fint pulver" replaces the longer unsourced line. Pistasjel: "frøet i en
  steinfrukt, i familie med cashew og mango".

**The old ecommerce pages** (`/product/<slug>`, 3 jars) got the same edits in the CMS, but Webflow does not let an
ecommerce item be published on its own. They go live with the next site publish (owned by the website-review session).
Until then `/product/sunntella` and `/product/mandelykke` still show the old copy. The site no longer links there.

## Sources: how they were read

All sources were read in full on 3 Dec 2026 (curl; the key quotes checked a second time). The environment's network
was widened for this (Lovdata, EUR-Lex, Mattilsynet, Debio, PubMed, UC ANR, USDA and a few more). Still unreadable from
here: the Almond Board (almonds.org), ScienceDirect, water.ca.gov and USGS. Nothing from them is used.

> 29 Dec 2026: Lego chose «Keep the iskiosk» — «gammel iskiosk» in Text 2 and in the nut-clock line stays, as an approved exception to the no-kiosk rule.
