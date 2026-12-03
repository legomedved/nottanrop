"""Hand-inked riso UI glyphs for Nøttanrop (FAQ toggle, arrows, close).
Two ink layers like a risograph: orange printed slightly off-register under a
brown disc, the glyph knocked out in cream. Edges are wobbled by a seeded
function so every glyph is slightly different, never a perfect circle."""
import math, random, sys, os

def wobbly_circle(cx, cy, r, seed, amp=0.9, n=56):
    rnd = random.Random(seed)
    ph = [rnd.uniform(0, 6.28) for _ in range(3)]
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        d = r + amp * (math.sin(3 * a + ph[0]) * .6 + math.sin(5 * a + ph[1]) * .3 + math.sin(9 * a + ph[2]) * .25)
        pts.append((cx + d * math.cos(a), cy + d * math.sin(a)))
    # smooth closed path with quadratic midpoints
    s = ""
    for i, p in enumerate(pts):
        q = pts[(i + 1) % n]
        m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
        s += (f"M{m[0]:.2f} {m[1]:.2f}" if i == 0 else f"Q{p[0]:.2f} {p[1]:.2f} {m[0]:.2f} {m[1]:.2f}")
    p = pts[0]; m = ((pts[-1][0] + p[0]) / 2, (pts[-1][1] + p[1]) / 2)
    return s + f"Q{p[0]:.2f} {p[1]:.2f} {((p[0]+pts[1][0])/2):.2f} {((p[1]+pts[1][1])/2):.2f}Z"

DEFS = """<defs>
<filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
 <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="{seed}" result="n"/>
 <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -20 14.6" result="holes"/>
 <feComposite in="SourceGraphic" in2="holes" operator="in" result="speck"/>
 <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="1" seed="{seed2}" result="w"/>
 <feDisplacementMap in="speck" in2="w" scale="1.1" xChannelSelector="R" yChannelSelector="G"/>
</filter>
</defs>"""

GLYPH = {
  # brush-like strokes: round caps, slightly uneven widths via two passes
  "ned":   ["M15.6 20.4 Q20 25.2 24.1 29.2 Q28.4 24.8 32.6 20.6"],
  "hoyre": ["M20.6 15.6 Q25.4 20 29.2 24 Q24.9 28.3 20.7 32.6"],
  "lukk":  ["M17.4 17.2 Q24 23.9 30.8 30.6", "M30.6 17.4 Q23.8 24.2 17.2 30.9"],
}

def svg(name, title, seed, ink="#5A3A1C", off="#FF7A2A", glyph="#FBF7F3"):
    bg = wobbly_circle(24, 24, 19.2, seed)
    ofs = wobbly_circle(25.9, 25.7, 19.4, seed + 7, amp=1.1)
    strokes = "".join(
        f'<path d="{d}" fill="none" stroke="{glyph}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"/>'
        for d in GLYPH[name] for (w, o) in ((3.6, 1), (2.4, .55)))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48"><title>{title}</title>'
            + DEFS.format(seed=seed % 97, seed2=(seed * 3) % 89)
            + f'<g filter="url(#ink)"><path d="{ofs}" fill="{off}"/></g>'
            + f'<g filter="url(#ink)"><path d="{bg}" fill="{ink}"/>{strokes}</g></svg>')

out = sys.argv[1] if len(sys.argv) > 1 else "."
for name, title, seed in (("ned", "Åpne", 11), ("hoyre", "Neste", 23), ("lukk", "Lukk", 37)):
    open(os.path.join(out, f"nan-ico-{name}-riso.svg"), "w").write(svg(name, title, seed))
# cream variant of close for dark menu backgrounds
open(os.path.join(out, "nan-ico-lukk-riso-krem.svg"), "w").write(svg("lukk", "Lukk", 41, ink="#FBF7F3", off="#FF7A2A", glyph="#5A3A1C"))
print("ok")
