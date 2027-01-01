/* The jar that opens on the card «Hva gjør jeg med glasset?» (/produkter): the same 3D jar in two layers on one canvas, the open jar
   (neck, rim, the filling with one turn of a spoon) and its lid. node tools/kort-aapen.js [<jar> …] → webflow/produkter-v3/aapen/. */
const { chromium } = require("playwright"), fs = require("fs"), os = require("os"), path = require("path"), http = require("http"), { execFileSync } = require("child_process");
const R = path.join(__dirname, ".."), T = fs.mkdtempSync(path.join(os.tmpdir(), "aapen-"));
// its own fresh build of src/glass3d.js: dist/ belongs to the product pages and carries their fingerprint
execFileSync("npx", ["esbuild", "src/glass3d.js", "--bundle", "--minify", "--format=iife", "--target=es2020", "--outfile=" + path.join(T, "g.js")], { cwd: R, stdio: "ignore" });
const V = process.argv.slice(2).length ? process.argv.slice(2) : ["mandelykke", "sunntella", "cashewdrom", "cashewdrom-med-jordbaer", "cashewdrom-med-matcha", "pistasjel"];
const GULL = { cashewdrom: [.33, .64, .49, .59], "cashewdrom-med-jordbaer": [.325, .645, .455, .55], "cashewdrom-med-matcha": [.325, .645, .455, .55] };
const FAST = `import sys;from PIL import Image;import numpy as np
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32);h,w=a.shape[:2];x0,x1,y0,y1=[float(v) for v in sys.argv[3:]];s=(slice(int(y0*h),int(y1*h)),slice(int(x0*w),int(x1*w)))
b=a[s];g=np.clip((236-b.min(-1))/34,0,1)[...,None];a[s]=b*(1-g)+np.float32([176,122,66])*g;Image.fromarray(a.clip(0,255).astype(np.uint8)).save(sys.argv[2])`;
const UT = `import sys;from PIL import Image
k,l=[Image.open(f).convert('RGBA') for f in sys.argv[1:3]];a=k.copy();a.alpha_composite(l);b=a.getchannel('A').point(lambda v:255*(v>20)).getbbox()
for m,n in((k,'krukke'),(l,'lokk')):
    m=m.crop(b);m=m.resize((int(sys.argv[4]),round(int(sys.argv[4])*m.height/m.width)),1)
    if n=='lokk':m=m.crop((0,0,m.width,l.crop(b).getbbox()[3]*m.height//(b[3]-b[1])+2))
    m.save(f'{sys.argv[3]}-{n}.avif',quality=46);m.resize((300,round(300*m.height/m.width)),1).save(f'{sys.argv[3]}-{n}.webp',quality=45,alpha_quality=50,method=6);print(sys.argv[3].split('/')[-1],n,m.size)`;
(async () => {
  const srv = http.createServer((q, r) => { if (q.url === "/") { r.setHeader("content-type", "text/html"); return r.end("<body style='margin:0'><canvas id=c style='display:block;width:600px;height:800px'></canvas>"); } const f = q.url.startsWith("/t/") ? path.join(T, q.url.slice(3)) : q.url === "/d" ? path.join(T, "g.js") : path.join(R, q.url); fs.existsSync(f) ? fs.createReadStream(f).pipe(r) : (r.writeHead(404), r.end()); });
  await new Promise((k) => srv.listen(0, k)); fs.mkdirSync(path.join(R, "webflow/produkter-v3/aapen"), { recursive: true });
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const s of V) {
    let et = "/assets/glass3d/nan-3d-" + s + "-etikett.webp"; if (GULL[s]) { execFileSync("python3", ["-c", FAST, R + et, path.join(T, s + ".png"), ...GULL[s].map(String)]); et = "/t/" + s + ".png"; }
    const F = [];
    for (const d of ["krukke", "lokk"]) {
      const p = await b.newPage({ viewport: { width: 600, height: 800 }, deviceScaleFactor: 1.2, reducedMotion: "reduce" }); p.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 600)));
      await p.goto("http://localhost:" + srv.address().port + "/"); await p.addScriptTag({ url: "/d" });
      const u = await p.evaluate(async ([s, e, d]) => { const g = await NanGlass3D.mount(document.getElementById("c"), { etikett: e, lokk: "/assets/glass3d/nan-3d-" + s + "-lokk.webp", farger: NanGlass3D.FARGER[s], aapen: d }); return g.bilde(0, .31, 1, 1.47); }, [s, et, d]);
      F.push(path.join(T, s + d + ".png")); fs.writeFileSync(F.at(-1), Buffer.from(u.split(",")[1], "base64")); await p.close();
    }
    execFileSync("python3", ["-c", UT, ...F, path.join(R, "webflow/produkter-v3/aapen/" + s), "440"], { stdio: "inherit" });
  }
  await b.close(); srv.close(); fs.rmSync(T, { recursive: true });
})();
