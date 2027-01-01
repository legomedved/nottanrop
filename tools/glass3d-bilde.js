/* Renders the still that «Snu på glasset» shows before the 3D has loaded: node tools/glass3d-bilde.js mandelykke   (or gledespakke, for the gift box)
   Same drawing, same size, transparent, so the swap is not seen. Writes assets/glass3d/nan-3d-<jar>.webp (needs python3 + Pillow). */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), http = require("http"), { execFileSync } = require("child_process");
const R = path.join(__dirname, ".."), slug = process.argv[2] || "mandelykke", ESKE = /^gledespakke/.test(slug), [W, H] = ESKE ? [800, 640] : [600, 800], ut = path.join(R, "assets/glass3d/nan-3d-" + slug);
(async () => {
  const srv = http.createServer((q, r) => { if (q.url === "/") { r.setHeader("content-type", "text/html"); return r.end(`<body style='margin:0'><canvas id=c style='display:block;width:${W}px;height:${H}px'></canvas>`); } const f = path.join(R, q.url); fs.existsSync(f) ? fs.createReadStream(f).pipe(r) : (r.writeHead(404), r.end()); });
  await new Promise((k) => srv.listen(0, k));
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: ESKE ? 1.4 : 1.2, reducedMotion: "reduce" });
  await p.goto("http://localhost:" + srv.address().port + "/"); await p.addScriptTag({ url: "/dist/glass3d.min.js" });
  const u = await p.evaluate(async (s) => { const M = "/assets/glass3d/nan-3d-", A = M + s, eske = /^gledespakke/.test(s) && NanGlass3D.eske(s, M); const g = await NanGlass3D.mount(document.getElementById("c"), eske ? { eske } : { etikett: A + "-etikett.webp", lokk: A + "-lokk.webp", farger: NanGlass3D.FARGER[s] }); return eske ? g.bilde(0, .2, 1, 2.55) : g.bilde(0, .31, 1, 1.47); }, slug);
  fs.writeFileSync(ut + ".png", Buffer.from(u.split(",")[1], "base64")); await b.close(); srv.close();
  execFileSync("python3", ["-c", "import sys,os;from PIL import Image;m=Image.open(sys.argv[1]+'.png');m.save(sys.argv[1]+'.webp',quality=58,alpha_quality=60,method=6);print(m.size,os.path.getsize(sys.argv[1]+'.webp'));os.remove(sys.argv[1]+'.png')", ut], { stdio: "inherit" });
})();
