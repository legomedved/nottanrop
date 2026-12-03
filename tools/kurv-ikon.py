"""Riso emblem for the basket (Kurven): replaces the generic basket illustration in the cart.

Same print logic as tools/meny-ikoner.py and tools/ikon-riso.py, so it sits with the menu emblems:
  plate 1  a wobbly spot-colour disc and the fills, printed ~2 px off register (down-right)
  plate 2  the drawing in brown-black key ink, brushed (displacement) and speckled (ink holes)

Subject: a wicker market basket with one Mandelykke jar standing in it, lid off-register,
an almond on the label. The Nøttanrop basket, not a shopping-cart pictogram.

Run: python3 tools/kurv-ikon.py   -> webflow/butikk/ikoner/nan-emb-kurv.svg
"""
import math, random, os

OUT = os.path.join(os.path.dirname(__file__), "..", "webflow", "butikk", "ikoner")
INK, BROWN, CREAM, ALMOND, CAMEL = "#1B1108", "#5A3A1C", "#FBF7F3", "#F5E0C6", "#C49A6C"
ORANGE, MANGO_L = "#FF7A2A", "#FFC86D"


def wobbly(cx, cy, r, seed, amp=1.0, n=64):
    rnd = random.Random(seed)
    ph = [rnd.uniform(0, 6.28) for _ in range(3)]
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        d = r + amp * (math.sin(3 * a + ph[0]) * .6 + math.sin(5 * a + ph[1]) * .3 + math.sin(9 * a + ph[2]) * .25)
        pts.append((cx + d * math.cos(a), cy + d * math.sin(a)))
    s = ""
    for i, p in enumerate(pts):
        q = pts[(i + 1) % n]
        m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
        s += (f"M{m[0]:.2f} {m[1]:.2f}" if i == 0 else f"Q{p[0]:.2f} {p[1]:.2f} {m[0]:.2f} {m[1]:.2f}")
    p = pts[0]
    return s + f"Q{p[0]:.2f} {p[1]:.2f} {((p[0]+pts[1][0])/2):.2f} {((p[1]+pts[1][1])/2):.2f}Z"


def filters(fid, seed, brush=1.5):
    return f"""<filter id="{fid}i" x="-15%" y="-15%" width="130%" height="130%">
 <feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="{seed % 97}" result="n"/>
 <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -18 13.4" result="holes"/>
 <feComposite in="SourceGraphic" in2="holes" operator="in" result="speck"/>
 <feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="1" seed="{(seed * 3) % 89}" result="w"/>
 <feDisplacementMap in="speck" in2="w" scale="{brush}" xChannelSelector="R" yChannelSelector="G"/>
</filter>
<filter id="{fid}p" x="-15%" y="-15%" width="130%" height="130%">
 <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="{(seed + 5) % 97}" result="n"/>
 <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 7.6" result="holes"/>
 <feComposite in="SourceGraphic" in2="holes" operator="in"/>
</filter>"""


SEED, SIZE = 89, 64
fid = f"nmkur{SEED}"

# basket: rim band + body that narrows to a rounded foot
rim = "M10.5 32.2Q32 30.4 53.5 32.2L53 37Q32 35.6 11 37Z"
body = "M12.2 37L17.4 51.2Q18.4 53.4 21 53.4H43Q45.6 53.4 46.6 51.2L51.8 37Z"
handle = "M13.4 32.6C11.6 3.4 52.4 3.4 50.6 32.6"
# the jar standing in the basket
lid = "M25.6 13.4Q32 12.6 38.4 13.4L38.8 18Q32 17.4 25.2 18Z"
jar = "M24.8 18Q32 17.2 39.2 18Q41.2 19.6 41.2 22.4V33H22.8V22.4Q22.8 19.6 24.8 18Z"
label = "M22.8 21.6Q32 22.6 41.2 21.6V29Q32 30 22.8 29Z"
almond = "M32 22.8C34.4 23.8 34.8 26.6 32 28.4C29.2 26.6 29.6 23.8 32 22.8Z"
# wicker: three courses, stakes that alternate over/under
courses = "M14.6 43.2Q32 44.4 49.4 43.2M16.4 48.2Q32 49.2 47.6 48.2"
stakes = ""
for i, x in enumerate(range(17, 50, 6)):
    for row, (y0, y1) in enumerate(((37.8, 43.2), (43.2, 48.2), (48.2, 52.8))):
        if (i + row) % 2 == 0:
            # the body narrows: pull x toward the centre the lower we go
            k = lambda y: x + (32 - x) * (y - 37) / 16 * .32
            stakes += f"M{k(y0):.2f} {y0}L{k(y1):.2f} {y1}"

disc = f'<path d="{wobbly(SIZE/2 + 1.8, SIZE/2 + 1.6, SIZE*0.40, SEED, amp=1.2)}" fill="{ORANGE}"/>'
plate = (f'<path d="{body}" fill="{CAMEL}"/><path d="{rim}" fill="{MANGO_L}"/>'
         f'<path d="{jar}" fill="{ALMOND}"/><path d="{lid}" fill="{BROWN}"/>'
         f'<path d="{label}" fill="{CREAM}"/><path d="{almond}" fill="{CAMEL}"/>')
ink = (f'<path d="{handle}" stroke-width="2.8"/>'
       f'<path d="{jar}" stroke-width="2.3"/><path d="{lid}" stroke-width="2.3"/>'
       f'<path d="{label}" stroke-width="1.5"/><path d="{almond}" stroke-width="1.5"/>'
       f'<path d="{body}" stroke-width="2.8"/><path d="{rim}" stroke-width="2.6"/>'
       f'<path d="{courses}" stroke-width="1.6"/><path d="{stakes}" stroke-width="1.5"/>'
       '<path d="M27.4 15.6h2.4M18 34.6l1.6-1M45 34.6l1.6-1" stroke-width="1.3"/>')

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SIZE} {SIZE}" width="{SIZE}" height="{SIZE}">'
       f'<title>Kurven</title><defs>{filters(fid, SEED)}</defs>'
       f'<g filter="url(#{fid}p)">{disc}<g transform="translate(1.6 1.3)">{plate}</g></g>'
       f'<g filter="url(#{fid}i)" fill="none" stroke="{INK}" stroke-linecap="round" stroke-linejoin="round">{ink}</g>'
       f'</svg>')
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, "nan-emb-kurv.svg"), "w").write(svg)
print("ok: nan-emb-kurv.svg", len(svg), "bytes")
