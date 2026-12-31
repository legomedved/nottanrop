"""The Jordbær scene in separate layers (30 Dec 2026): a clean plate with an empty, open paw, the printed jar, and the paw
that grips it in front. Replaces the flattened scene from hold.py, where the wider painted jar stuck out behind the glass.

  HERO_ARBEID=<folder> python3 tools/hero-glass/jordbaer.py
Needs in the folder:
  base/desktop-2x.png, base/mobil.png     the scene pictures (the flattened -desktop-2x / -mobil files at commit 16e172d)
  g1.webp   the crop [985,470,1285,770] of the 1600 px scene (dc65421) with the jar taken away  (Magnific ksCdi0t16B)
  g2.webp   the same crop with the paw gripping the printed 230 g jar                            (Magnific rguBRMQxtc)
  jar/hold/nan-glass-jordbaer-230g-drypp.webp   the real jar (glassbilde.py, see README)
  g4.webp   the same crop, the arm stretched toward the viewer, the big paw empty               (Magnific dtY9keQXSL)
All crops are 1536 px for 300 scene px. New glass later: render the new jar, change GLASS (its width and foot), and check
that the fingers in g2 still meet the foot. Nothing else moves.
Writes ut/<crop>-rom.png, <crop>-rekk.png (the stretched arm as a patch on the plate), trykk.png, rent.png, haand.png,
haand2.png (the big paw's fingers, in front of the handed jar) and prints the layers' boxes in % of the plate.
"""
import json, os, sys
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from trykkglass import trykk, PAD
A = os.environ.get("HERO_ARBEID", "arbeid") + "/"; os.makedirs(A + "ut", exist_ok=True)
N, K = 1536, 1536 / 300                              # the crop, and its px per scene px (1600 px scene)
GLASS = dict(fil="jar/hold/nan-glass-jordbaer-230g-drypp.webp", bredde=112, fot=727 - 470, midt=1098 - 985)
BLEKK = np.array([27, 17, 8], np.float32)
# the gripping paw in g2, traced just outside its ink line
HAAND = [(275,1240),(279,1228),(288,1219),(299,1214),(303,1200),(309,1182),(316,1176),(325,1162),(336,1150),(345,1143),(352,1145),
 (350,1156),(344,1165),(351,1172),(356,1185),(357,1205),(351,1222),(346,1236),(352,1250),(362,1262),(371,1268),(370,1250),(368,1235),(370,1205),
 (371,1185),(376,1168),(385,1152),(393,1138),(402,1127),(409,1128),(406,1143),(408,1155),(417,1163),(424,1178),(425,1195),(421,1215),
 (418,1232),(423,1248),(431,1264),(438,1276),(437,1262),(435,1240),(436,1222),(441,1207),(448,1192),(456,1178),(462,1177),(467,1187),
 (470,1197),(476,1208),(481,1224),(486,1243),(491,1262),(499,1280),(510,1296),(526,1307),(545,1314),(570,1318),(620,1320),(700,1320),
 (780,1318),(780,1440),(700,1432),(680,1417),(660,1401),(640,1385),(620,1375),(600,1371),(570,1374),(540,1377),(510,1374),(470,1369),
 (430,1362),(395,1358),(370,1350),(340,1336),(318,1318),(298,1298),(284,1278),(276,1258)]
# the stretched arm's front fingers in g4, and the handed jar in that paw (scene px in the crop, and its size against the still)
HAAND2 = [(108,1262),(109,1240),(113,1211),(118,1211),(125,1228),(130,1238),(131,1200),(138,1177),(145,1181),(151,1197),(161,1222),(180,1232),
 (188,1239),(215,1237),(235,1246),(250,1261),(262,1283),(270,1269),(290,1265),(312,1269),(332,1287),(348,1309),(372,1303),(395,1299),
 (415,1302),(440,1291),(470,1289),(495,1295),(520,1300),(580,1305),(660,1300),(660,1350),(590,1344),(560,1352),(520,1372),(490,1394),
 (455,1414),(430,1420),(350,1422),(300,1423),(265,1412),(240,1395),(205,1386),(180,1364),(150,1332),(136,1306),(113,1283)]
