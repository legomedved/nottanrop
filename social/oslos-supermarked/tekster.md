# Oslos Supermarked · VIPPA · 12.–13. desember 2026

Tre poster til Instagram/Facebook. Bildene: `out/nan-osm-*.png` (1080 × 1440, 3:4). For 4:5, kjør `SLIDE_H=1350 node social/oslos-supermarked/render.js`.
Tagg alltid @oslossupermarked og @vippaoslo (arrangøren ber om det i briefen).

---

## Hovedpost · Nøtta kommer! (karusell, 5 bilder)
**Bilder:** `nan-osm-post-01.png` til `-05.png`
1. Julemarked-plakaten deres med Helt Nøtta og «Nøtta kommer!»
2. Vi er Lego og Barbora + sortimentet
3. Klassikere som redder dagen + gledespakken
4. Nyheter: Matcha, Jordbær, Pistasjel + Gledespakke Cashew
5. 80 utstillere, dato, tider og inngang

> Nøtta kommer! 🚨
>
> 12.–13. desember står vi på julemarkedet til @oslossupermarked på @vippaoslo, med klassikerne og tre nyheter: Cashewdrøm Matcha, Cashewdrøm Jordbær og Pistasjel.
>
> Og julegaven er løst: gledespakker med tre glass i bærekartong.
>
> 📍 VIPPA, Vippetangen · kl. 12–18
> Gratis inngang første og siste time, ellers 49 kr.
>
> #oslossupermarked #vippa #julemarked #nøttanrop #julegave #vegansk #håndlaget

---

## Post A · Utrykning til Vippa
**Når:** så snart som mulig (3.–5. des). Første helg er i gang, og folk planlegger andre helg.
**Bilder (karusell, 5):** `nan-osm-a-utrykning-01.png` (Nøtt-nød på Vippa?), `-02` (Vi er Lego og Barbora + sortimentet), `-03` (Cashewdrøm-gledespakken), `-04` (neonskiltet deres), `-05` (80 utstillere med dato, tider og inngang)
**Alternativ til `-02`/`-03`:** `nan-osm-a-alt-sortiment-01.png` (produktkortene som på nettsiden)

> Nøtt-nød på Vippa? Vi rykker ut. 🚨
>
> Helt Nøtta har pakket glassene, og vi tar dem med fra Nesodden over fjorden til julemarkedet til @oslossupermarked på @vippaoslo.
>
> 📍 VIPPA, Vippetangen
> 🗓 Lørdag 12. og søndag 13. desember
> 🕛 Kl. 12–18, med gratis inngang første og siste time
>
> Kom og smak deg fram til din favoritt. Vi står der med skjeen klar.
>
> #oslossupermarked #vippa #julemarked #nøttanrop #lagetvedoslofjorden #håndlaget #vegansk

## Post B · Hele gjengen (karusell, 9 bilder)
**Når:** 8.–10. des
**Bilder:** `nan-osm-b-gjengen-01.png` til `-09.png` (siste er «Julemarked»-plakaten deres)

> Hele gjengen kommer til Vippa. 🧡❤️🩵
>
> Sveip og møt dem:
> 🧡 Mandelykke: 100 % mandelsmør, 0 % tull.
> ❤️ Sunntella: hasselnøttpålegg uten drama.
> 🩵 Cashewdrøm: cashew-kokos pålegg som redder dagen.
> 🍓 Cashewdrøm Jordbær, NYHET!
> 💚 Pistasjel, NYHET! Pistasjkrem med kakaosmør og olivenolje.
> 🍵 Cashewdrøm Matcha.
>
> Alt er håndlaget og kvernet på stein, uten palmeolje, ved Oslofjorden. Til slutt: gavepakkene, med tre glass i bærekartong.
>
> Vi ses på @oslossupermarked på @vippaoslo, lørdag 12. og søndag 13. desember, kl. 12–18.
>
> #oslossupermarked #vippa #julegave #nøttesmør #mandelsmør #vegansk #nøttanrop

## Post C · I dag og i morgen
**Når:** lørdag 12. des om morgenen (gjerne også som story søndag)
**Bilder (karusell, 3):** `nan-osm-c-siste-helg-01.png` (vår), `-02` (Tidenes hyggeligste førjulstradisjon), `-03` (Et annerledes, edgy og koselig julemarked)

> Julegaven som redder dagen. 🎁
>
> I dag og i morgen står vi på julemarkedet til @oslossupermarked på @vippaoslo, sammen med kunstnere, kaffebrennere og håndverkere som lager ting som tar tid. Det er sånn vi også vil lage pålegg.
>
> Ta med noen du er glad i, og et handlenett.
>
> 📍 VIPPA, Vippetangen · kl. 12–18
> Gratis inngang første og siste time.
>
> Ved nøtt-nød, ring oss. Eller enda bedre: kom innom.
>
> #oslossupermarked #vippa #julemarked #nøttanrop #handlelokalt

---

### Oslos Supermarked sine bilder
Visuell profil av Sandra Blikås, delt av arrangøren til utstillerne. De står urørt på egne lysbilder, med bare en tynn «Nøttanrop er med»-linje i bildets egen kantfarge. Filene ligger i `art/osm/`, men er holdt utenfor git, fordi repoet er offentlig (jsDelivr) og bildene ikke er våre å spre videre. Legg dem tilbake i `art/osm/` før du rendrer på nytt.

### Må sjekkes før publisering
- **Priser** står ikke på bildene med vilje. Nettsiden (129/159/149 kr) og brand-dokumentet (99/149/119 kr) sier ulike ting. Hvilke priser gjelder på markedet?
- **Helt nøtta-gavepakken:** bilde 7 har en plassholder («Foto kommer»). Bytt ut `.tbd` i `render.js` når fotoet er klart.
- **Jordbær og Matcha** er klippet ut av gavepakke-fotoet, fordi de ennå ikke har drip-klistremerker. Lag klistremerker av dem senere for å matche de tre andre.
- **«Kom og smak»** i post A forutsetter at dere har smaksprøver på standen. Stryk setningen hvis dere ikke har det.
- **Fonten** er Fraunces som stand-in, fordi Recoleta ikke ligger i `fonts-local/` i dette miljøet. Kjør på nytt lokalt med Recoleta for å få endelig typografi.
