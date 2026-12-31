# Printed jar in 3D (sketch, 31 Dec 2026)

Lego: "dying to know if we can make such quality 3d model with that style". A real 3D jar (three.js), printed live: shade becomes halftone dots, edges become ink lines, grain and paper on top. Light and dots stay still while the jar turns.

- Label: Canva `DAHHbY29ONs` page 3 (Mandelykke 350 g). Lid: Canva `DAHcw7IcpJY`, recoloured orange, handwriting from `art/glass-trykk/lokk.js`.
- Build: copy the folder outside the repo, `npm i three esbuild`, `bash bygg.sh` → `jar.html` (one file, about 830 kB). `skudd.js` takes stills, `prov.js` checks drag, keys and reduced motion.
- A new product needs its label, lid colour and filling colour (`kind==0` in the shader).
- Not on any page. Sizes assume a jar 80 mm wide.
- Round 2 (Lego: "Refine the 3D jar"): brushed glints (`br`), uneven dots, livelier contour, soft tone under the dots, dots that step aside for lettering, the drawing's flat perspective (9° lens), dot size that follows the jar, fewer pixels on slow devices.