REKK = dict(midt=480 / K, fot=1308 / K, skala=1.27)
# where the plate is repainted: the old jar, the new one and the paw (crop px /1000)
BYTT = [(130,130),(588,130),(590,300),(597,335),(600,440),(640,470),(668,560),(650,640),(610,760),(600,900),(420,915),(170,910),(140,760)]


def les(f): return np.asarray(Image.open(A + f).convert("RGB"), np.float32)
def til(im, M, w, h, inter=cv2.INTER_AREA): return cv2.warpAffine(im, M, (w, h), flags=inter)


def ned(im, s):                                      # antialiased scale of a crop-sized picture
    n = round(N * s); return cv2.resize(im, (n, n), interpolation=cv2.INTER_AREA)


def glasslag(bredde, prikk, strek):
    trykk(Image.open(A + GLASS["fil"]), bredde * 2, prikk * 2, strek * 2, rent=True).save(A + "ut/rent.png")   # sharper: it is seen big
    return trykk(Image.open(A + GLASS["fil"]), bredde, prikk, strek)


def bygg(crop):
    base = les(f"base/{'desktop-2x' if crop == 'desktop' else 'mobil'}.png"); H, W = base.shape[:2]
    # crop px → scene px: exact on desktop, measured (ECC .99) on mobile, whose drawing is the same at 1.008x
    if crop == "desktop":
        s = W / 1600 / K; ox, oy = 985 * W / 1600, 470 * W / 1600
    else:
        s = 540 / N / 1.0089 / 1.8; ox, oy = 145 - 6.45 / 1.8 / 1.0089, 900 - 3.28 / 1.8 / 1.0078
    g1, g2 = les("g1.webp"), les("g2.webp")
    h2 = N // 2
    # the plate: g1 inside BYTT, its colour eased to the scene's at the border
    M = np.float32([[1, 0, ox % 1], [0, 1, oy % 1]]); n = round(N * s) + 1; x0, y0 = int(ox), int(oy)
    ny = til(ned(g1, s), M, n, n, cv2.INTER_CUBIC); ny = np.where(ny.sum(-1, keepdims=True) == 0, base[y0:y0 + n, x0:x0 + n], ny)
    m = np.zeros((n, n), np.uint8); cv2.fillPoly(m, [np.int32(np.array(BYTT) * N / 1000 * s)], 255)
    u = (m == 0).astype(np.float32); sg = 14 * W / 1600 if crop == "desktop" else 14
    bit = base[y0:y0 + n, x0:x0 + n]
    lav = lambda v: cv2.GaussianBlur(v, (0, 0), sg)
    fark = lav((bit - ny) * u[..., None]) / np.maximum(lav(u), 1e-3)[..., None]
    f = np.clip(lav(u) * 3, 0, 1)[..., None]
    myk = cv2.GaussianBlur(m, (0, 0), 1.6 * (W / 1600 if crop == "desktop" else 1)).astype(np.float32)[..., None] / 255
    # the stretched arm: g4 where it differs from g1, in the plate's own colour, soft-edged
    g4 = les("g4.webp"); r4 = til(ned(g4, s), M, n, n, cv2.INTER_CUBIC)
    ulik = cv2.GaussianBlur(np.abs(ned(g4, .5) - ned(g1, .5)).mean(-1), (0, 0), 5); mk = (ulik > 13).astype(np.uint8)
    boks4 = np.zeros_like(mk); boks4[int(h2 * .6):int(h2 * .965), int(h2 * .05):int(h2 * .68)] = 1; mk = cv2.morphologyEx(mk * boks4, cv2.MORPH_CLOSE, np.ones((41, 41), np.uint8))
    k_, lab_, st_, _ = cv2.connectedComponentsWithStats(mk); mk = (lab_ == 1 + st_[1:, 4].argmax()).astype(np.uint8)
    mk = cv2.dilate(mk, np.ones((9, 9), np.uint8)).astype(np.float32); mk = cv2.GaussianBlur(mk, (0, 0), 4)
    mk = til(cv2.resize(mk, (round(N * s),) * 2, interpolation=cv2.INTER_AREA), M, n, n)
    p4 = np.dstack([np.clip(r4 + fark * f, 0, 255), np.clip(mk, 0, 1) * 255]).astype(np.uint8)
    lag4 = Image.fromarray(p4, "RGBA"); b4 = lag4.getchannel("A").point(lambda v: 255 if v > 4 else 0).getbbox()
    lag4.crop(b4).save(A + f"ut/{crop}-rekk.png")
    rom = base.copy(); rom[y0:y0 + n, x0:x0 + n] = bit * (1 - myk) + np.clip(ny + fark * f, 0, 255) * myk
    Image.fromarray(rom.clip(0, 255).astype(np.uint8)).save(A + f"ut/{crop}-rom.png")

    # the jar and the paw are drawn once, at half the crop's size (2.56 px per scene px), and placed in both crops
    Q = K / 2; jw = round(GLASS["bredde"] * Q)
    glass = glasslag(jw, 4.0 * Q, 2.5 * Q); pad = PAD
    gx = GLASS["midt"] * Q - glass.width / 2; gy = GLASS["fot"] * Q - glass.height + pad
    glass.save(A + "ut/trykk.png")
    h = N // 2
    hm = np.zeros((N, N), np.uint8); cv2.fillPoly(hm, [np.int32(HAAND)], 255); hm = cv2.GaussianBlur(hm, (0, 0), 1.3)
    ut = np.clip((740 - np.arange(N)) / 120, 0, 1); hm = hm * ut[None]          # melts into the plate's own forearm
    a = cv2.resize(hm.astype(np.float32) / 255, (h, h), interpolation=cv2.INTER_AREA)
    rgb = cv2.resize(g2, (h, h), interpolation=cv2.INTER_AREA)
    # contact shadow, in ink dots: the fingers on the glass, the glass on the palm and on the arm behind it
    gl = np.zeros((h, h), np.float32); ga = np.asarray(glass)[..., 3].astype(np.float32) / 255
    ix, iy = round(gx), round(gy); gl[iy:iy + ga.shape[0], ix:ix + ga.shape[1]] = ga[:h - iy, :h - ix]
    flytt = lambda v, dx, dy, b: cv2.GaussianBlur(cv2.warpAffine(v, np.float32([[1, 0, dx], [0, 1, dy]]), (h, h)), (0, 0), b)
    yy, xx = np.mgrid[0:h, 0:h].astype(np.float32); P = 2.6 * Q; r2 = 2 ** .5
    uu, vv = (xx + yy) / r2 / P, (yy - xx) / r2 / P; av = np.hypot(uu - np.round(uu), vv - np.round(vv))
    prikk = lambda t: np.clip((np.sqrt(np.clip(t, 0, 1)) * .72 - av) * P + .5, 0, 1)
    paa_glass = prikk(flytt(a, 6, 3, 2.5) * .9) * gl * .82
    # the plate's squirrel right of the glass (not the sky): warm pixels of g1
    g1h = cv2.resize(g1, (h, h), interpolation=cv2.INTER_AREA); varm = cv2.GaussianBlur(((g1h[..., 0] - g1h[..., 2]) > 45).astype(np.float32), (0, 0), 1.5)
    varm *= (xx > ix + ga.shape[1] * .5) & (yy > h * .5)
    paa_arm = prikk(flytt(gl, 14, 9, 4) * .85) * (1 - gl) * varm * .8
    i_haand = np.clip(flytt(gl, 5, 9, 4), 0, 1) * np.clip((xx - 255) / 40, 0, 1) * .5
    rgb = rgb * (1 - i_haand[..., None]) + BLEKK * i_haand[..., None]
    sk = np.maximum(paa_glass, paa_arm)
    alfa = a + sk * (1 - a)
    farge = (rgb * a[..., None] + BLEKK * (sk * (1 - a))[..., None]) / np.maximum(alfa, 1e-4)[..., None]
    lag = Image.fromarray(np.dstack([farge.clip(0, 255), alfa * 255]).astype(np.uint8), "RGBA")
    bb = lag.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox(); lag.crop(bb).save(A + "ut/haand.png")

    m2 = np.zeros((N, N), np.uint8); cv2.fillPoly(m2, [np.int32(HAAND2)], 255); m2 = cv2.GaussianBlur(m2, (0, 0), 1.3) * np.clip((640 - np.arange(N)) / 50, 0, 1)[None]
    a2 = cv2.resize((m2 / 255).astype(np.float32), (h, h), interpolation=cv2.INTER_AREA); f2 = cv2.resize(g4, (h, h), interpolation=cv2.INTER_AREA)
    # its shadow on the glass: dots, only where the handed jar stands
    jb = GLASS["bredde"] * .93 * REKK["skala"] * Q; paa2 = np.zeros((h, h), np.float32)
    paa2[int(h * .5):int(REKK["fot"] * Q - 3), int(REKK["midt"] * Q - jb / 2 + 4):int(REKK["midt"] * Q + jb / 2 - 4)] = 1
    s2 = prikk(flytt(a2, 8, -4, 3) * .9) * paa2 * .8; al2 = a2 + s2 * (1 - a2)
    c2 = (f2 * a2[..., None] + BLEKK * (s2 * (1 - a2))[..., None]) / np.maximum(al2, 1e-4)[..., None]
    lag2 = Image.fromarray(np.dstack([c2.clip(0, 255), al2 * 255]).astype(np.uint8), "RGBA")
    bb2 = lag2.getchannel("A").point(lambda v: 255 if v > 6 else 0).getbbox(); lag2.crop(bb2).save(A + "ut/haand2.png")

    q = s * 2                                        # half-crop px → scene px
    boks = lambda x, y, w, hh: [round(v, 3) for v in ((ox + x * q) / W * 100, (oy + y * q) / H * 100, w * q / W * 100, hh * q / H * 100)]
    b = {"glass": boks(gx, gy, *glass.size), "haand": boks(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1])}
    b["haand2"] = boks(bb2[0], bb2[1], bb2[2] - bb2[0], bb2[3] - bb2[1])
    b["rekk"] = [round(v, 3) for v in ((x0 + b4[0]) / W * 100, (y0 + b4[1]) / H * 100, (b4[2] - b4[0]) / W * 100, (b4[3] - b4[1]) / H * 100)]
    k2 = REKK["skala"]; b["glass2"] = boks(REKK["midt"] * Q - glass.width * k2 / 2, REKK["fot"] * Q - (glass.height - pad) * k2, glass.width * k2, glass.height * k2)
    to = Image.fromarray(rom.clip(0, 255).astype(np.uint8)).convert("RGBA")
    for navn, im in (("rekk", lag4.crop(b4)), ("glass2", Image.open(A + "ut/rent.png")), ("haand2", lag2.crop(bb2))):
        x, y, w, hh = b[navn]; im = im.resize((round(w * W / 100), round(hh * H / 100)), Image.LANCZOS)
        to.alpha_composite(im, (round(x * W / 100), round(y * H / 100)))
    to.convert("RGB").save(A + f"ut/{crop}-hel2.png")
    full = Image.fromarray(rom.clip(0, 255).astype(np.uint8)).convert("RGBA")
    for navn, im in (("glass", glass), ("haand", lag.crop(bb))):
        x, y, w, hh = b[navn]; im = im.resize((round(w * W / 100), round(hh * H / 100)), Image.LANCZOS)
        full.alpha_composite(im, (round(x * W / 100), round(y * H / 100)))
    full.convert("RGB").save(A + f"ut/{crop}-hel.png")
    return b


if __name__ == "__main__":
    print(json.dumps({c: bygg(c) for c in ("desktop", "mobil")}, indent=1))
