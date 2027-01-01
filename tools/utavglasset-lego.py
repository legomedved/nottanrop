#!/usr/bin/env python3
"""«Ut av glasset»: Lego from behind, cut out of the kitchen picture s7aLevel8e (Magnific) and re-inked after the approved sheet bxaOKUg5Y2.

python3 -I tools/utavglasset-lego.py <s7aLevel8e at 2752 px wide.png> <out.png>      (needs numpy, scipy, opencv-python-headless)

What changes: brown hair and black scrunchie, stubble instead of a full beard, plum sweater, grey apron tied in front (the bow at the back is gone),
rust brown trousers with tan turn-ups, cream high-tops. Lines, dots, pose, scoop, bowl and scale are the original's.
Coordinates: the 5504 px picture at half size. Run by tools/utavglasset-kunst.py.
"""
import sys, numpy as np, cv2
from scipy.interpolate import splprep, splev
K = sys.argv[1]; UT = sys.argv[2]
a = cv2.cvtColor(cv2.imread(K), cv2.COLOR_BGR2RGB).astype(np.float32); H, W = a.shape[:2]
BLEKK = np.array([40, 20, 12], np.float32); INK = (36, 18, 11)
lum = lambda x: x @ np.array([.299, .587, .114], np.float32)
def poly(*p, s=8):  # antialiased polygon mask 0..1
    m = np.zeros((H, W), np.uint8)
    for q in p: cv2.fillPoly(m, [np.round(np.array(q, float) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return m.astype(np.float32) / 255
def glatt(p, n=160, lukket=False):
    p = np.array(p, float); p = np.vstack([p, p[:1]]) if lukket else p
    t, _ = splprep(p.T, s=0, per=lukket, k=min(3, len(p) - 1)); return np.array(splev(np.linspace(0, 1, n), t)).T
def strek(bilde, p, b0, b1=None, farge=INK, n=120, jevn=False):  # a brush line: thick in the middle, tapering
    q = glatt(p, n); b1 = b1 if b1 is not None else b0
    m = np.zeros((H, W), np.uint8)
    for i in range(n - 1):
        u = i / (n - 1); b = (b0 + (b1 - b0) * u) * (1 if jevn else .35 + .65 * np.sin(np.pi * u) ** .5)
        cv2.line(m, tuple(np.round(q[i] * 16).astype(int)), tuple(np.round(q[i + 1] * 16).astype(int)), 255, max(1, int(round(b))), cv2.LINE_AA, 4)
    legg(bilde, m.astype(np.float32) / 255, farge)
def legg(b, m, farge): b[:] = b * (1 - m[..., None]) + np.array(farge, np.float32) * m[..., None]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
def prikker(mork, p=6.2):  # 45 degree halftone, coverage 0..1
    u, v = (xx + yy) / p / 1.4142, (xx - yy) / p / 1.4142; d = np.hypot(u % 1 - .5, v % 1 - .5)
    return np.clip((np.sqrt(np.clip(mork, 0, 1)) * .62 - d) * p * .6 + .5, 0, 1) * (mork > .01)
# --- the outline, just outside the ink
RYGG = [(885,311),(906,317),(918,334),(920,344),(950,340),(954,380),(925,374),(925,392),(930,405),(932,430),(928,462),(928,476),(940,480),(954,494),(960,512),(957,521),(972,526),(987,531),(998,543),(1018,557),(1031,576),(1038,605),(1039,640),(1033,672),(1027,702),(1020,732),(1013,760),(1015,800),(1010,820),
        (1022,830),(1031,846),(1042,870),(1051,900),(1062,956),(1070,1000),(1080,1033),(1062,1046),(1065,1071),(1051,1083),(1034,1085),(1015,1075),(1014,1092),(1014,1140),(1014,1154),(1018,1176),(1024,1200),(1030,1230),(1033,1262),(1030,1292),(1029,1322),(1030,1346),(1039,1352),(1039,1387),(1030,1396),(990,1399),(958,1390),(954,1352),(951,1346),
        (958,1335),(957,1310),(949,1280),(942,1250),(935,1200),(927,1165),(924,1147),(899,1147),(899,1165),(902,1180),(899,1200),(903,1250),(902,1300),(898,1345),(900,1368),(902,1411),(880,1421),(850,1421),(813,1414),(808,1374),(810,1350),(808,1300),(801,1250),(798,1200),(795,1153),(791,1156),(792,1191),(784,1194),(768,1168),(762,1130),(761,1100),(763,1050),(767,1000),(772,962),
        (700,976),(665,988),(572,944),(565,927),(565,908),(583,896),(610,900),(597,880),(586,856),(577,838),(577,822),(584,813),(610,810),(634,806),(634,792),(634,765),(642,738),(662,712),(688,700),(701,700),(702,688),(712,666),(720,654),(738,646),(759,643),(759,620),(765,598),(777,578),(798,566),(800,556),(796,545),(800,523),(810,508),(809,492),(800,472),(789,454),(786,432),(785,418),(780,402),(782,383),(794,362),(818,347),(850,338),(857,336),(854,328),(860,318),(872,311)]
HULL_LYS = [(740,722),(756,712),(752,745),(742,772),(730,792),(716,812),(690,812),(680,803),(706,787),(730,764),(738,742)]
HULL_BENK = [(758,864),(776,857),(794,848),(792,872),(785,906),(779,930),(770,905),(757,896),(738,894),(746,877)]
ytre = poly(RYGG) * (1 - poly(HULL_BENK)); blekk = lum(cv2.medianBlur(a.astype(np.uint8), 3).astype(np.float32)) < 112
# take away the paper between the polygon and the ink line: flood from outside through everything that is light
fri = ((ytre < .5) | ~blekk).astype(np.uint8); fri = cv2.erode(fri, np.ones((2, 2), np.uint8))
luft = np.zeros((H, W), bool); papir = (lum(a) > 205) & (a[..., 0] - a[..., 2] > 12) & (a[..., 0] - a[..., 2] < 75)
flom = (((ytre < .5)) | (papir & (fri > 0))).astype(np.uint8); _, merke = cv2.connectedComponents(flom, connectivity=4)
luft = merke == merke[5, 5]; hull = poly(HULL_LYS) > .5; luft |= hull & papir
m = ((ytre > .5) & ~luft).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
LY = lum(a); vern = cv2.dilate((poly([(636,640),(700,640),(640,800),(700,800)]) > 9).astype(np.uint8), np.ones((3, 3)))
for _ in range(7): kant = (m > 0) & (cv2.erode(m, np.ones((3, 3), np.uint8)) == 0) & (LY > 118); m[kant] = 0
n, merke, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8); m = np.isin(merke, [i for i in range(1, n) if st[i, 4] > 400]).astype(np.uint8)
# --- new inks: every pixel is a mix of ink and one flat colour; the flat colour is swapped, lines and dots stay
def bytt(omr, fra, til, styrke=1.):
    fra, til = np.array(fra, np.float32), np.array(til, np.float32); d = fra - BLEKK; t = ((a - BLEKK) @ d / (d @ d))[..., None]
    ny = np.where(t <= 1, BLEKK + np.clip(t, 0, 1) * (til - BLEKK), til + np.clip(t - 1, 0, .25) * (255 - til)); w = (omr * styrke)[..., None]; a[:] = a * (1 - w) + ny * w
def omraade(kjerne, innenfor, lukk):  # a colour's area with its dots and folds closed in
    k = (kjerne & (innenfor > .5)).astype(np.uint8); k = cv2.morphologyEx(k, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); k = cv2.morphologyEx(k, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (lukk, lukk)))
    return cv2.GaussianBlur((k * 255).astype(np.uint8), (0, 0), .8).astype(np.float32) / 255 * innenfor
r, g, b = a[..., 0].copy(), a[..., 1].copy(), a[..., 2].copy(); hel = (m > 0).astype(np.float32); L = lum(a)
under = (yy > 905).astype(np.float32) * hel * (xx > 795) * (1 - poly([(1000,905),(1000,1046),(1016,1058),(1016,1080),(1100,1090),(1100,900)]))
BUKS = [(829,913),(870,916),(1000,908),(1000,1046),(1016,1058),(1016,1160),(1030,1230),(1032,1352),(1000,1360),(955,1350),(958,1310),(935,1200),(927,1148),(918,1078),(907,1064),(899,1110),(897,1146),(903,1250),(898,1368),(850,1382),(808,1372),(808,1300),(797,1195),(799,1110),(794,1060),(797,1010),(806,966)]
buks = cv2.GaussianBlur(poly(BUKS), (0, 0), .7) * hel
genser = omraade((b > g + 3) & (r > g + 5) & (b > r * .69) & (L > 38), hel * (yy > 515) * (yy < 922) * (xx > 700) * (1 - poly([(590,800),(740,812),(752,838),(762,862),(700,905),(590,905)])), 21)
FORKLE = [(790,905),(795,850),(806,830),(814,818),(832,828),(848,842),(850,850),(848,866),(836,872),(826,914),(806,966),(797,1010),(794,1060),(799,1110),(801,1150),(791,1156),(792,1191),(784,1194),(768,1168),(762,1130),(761,1100),(763,1050),(767,1000),(775,940),(785,905)]
MELLOM = [(906,1066),(918,1078),(930,1146),(897,1146),(899,1110)]
REM1 = [(844,550),(862,543),(885,570),(915,605),(945,660),(965,700),(985,745),(1006,800),(1008,826),(990,826),(975,790),(950,735),(925,680),(895,625),(868,586)]; REM2 = [(970,532),(994,538),(992,580),(980,625),(960,668),(950,655),(962,610),(972,570)]; REM3 = [(930,690),(946,710),(915,765),(880,815),(862,846),(840,842),(870,790),(905,735)]
BELTE = [(846,846),(915,852),(1000,838),(1000,860),(915,868),(846,866)]
REMMER = np.maximum.reduce([poly(REM1), poly(REM2), poly(REM3), poly(BELTE)]); lilla = cv2.morphologyEx(((b > g + 10) & (r > g + 12)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); reim = REMMER * (1 - cv2.GaussianBlur(cv2.morphologyEx(lilla, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) * 1., (0, 0), .7)); genser *= 1 - reim
forkle = np.maximum.reduce([poly(FORKLE), poly(MELLOM), reim]) * (L > 20)
bytt(buks, (118, 152, 146), (150, 84, 40)); bytt(genser, (124, 82, 122), (122, 66, 82)); bytt(forkle, (205, 208, 160), (152, 145, 134))
OPPB = [(807,1372),(850,1382),(899,1370),(903,1412),(850,1420),(812,1414)], [(955,1350),(1000,1360),(1038,1352),(1039,1388),(990,1398),(957,1388)]
bytt(poly(*OPPB), (150, 84, 40), (196, 140, 86))
# --- hair: warm brown, the three flying strands stay
HAAR = [(780,425),(780,395),(795,362),(850,338),(856,318),(885,310),(918,330),(922,345),(952,340),(954,380),(924,374),(922,398),(890,394),(862,388),(835,392),(812,404),(796,424)]
h = poly(HAAR) * hel; h = h[..., None]; l = L[..., None]; trinn = [(30, (33, 18, 11)), (62, (66, 39, 24)), (105, (112, 71, 44)), (165, (168, 116, 74)), (230, (196, 146, 100))]
ny = np.stack([np.interp(L, [t for t, _ in trinn], [c[k] for _, c in trinn]) for k in range(3)], -1); a = (a * (1 - h) + ny * h).astype(np.float32)
# the black scrunchie at the root of the bun
for cx, cy, rx, ry, v in [(868,352,9,6,-35),(880,357,9,6.5,-8),(893,358,9,6.5,8),(905,354,9,6,30),(914,346,7,5.5,55)]:
    e = cv2.ellipse2Poly((int(cx), int(cy)), (int(rx), int(ry)), v, 0, 360, 10); legg(a, poly(e), (30, 20, 17)); f = np.zeros((H, W), np.uint8); cv2.ellipse(f, (int(cx), int(cy) - 1), (int(rx * .55), int(ry * .5)), v, 200, 320, 255, 1, cv2.LINE_AA); legg(a, f / 255. * .8, (116, 98, 86))
# --- the jaw: goatee and grey stubble on the sheet, not a full beard
KJEVE = [(822,452),(828,466),(834,476),(846,478),(856,500),(838,506),(818,503),(822,488),(821,468)]
kj = cv2.GaussianBlur(poly(KJEVE), (0, 0), 1.2); legg(a, kj, (233, 178, 138)); rng = np.random.default_rng(1965); f = np.zeros((H, W), np.uint8)  # stipple, denser towards the jaw
for _ in range(360):
    x, y = rng.uniform(816, 858), 506 - 54 * rng.random() ** 1.5
    cv2.circle(f, (round(x * 16), round(y * 16)), round(rng.uniform(.5, 1.05) * 16), 255, -1, cv2.LINE_AA, 4)
legg(a, f / 255. * cv2.GaussianBlur(poly(KJEVE), (0, 0), 2) * .8, (84, 62, 50))
# --- the bow goes: on the sheet the strings are tied in front. Cloth is copied in from beside it
def klon(maal, dx, dy): M = np.float32([[1, 0, dx], [0, 1, dy]]); k = cv2.warpAffine(a, M, (W, H)); w = cv2.GaussianBlur(poly(maal), (0, 0), .8)[..., None]; a[:] = a * (1 - w) + k * w
S = (46, 21, 17); SLOYFE_G = [(893,864),(1000,858),(998,912),(945,921),(893,918)]; SLOYFE_B = [(893,917),(945,921),(992,914),(990,960),(976,990),(940,996),(905,992),(894,975)]
def toy(maal, x0, y0, w, h):
    t = a[y0:y0 + h, x0:x0 + w]; t = np.concatenate([t, t[:, ::-1]], 1); t = np.concatenate([t, t[::-1]], 0); k = np.tile(t, (H // (2 * h) + 1, W // (2 * w) + 1, 1))[:H, :W]; v = cv2.GaussianBlur(poly(maal), (0, 0), .8)[..., None]; a[:] = a * (1 - v) + k * v
toy(SLOYFE_G, 898, 558, 40, 30); legg(a, prikker(np.clip((xx - 940) / 260, 0, .22), 5.6) * poly(SLOYFE_G), INK)
toy(SLOYFE_B, 852, 1050, 34, 60); legg(a, prikker(np.clip((xx - 945) / 200, 0, .2), 5.6) * poly(SLOYFE_B), INK)
strek(a, [(880,916),(915,920),(950,919),(1002,908)], 6, 6, S, jevn=True); strek(a, [(900,893),(930,896),(965,888)], 3, 2); strek(a, [(905,905),(950,906),(990,896)], 3, 2)
legg(a, poly([(851,849),(880,852),(915,853),(960,849),(1001,838),(1001,853),(960,863),(915,867),(880,867),(849,864)]), (152, 145, 134)); strek(a, [(851,848),(880,851),(915,852),(960,848),(1001,837)], 4, 4, S, jevn=True); strek(a, [(849,865),(880,868),(915,868),(960,864),(1001,854)], 4, 4, S, jevn=True)
strek(a, [(938,922),(937,950),(934,980),(925,1008)], 4, 5, S); strek(a, [(958,930),(990,926)], 3, 3); strek(a, [(957,930),(957,965),(966,982),(985,990)], 4, 3)
strek(a, [(893,930),(894,960),(886,990)], 3, 3, S)
# --- cream high-tops
def sko(omriss, saale, t_saale, linjer, skygge, tupp, merke_, lisser):
    global m; o = glatt(omriss, 300, True); hele = poly(o); m = np.maximum(m, (hele > .5).astype(np.uint8)); w = np.maximum(hele, 0)
    legg(a, w, (244, 232, 206)); legg(a, prikker(np.clip(skygge, 0, .4), 6) * hele, INK)
    s = poly(np.vstack([glatt(t_saale, 80), glatt(saale, 80)[::-1]])) * hele; legg(a, s, (250, 243, 226)); mid = (np.array(glatt(t_saale, 9)) * .55 + np.array(glatt(saale, 9)) * .45); strek(a, mid, 3, 3, (190, 74, 44), jevn=True)
    strek(a, t_saale, 4, 4, jevn=True)
    for q, b0 in linjer: strek(a, q, b0, b0)
    strek(a, tupp, 3, 3, jevn=True); f = np.zeros((H, W), np.uint8)
    if merke_: cv2.circle(f, merke_[:2], merke_[2], 255, 2, cv2.LINE_AA); legg(a, f / 255. * .8, (120, 80, 50))
    for q in lisser: strek(a, q, 4, 3)
    f = np.zeros((H, W), np.uint8); cv2.polylines(f, [np.round(o * 16).astype(np.int32)], True, 255, 6, cv2.LINE_AA, 4); legg(a, f / 255., INK); m = np.maximum(m, (f > 127).astype(np.uint8))
opp_foer = a.copy(); m_foer = m.copy()
sko([(823,1408),(815,1424),(798,1434),(772,1438),(752,1448),(746,1463),(756,1477),(800,1486),(850,1491),(886,1488),(897,1476),(895,1452),(888,1430),(884,1406),(850,1412)], [(746,1470),(800,1486),(850,1491),(897,1480)], [(746,1457),(800,1471),(850,1476),(898,1466)],
    [([(873,1416),(877,1445),(880,1470)], 3), ([(826,1420),(832,1436),(826,1452),(806,1466)], 3), ([(838,1462),(852,1464),(866,1462)], 2)], np.clip((xx - 846) / 130 + (yy - 1440) / 190, 0, .34), [(778,1438),(784,1450),(778,1464)], (852, 1440, 9), [([(806,1430),(816,1438)]), ([(800,1434),(809,1444)]), ([(813,1423),(824,1430)])])
sko([(967,1388),(956,1392),(938,1396),(926,1408),(928,1424),(946,1441),(976,1457),(1010,1464),(1036,1459),(1044,1444),(1040,1420),(1033,1388),(1000,1394)], [(927,1424),(946,1441),(976,1457),(1010,1464),(1043,1450)], [(926,1411),(948,1428),(980,1443),(1012,1449),(1043,1437)],
    [([(1018,1396),(1022,1420),(1023,1447)], 3), ([(976,1400),(984,1416),(976,1438)], 3)], np.clip((xx - 985) / 130 + (yy - 1415) / 190, 0, .36), [(946,1395),(954,1408),(950,1428)], (1000, 1422, 9), [([(958,1396),(968,1404)]), ([(951,1400),(961,1410)])])
opp_ = np.maximum(*[cv2.GaussianBlur(poly(q), (0, 0), .6) for q in OPPB])[..., None] * m_foer[..., None]; a = a * (1 - opp_) + opp_foer * opp_   # the turn-ups hang over the shoes
tott = (poly([(918,336),(960,336),(960,384),(926,384),(919,372)]) > .5) & (m > 0)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))); myk = cv2.GaussianBlur(m * 255., (0, 0), 2.2); m = (myk > 127).astype(np.uint8)
avst = cv2.distanceTransform(m, cv2.DIST_L2, 5); rundt = np.clip(4.6 - avst, 0, 1) * (m > 0) * (yy > 405); legg(a, rundt, (44, 20, 14)); m = np.maximum(m, tott.astype(np.uint8))
al = cv2.GaussianBlur((cv2.GaussianBlur((m * 255).astype(np.uint8), (0, 0), 1.0).astype(np.float32) - 127).clip(-40, 40) * 255 / 80 + 127.5, (0, 0), .5).clip(0, 255)
# the edge itself is ink or cloth, never the old paper
inne = cv2.erode(m, np.ones((3, 3), np.uint8)); rgb = a.clip(0, 255).astype(np.uint8); fyll = cv2.inpaint(rgb, ((m > 0) & (inne == 0) & (lum(a) > 170) & (yy < 405)).astype(np.uint8) * 255, 3, cv2.INPAINT_TELEA)
ut = np.dstack([fyll, al.astype(np.uint8)]); ys, xs = np.where(al > 8); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
cv2.imwrite(UT, cv2.cvtColor(ut[y0:y1, x0:x1], cv2.COLOR_RGBA2BGRA)); print("lego", x0, y0, x1 - x0, y1 - y0)
