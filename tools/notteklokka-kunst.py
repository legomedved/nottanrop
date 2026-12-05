# Nøtteklokka art tool.
# maal: measure the case window (the fully transparent round hole) from the case WebP.
# Run: python3 -I tools/notteklokka-kunst.py maal assets/produktunivers/klokke/nan-ill-dagklokka-kasse-960.webp [--skriv]
# --skriv writes src/notteklokka-vindu.json ({x, y, r} as fractions of the image).
import sys, os, json
from collections import deque
from PIL import Image
import numpy as np

HER = os.path.dirname(os.path.abspath(__file__))
VINDU_JSON = os.path.join(HER, "..", "src", "notteklokka-vindu.json")

def maal(sti):
    a = np.asarray(Image.open(sti).convert("RGBA"))[..., 3]
    H, W = a.shape
    hull = a == 0
    sy, sx = H // 2, W // 2
    if not hull[sy, sx]:
        sys.exit("error: the image centre is not fully transparent, no window found")
    sett = np.zeros((H, W), bool); sett[sy, sx] = True; k = deque([(sy, sx)])
    while k:
        y, x = k.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and hull[ny, nx] and not sett[ny, nx]:
                sett[ny, nx] = True; k.append((ny, nx))
    ys, xs = np.nonzero(sett)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1  # half-open pixel edges
    if x0 == 0 or y0 == 0 or x1 == W or y1 == H:
        sys.exit("error: the transparent region touches the image border, it is not a closed window")
    bw, bh = x1 - x0, y1 - y0
    return {"x": round((x0 + x1) / 2 / W, 4), "y": round((y0 + y1) / 2 / H, 4), "r": round((bw + bh) / 4 / W, 4)}

def main(argv):
    if len(argv) < 3 or argv[1] != "maal":
        sys.exit("usage: notteklokka-kunst.py maal CASE.webp [--skriv]")
    v = maal(argv[2])
    ut = json.dumps(v)
    print(ut)
    if "--skriv" in argv[3:]:
        with open(VINDU_JSON, "w") as f: f.write(ut + "\n")

main(sys.argv)
