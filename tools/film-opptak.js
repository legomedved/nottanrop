/* Records the Nøtteverden film from the local prototype, desktop and mobile, at 1×, for review (plan Task 5).
   Run: node tools/film-opptak.js <out-dir> [ekstra query, e.g. lek=rolig] [--url <live page>]
   Writes film-{desktop,mobil}.mp4 and film-{desktop,mobil}-stripe.jpg (a frame every 0.5 s). Needs ffmpeg. */
const fs = require("fs"), path = require("path"), http = require("http"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), out = path.resolve(process.argv[2] || ".");
const ui = process.argv.indexOf("--url"), urlArg = ui > 0 ? process.argv[ui + 1] : null;
const q = process.argv[3] && !process.argv[3].startsWith("--") ? "&" + process.argv[3] : "";
const TY = { ".html": "text/html", ".js": "text/javascript", ".webp": "image/webp", ".avif": "image/avif", ".css": "text/css" };
const VP = { desktop: { width: 1280, height: 720 }, mobil: { width: 390, height: 844 } };
fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((qq, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(qq.url, "http://x").pathname)); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": TY[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); }).listen(0, async () => {
  const b = await chromium.launch();
  for (const [navn, vp] of Object.entries(VP)) {
    const dir = path.join(out, "raa-" + navn);
    const ctx = await b.newContext({ viewport: vp, recordVideo: { dir, size: vp } });
    const p = await ctx.newPage();
    const t0 = Date.now();
    await p.goto(urlArg ? urlArg + (urlArg.includes("?") ? "&" : "?") + "film=1" + q : `http://localhost:${srv.address().port}/prototype/notteverden.html?film=1${q}`, { waitUntil: "domcontentloaded" });
    await p.waitForFunction(() => { const o = document.getElementById("nvf"); return o && o.dataset.start; }, null, { timeout: 8000 });
    const start = (Date.now() - t0) / 1000;
    await p.waitForTimeout(14500);
    const v = p.video(); await ctx.close();
    const webm = await v.path(), mp4 = path.join(out, `film-${navn}.mp4`);
    const ss = Math.max(0, start - 0.3).toFixed(2);
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", ss, "-i", webm, "-t", "14", "-vf", "fps=30" + (navn === "desktop" ? ",scale=1280:-2" : ""), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "24", "-movflags", "+faststart", mp4]);
    const w = navn === "desktop" ? 320 : 160;
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", mp4, "-vf", `fps=2,scale=${w}:-2,tile=${navn === "desktop" ? 6 : 10}x${navn === "desktop" ? 5 : 3}`, "-frames:v", "1", path.join(out, `film-${navn}-stripe.jpg`)]);
    console.log(navn, "start", start.toFixed(2), "s →", mp4);
  }
  await b.close(); srv.close();
});
