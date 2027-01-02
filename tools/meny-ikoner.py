"""Riso emblems for the menu (Nøtteverden, Nøttekjøkkenet, Fjordnotater, nøtt-nød, ring, e-post).

Same print logic as tools/ikon-riso.py (the site's UI glyphs), so they sit together:
  plate 1  a spot-colour disc, wobbly, printed ~2 px off register (down-right)
  plate 2  the drawing in brown-black key ink, brushed (displacement) and speckled (ink holes)
Nothing is a perfect circle or a vector-even line. Every file gets its own filter ids, so
several can be inlined on one page.

Subjects are Nøttanrop's own, not stock pictograms:
  notteverden   the globe with Nøttemånen, the hazelnut on its tilted orbit (the Nøtteverden page)
  kjokken       a Norwegian waffle heart with a dollop of nut butter
  fjordnotater  a dip-pen nib whose stroke runs out as fjord waves
  sirene        the siren from the logo, red dome
  ring          the handset of a 1960s rotary phone, ringing   (UI-glyph style: cream on brown disc)
  epost         an envelope with a stamp                       (UI-glyph style)

Run: python3 tools/meny-ikoner.py   -> webflow/meny/ikoner/
"""
import math, random, os

OUT = os.path.join(os.path.dirname(__file__), "..", "webflow", "meny", "ikoner")
BROWN_D = "#24170B"
INK, BROWN, CREAM, ALMOND, CAMEL = "#1B1108", "#5A3A1C", "#FBF7F3", "#F5E0C6", "#C49A6C"
ORANGE, RED, AQUA, PISTASJ, MANGO_L = "#FF7A2A", "#E23C2E", "#BEE6DB", "#B8BE6E", "#FFC86D"


def wobbly(cx, cy, r, seed, amp=1.0, n=64, sx=1.0, sy=1.0):
    rnd = random.Random(seed)
    ph = [rnd.uniform(0, 6.28) for _ in range(3)]
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        d = r + amp * (math.sin(3 * a + ph[0]) * .6 + math.sin(5 * a + ph[1]) * .3 + math.sin(9 * a + ph[2]) * .25)
        pts.append((cx + d * sx * math.cos(a), cy + d * sy * math.sin(a)))
    s = ""
    for i, p in enumerate(pts):
        q = pts[(i + 1) % n]
        m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
        s += (f"M{m[0]:.2f} {m[1]:.2f}" if i == 0 else f"Q{p[0]:.2f} {p[1]:.2f} {m[0]:.2f} {m[1]:.2f}")
    p = pts[0]
    return s + f"Q{p[0]:.2f} {p[1]:.2f} {((p[0]+pts[1][0])/2):.2f} {((p[1]+pts[1][1])/2):.2f}Z"


def filters(fid, seed, brush=1.5):
    # ink: speckled holes (worn riso ink) + a low-frequency wobble (brush, not vector)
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


def emblem(name, title, seed, disc, plate, ink_svg, size=64):
    """plate: spot-colour shapes printed off-register (+dx,+dy); ink_svg: the key drawing.
    With a disc colour the emblem sits in its own halftone pool, like the lantern's light on a jar:
    a round dot field fading at the rim, the wobbly disc as a solid core, ink dots on its shadow side."""
    fid = f"nm{name[:3]}{seed}"
    c = size / 2
    defs = filters(fid, seed)
    pre = post = disc_svg = ""
    if disc:
        blob = wobbly(c + 1.8, c + 1.6, size * 0.40, seed, amp=1.2)
        core = f'transform="translate({c} {c}) scale(.88) translate(-{c} -{c})"'
        defs += (f'<pattern id="{fid}d" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
                 f'<circle cx="1.6" cy="1.6" r="1.05" fill="{disc}"/></pattern>'
                 f'<radialGradient id="{fid}r" cx=".42" cy=".42" r=".6"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>'
                 f'<mask id="{fid}m"><rect x="-8" y="-8" width="{size+16}" height="{size+16}" fill="url(#{fid}r)"/></mask>'
                 f'<pattern id="{fid}s" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
                 f'<circle cx="1.3" cy="1.3" r=".62" fill="{BROWN_D}"/></pattern>'
                 f'<linearGradient id="{fid}g" x1=".2" y1=".2" x2=".95" y2=".95"><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>'
                 f'<mask id="{fid}n"><rect x="-8" y="-8" width="{size+16}" height="{size+16}" fill="url(#{fid}g)"/></mask>')
        disc_svg = (f'<circle cx="{c+1}" cy="{c+1}" r="31" fill="url(#{fid}d)" mask="url(#{fid}m)"/>'
                    f'<path d="{blob}" fill="{disc}" {core}/>'
                    f'<path d="{blob}" fill="url(#{fid}s)" mask="url(#{fid}n)" opacity=".55" {core}/>')
        # the dot field is wider than the old disc: shrink the whole emblem to keep it inside the box
        pre, post = f'<g transform="translate({c} {c}) scale(.96) translate(-{c+1} -{c+1})">', '</g>'
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">'
            f'<title>{title}</title><defs>{defs}</defs>{pre}'
            f'<g filter="url(#{fid}p)">{disc_svg}<g transform="translate(1.6 1.3)">{plate}</g></g>'
            f'<g filter="url(#{fid}i)" fill="none" stroke="{INK}" stroke-linecap="round" stroke-linejoin="round">{ink_svg}</g>'
            f'{post}</svg>')


