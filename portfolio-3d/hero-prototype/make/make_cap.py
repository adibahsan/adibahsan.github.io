"""PROTOTYPE. Artwork for the cap variation (cap.html): the cap, and a head whose eyes and brows are lifted out so the page can move them.
Run: python make/make_cap.py"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
import make_assets as m
W, H, OUT = m.W, m.H, m.OUT
rng = np.random.default_rng(5)
CX = 540.

# ---------- cap ----------
CRITTER = ['.############.', '.############.', '.##.######.##.', '.##.######.##.', '##############', '##############', '.############.', '.############.', '..#.#....#.#..', '..#.#....#.#..']
FONT = {'W': '10001 10001 10001 10101 10101 11011 10001', 'E': '11111 10000 10000 11110 10000 10000 11111', 'R': '11110 10001 10001 11110 10100 10010 10001',
        'Q': '01110 10001 10001 10001 10101 10010 01101', 'U': '10001 10001 10001 10001 10001 10001 01110', 'I': '11111 00100 00100 00100 00100 00100 11111',
        'M': '10001 11011 10101 10101 10001 10001 10001', 'O': '01110 10001 10001 10001 10001 10001 01110', 'T': '11111 00100 00100 00100 00100 00100 00100',
        'K': '10001 10010 10100 11000 10100 10010 10001', 'N': '10001 11001 10101 10101 10011 10001 10001', 'S': '01111 10000 10000 01110 00001 00001 11110', '!': '1 1 1 1 1 0 1'}

def spline(pts, n=40):
    """Closed Catmull-Rom outline."""
    p = np.array(pts, float); out = []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - 3 * c + d - a) * t ** 3))
    return [tuple(q) for q in np.concatenate(out)]

def mask(pts, blur=.8, K=2):
    im = Image.new('L', (W * K, H * K), 0); ImageDraw.Draw(im).polygon([(x * K, y * K) for x, y in pts], fill=255)
    return nd.gaussian_filter(np.asarray(im.resize((W, H), Image.LANCZOS)) / 255., blur)

def mirror(half): return half + [(2 * CX - x, y) for x, y in reversed(half) if abs(x - CX) > 1]

def brim_top(x): q = (x - CX) / 330; return 728 + 44 * q ** 2
def brim_bot(x): q = (x - CX) / 330; return 897 + 38 * np.abs(q) ** 2.2

def cap():
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    crown = mask(spline(mirror([(CX, 446), (CX - 95, 451), (CX - 185, 480), (CX - 256, 545), (CX - 306, 640), (CX - 336, 728), (CX - 346, 772), (CX - 322, 800), (CX - 180, 800), (CX, 800)])))
    xs = np.linspace(CX - 316, CX + 316, 90)
    low = [(x, brim_bot(x)) for x in np.linspace(CX - 296, CX + 296, 90)]
    top = [(x, brim_top(x)) for x in xs]
    ends_r = [(CX + 324, 800), (CX + 331, 856), (CX + 333, 896), (CX + 328, 916), (CX + 315, 927)]; ends_l = [(2 * CX - x, y) for x, y in ends_r[::-1]]
    brim = mask(top + ends_r + low[::-1] + ends_l, 1.2)
    q = (xx - CX) / 330; v = (yy - 446) / 330
    # Soft studio light from the upper left, a dark fold where the crown meets the brim.
    form = np.sqrt(np.clip(1 - np.abs(q) ** 2.4, 0, 1))
    c = 15 + 26 * form * np.clip(1.05 - .75 * v, .15, 1) + 15 * np.exp(-(((q + .36) / .22) ** 2 + ((v - .34) / .32) ** 2)) + 9 * np.exp(-(((q - .42) / .16) ** 2 + ((v - .42) / .3) ** 2))
    c -= 12 * np.exp(-((brim_top(xx) - yy).clip(0) / 20))
    f = np.clip((yy - brim_top(xx)) / (brim_bot(xx) - brim_top(xx)), 0, 1)
    b = 14 + 40 * np.exp(-((f - .42 - .22 * q ** 2) / .24) ** 2) * (1 - .62 * np.abs(q) ** 2) + 20 * np.exp(-((f - .965) / .022) ** 2) - 7 * np.exp(-((f - .91) / .02) ** 2)
    b -= 12 * np.exp(-(f / .06) ** 2)
    # Twill: fine diagonal ribs with a little wear.
    tw = np.sin((xx + yy * 1.0) / 1.55); wear = m.noise((H, W), 9, 9); fine = m.noise((H, W), .7, .7)
    tex = 2.3 * tw + 1.2 * fine + 1.1 * wear
    col = np.where(brim > .5, b, c) + tex
    # Panel seams, each a groove with a lit edge and stitches beside it.
    def seam(px, py, depth=9.):
        nonlocal col
        pts = np.array(spline_open(list(zip(px, py)), 60)); d = np.full((H, W), 1e9)
        im = Image.new('L', (W, H), 255); ImageDraw.Draw(im).line([tuple(p) for p in pts], fill=0, width=1)
        d = nd.distance_transform_edt(np.asarray(im) > 0)
        side = nd.gaussian_filter((np.asarray(im) == 0).astype(float), 1.4)
        col = col - depth * np.exp(-(d / 1.7) ** 2) + 7 * np.exp(-((d - 4.2) / 1.5) ** 2) * (brim < .5)
        return d
    seam([CX - 62, CX - 74, CX - 100, CX - 148, CX - 172], [450, 540, 620, 680, 762]) if False else None
    seam([CX - 34, CX - 36, CX - 40], [449, 492, 534]); seam([CX + 34, CX + 36, CX + 40], [449, 492, 534])
    seam([CX - 40, CX - 150, CX - 212, CX - 232, CX - 238], [534, 548, 610, 690, 760]); seam([CX + 40, CX + 150, CX + 212, CX + 232, CX + 238], [534, 548, 610, 690, 760])
    seam([CX - 40, CX, CX + 40], [534, 538, 534])
    for i in range(1, 6):                                  # rows of stitching on the brim
        g = np.exp(-(((f - i / 6.2) * (brim_bot(xx) - brim_top(xx))) / 1.1) ** 2) * (brim > .5) * (.45 + .55 * (np.sin(xx / 2.6) > 0))
        col = col - 6.5 * g
    a = np.maximum(crown, brim)
    rgb = np.repeat(np.clip(col, 3, 90)[..., None], 3, 2) * np.array([1, 1, 1.02])
    # Printed mark: pixel critter and slogan, bent slightly round the crown.
    pr = Image.new('L', (W * 2, H * 2), 0); d = ImageDraw.Draw(pr); u = 8.6
    bend = lambda x, y: ((x) * 2, (y + ((x - CX) / 330) ** 2 * 22) * 2)
    def cell(x, y, w, h): d.polygon([bend(x, y), bend(x + w, y), bend(x + w, y + h), bend(x, y + h)], fill=255)
    for r, row in enumerate(CRITTER):
        for i, ch in enumerate(row):
            if ch == '#': cell(CX + (i - 7) * u, 566 + r * u, u + .4, u + .4)
    def words(text, y, s):
        w = sum((len(FONT[k].split()[0]) + 1) if k != ' ' else 4 for k in text) - 1; x = CX - w * s / 2
        for k in text:
            if k == ' ': x += 4 * s; continue
            g = FONT[k].split()
            for r, row in enumerate(g):
                for i, ch in enumerate(row):
                    if ch == '1': cell(x + i * s, y + r * s, s + .3, s + .3)
            x += (len(g[0]) + 1) * s
    words('WE REQUIRE', 670, 3.5); words('MORE TOKENS!', 703, 3.5)
    p = nd.gaussian_filter(np.asarray(pr.resize((W, H), Image.LANCZOS)) / 255., .45)[..., None]
    ink = np.array([214, 116, 88.]) * (.80 + .20 * form[..., None]) + (tex * 2.4)[..., None]
    rgb = rgb * (1 - p) + ink * p
    im = Image.fromarray(np.dstack([rgb.clip(0, 255), a * 255]).astype('u1'), 'RGBA')
    return im

def spline_open(pts, n):
    p = [pts[0]] + pts + [pts[-1]]; p = np.array(p, float); out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1], p[i], p[i + 1], p[i + 2]; t = np.linspace(0, 1, n)[:, None]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - 3 * c + d - a) * t ** 3))
    return np.concatenate(out)

def eraser():
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    xs = np.linspace(CX - 318, CX + 318, 60)
    d.rectangle([20, 360, 1100, 780], fill=255); d.polygon([(20, 700), (20, 842)] + [(x, brim_bot(x) - 14) for x in xs] + [(1100, 842), (1100, 700)], fill=255)
    out = Image.new('RGBA', (W, H), (255, 255, 255, 0)); out.putalpha(im.filter(ImageFilter.GaussianBlur(4))); return out

# ---------- head ----------
BOX = (296, 916, 496, 272)          # x, y, w, h of the live eye region on the stage
BROWS = [[(312, 1000), (345, 976), (400, 978), (470, 984), (508, 1006), (500, 1026), (440, 1027), (380, 1022), (318, 1014)],
         [(582, 1012), (610, 990), (670, 980), (715, 964), (745, 976), (768, 1002), (764, 1018), (715, 1018), (650, 1022), (592, 1026)]]
EYES = [[(366, 1053), (390, 1036), (423, 1032), (458, 1044), (490, 1080), (463, 1076), (440, 1081), (417, 1084), (390, 1076)],
        [(608, 1075), (622, 1053), (643, 1039), (667, 1031), (692, 1036), (722, 1055), (717, 1071), (690, 1085), (663, 1087), (637, 1082)]]

def head(fringe=-26, name='cap', eye='eye', bare=False):
    tone = m.head(fringe=fringe)
    x0, y0, w, h = BOX
    hair = None
    # Fill eyes and brows with the skin around them.
    hole = np.zeros((H, W), bool)
    for poly in BROWS + EYES: hole |= mask(poly, 1.) > .08
    hole = nd.binary_dilation(hole, iterations=5)
    # Lash lines and creases sit just outside the opening: take those out too, they are redrawn with the lid.
    for poly in EYES: hole |= nd.binary_dilation(mask(poly, 1.) > .3, iterations=11)
    ok = (~hole).astype(float); fill = tone.copy(); done = ~hole
    for s in (5, 9, 16, 28, 48):
        wgt = nd.gaussian_filter(ok, s); est = nd.gaussian_filter(tone * ok, s) / np.maximum(wgt, 1e-4)
        take = ~done & (wgt > .06); fill[take] = est[take]; done |= take
    base = np.where(hole, nd.gaussian_filter(fill, 3.5), tone)
    crop = lambda a: a[y0:y0 + h, x0:x0 + w]
    put = lambda a, n: Image.fromarray((np.clip(crop(a), 0, 1) * 255).astype('u1')).resize((w // 2, h // 2), Image.LANCZOS).save(OUT / n)
    # Lighten the shaded eye a touch, so its expression reads as well as the other one.
    yy, xx = np.mgrid[0:H, 0:W]; base = base * (1 - .30 * np.exp(-(((xx - 425) / 85.) ** 2 + ((yy - 1062) / 62.) ** 2)))
    put(base, eye + '-skin.png')
    # Only the lenses and the strip the brows travel through are live. The frame hides most of the seam.
    live = Image.new('L', (W, H), 0); d = ImageDraw.Draw(live)
    for cx in (406, 683): d.ellipse([cx - 108, 985, cx + 108, 1184 - 8], fill=255)
    d.rounded_rectangle([308, 926, 516, 1080], 40, fill=255); d.rounded_rectangle([576, 922, 778, 1080], 40, fill=255)
    live = np.asarray(live) > 0
    if bare:
        # Nothing covers the seam in this version, so the two kinds of dots mix across a wide, noisy edge.
        edge = nd.gaussian_filter(live.astype(float), 13); g = m.noise((H // 2 + 1, W // 2), .6, .6); g = np.argsort(np.argsort(g.ravel())).reshape(g.shape) / g.size
        live = edge > .12 + .76 * np.kron(g, np.ones((2, 2)))[:H, :W]
    Image.fromarray((crop(live) * 255).astype('u1')).resize((w // 2, h // 2), Image.NEAREST).save(OUT / (eye + '-live.png'))
    soft = np.zeros((H, W)); bt = np.zeros((H, W))
    for poly in BROWS: soft = np.maximum(soft, mask(poly, 5.))
    strength = np.clip((tone - base + .06) / .34, 0, 1) * np.clip(soft * 1.5, 0, 1)
    if bare:
        # In full view a brow needs hairs: thin slanted strokes, softer towards the edges.
        n = rng.standard_normal((H, W)); left = nd.rotate(nd.gaussian_filter(n, (.9, 7)), 24, reshape=False, mode='wrap'); right = nd.rotate(nd.gaussian_filter(n, (.9, 7)), -24, reshape=False, mode='wrap')
        hair = np.where(np.arange(W)[None] < 545, left, right); hair = np.clip(.5 + .42 * hair / hair.std(), 0, 1)
        core = np.clip(nd.gaussian_filter(strength, 6) * 1.25, 0, 1)
        strength = np.clip(strength * (.34 + .50 * core + .55 * (hair - .5)), 0, 1)
    put(strength, eye + '-brow.png')
    # A tile of blue-ish noise so the live dots have the same grain as the rest of the face.
    n = rng.random((128, 128))
    for _ in range(14): n = n - nd.gaussian_filter(n, 1.5, mode='wrap'); n = np.argsort(np.argsort(n.ravel())).reshape(n.shape) / n.size
    Image.fromarray((n * 255).astype('u1')).save(OUT / 'eye-grain.png')
    # The still face, with the live region cut out.
    still = tone.copy(); still[live] = 0
    m.stipple(still).save(OUT / (name + '-head.webp'), quality=88, method=6)
    Image.fromarray(((1 - still) * 255).astype('u1')).resize((560, 858), Image.LANCZOS).save(OUT / (name + '-tone.webp'), quality=90)

if __name__ == '__main__':
    what = sys.argv[1:] or ['head', 'cap']
    if 'cap' in what: c = cap(); c.save(OUT / 'cap.webp', quality=90, method=6); c.crop((170, 430, 910, 930)).resize((222, 150), Image.LANCZOS).save(OUT / 'cap-mini.webp', quality=90); eraser().save(OUT / 'cap-eraser.webp')
    if 'head' in what: head()
    if 'bare' in what: head(fringe=-12, name='live', eye='live', bare=True)      # for live.html
