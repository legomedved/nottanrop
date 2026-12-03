"""Riso UI glyphs for toggles (FAQ dropdowns): chevron down / up.

Same plates as the menu's glyphs (tools/meny-ikoner.py, glyph()): a brown disc in key ink,
an orange plate printed ~2 px off register down-right, the chevron knocked out in cream,
everything brushed and speckled. «opp» is drawn, not rotated, so the orange plate stays
down-right when a question opens.

Run: python3 tools/riso-glyfer.py   -> webflow/site/ikoner/
"""
import os
here = os.path.dirname(__file__)
OUT = os.path.join(here, "..", "webflow", "site", "ikoner")
os.makedirs(OUT, exist_ok=True)

import math, random
BROWN, CREAM, ORANGE = "#5A3A1C", "#FBF7F3", "#FF7A2A"

def wobbly(cx, cy, r, seed, amp=1.0, n=56):
    rnd = random.Random(seed); ph = [rnd.uniform(0, 6.28) for _ in range(3)]; pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        d = r + amp * (math.sin(3*a+ph[0])*.6 + math.sin(5*a+ph[1])*.3 + math.sin(9*a+ph[2])*.25)
        pts.append((cx + d*math.cos(a), cy + d*math.sin(a)))
    s = ""
    for i, p in enumerate(pts):
        q = pts[(i+1) % n]; m = ((p[0]+q[0])/2, (p[1]+q[1])/2)
        s += (f"M{m[0]:.2f} {m[1]:.2f}" if i == 0 else f"Q{p[0]:.2f} {p[1]:.2f} {m[0]:.2f} {m[1]:.2f}")
    p = pts[0]
    return s + f"Q{p[0]:.2f} {p[1]:.2f} {((p[0]+pts[1][0])/2):.2f} {((p[1]+pts[1][1])/2):.2f}Z"

def filt(fid, seed):
    return (f'<filter id="{fid}" x="-15%" y="-15%" width="130%" height="130%">'
            f'<feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="{seed % 97}" result="n"/>'
            '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -18 13.4" result="holes"/>'
            '<feComposite in="SourceGraphic" in2="holes" operator="in" result="speck"/>'
            f'<feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="1" seed="{(seed*3) % 89}" result="w"/>'
            '<feDisplacementMap in="speck" in2="w" scale="1.1" xChannelSelector="R" yChannelSelector="G"/></filter>')

def glyph(title, seed, d):
    fid = f"rg{seed}"
    st = "".join(f'<path d="{d}" fill="none" stroke="{CREAM}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"/>'
                 for w, o in ((3.6, 1), (2.4, .55)))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48"><title>{title}</title>'
            f'<defs>{filt(fid, seed)}</defs>'
            f'<g filter="url(#{fid})"><path d="{wobbly(25.9, 25.7, 19.4, seed + 7, amp=1.1)}" fill="{ORANGE}"/></g>'
            f'<g filter="url(#{fid})"><path d="{wobbly(24, 24, 19.2, seed, amp=.9)}" fill="{BROWN}"/>{st}</g></svg>')

files = {
    "nan-ico-ned-riso.svg": glyph("Vis svaret", 41, "M15.6 20.4 Q20 25.2 24 28.8 Q28.3 24.7 32.6 20.5"),
    "nan-ico-opp-riso.svg": glyph("Skjul svaret", 47, "M15.6 27.6 Q20 22.8 24 19.2 Q28.3 23.3 32.6 27.5"),
}
for n, s in files.items():
    open(os.path.join(OUT, n), "w").write(s)
print("ok:", ", ".join(files))
