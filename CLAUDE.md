# Notes for Claude

## Recoleta: don't ask for it, fetch it

The brand's display font is **Recoleta SemiBold**, the only weight we have. It's uploaded to the Nøttanrop Webflow site
(site `693eb2bc3e42b68a1bb20701`, custom fonts). If `fonts-local/Recoleta-SemiBold.otf` is missing:

1. List the site's custom fonts with the Webflow connector (`data_fonts_tool` → `list_fonts`).
2. Download the Recoleta entry's `hostedUrl` to `fonts-local/Recoleta-SemiBold.otf`.

The font is commercial (Latinotype). `fonts-local/` is git-ignored: **never commit the file**, and never put it in a
package that leaves the house. Outlined lettering (PNG, SVG paths) is what printers get.
Fraunces is only a fallback for when the download fails; say so if you use it.
