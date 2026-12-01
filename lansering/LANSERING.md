# Lansering 1. desember 2026: tekst, SEO og sosiale medier

Status per 1. des kl. 03 (norsk tid). Alt under «Gjort i Webflow» er lagret i Designeren på nettstedet **Nøttanrop (nottanrop-26)**, men **ikke publisert**.

---

## 0. Stopper: domenet peker på feil nettsted

`nottanrop.no`, `www.nottanrop.no` og `nøttanrop.no` (xn--nttanrop-54a.no) ligger fortsatt på det gamle nettstedet **«& nan - Nøttanrop coming soon»**. Det nye nettstedet har ingen egne domener. Publiserer dere bare det nye, ser ingen det.

1. Gamle nettstedet → Site settings → Publishing → Custom domains: fjern alle fire domenene.
2. Nytt nettsted (Nøttanrop) → Site settings → Publishing: legg dem til. Sett `www.nottanrop.no` som standard. DNS er allerede pekt mot Webflow, så det skal gå uten å røre DNS.
3. Sjekk at det nye nettstedet har en betalt Site plan. Den trengs for eget domene.
4. Publiser. Sjekk SEO-fanen: «Disable Webflow subdomain indexing» skal være på, og sitemap skal være på.
5. Google Search Console: legg til domenet, send inn `https://www.nottanrop.no/sitemap.xml`.

---

## 1. Gjort i Webflow

**Forsiden**
- Hero: «Vinter 2026 · Nettbutikken åpner 1. desember» → **«Vinter 2026 · Nettbutikken er åpen»**
- Stempel på nettbutikk-kortet: «Åpner 1. des» → **«Åpen nå»**
- Forhandlerkort (to steder): «… og snart enda lenger» → **«Finn oss hos utvalgte butikker rundt Oslofjorden, og et par steder lenger unna.»**
- «Nøtta i glasset»: «Ja her er vi, faktisk så nærme av å la deg smake nøtta.» → **«Tre glass, klare til å redde dagen. Velg ditt, så sender vi det fra Oslofjorden.»** Knapp: «Stikk innom butikken» → **«Til nettbutikken»**
- Produktlisten under hoppet over de tre første glassene (offset 3). Forsiden viste derfor Kastanjetta, Pistasjel og Matcha, som ikke er i salg. Nå: kun glass uten «kommer snart», sortert etter `sortering`. Det gir Mandelykke, Sunntella og Cashewdrøm.

**Presse**
- «… i egen nettbutikk fra 1. desember 2026» → **«… og i vår egen nettbutikk på nøttanrop.no.»**
- «… et fullt pressesett kommer snart» → **«Vi sender bilder i høy oppløsning, logo og fakta samme dag, og gjerne en smaksprøve.»**

**Forhandlere**
- Merkelappen «Snart» over kundeportalen → **«Neste steg»** (teksten under sier allerede «etter hvert»)

**Om oss**
- «[Lego skriver denne selv …]» og knappen «Den lange versjonen»: **skjult**. Avsnittet om «Knekken» står godt alene.
- De tre boksene «Bilde kommer» (Kiosken på Nesset): **skjult**. Teksten om Kiosken bærer seg selv.
- «Foto av Barbora kommer»: **skjult**.
- Barboras varedeklarasjon (alle fire feltene var «[Barbora skriver selv]»):
  - Ingredienser: *Mandler, tålmodighet og en tunge som ikke godtar snarveier.*
  - Kan inneholde spor av: *Mandelsmør. Alltid.*
  - Oppbevaring: *På kjøkkenet, med lokket av.*
  - Best før: *Oppskriftene hennes har ingen.*
  - Den røde «todo»-klassen er fjernet.
  - ⚠ Dette er mine formuleringer, ikke Barboras. De bygger bare på det siden allerede sier (mandelsmøret, oppskriftene). Bytt dem når hun vil.
- «5 000 glass har funnet veien hjem til noen ved lansering» → «… hånd til hånd». **Tallet har jeg ikke rørt og ikke kunnet bekrefte. Sjekk at det stemmer.**

