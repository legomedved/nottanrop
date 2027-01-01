#!/usr/bin/env python3
"""«Ut av glasset»: the room without its back wall and floor, and the shelves that hang on the wall.

python3 -I tools/utavglasset-rom.py <JNj0MeoOq4.png> <UPQPEljwny at 2752 px wide.png> <out folder>      (needs numpy, opencv-python-headless)

The mill (the real one, standing still) and the pistachio box are cut from «Anropet v2» (Magnific JNj0MeoOq4, approved by Lego 1 January 2027); the box's right
corner was hidden behind an arm there and is drawn here. Jars, stool, box of mixed nuts and shelves come from the kitchen picture (UPQPEljwny).
The counter is drawn by code in the style of «Anropet v2». Coordinates: the kitchen picture at half size (2752 px wide), the same as utavglasset-lego.py.
"""
import sys, numpy as np, cv2
J = cv2.cvtColor(cv2.imread(sys.argv[1]), cv2.COLOR_BGR2RGB).astype(np.float32); K = cv2.cvtColor(cv2.imread(sys.argv[2]), cv2.COLOR_BGR2RGB).astype(np.float32); UT = sys.argv[3]
W, H = 2752, 1536; rng = np.random.default_rng(1965); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
INK, BRUN = (40, 20, 13), (74, 40, 26); lum = lambda x: x @ np.array([.299, .587, .114], np.float32)
def poly(*p, str_=(H, W)):
    m = np.zeros(str_, np.uint8)
    for q in p: cv2.fillPoly(m, [np.round(np.array(q, float) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return m.astype(np.float32) / 255
def dott(mork, p, a=xx, b=yy):
    u, v = (a + b) / p / 1.4142, (a - b) / p / 1.4142; d = np.hypot(u % 1 - .5, v % 1 - .5); return np.clip((np.sqrt(np.clip(mork, 0, 1)) * .62 - d) * p * .6 + .5, 0, 1) * (mork > .01)
ut, al = np.zeros((H, W, 3), np.float32), np.zeros((H, W), np.float32)
def legg(m, farge, baer=True):  # paint; baer: it also covers what is behind
    global al; farge = np.broadcast_to(np.asarray(farge, np.float32), (H, W, 3)) if np.ndim(farge) < 3 else farge; ny = al + m * (1 - al) if baer else al
    w = (np.divide(m, np.maximum(ny, 1e-4)) if baer else m)[..., None].clip(0, 1); ut[:] = ut * (1 - w) + farge * w; al = ny
def linje(p, q, b0, farge=BRUN, b1=None):  # a brush line with a little life in it
    n = max(8, int(np.hypot(q[0] - p[0], q[1] - p[1]) / 14)); t = np.linspace(0, 1, n); b1 = b1 or b0; vri = np.convolve(rng.normal(0, 1, n + 6), np.ones(7) / 7, "valid")[:n] * 1.6
    x, y = p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + vri; b = b0 + (b1 - b0) * t + np.convolve(rng.normal(0, 1, n + 4), np.ones(5) / 5, "valid")[:n] * .9; m = np.zeros((H, W), np.uint8)
    for i in range(n - 1): cv2.line(m, (round(x[i] * 16), round(y[i] * 16)), (round(x[i + 1] * 16), round(y[i + 1] * 16)), 255, max(1, round(b[i])), cv2.LINE_AA, 4)
    legg(m / 255., farge)
# --- the counter
XE = 1770; F = lambda x: 1075 - .1255 * (x - 50); B = lambda x: 905 - .082 * (x - 50); G = lambda x: 1490 - .175 * (x - 50); BX = 1655
pap = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.1) * 5
topp = poly([(0, B(0)), (BX, B(BX)), (XE, F(XE)), (0, F(0))]); legg(topp, (233, 226, 212))
legg(poly([(0, B(0)), (BX, B(BX)), (BX + 26, B(BX) + 20), (0, B(0) + 30)]), (219, 211, 197), False)
legg(poly([(0, F(0)), (XE, F(XE)), (XE, F(XE) + 24), (0, F(0) + 34)]), (217, 209, 196))
dor = poly([(0, F(0) + 34), (XE - 4, F(XE) + 24), (XE - 4, G(XE)), (0, G(0))]); legg(dor, (205, 196, 184))
glans = np.maximum.reduce([poly([(x0 + 200 * s, F(x0 + 200 * s)), (x0 + (200 + b) * s, F(x0 + 200 * s)), (x0 + (b - 20) * s, 1500), (x0 - 20 * s, 1500)]) for x0, s in ((170, 1.), (610, .9), (1390, .8)) for x0, b in ((x0, 90), (x0 + 112 * s, 26))]) * dor
legg(dott(np.clip(.2 + .07 * np.sin(xx / 260) + (yy - G(xx)) / 2400, .05, .3), 7.5) * dor * (1 - glans), (112, 78, 60), False); legg(glans, (243, 236, 220), False)
legg(poly([(0, F(0) + 32), (XE, F(XE) + 22), (XE, F(XE) + 37), (0, F(0) + 54)]), INK)
legg(poly([(0, G(0)), (XE - 6, G(XE)), (XE - 6, G(XE) + 20), (0, G(0) + 32)]), INK)
linje((0, B(0)), (BX, B(BX)), 5); linje((0, B(0) + 30), (BX + 26, B(BX) + 20), 3); linje((BX, B(BX)), (XE, F(XE)), 5); linje((0, F(0)), (XE, F(XE)), 5); linje((XE - 3, F(XE)), (XE - 3, G(XE) + 20), 6)
for x in (600, 1130, 1480): linje((x, F(x) + 42), (x, G(x)), 5)
linje((0, G(0) - 24), (XE - 4, G(XE) - 16), 3)
for x, l in ((72, 92), (566, 80), (1164, 78), (1516, 66)):
    y = (F(x) + G(x)) / 2 - l / 2 + 20; legg(poly([(x - 10, y), (x + 10, y - 3), (x + 10, y + l - 3), (x - 10, y + l)]), (232, 225, 211), False); legg(poly([(x - 3, y + 11), (x + 4, y + 10), (x + 4, y + l - 13), (x - 3, y + l - 11)]), INK, False)
    for p, q in (((x - 10, y), (x + 10, y - 3)), ((x + 10, y - 3), (x + 10, y + l - 3)), ((x + 10, y + l - 3), (x - 10, y + l)), ((x - 10, y + l), (x - 10, y))): linje(p, q, 3)
def skygge(p, styrke=.34, pr=7.5, farge=(96, 62, 46), myk=16): m = cv2.GaussianBlur(poly(p), (0, 0), myk) * topp; legg(dott(m * styrke, pr), farge, False)
# --- cut-outs
def rens(m, rgb, kant, farge, apne=7):  # round off the edge and ink it
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (apne, apne))); m = (cv2.GaussianBlur(m * 255., (0, 0), 1.8) > 127).astype(np.uint8)
    r = np.clip(kant - cv2.distanceTransform(cv2.copyMakeBorder(m, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5)[1:-1, 1:-1], 0, 1)[..., None]; return m, rgb * (1 - r) + np.array(farge, np.float32) * r
def inn(rgb, m, s, fra, til):  # picture point fra lands on til, scaled s
    M = np.float32([[s, 0, til[0] - fra[0] * s], [0, s, til[1] - fra[1] * s]]); f = cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC; sig = max(.3, .45 / s - .35); mm = cv2.GaussianBlur(m.astype(np.float32), (0, 0), max(.6, sig)); q = cv2.GaussianBlur(rgb, (0, 0), sig) if s < .95 else rgb
    legg(cv2.warpAffine(mm, M, (W, H), flags=cv2.INTER_LINEAR), cv2.warpAffine(q.astype(np.float32), M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).clip(0, 255))
hj, wj = J.shape[:2]; pj = lambda *p: poly(*p, str_=(hj, wj))
# the pistachio box. Its right corner was hidden behind an arm: drawn here
E = J.copy(); ej = lambda m, c: E.__setitem__(slice(None), E * (1 - m[..., None]) + np.array(c, np.float32) * m[..., None]); yj, xj = np.mgrid[0:hj, 0:wj].astype(np.float32)
def sj(p, q, b): m = np.zeros((hj, wj), np.uint8); cv2.line(m, tuple(int(v * 16) for v in p), tuple(int(v * 16) for v in q), 255, b, cv2.LINE_AA, 4); ej(m / 255., (80, 45, 32))
FL, FM = [(620,1246),(722,1198),(872,1246),(776,1306)], [(420,1350),(776,1307),(822,1408),(452,1466)]
ok, ok_m = (222, 166, 88), (206, 146, 74); x0 = 742
ej(pj([(x0,1300),(778,1306),(778,1521),(x0,1526)]), ok); ej(dott(np.full((hj, wj), .05, np.float32), 15, xj, yj) * pj([(x0,1440),(778,1434),(778,1521),(x0,1526)]), (110, 66, 42))
ej(pj([(x0,1206),(872,1246),(778,1306),(x0,1296)]), ok); ej(pj([(x0,1311),(776,1307),(822,1410),(x0,1421)]), ok); ej(pj([(x0,1412),(820,1402),(824,1424),(778,1434),(x0,1440)]), (80, 45, 32))
sj((x0-4,1207), (872,1246), 7); sj((722,1198), (x0,1205), 7); sj((872,1246), (776,1309), 7); sj((x0-6,1311), (778,1307), 7); sj((776,1307), (822,1412), 7); sj((778,1430), (778,1522), 8); sj((x0-4,1524), (780,1519), 9); sj((620,1246), (778,1306), 7)
BOKS = [(132,1341),(246,1280),(204,1184),(206,1178),(566,1154),(574,1157),(618,1243),(722,1194),(878,1246),(782,1310),(828,1412),(826,1427),(783,1437),(783,1523),(382,1574),(246,1489),(246,1414)]
S = .71; til = (243, 1014); pp = lambda q: [((x - 380) * S + til[0], (y - 1568) * S + til[1]) for x, y in q]
skygge(pp([(390,1572),(800,1520),(905,1525),(880,1580),(520,1625),(430,1610)]), .55, 7.5, myk=5)
inn(*(lambda m, e: (e, m))(*rens((pj(BOKS) > .5).astype(np.uint8), E, 5.5, (74, 40, 28))), S, (380, 1568), til)
# jars on the red board, from the kitchen picture
papir = (lum(K) > 205) & (K[..., 0] - K[..., 2] > 12) & (K[..., 0] - K[..., 2] < 75)
def kutt(ytre, kant=4.5, apne=7, luft=True):
    p = poly(ytre); m = (p > .5).astype(np.uint8)
    if luft: fl = ((p < .5) | papir).astype(np.uint8); _, mk = cv2.connectedComponents(fl, connectivity=4); m[mk == mk[5, 5]] = 0
    LY = lum(K)
    for _ in range(6): m[(m > 0) & (cv2.erode(m, np.ones((3, 3), np.uint8)) == 0) & (LY > 125)] = 0
    return rens(m, K, kant, INK, apne)
BRETT = [(1035,872),(1035,800),(1045,780),(1045,760),(1060,754),(1095,754),(1100,766),(1114,768),(1112,755),(1125,749),(1160,749),(1167,759),(1167,772),(1176,790),(1180,776),(1183,760),(1200,754),(1235,754),(1244,764),(1244,776),(1251,795),(1250,847),(1290,849),(1367,866),(1372,880),(1368,893),(1240,912),(1103,932),(1095,927),(1040,892)]
skygge([(1100,932),(1370,892),(1420,890),(1400,905),(1180,938)], .6, 7, myk=4); m, e = kutt(BRETT); inn(e, m, 1, (0, 0), (0, 0))
# the mill
UTE = [(1574,938),(1578,921),(1590,914),(1603,918),(1609,937),(1603,962),(1676,961),(1673,910),(1735,908),(1820,908),(1925,903),(1964,911),(1966,995),(1978,1042),(1994,1042),(2004,1035),(2021,1033),(2039,1041),(2049,1054),(2053,1067),(2063,1072),(2065,1085),(2073,1096),(2072,1110),(2063,1119),(2062,1133),(2049,1138),(2037,1146),(2028,1142),
       (2030,1200),(2035,1250),(2046,1288),(2061,1325),(2064,1350),(2054,1367),(2030,1377),(1960,1385),(1850,1396),(1740,1411),(1660,1420),(1600,1426),(1580,1418),(1567,1402),(1567,1380),(1579,1340),(1587,1290),(1591,1194),(1549,1195),(1544,1186),(1529,1146),(1529,1140),(1498,1140),(1498,1103),(1529,1099),(1529,966),(1584,966),(1586,960)]
H1 = [(1609,1191),(1623,1190),(1619,1240),(1612,1290),(1612,1322),(1621,1345),(1642,1356),(1700,1351),(1850,1338),(2000,1327),(2028,1318),(2040,1336),(2044,1349),(2030,1358),(1950,1366),(1850,1376),(1700,1392),(1607,1402),(1592,1396),(1592,1376),(1602,1332),(1607,1290)]
H2 = [(1641,1192),(1671,1190),(1688,1208),(1773,1200),(1800,1214),(1840,1223),(1880,1217),(1905,1202),(1966,1192),(1967,1160),(1979,1128),(1993,1120),(2004,1122),(2009,1140),(2012,1200),(2017,1260),(2021,1288),(2014,1303),(1994,1311),(1900,1316),(1750,1326),(1660,1331),(1643,1324),(1634,1310),(1636,1270)]
S2 = .76; til2 = (1366, 892); pm = lambda q: [((x - 1580) * S2 + til2[0], (y - 1420) * S2 + til2[1]) for x, y in q]
skygge(pm([(1600,1335),(2040,1300),(2120,1350),(2060,1385),(1640,1430)]), .5, 7.5, myk=7)
mm = ((pj(UTE) * (1 - pj(H1)) * (1 - pj(H2))) > .5).astype(np.uint8); mm, e = rens(mm, J, 4.5, (74, 40, 28), 5); inn(e, mm, S2, (1580, 1420), til2)
# the stool and the box of mixed nuts
STOL = [(1150,1030),(1163,1008),(1197,983),(1205,975),(1300,962),(1430,948),(1475,959),(1578,991),(1638,1046),(1619,1048),(1631,1070),(1583,1087),(1581,1152),(1613,1166),(1612,1197),(1599,1201),(1599,1385),(1590,1393),(1565,1393),(1545,1383),(1545,1291),(1363,1338),(1363,1449),(1340,1457),(1306,1449),(1306,1339),(1221,1301),(1222,1373),(1200,1383),(1171,1373),(1171,1200),(1161,1182),(1159,1155),(1195,1146),(1195,1095),(1147,1064),(1147,1055),(1175,1020)]
m, e = kutt(STOL, luft=False); t = np.clip((lum(e) - 28) / 120, 0, 1)[..., None]
side = poly([(1200,1092),(1296,1120),(1313,1138),(1345,1060),(1347,1196),(1200,1146)])[..., None]; e = e * (1 - side) + np.array((196, 140, 82), np.float32) * side; d = (dott(np.full((H, W), .3, np.float32), 7.5) * side[..., 0])[..., None]; e = e * (1 - d) + np.array((74, 40, 28), np.float32) * d
inn(e, m, 1, (0, 0), (0, 0))
ut += pap[..., None] * (al[..., None] > .5)
cv2.imwrite(UT + "/rom.png", cv2.cvtColor(np.dstack([ut, al * 255]).clip(0, 255).astype(np.uint8), cv2.COLOR_RGBA2BGRA))

# --- the shelves, with the paper between things taken out, so the tiles show through. Second list: a point in every patch of paper
HYLLER = {
  "venstre-oppe": ([(50,296),(800,296),(800,447),(50,447)], [(60,290+10),(125,360),(245,350),(390,340),(500,330),(770,350)]),
  "venstre-nede": ([(50,447),(800,447),(800,600),(765,612),(640,616),(500,621),(350,626),(200,634),(50,638)], [(300,500),(345,480),(135,478),(135,560+20),(386,500),(410,490),(428,500),(590,475),(700,480),(690,500),(745,480),(660,475),(260,580),(290,580),(335,580),(372,585),(395,590),(440,580),(695,590),(752,590),(790,600),(600,655),(300,660),(760,640),(100,640),(672,585),(590,585)]),
  "hoyre": ([(965,265),(1535,265),(1535,408),(1594,409),(1594,420),(1577,451),(1540,457),(1492,472),(1492,520),(1400,520),(1345,532),(1340,560),(1292,592),(1270,690),(1230,712),(960,712)], [(1040,600),(1120,600),(1200,600),(1230,580),(1015,390),(1027,390),(1038,395),(1440,490),(1370,480),(1300,620),(1150,640),(1141,660),(1160,665),(1168,655),(1177,655),(1186,660),(1154,660),(1250,280),(1420,290),(1210,300),(1030,310),(1467,490),(1280,480),(1005,500)]),
}
L = lum(K); papir = (L > 212) & (K[..., 0] - K[..., 2] > 10) & (K[..., 0] - K[..., 2] < 78)
for navn, (p, fro) in HYLLER.items():
    o = poly(p); fl = ((o < .5) | papir).astype(np.uint8); _, mk = cv2.connectedComponents(fl, connectivity=4); luft = mk == mk[5, 5]
    for x, y in fro:
        n = mk[y - 3:y + 4, x - 3:x + 4]; n = n[n > 0]
        if n.size: luft |= mk == np.bincount(n).argmax()
    naer = cv2.dilate(luft.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0
    P = np.array([250, 238, 213], np.float32)
    a = np.where(naer, np.clip((232 - L) / 105, 0, 1), 1.); a[luft] = np.clip((222 - L[luft]) / 105, 0, 1); a *= o
    rgb = np.where(naer[..., None], (K - (1 - a[..., None]) * P) / np.maximum(a[..., None], .06), K).clip(0, 255)
    gronn = (naer & (rgb[..., 1] > rgb[..., 0] + 14))[..., None]; rgb = np.where(gronn, rgb * .35 + np.array((62, 128, 116), np.float32) * .65, rgb)   # the printed shadow in the tiles' own green
    if navn == "venstre-nede": a[(gronn[..., 0] | (naer & (L > 95))) & ((yy > 611) | (yy < 474))] = 0   # the ragged shadow under the left shelves goes
    ys, xs = np.where(a > .05); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    cv2.imwrite(f"{UT}/hylle-{navn}.png", cv2.cvtColor(np.dstack([rgb, a * 255]).astype(np.uint8)[y0:y1, x0:x1], cv2.COLOR_RGBA2BGRA)); print("hylle", navn, x0, y0, x1 - x0, y1 - y0)