def glyph(name, title, seed, strokes, fills=""):
    """UI-glyph style, exactly like tools/ikon-riso.py: brown disc, orange plate off-register, cream knocked-out drawing."""
    fid = f"nm{name[:3]}{seed}"
    bg = wobbly(24, 24, 19.2, seed, amp=.9, n=56)
    ofs = wobbly(25.9, 25.7, 19.4, seed + 7, amp=1.1, n=56)
    st = ""
    for d in strokes:
        d, k = (d if isinstance(d, tuple) else (d, 1.0))
        for (w, o) in ((2.9 * k, 1), (1.9 * k, .5)):
            st += f'<path d="{d}" fill="none" stroke="{CREAM}" stroke-width="{w:.2f}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"/>'
    st = fills + st
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48" height="48"><title>{title}</title>'
            f'<defs>{filters(fid, seed, brush=1.1)}</defs>'
            f'<g filter="url(#{fid}i)"><path d="{ofs}" fill="{ORANGE}"/></g>'
            f'<g filter="url(#{fid}i)"><path d="{bg}" fill="{BROWN}"/>{st}</g></svg>')


def lerp_ellipse(cx, cy, rx, ry, rot, t):
    a, r = math.radians(t), math.radians(rot)
    x, y = rx * math.cos(a), ry * math.sin(a)
    return cx + x * math.cos(r) - y * math.sin(r), cy + x * math.sin(r) + y * math.cos(r)


# ---------------------------------------------------------------- Nøtteverden
gx, gy, gr = 29.5, 35.5, 14.5
ocx, ocy, orx, ory, orot = gx, gy, 26.5, 7.5, -24
mx, my = lerp_ellipse(ocx, ocy, orx, ory, orot, -14)


def hazelnut(x, y, s=1.0, rot=-20):
    # body, pointed crown, husk scallops: the only true nut in the jars
    return (f'<g transform="translate({x:.2f} {y:.2f}) rotate({rot}) scale({s})">'
            '<path d="M0 -6.4C3.8 -6.2 6.2 -2.6 6 1.2C5.8 5 3 7 0 7C-3 7-5.8 5-6 1.2C-6.2-2.6-3.8-6.2 0-6.4Z"/>'
            '<path d="M-5.4 -2.2 Q-3.6 -.4 -1.8 -2.2 Q0 -.2 1.8 -2.2 Q3.6 -.4 5.4 -2.2"/>'
            '<path d="M0 -6.4 L.6 -8.6"/></g>')


notteverden_plate = (
    f'<circle cx="{gx}" cy="{gy}" r="{gr}" fill="{AQUA}"/>'
    f'<path d="M{gx-11} {gy-7} q4 -3 7 -1 t6 4 q-2 4 -6 4 t-7 -3z M{gx+2} {gy+3} q5 -2 9 1 q-1 5 -5 6 q-4 -2 -4 -7z" fill="{PISTASJ}"/>'
    f'<g fill="{CAMEL}">' + hazelnut(mx, my, 1.0).replace('<path d="M-5.4', '<path fill="none" d="M-5.4') + '</g>'
)
lat = lambda dy: math.sqrt(gr * gr - dy * dy)
# back half of the orbit is hidden behind the globe: draw only the front arc + the arc outside the globe
orbit_pts = [lerp_ellipse(ocx, ocy, orx, ory, orot, t) for t in range(0, 361, 6)]
def outside_or_front(t):
    x, y = lerp_ellipse(ocx, ocy, orx, ory, orot, t)
    return (math.hypot(x - gx, y - gy) > gr + 1.2) or (0 < t < 180)
segs, cur = [], []
for t in range(0, 361, 4):
    if outside_or_front(t):
        cur.append(lerp_ellipse(ocx, ocy, orx, ory, orot, t))
    elif cur:
        segs.append(cur); cur = []
