/*
  The guard: does the film play on this visit? Same rules as the head snippet (webflow/notteverden-film/head.html),
  which decides before the first paint. Spec: docs/superpowers/specs/2026-12-02-notteverden-film-design.md
*/
export const NOKKEL = "nan-nvfilm-sett";

// ?film=0 never, reduced motion never, storage blocked never (it would replay every visit),
// ?film=1 always (testing), seen this visit never, data saver never.
export function skalSpille(win) {
  const q = new URLSearchParams(win.location.search).get("film");
  if (q === "0") return false;
  let sett;
  try { sett = win.sessionStorage.getItem(NOKKEL); } catch (e) { return false; }
  if (win.matchMedia && win.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (q === "1") return true;
  if (sett) return false;
  const c = win.navigator.connection;
  if (c && c.saveData) return false;
  return true;
}

export function merkSett(win) {
  try { win.sessionStorage.setItem(NOKKEL, "1"); } catch (e) { /* storage blocked: skalSpille already said no */ }
}