**CMS / SEO**
- Alt-tekst lagt til på ni bilder som manglet den: logotype, livsstilsbilde og teksturbilde for Mandelykke, Sunntella og Cashewdrøm.
- Sunntella meta-beskrivelse: «den ærlige Nutella-alternativet» (grammatikkfeil) → «Håndlaget hasselnøtt- og kakaopålegg fra Oslofjorden. Fire ingredienser, null palmeolje. Kjøp Sunntella i nettbutikken.»

**Sjekket og funnet i orden:** title og description på alle offentlige sider; JSON-LD (Organization, WebSite, FAQPage, ContactPage, AboutPage, CollectionPage, breadcrumbs); Open Graph-bilder. «Kommer snart» på de sju nye smakene er riktig og står.

---

## 2. Må gjøres for hånd (Webflow-API-et nektet)

**Nøttekjøkkenet**: API-et kunne ikke lese denne siden, så den har tre linjer igjen. Seksjon `section-oppskrift-teaser`:

| Klasse | Nå | Ny tekst |
|---|---|---|
| `…_eyebrow` | Kommer 1. desember | **Fra testkjøkkenet** |
| `…_heading` | Vi tester fortsatt. Dette står på lista. | **Dette står på benken nå.** |
| `…_lead` | De første oppskriftene kommer samtidig med nettbutikken. Meld deg på Nøttpost nederst på siden, så får du dem først. | **Vi tester hver oppskrift til den sitter. Meld deg på Nøttpost nederst på siden, så får du dem rett i innboksen.** |

Merk: oppskriftskortene lenker til `#`. Det er ærlig så lenge teksten over sier «testkjøkken».

**llms.txt**: Site settings → SEO → llms.txt (last opp `lansering/llms.txt`). Webflow-API-et kan ikke skrive den.

**Småting**
- Den tomme produktlisten viser «No items found.» → «Her er det tomt akkurat nå.»
- Søk: Site settings → Search. Slå på indeksering av CMS-sidene. Forsiden har en Søk-knapp.

---

## 3. Uoverensstemmelser jeg ikke rettet (krever fakta fra dere)

1. **Kakao:** FAQ «Hvor kommer nøttene fra» sier *Kakaopulver — Nederland*. Sunntella-siden og globusen sier *Brasil*. Én av dem er feil.
2. **Salt:** FAQ sier Mandelykke er «ristede mandler og **havsalt**»; etiketten og CMS sier «salt».
3. **Sukker:** FAQ nevner «Kokossukker og rørsukker — Brasil», og allergentabellen sier Sunntella har **kokossukker**. Produktsiden sier **rørsukker**.
4. **Produksjonssted:** FAQ sier «På Nesodden … et kjøkken». Om oss sier Kiosken på Nesset, og schema sier Vinterbro.
5. **Nettbutikk:** FAQ «Hvor kan jeg kjøpe» sier *«Vi jobber med å komme inn i helsekostbutikker»*. Forhandlersiden viser allerede butikker fra Sørlandet til Brumunddal.
6. **«et lite håndverksbakeri i vekst»** i FAQ om økologi. Dere er ikke et bakeri.
7. **Schema `legalName`: «Ramen & Pho AS».** Stemmer det med selskapet som står i kjøpsvilkårene?
8. **Telefon:** nettstedet bruker 929 70 305, merkevareguiden 980 48 585. Velg ett.

---

## 4. Sosiale medier: tekst klar til innliming

### Kan Claude sette opp Meta for dere?

Nei, ikke direkte. Jeg har ingen Meta-tilkobling her, og kontoer må opprettes av et menneske med innlogging, telefon og (for butikk) bankkonto. Slik gjør dere det på cirka 30 minutter:

