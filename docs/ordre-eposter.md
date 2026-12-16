# Ordre-eposter: bestillingen er redningen

**Draft, 16 Dec 2026.** Written by Claude; not yet approved by Lego.

The four order emails tell *Første anrop* in short form. The status of the order is the beat of the story:

| Step | Image (Magnific) | Who |
|---|---|---|
| Mottatt | Panel 4, `nan-ill-forste-anrop-04` (SyEbJ8NUb8) | Lubomir and Hasselhoff |
| Pakkes | Panel 5, `nan-ill-forste-anrop-05` (ks8ajVz16B) | Barbora |
| Sendt | Panel 6, `nan-ill-forste-anrop-06` (p86ABw3ehw) | Helt Nøtta |
| Levert | **New:** the doorstep with the jay feather (see the end of this file) | Nøtteskrike's feather, Helt Nøtta far away |

Rules carried over from the codex:
- The text is set in the email (HTML), never drawn into the art.
- The jar shows the real Mandelykke label, composited (codex 5d method). Never AI lettering.
- Every image gets Norwegian alt text.

**[Assumptions to check before building]**
- I haven't checked which system sends the order emails (Shopify, Webflow e-commerce or Brevo), or whether it can send a separate "Pakkes" email. Shopify's standard set is order confirmation, shipping confirmation, out for delivery and delivered. If there is no packing step, merge "Pakkes" into "Mottatt", or drop it.
- "Levert" only works where the carrier reports delivery.
- `{fornavn}`, `{ordrenummer}` and the button links are placeholders for the shop's own variables.

---

## 1. Mottatt

- **Emne:** Anropet er mottatt
- **Forhåndstekst:** Utrykningssentralen har notert bestillingen din.
- **Bilde:** panel 4. *Alt:* «Lubomir tar imot anropet med hodetelefoner på og begge hendene på trommen Hasselhoff.»
- **Overskrift:** Anropet er mottatt.
- **Tekst:**
  Hei {fornavn}.
  Lubomir har tatt imot bestilling {ordrenummer} på Utrykningssentralen, og Hasselhoff har varslet resten av gjengen.
  Du hører fra oss igjen når glassene er pakket.
- **Knapp:** Se bestillingen

## 2. Pakkes

- **Emne:** Glassene dine pakkes
- **Forhåndstekst:** Rett fra kjøkkenet.
- **Bilde:** panel 5. *Alt:* «Barbora fyller et glass mandelsmør fra steinkverna på kjøkkenet.»
- **Overskrift:** Barbora fyller glassene.
- **Tekst:**
  Bestilling {ordrenummer} pakkes nå, for hånd, på kjøkkenet.
  Vi sier fra så snart den er sendt.

## 3. Sendt

- **Emne:** Helt Nøtta er i lufta
- **Forhåndstekst:** Bestillingen din er på vei.
- **Bilde:** panel 6. *Alt:* «Ekornhelten Helt Nøtta flyr over Oslofjorden med et glass Mandelykke i armene.»
- **Overskrift:** Helt Nøtta er i lufta.
- **Tekst:**
  Bestilling {ordrenummer} er sendt.
  Han flyr fort. Pakken tar den vanlige veien, og du kan følge den her.
- **Knapp:** Spor pakken

## 4. Levert

- **Emne:** Levert. Nøtt-nøden er over.
- **Forhåndstekst:** Glassene står hos deg.
- **Bilde:** the doorstep panel. *Alt:* «Et glass Mandelykke med sløyfe står på trappa, med en blågrønn skrikefjær ved siden av.»
- **Overskrift:** Levert.
- **Tekst:**
  Glassene står hos deg nå.
  Fjæra lå igjen etter Nøtteskrika. Hun fulgte med hele veien.
  Smakte det? Svar på denne e-posten. Vi leser alt.
- **Signatur (alle fire):** Ved nøtt-nød – ring oss. · 980 48 585 · nøttanrop.no

---

## The new panel: «Levert» (draft v1, 16 Dec 2026)

A still life with no people: the jar with its orange bow on the granite doorstep, one Nøtteskrike feather leaning against it, the cream panelled door, and the fjord through a gap in the hedge. Far up in the sky, Helt Nøtta flies off. Summer, because order emails run all year (codex: universal means summer).

| Version | Magnific | Verdict |
|---|---|---|
| **B** | jUCXlV4LD0 (`nan-ordre-levert-trapp-fjaer-v1-b`) | **Proposed.** Door, fjord, feather right (aqua with brown bars, white tip), blank label with orange band. Helt Nøtta is tiny; his cape reads brown rather than red-orange. |
| A | gOFIwpISXO (`nan-ordre-levert-trapp-fjaer-v1-a-ikke-valgt`) | Not chosen: no door, Helt Nøtta as a black silhouette. |

References used: panel 6 (p86ABw3ehw), panel 5 (ks8ajVz16B), Nøtteskrike's sheet (LwvudzIswO). Model: Nano Banana Pro.

To finish once chosen:
1. Upscale from 896 × 1200 to the episode's 1080 × 1440, or larger.
2. Wrap the real Mandelykke front panel on the jar (codex 5d), protected from the riso colour-plate step.
3. Run the riso pass so it matches panels 1–6.
4. Leave the upper-left sky clear for the email headline.
