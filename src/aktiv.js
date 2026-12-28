// Where the universe runs. Until Lego says yes it runs only on the Webflow staging domain and on local test pages, so a
// site-wide publish (by anyone) cannot put it on the live domains. Go-live: window.NAN_PU_PAA = true, or widen this test.
export function aktiv(loc, w) {
  if (w && w.NAN_PU_PAA === true) return true;
  if (w && w.NAN_PU_PAA === false) return false;
  const h = (loc && loc.hostname) || "";
  return (loc && loc.protocol === "file:") || h === "localhost" || h === "127.0.0.1" || /\.webflow\.io$/.test(h);
}
