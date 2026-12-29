/*
  The art plate, shared by the product heroes (src/produktunivers.js) and the Nøtteverden film (src/notteverdenfilm.js).
  Art sits on a plate of its own format that covers the stage like object-fit: cover, anchored at a focus point.
  Layer: { id, src | farge, avif?, x2?, z, box: [x, y, w, h] in % of the plate, fit?: "contain" | "cover", blend?, dybde? }
  (farge: a flat placeholder colour instead of a picture; avif: the same picture as AVIF, offered first in a <picture>,
  src is then the fallback; x2: a sharper copy for screens of 2× density and up, offered as srcset 2x;
  dybde: parallax factor, used by the film)
*/
function el(tag, cls, parent) { const n = document.createElement(tag); if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; }

export function legg(stage, plate, format, fokus) {
  const W = stage.clientWidth, H = stage.clientHeight;
  const w = Math.max(W, H * format), h = w / format;
  plate.style.cssText = `width:${w}px;height:${h}px;left:${(W - w) * fokus[0] / 100}px;top:${(H - h) * fokus[1] / 100}px`;
}

// opts.klasse: class of a layer box (default "nan-pu-lag"); opts.utsett: don't request pictures until last() is called
export function byggLag(plate, lag, base, opts = {}) {
  const K = opts.klasse || "nan-pu-lag";
  const layers = {}, loads = [], venter = [];
  lag.forEach((l) => {
    const box = el("div", K + (l.fit === "cover" ? " " + K + "--cover" : ""), plate);
    box.setAttribute("data-lag", l.id);
    box.style.cssText = `left:${l.box[0]}%;top:${l.box[1]}%;width:${l.box[2]}%;height:${l.box[3]}%;z-index:${l.z}` + (l.blend ? `;mix-blend-mode:${l.blend}` : "");
    layers[l.id] = box;
    if (l.farge) { box.style.background = l.farge; return; }
    // with an AVIF version the browser picks the format itself (<source type>), so nothing waits on a format test
    const pic = l.avif ? el("picture", "", box) : null;
    const kilde = pic ? el("source", "", pic) : null;
    if (kilde) kilde.type = "image/avif";
    const img = el("img", "", pic || box); img.alt = ""; img.decoding = "async";
    if (l.id === "rom") img.setAttribute("fetchpriority", "high"); // the hero's room is the page's largest picture
    loads.push(new Promise((res) => {
      img.onload = res;
      img.onerror = () => { img.classList.add("nan-pu-feil"); res(); };
    }));
    const src = l.src.startsWith("@") || /^https?:/.test(l.src) ? l.src : base + l.src;
    const url = (s) => (s.startsWith("@") || /^https?:/.test(s) ? s : base + s);
    venter.push(() => {
      if (kilde) kilde.srcset = url(l.avif);
      if (l.x2) img.srcset = `${src} 1x, ${url(l.x2)} 2x`;
      img.src = src;
    });
  });
  let sendt = false;
  const last = () => { if (sendt) return; sendt = true; venter.forEach((f) => f()); };
  if (!opts.utsett) last();
  return { layers, loaded: Promise.all(loads), last };
}
