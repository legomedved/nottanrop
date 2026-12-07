/*
  Nøttekjøkkenet — the page's one script: the hero poster (kj-hero.js) and Byttebordet (kj-bytte.js).
  Load on the Nøttekjøkkenet page, pinned to a commit:
    <script src="https://cdn.jsdelivr.net/gh/legomedved/nottanrop@<commit>/dist/kjokken.min.js" defer></script>
  Each part is progressive: if its anchor is missing, it does nothing and the page stays as Webflow made it.
*/
import { kjokkenHero } from "./kj-hero.js";
import { byttebordet } from "./kj-bytte.js";

// assets live next to the script: .../dist/kjokken.min.js → .../assets/
const me = document.currentScript && document.currentScript.src;
const ASSETS = me ? me.replace(/dist\/[^/]*$/, "assets/") : "/assets/";
const kjor = () => { kjokkenHero(ASSETS); byttebordet(ASSETS); };
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kjor);
else kjor();
