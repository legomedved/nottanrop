/* Records the New Year hero on the staging page with the local build, frame by frame. Run: node tools/nyttaar-opptak.js <out-dir>
   Writes nyttaar-{desktop,mobil}.mp4. The falling snow runs on its own clock, so it is left out of the film. Needs ffmpeg. */
const path = require("path"), fs = require("fs"), { execFileSync } = require("child_process"), { chromium } = require("playwright");
const ut = process.argv[2] || ".", ROT = path.join(__dirname, "../webflow/nyttaar/"), FPS = 24, SEK = 15;
(async () => {
  const b = await chromium.launch(), DELER = 2;
  await Promise.all([["desktop", 1440, 900, 1], ["mobil", 390, 844, 2]].flatMap(([n, width, height, deviceScaleFactor]) => Array.from({ length: DELER }, async (_, del) => {
    const p = await b.newPage({ viewport: { width, height }, deviceScaleFactor }), m = path.join(ut, "rammer-" + n); fs.mkdirSync(m, { recursive: true });
    await p.route("https://lokal.test/**", (r) => r.fulfill({ path: ROT + new URL(r.request().url()).pathname.slice(1), headers: { "access-control-allow-origin": "*" } }));
    await p.goto("https://nottanrop-staging.webflow.io/?nyttaar=1", { waitUntil: "domcontentloaded" }); await p.waitForSelector(".nt-ferdig", { state: "attached" });
    await p.addScriptTag({ url: "https://lokal.test/nyttaar.js" }); await p.waitForFunction(() => window.NanNyttaar);
    await p.addStyleTag({ content: ".nt-sno{display:none!important}.ny .ny-sky,.ny .ny-land,.ny canvas.ny-vann{opacity:var(--n)!important;transition:none!important}" });
    await p.evaluate(() => { NanNyttaar.stans(true); document.querySelector(".ny-pause").textContent = "Stans showet"; }); await p.waitForTimeout(2500);
    for (let i = del; i < FPS * SEK; i += DELER) {
      await p.evaluate((t) => { const n = Math.min(1, t / 1.6); document.querySelector(".ny").style.setProperty("--n", n * n * (3 - 2 * n)); NanNyttaar.tid(t); }, i / FPS);
      await p.screenshot({ path: path.join(m, String(i).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 90 });
    }
  })));
  await b.close();
  for (const n of ["desktop", "mobil"]) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", FPS, "-i", path.join(ut, "rammer-" + n, "%04d.jpg"), "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(ut, `nyttaar-${n}.mp4`)]);
})();