if cur: segs.append(cur)
orbit = "".join("M" + " L".join(f"{x:.2f} {y:.2f}" for x, y in s) for s in segs if len(s) > 1)
notteverden_ink = (
    f'<circle cx="{gx}" cy="{gy}" r="{gr}" stroke-width="2.8"/>'
    f'<ellipse cx="{gx}" cy="{gy}" rx="5.6" ry="{gr}" stroke-width="1.9"/>'
    f'<path d="M{gx-gr} {gy}h{2*gr}M{gx-lat(7)} {gy-7}h{2*lat(7)}M{gx-lat(7)} {gy+7}h{2*lat(7)}" stroke-width="1.7"/>'
    f'<path d="{orbit}" stroke-width="1.8" stroke-dasharray="3.2 3.4"/>'
    f'<g stroke-width="2.2">{hazelnut(mx, my, 1.0)}</g>'
)

# ---------------------------------------------------------------- Nøttekjøkkenet
heart = "M32 50C19 41 13.5 32.5 16.5 25.5C19.2 19.2 27.4 18.4 32 24.6C36.6 18.4 44.8 19.2 47.5 25.5C50.5 32.5 45 41 32 50Z"
grid = "".join(f"M{x} 14V54" for x in range(19, 48, 5)) + "".join(f"M10 {y}H54" for y in range(21, 54, 5))
dollop = "M24.5 27.2C24 23.8 27.6 21.8 30.6 23.2C33.4 21.4 37.4 23 37 26.4C38.6 28.6 36.8 31.6 34 31.2L33.4 35.4C33.2 37 31 37 30.9 35.4L30.6 31.4C27.8 32.6 24.4 30.6 24.5 27.2Z"
kjokken_plate = f'<path d="{heart}" fill="{MANGO_L}"/><path d="{dollop}" fill="{CAMEL}"/>'
kjokken_ink = (
    f'<clipPath id="nmkhj"><path d="{heart}"/></clipPath>'
    f'<g clip-path="url(#nmkhj)" stroke-width="1.5" opacity=".9"><path d="{grid}"/></g>'
    f'<path d="{heart}" stroke-width="2.8"/>'
    f'<path d="{dollop}" stroke-width="2.1" fill="{CAMEL}"/>'
    '<path d="M27.6 26.4q1.2-1.4 2.8-1" stroke-width="1.4"/>'
)

# ---------------------------------------------------------------- Fjordnotater
nib = "M0 15C-2.6 9.4-7.6 3.6-7.6-2.8L-5.6-11.6H5.6L7.6-2.8C7.6 3.6 2.6 9.4 0 15Z"
nib_t = "translate(39.5 24.5) rotate(38)"
tipx, tipy = 39.5 - 15 * math.sin(math.radians(38)), 24.5 + 15 * math.cos(math.radians(38))
fjord_plate = (f'<path transform="{nib_t}" d="{nib}" fill="{CREAM}"/>'
               f'<path d="M10 45.5q4-3.2 8 0t8 0t8 0t8 0t8 0V52H10z" fill="{AQUA}"/>')
fjord_ink = (
    f'<g transform="{nib_t}" stroke-width="2.6"><path d="{nib}"/><path d="M0 15V3.4" stroke-width="1.8"/>'
    '<circle cx="0" cy="1.4" r="1.7" stroke-width="1.6"/><path d="M-6.4 -7.2H6.4" stroke-width="1.6"/></g>'
    f'<path d="M{tipx:.2f} {tipy:.2f}c-2.6 2.2-5.4 2.2-8 0s-5.4-2.2-8 0-5.4 2.2-8 0" stroke-width="2.4"/>'
    '<path d="M10 45.5q4-3.2 8 0t8 0t8 0t8 0t8 0" stroke-width="2.2"/>'
    '<path d="M16 37.4l3.4-7.8v7.8" stroke-width="1.8"/>'
)

# ---------------------------------------------------------------- Nøtt-nød (siren)
sirene_plate = f'<path d="M20 44V34a12 12 0 0 1 24 0v10z" fill="{RED}"/><path d="M15 44h34v7H15z" fill="{BROWN}"/>'
sirene_ink = (
    '<path d="M20 44V34a12 12 0 0 1 24 0v10" stroke-width="2.8"/><path d="M15 44h34v7H15z" stroke-width="2.8"/>'
    '<path d="M26 34a6 6 0 0 1 6-6" stroke-width="2"/>'
    '<path d="M32 9v6M14.5 16.5l4 4M49.5 16.5l-4 4M8 31.5h5M51 31.5h5" stroke-width="2.6"/>'
)

