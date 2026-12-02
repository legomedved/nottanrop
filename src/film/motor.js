/*
  The film engine. Task 1: a placeholder that holds one plate for the film's length, then hands off.
  Task 2 replaces the inside with the shot engine; the signature stays.
  spillFilm(rot, skudd, opts) → { hopp(): void, ferdig: Promise<"slutt" | "hoppet"> }
*/
const UT_MS = 600;

export function spillFilm(rot, skudd, opts) {
  const scene = rot.querySelector(".nvf-scene");
  scene.style.background = "#f2c9a0";
  let ferdigNaa = false, svar;
  const ferdig = new Promise((r) => { svar = r; });
  const slutt = (hvordan) => {
    if (ferdigNaa) return;
    ferdigNaa = true;
    clearTimeout(timer);
    rot.style.transition = `opacity ${UT_MS}ms ease`;
    rot.style.opacity = "0";
    setTimeout(() => { rot.remove(); svar(hvordan); }, UT_MS);
  };
  const lengde = skudd.reduce((s, k) => s + k.varighet, 0) * 1000;
  const timer = setTimeout(() => slutt("slutt"), lengde);
  return { hopp: () => slutt("hoppet"), ferdig };
}
