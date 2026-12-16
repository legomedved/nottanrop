# Ordre-eposter: bestillingen er redningen

**Draft, 16 Dec 2026.** Written by Claude; not yet approved by Lego.

The four order emails tell *Første anrop* in short form. The status of the order is the beat of the story:

| Step | Image (Magnific) | Who |
|---|---|---|
| Mottatt | Panel 4, `nan-ill-forste-anrop-04` (SyEbJ8NUb8) | Lego and Hasselhoff |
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
- **Bilde:** panel 4. *Alt:* «Lego tar imot anropet med hodetelefoner på og begge hendene på trommen Hasselhoff.»
- **Overskrift:** Anropet er mottatt.
- **Tekst:**
  Hei {fornavn}.
  Lego har tatt imot bestilling {ordrenummer} på Utrykningssentralen, og Hasselhoff har varslet resten av gjengen.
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

## The new panel: «Levert» (finished v2, 16 Dec 2026)

A still life with no people: the jar with its orange bow on the granite doorstep, one Nøtteskrike feather leaning against it, the cream panelled door, and the fjord through a gap in the hedge. Far up in the sky, Helt Nøtta flies off. Summer, because order emails run all year (codex: universal means summer).

| Version | Magnific | Verdict |
|---|---|---|
| **B** | jUCXlV4LD0 (`nan-ordre-levert-trapp-fjaer-v1-b`) | **Chosen [decided: Lego, 16 Dec 2026].** Door, fjord, feather right (aqua with brown bars, white tip), blank label with orange band. Helt Nøtta is tiny; his cape reads brown rather than red-orange. |
| A | gOFIwpISXO (`nan-ordre-levert-trapp-fjaer-v1-a-ikke-valgt`) | Not chosen: no door, Helt Nøtta as a black silhouette. |

References used: panel 6 (p86ABw3ehw), panel 5 (ks8ajVz16B), Nøtteskrike's sheet (LwvudzIswO). Model: Nano Banana Pro.

**Finished panel** [made 16 Dec 2026]:

| Step | Magnific | Notes |
|---|---|---|
| Upscale 2× (ultra-sublime) | UPqhyMpwny (`nan-ordre-levert-trapp-fjaer-v1-b-upscale-2x`) | 1792 × 2400, faithful |
| **Final, master** | **IfWiuPhtvE (`nan-ordre-levert-trapp-fjaer-v2-riso-ekte-etikett-2160`)** | 2160 × 2880 |
| **Final, panel size** | **JNKf3hGOq4 (`…-1080`)** | 1080 × 1440. Repo: `art/ordre-eposter/nan-ill-ordre-levert-1080.webp` (372 KB) |

What was done:
1. **Real label (codex 5d).** The Mandelykke front panel (`label700.png`, crop x 335–765, y 24–236) is cylinder-warped with a slight sag to follow the jar's ellipse, fitted to the lit part of the label (x 620–960, y 1397–1611 on the 2× upscale) and multiplied onto the cream only. The bow tails, the feather, the outline and the shadow-side halftone stay on top. The glass highlight takes the label at 80 % so the first stroke of the M still reads. The ø in *Nøttanrop* holds at 2160; at 1080 it is small but present.
2. **Riso pass (codex 5d), scaled to 1792 px:** near-black pulled to `#1B1108`; 6 % paper show-through; ±4 % uneven ink; the colour plate slipped 3 px right and 1 px down with the ink plate sharp; 5 % monochrome grain. The label is protected from the slip. No extra halftone pass: the drawing already has its own.
3. **3:4 crop.** The raw image is 0.747; 5 px were trimmed top and bottom of the 2× file to make 1080 × 1440 exact. The cream border and frame were restored from the source.
4. The upper-left sky stays clear apart from Helt Nøtta, ready for the headline.

**Still open:** Helt Nøtta's cape reads brown at this size, not red-orange. **[proposed]** Leave it: he is a speck on purpose, and repainting him risks the face rules. An email version at 600 × 800 can be cut from the 1080 file once the sending system is chosen.