1. **business.facebook.com** → opprett Business-portefølje «Nøttanrop», med jobb-e-posten.
2. Opprett **Facebook-side** (kategori: *Matprodusent* eller *Nettbutikk*). `facebook.com/nottanrop` er allerede lagt inn i schemaet, så prøv å få det brukernavnet.
3. **Instagram** `@nottanrop` → Innstillinger → bytt til *Profesjonell konto* → *Bedrift* → koble til Facebook-siden.
4. Inviter Barbora som admin i Business-porteføljen. Da eier ingen privat profil merkevaren.
5. **Shopify** → Sales channels → *Facebook & Instagram*: kobler katalogen så dere kan tagge produkter i innlegg (Instagram Shopping). Godkjenning tar 1–3 dager.
6. **Meta Pixel / Conversions API** settes opp fra Shopify-appen, ikke Webflow.
7. **TikTok** `@nottanrop` (står også i schemaet): egen app, bedriftskonto.

Når kontoene finnes, kan jeg skrive innlegg, kalendere og annonsetekster. Publiseringen gjør dere selv, eller dere kobler til et verktøy som Buffer eller Meta Business Suite.

### Instagram-bio (maks 150 tegn)

```
Håndlaget nøttepålegg fra Oslofjorden 🐿️
Mandelykke · Sunntella · Cashewdrøm
Ved nøtt-nød – ring oss ☎️ 929 70 305
👇 Nettbutikken er åpen
```
Navnefelt: `Nøttanrop · nøttepålegg` (gjør dere søkbare på «nøttepålegg»).
Lenke: `https://www.nottanrop.no`

### Facebook

- **Navn:** Nøttanrop
- **Brukernavn:** @nottanrop
- **Kategori:** Matprodusent (sekundær: Nettbutikk)
- **Kort intro (Intro, maks 101 tegn):** Håndlaget nøttepålegg fra Oslofjorden. Ekte nøtter, null palmeolje. Ved nøtt-nød – ring oss.
- **Om (lang):**
  > Nøttanrop begynte med et mandelsmør Barbora laget som gave. Folk smakte og sa det samme: «Dette redder dagen.» Så vi tok dem på ordet.
  >
  > I dag rister vi nøttene selv og kverner dem sakte på stein, i små partier, i en gammel iskiosk ved Oslofjorden. Mandelykke er mandler og salt. Sunntella er hasselnøtt og kakao, uten palmeolje. Cashewdrøm er cashew og kokos. Få ingredienser, ingen tull.
  >
  > Kjøp i nettbutikken på nottanrop.no, hos forhandlere rundt i landet, eller smak før du kjøper på markedene våre.
  >
  > Ved nøtt-nød – ring oss: 929 70 305 · hei@nottanrop.no
- **Knapp:** «Handle nå» → https://www.nottanrop.no/produkter

### TikTok-bio (maks 80 tegn)
```
Nøttepålegg kvernet på stein ved Oslofjorden. Ved nøtt-nød – ring oss ☎️
```

### Google-bedriftsprofil (anbefales; anmeldelsene deres er allerede fra Google)
- **Beskrivelse (750 tegn):** bruk «Om (lang)» over.
- **Kategori:** Matprodusent. Tjenesteområde: Norge, og sett adressen som skjult hvis kiosken ikke tar imot kunder.

### Lanseringsinnlegg (Instagram + Facebook)

**Karusell, bilde 1:** Helt Nøtta-heroen med teksten «Nettbutikken er åpen».

> Rrring! ☎️
>
> Nettbutikken er åpen. Fra i dag kan du bestille Mandelykke, Sunntella og Cashewdrøm rett hjem, kvernet på stein ved Oslofjorden og pakket for hånd.
>
> Tre glass. Få ingredienser. Null palmeolje.
> Mandelykke er mandler og salt. Det er alt.
>
> Helt Nøtta redder jula. Lenken er i bio.
>
> #nøttanrop #nøttesmør #mandelsmør #håndlaget #oslofjorden #norskmat #palmeoljefri #julegave

**Story (3 ruter):**
1. «Ved nøtt-nød …» (siren-gif)
2. «… er nettbutikken åpen» + lenkeklistremerke → nottanrop.no/produkter
3. Avstemning: «Hvilket glass først?» Mandelykke / Sunntella

**Fest øverst på profilen:** lanseringsinnlegget, Nøtteverden-karusellen (`carousel/out/`), og et innlegg «Hvem er vi» basert på Om oss-tidslinjen.
