# Hjem-hero «trykkeriet»

The homepage hero on nottanrop.no. The page is printed while it loads: cream paper, the dusk sky rolls down, the
Oslofjord prints plate by plate (paper and halftone, aqua, green, warm, key ink), each plate sliding from a few px out
of register into place. Then Helt Nøtta drops onto the branch and the headline is set. Afterwards: window lights in
Oslo switch on, the ferry crosses Nesoddtangen → Aker brygge, printed snow, a slight sway and parallax.

Live since 1 Dec 2026. Prototype and notes: `prototype/hero.html`.

## How it is installed (Webflow, page «Hjem»)

| Where | What |
|---|---|
| Page scripts, header | `nanhjemherohead` (inline): sets `html.nt-js`, the once-per-session flag (`nt-trykt` on repeat visits and Save-Data), a 4 s failsafe, and writes in the image preloads + `hjem-hero.css` |
| Page scripts, footer | `nanhjemhero` (hosted): `hjem-hero.js` from jsDelivr, pinned to a commit, with SRI |
| Retired | `nhLasterEnGangPerOkt` and the capsule loader `.nh-loader` (hidden by the CSS; the element can be deleted in the Designer) |

The module takes over `.home-hero_section.is-vinter`. Webflow's own text stays in the page and is editable in the
Designer: the eyebrow (`.hero-vinter_label`), the h1, the paragraph and the «Kjøp nå» button (→ /produkter). The h1
is split into two lines before «redder» if the word is there, otherwise in the middle. The IX2 fly-in on those
elements is switched off by the CSS; their wrappers are animated instead.

## Updating

1. Change `hjem-hero.css` / `hjem-hero.js` / `img/`, push.
2. Point both registered scripts at the new commit: register new versions (the head one carries the base URL; the
   footer one needs a fresh `sha384` integrity hash), apply them to the Hjem page, publish.

Art is built by `tools/hero-trykk.py` (land plates, stencils, lights, squirrel, ferry) and `tools/hero-etikett.py`
(the real Mandelykke label on the jar) from the Magnific originals listed in those scripts. Copy the output from
`prototype/hero/` to `img/`.

## Weight (measured)

Phone, first visit ≈ 222 KB (AVIF land 102, squirrel 51, ferry 12, stencils 50, lights 8). Return visits,
reduced motion and Save-Data skip the stencils. Retina desktop ≈ 584 KB.
