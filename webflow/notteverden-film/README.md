# Nøtteverden film on Webflow

The film (`src/notteverdenfilm.js`, built to `dist/notteverdenfilm.min.js`) plays once per visit on the Nøtteverden page
(`/notteverden`, page id `693eb2bc3e42b68a1bb206e9`, site "Nøttanrop" `693eb2bc3e42b68a1bb20701`).

## What goes where

| Page settings → Custom code | File | What it does |
|---|---|---|
| Head (after the stratosphere-hero style) | `head.html` | Decides before the first paint whether the film plays; if so, keeps the page hidden until the film covers it. Lifts by itself after 3.5 s. |
| Before `</body>` (after the Nøttekart script) | `footer.html` | `NAN_FILM_BASE` and the film script, both pinned to one commit on jsDelivr. |

Needs Webflow's GSAP with MotionPathPlugin on the site (Site settings → GSAP): it is on. The hero must keep its
classes `nh-nv`, `nh-nv__img` and `nh-nv__art` (with the routes SVG inside).

## Update

1. Build and test: `npm run build:film`, `node tools/film-test.js <out-dir>`.
2. Commit and push; put the new commit hash in both lines of `footer.html` and in the page footer code.
3. Publish to staging (the webflow.io subdomain), then run `node tools/film-test.js <out-dir> --url https://nottanrop-staging.webflow.io/notteverden`.
4. Publish to the live domains only on Lego's yes.

## Switch off / roll back

- Off: delete the film block from the page head and the film block from the page footer, then publish. The page is
  exactly as before (Helt Nøtta lives in the hero only through the film script, so he goes too).
- Back to an earlier version: put the earlier commit hash in `footer.html` and the page footer. Every commit stays on jsDelivr.
- One visitor, without publishing: `?film=0` turns it off, `?film=1` forces it (still never with reduced motion).

## Staging log

- 2026-12-03: staged at `b851a34`. `tools/film-test.js --url` (staging): all 47 checks pass, desktop and mobile, also on a cold
  jsDelivr cache (that run found the kitchen arriving late on mobile; pictures are now requested two shots ahead).
  Webflow's own site bundle throws `l is not a function` on every page (also on the live site, also without the film);
  it is not the film's, and the check notes it instead of failing on it.
- 2026-12-03: live (gate 3, Lego's yes): published to nottanrop.no, www.nottanrop.no, xn--nttanrop-54a.no and www, at
  `b851a34`. `tools/film-test.js --url https://www.nottanrop.no/notteverden`: all 47 checks pass, run twice.
