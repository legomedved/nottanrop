# Returning price tag and the jar's light

31 December 2026. Approved by Lego in chat: «Build tag and lights» (staging).

**Why.** On a phone, a jar's buy button leaves after the first screens and never returns; the next thing for sale is another jar, 9 to 12 screens down. And Lego loves the clock's glow and wants it "mildly", "here and there".

**The tag.** A paper tag at the bottom of the six jar pages: name, chosen size, price, the hero's button text. Shown once the hero's button has scrolled out above, hidden when it returns and from «Passer godt med» down. It presses the hero's button, so the shop logic stays in `handlekurv.js`.

**The light.** The clock's light, standing still: behind the label on the six jar pages, and on the front page's shelf behind the jar whose hour it is (dusk Mandelykke, morning Sunntella, night Cashewdrøm; in the other jars' hours the shelf rests).

**Rules.** One light per screen, on bare paper only, the jar's own accent, from the lower left. Only the clock's light moves. Tried and rejected: the shop grid (cards too close), the cart button (smudges the text).

**Approaches.** (1) Inside `produktunivers.min.js` and the shelf script: two bundles that other branches are changing now. (2) A second buy box in the tag: duplicates stock and preorder logic. (3, chosen) One small separate script that reads the page and presses the existing button.

**Gate.** Runs on `*.webflow.io` only. Live: `window.NAN_LAPP_LYS = true` before the script, on Lego's yes. Off: `false`, or remove the script.

**Test.** `node tools/lapp-lys-test.js <out-dir>` injects the local file into staging; `--publisert` tests the published one.
