/* Flattens the Mandelykke kitchen (the product hero's layers from src/produkter.js, placed by src/plate.js) into one
   picture per crop for the Nøtteverden film's kitchen shot: assets/notteverden-film/nan-film-kjokken-{desktop,mobil}.{avif,webp}.
   The sky behind the window is the product hero's CSS gradient (src/produktunivers.css), so it is painted behind the layers.
   Renders at the plate's native size (the room picture's own pixels), so nothing is resampled twice.
   30 Dec 2026: the hero's layers now include Helt Nøtta himself (src/produkter.js). To render the empty film kitchen again,
   check out commit eaab93c first, where the room, window and jar were separate layers.
   Run: node tools/film-kjokken.js   (needs esbuild, playwright and python3 with Pillow) */
const fs = require("fs"), path = require("path"), http = require("http"), { execFileSync } = require("child_process");
const esbuild = require("esbuild");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), UT = path.join(ROOT, "assets/notteverden-film");
const MAAL = { desktop: [1344, 752], mobil: [752, 1546] };
const MAKS_KB = 195;

(async () => {
  fs.mkdirSync(UT, { recursive: true });
  const js = esbuild.buildSync({ stdin: { contents: 'import { PRODUKTER } from "./src/produkter.js"; import { byggLag } from "./src/plate.js"; window.__k = { PRODUKTER, byggLag };', resolveDir: ROOT }, bundle: true, format: "iife", write: false }).outputFiles[0].text;
  const css = fs.readFileSync(path.join(ROOT, "src/produktunivers.css"), "utf8");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": f.endsWith(".webp") ? "image/webp" : "text/html" }); fs.createReadStream(f).pipe(r); }).listen(0);
  await new Promise((r) => srv.on("listening", r));
  const b = await chromium.launch();
  for (const [crop, [w, h]] of Object.entries(MAAL)) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(`http://localhost:${srv.address().port}/README.md`).catch(() => {});
    await p.setContent(`<!doctype html><style>html,body{margin:0}${css}</style><div class="nan-pu" style="background:linear-gradient(180deg,#f6c3ad 0%,#ffb48a 34%,#ffd3b8 62%,#fbf7f3 100%);position:relative;width:${w}px;height:${h}px;overflow:hidden"><div class="nan-pu-plate" style="position:absolute;inset:0"></div></div>`);
    await p.addScriptTag({ content: js });
    await p.evaluate(async ({ crop, base }) => {
      const { PRODUKTER, byggLag } = window.__k;
      const b = byggLag(document.querySelector(".nan-pu-plate"), PRODUKTER.mandelykke.lag[crop], base);
      await b.loaded;
      if (document.querySelector(".nan-pu-feil")) throw new Error("a layer did not load");
      await Promise.all([...document.images].map((i) => i.decode()));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, { crop, base: `http://localhost:${srv.address().port}/` });
    const png = path.join(UT, `.kjokken-${crop}.png`), webp = path.join(UT, `nan-film-kjokken-${crop}.webp`);
    await p.screenshot({ path: png });
    execFileSync("python3", ["-c", `
import sys, os
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB")
for q in (82, 76, 70, 64):
    im.save(sys.argv[2], "WEBP", quality=q, method=6)
    if os.path.getsize(sys.argv[2]) <= ${MAKS_KB} * 1024: break
print(os.path.basename(sys.argv[2]), im.size, os.path.getsize(sys.argv[2]) // 1024, "KB", "q", q)
for q in range(64, 49, -2):
    im.save(sys.argv[3], "AVIF", quality=q)
    if os.path.getsize(sys.argv[3]) <= ${MAKS_KB} * 1024: break
print(os.path.basename(sys.argv[3]), im.size, os.path.getsize(sys.argv[3]) // 1024, "KB", "q", q)
`, png, webp, webp.replace(/\.webp$/, ".avif")], { stdio: "inherit" });
    fs.unlinkSync(png);
  }
  await b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
