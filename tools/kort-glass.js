/* The small jars on the product cards (/produkter, the homepage, «Passer godt med», the gift packs): the same 3D jar as «Snu på
   glasset», rendered small (Lego, 1 Jan 2027: «Build A on staging»). CASHEWDRØM's pale gold prints firmer here, same letters.
   node tools/kort-glass.js [<jar> …] → webflow/produkter-v3/glass-v9/glass-<jar>.{avif,webp}. Needs dist/glass3d.min.js, python3 + Pillow.
   <jar>-230: the 230 g jar on the gift pack cards (Lego, 1 Jan 2027: «Build 230 g cards»), with the gift box's label (nan-3d-230-<jar>, its gold already firm); webp only.
   Then python3 tools/bygg_produkter_v3.py; the cards load the pictures from their own script's commit. */
const { chromium } = require("playwright"), fs = require("fs"), os = require("os"), path = require("path"), http = require("http"), { execFileSync } = require("child_process");
const R = path.join(__dirname, ".."), T = fs.mkdtempSync(path.join(os.tmpdir(), "kort-"));
const ALLE = ["mandelykke", "sunntella", "cashewdrom", "cashewdrom-med-jordbaer", "cashewdrom-med-matcha", "pistasjel", "sunntella-230", "mandelykke-230", "cashewdrom-230", "original-230"], V = process.argv.slice(2).length ? process.argv.slice(2) : ALLE;
const GULL = { cashewdrom: [.33, .64, .49, .59], "cashewdrom-med-jordbaer": [.325, .645, .455, .55], "cashewdrom-med-matcha": [.325, .645, .455, .55] };
const FAST = `import sys;from PIL import Image;import numpy as np
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32);h,w=a.shape[:2];x0,x1,y0,y1=[float(v) for v in sys.argv[3:]];s=(slice(int(y0*h),int(y1*h)),slice(int(x0*w),int(x1*w)))
b=a[s];g=np.clip((236-b.min(-1))/34,0,1)[...,None];a[s]=b*(1-g)+np.float32([176,122,66])*g;Image.fromarray(a.clip(0,255).astype(np.uint8)).save(sys.argv[2])`;
const UT = `import sys,os;from PIL import Image
m=Image.open(sys.argv[1]).convert('RGBA');m=m.crop(m.getchannel('A').point(lambda v:255*(v>20)).getbbox());W=int(sys.argv[3]);m=m.resize((W,round(W*m.height/m.width)),1)
m.save(sys.argv[2]+'.webp',quality=50,alpha_quality=55,method=6);
if sys.argv[4]!='webp':m.save(sys.argv[2]+'.avif',quality=44)
print(os.path.basename(sys.argv[2]),m.size,os.path.getsize(sys.argv[2]+'.webp'))`;
(async () => {
  const srv = http.createServer((q, r) => { if (q.url === "/") { r.setHeader("content-type", "text/html"); return r.end("<body style='margin:0'><canvas id=c style='display:block;width:600px;height:800px'></canvas>"); } const f = q.url.startsWith("/t/") ? path.join(T, q.url.slice(3)) : path.join(R, q.url); fs.existsSync(f) ? fs.createReadStream(f).pipe(r) : (r.writeHead(404), r.end()); });
  await new Promise((k) => srv.listen(0, k));
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const s of V) {
    const l = /-230$/.test(s), o = l ? s.slice(0, -4).replace("original", "cashewdrom") : s; // o: whose lid and filling
    let et = "/assets/glass3d/nan-3d-" + (l ? "230-" + s.slice(0, -4) : s) + "-etikett.webp"; if (GULL[s]) { execFileSync("python3", ["-c", FAST, R + et, path.join(T, s + ".png"), ...GULL[s].map(String)]); et = "/t/" + s + ".png"; }
    const p = await b.newPage({ viewport: { width: 600, height: 800 }, deviceScaleFactor: 1.2, reducedMotion: "reduce" });
    await p.goto("http://localhost:" + srv.address().port + "/"); await p.addScriptTag({ url: "/dist/glass3d.min.js" });
    const u = await p.evaluate(async ([s, e, l]) => { const g = await NanGlass3D.mount(document.getElementById("c"), { etikett: e, lokk: "/assets/glass3d/nan-3d-" + s + "-lokk.webp", farger: l ? { ...NanGlass3D.FARGER[s], form: "g230" } : NanGlass3D.FARGER[s] }); return g.bilde(0, .31, 1, 1.47); }, [o, et, l]);
    const f = path.join(T, s + "-ut.png"); fs.writeFileSync(f, Buffer.from(u.split(",")[1], "base64")); await p.close();
    execFileSync("python3", ["-c", UT, f, path.join(R, "webflow/produkter-v3/glass-v9/glass-" + s), l || /med-/.test(s) ? "400" : "460", l ? "webp" : ""], { stdio: "inherit" });
  }
  await b.close(); srv.close(); fs.rmSync(T, { recursive: true });
})();