files = {
    "nan-emb-notteverden.svg": emblem("notteverden", "Nøtteverden", 31, PISTASJ, notteverden_plate, notteverden_ink),
    "nan-emb-kjokken.svg": emblem("kjokken", "Nøttekjøkkenet", 43, ORANGE, kjokken_plate, kjokken_ink),
    "nan-emb-fjordnotater.svg": emblem("fjordnotater", "Fjordnotater", 57, AQUA, fjord_plate, fjord_ink),
    "nan-emb-sirene.svg": emblem("sirene", "Ved nøtt-nød", 61, None, sirene_plate, sirene_ink),
    # small UI glyphs, cream knocked out of a brown disc
    "nan-ico-ring-riso.svg": glyph("ring", "Ring", 71, [
        ("M15.6 30.6Q14.2 20.4 22.6 15.4", 1.75),             # the handset's grip, held diagonally
        "M31.4 12.6l1.6-2.6M34.4 16l2.8-1.2M35.4 20.4h3",      # it's ringing
    ], fills=(f'<g fill="{CREAM}">'
              '<path d="M19.6 12.2Q23.4 10.4 26.4 12.6Q27.6 14.6 26.2 16.4L22.2 18.6Q20 18.4 19.6 16Z"/>'
              '<path d="M11.4 28.2Q10.2 31.6 12.4 34.6Q14.6 36 16.6 35L19.2 31.2Q19.2 28.8 16.8 28Z"/>'
              '</g>')),
    "nan-ico-epost-riso.svg": glyph("epost", "E-post", 83, [
        "M12.4 17.4H35.6V31.6H12.4Z", "M13.2 18.4L24 26.2L34.8 18.4",
    ]),
}
for old in ("nan-ico-notteverden-48.svg", "nan-ico-kjokken-48.svg", "nan-ico-fjordnotater-48.svg",
            "nan-ico-sirene-48.svg", "nan-ico-ring-48.svg", "nan-ico-epost-48.svg"):
    p = os.path.join(OUT, old)
    if os.path.exists(p): os.remove(p)

def pooled(svg, fid, size=64):
    """Give an existing flat emblem (disc first, then plate and ink) the halftone pool of emblem()."""
    import re
    m = re.search(r'(<g filter="url\(#[^)]+p\)">)<path d="([^"]+)" fill="(#[0-9A-Fa-f]{6})"/>', svg)
    blob, disc, c = m.group(2), m.group(3), size / 2
    core = f'transform="translate({c} {c}) scale(.88) translate(-{c} -{c})"'
    defs = (f'<pattern id="{fid}d" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
            f'<circle cx="1.6" cy="1.6" r="1.05" fill="{disc}"/></pattern>'
            f'<radialGradient id="{fid}r" cx=".42" cy=".42" r=".6"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>'
            f'<mask id="{fid}m"><rect x="-8" y="-8" width="{size+16}" height="{size+16}" fill="url(#{fid}r)"/></mask>'
            f'<pattern id="{fid}s" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
            f'<circle cx="1.3" cy="1.3" r=".62" fill="{BROWN_D}"/></pattern>'
            f'<linearGradient id="{fid}g" x1=".2" y1=".2" x2=".95" y2=".95"><stop offset=".55" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient>'
            f'<mask id="{fid}n"><rect x="-8" y="-8" width="{size+16}" height="{size+16}" fill="url(#{fid}g)"/></mask>')
    pool = (f'<circle cx="{c+1}" cy="{c+1}" r="31" fill="url(#{fid}d)" mask="url(#{fid}m)"/>'
            f'<path d="{blob}" fill="{disc}" {core}/>'
            f'<path d="{blob}" fill="url(#{fid}s)" mask="url(#{fid}n)" opacity=".55" {core}/>')
    svg = svg.replace(m.group(0), m.group(1) + pool).replace("</defs>", defs + "</defs>")
    svg = svg.replace("</defs>", f'</defs><g transform="translate({c} {c}) scale(.96) translate(-{c+1} -{c+1})">', 1)
    return svg.replace("</svg>", "</g></svg>")


# the site's own basket emblem (tools/kurv-ikon.py on the shop branch), kept flat in kilde/, pooled here for the menu
files["nan-emb-kurv.svg"] = pooled(open(os.path.join(OUT, "kilde", "nan-emb-kurv-flat.svg"), encoding="utf8").read(), "nmkur89")
for n, s in files.items():
    open(os.path.join(OUT, n), "w").write(s)
print("ok:", ", ".join(files))
