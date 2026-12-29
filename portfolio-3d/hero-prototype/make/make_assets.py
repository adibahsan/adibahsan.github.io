"""PROTOTYPE. Makes the hero artwork from portrait.png. Everything is drawn here, nothing is taken from the reference.
Run: python make/make_assets.py   (needs numpy, scipy, pillow)
The stage is 1120 x 1715, the same proportions as the reference, so its layout numbers carry over."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage as nd

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / 'assets'
SRC = HERE / 'portrait.png'
W, H = 1120, 1715
rng = np.random.default_rng(7)

# ---------- head ----------
def head(fringe=0):
    im = Image.open(SRC).convert('RGBA')
    # Pupils in the photo, and where they should land on the stage.
    L, R = np.array([354., 202.5]), np.array([443.5, 212.])
    tl, tr = np.array([418., 1058.]), np.array([671., 1058.])
    z = lambda v: complex(v[0], v[1])
    m = (z(R) - z(L)) / (z(tr) - z(tl))           # stage -> photo: rotate and scale
    c = z(L) - m * z(tl)
    img = im.transform((W, H), Image.AFFINE, (m.real, -m.imag, c.real, m.imag, m.real, c.imag), Image.BICUBIC)
    a = np.asarray(img).astype(float)
    alpha = nd.gaussian_filter(a[..., 3] / 255, 2)
    lum = (a[..., :3] @ [.35, .5, .15]) / 255
    yy, xx = np.mgrid[0:H, 0:W]
    # Even out the light a little, then stretch, so skin goes near white and features stay dark.
    wide = nd.gaussian_filter(lum * alpha, 120) / np.maximum(nd.gaussian_filter(alpha, 120), .05)
    flat = lum - .72 * (wide - .45)
    detail = lum - nd.gaussian_filter(lum, 14)
    t = np.clip((.70 - flat) / .52, 0, 1) ** 1.25 - 1.7 * detail
    t = np.clip(t, 0, 1)
    # Keep the head and the neck; drop the shirt and jacket.
    poly = Image.new('L', (W, H), 0)
    pts = [(120, 420), (1000, 420), (960, 900), (930, 1200), (860, 1330), (764, 1392), (660, 1530),
           (560, 1650), (535, 1650), (420, 1545), (299, 1425), (200, 1300), (120, 900)]
    ImageDraw.Draw(poly).polygon(pts, fill=255)
    keep = nd.gaussian_filter(np.asarray(poly) / 255., 9)
    # The neck breaks up into loose dots on the way down.
    clump = nd.gaussian_filter(rng.standard_normal((H, W)), 5); clump = np.clip(.5 + clump / clump.std() * .45, 0, 1)
    low = np.clip((yy - 1505) / 110, 0, 1)
    fade = np.clip((1665 - yy) / 190, 0, 1) * (1 - low + low * clump * 1.5)
    tone = t * alpha * keep * fade
    tone = np.maximum(tone, lit_ear(lum, alpha))
    dark, cov = curls(fringe)
    # A soft shadow where the fringe sits on the forehead.
    shade = nd.shift(nd.gaussian_filter(cov, 11), (16, -5)) * (1 - cov) * alpha * .55
    tone = np.clip(tone + shade, 0, 1)
    return np.clip(tone * (1 - cov) + dark * cov, 0, 1)

def lit_ear(lum, alpha):
    """The ear on the bright side. The curve above takes it to white, and on a white page it is gone,
    so it gets its own exposure from the same photo, and a shaded rim to stand clear of the page."""
    ear = Image.new('L', (W, H), 0)
    ImageDraw.Draw(ear).polygon([(838, 975), (900, 975), (900, 1090), (884, 1160), (872, 1220), (846, 1250), (818, 1244), (826, 1120), (838, 1050)], fill=255)
    ear = nd.gaussian_filter(np.asarray(ear) / 255., 3)
    soft = nd.gaussian_filter(lum, 2.6)
    form = np.clip((.90 - soft) / .50, 0, 1) ** .9
    rim = np.exp(-(nd.distance_transform_edt(alpha > .5) / 7.5) ** 2)
    return np.clip(.10 + .95 * form + .62 * rim, 0, .97) * ear * (alpha > .5)

def curls(fringe=0):
    """Curly hair, drawn lock by lock. Returns its darkness and its coverage."""
    r = np.random.default_rng(23)
    K = 2
    tone, cover = Image.new('L', (W * K, H * K), 0), Image.new('L', (W * K, H * K), 0)
    dt, dc = ImageDraw.Draw(tone), ImageDraw.Draw(cover)
    outer = [(222, 1015), (196, 955), (176, 870), (164, 770), (178, 670), (222, 580), (298, 518), (400, 480), (530, 464),
             (655, 476), (760, 514), (842, 578), (892, 665), (910, 765), (900, 870), (880, 950), (852, 1005)]
    inner = [(838, 985), (832, 900), (800, 850), (740, 842), (680, 868), (610, 852), (545, 880), (470, 905), (400, 880),
             (330, 902), (278, 880), (250, 940), (236, 1010)]
    inner = [(x, y + fringe if y < 912 else y) for x, y in inner]
    reg = Image.new('L', (W, H), 0); ImageDraw.Draw(reg).polygon(outer + inner, fill=255); reg = np.asarray(reg) > 0
    big = Image.new('L', (W * K, H * K), 0); ImageDraw.Draw(big).polygon([(x * K, y * K) for x, y in outer + inner], fill=255)
    big = big.filter(ImageFilter.GaussianBlur(8)); cover.paste(big); tone.paste(Image.eval(big, lambda v: int(v * .97)))
    pts = [(x + r.normal(0, 7), y + r.normal(0, 7)) for y in range(450, 1040, 38) for x in range(130, 950, 38)]
    pts = [p for p in pts if reg[int(np.clip(p[1], 0, H - 1)), int(np.clip(p[0], 0, W - 1))]]
    pts.sort(key=lambda p: p[1] + r.normal(0, 26))
    for px, py in pts:
        R = r.uniform(27, 48); turns = r.uniform(1.25, 1.9); a0 = r.uniform(0, 6.28); sq = r.uniform(.7, .95); tilt = r.uniform(-.7, .7)
        hand = r.choice([-1, 1]); n = 46; u = np.linspace(0, 1, n)
        ang = a0 + hand * u * turns * 6.283; rad = R * (1 - .74 * u)
        lx, ly = rad * np.cos(ang), rad * np.sin(ang) * sq
        x = px + lx * np.cos(tilt) - ly * np.sin(tilt); y = py + lx * np.sin(tilt) + ly * np.cos(tilt)
        line = lambda d, ox, oy, w, v: d.line([((a + ox) * K, (b + oy) * K) for a, b in zip(x, y)], fill=v, width=int(w * K), joint='curve')
        line(dc, 0, 0, 20, 255); line(dt, 0, 0, 20, 250)
        # Light comes from the upper right, as in the photo.
        for off, w, v in ((-4.2, 2.6, 80), (.4, 3.4, 20), (5.0, 2.2, 90)):
            for i in range(n - 1):
                nx, ny = np.cos(ang[i]), np.sin(ang[i]); lit = .5 * nx - .85 * ny
                shine = np.clip(lit, 0, 1) ** 1.4 * (.62 + .38 * (px - 130) / 800)
                if shine < .12: continue
                dt.line([((x[i] + nx * off) * K, (y[i] + ny * off) * K), ((x[i + 1] + nx * off) * K, (y[i + 1] + ny * off) * K)],
                        fill=int(250 - (250 - v) * shine), width=int(w * K))
    # Loose hairs around the outside.
    edge = np.array(outer, float)
    for _ in range(52):
        i = r.integers(1, len(edge) - 2); q = edge[i] + (edge[i + 1] - edge[i]) * r.uniform(); c = np.array([530, 800.]); o = (q - c) / np.hypot(*(q - c))
        R = r.uniform(12, 25); a0 = r.uniform(0, 6.28); u = np.linspace(0, r.uniform(2.6, 5), 26)
        x = q[0] + o[0] * r.uniform(0, 15) + R * np.cos(a0 + u); y = q[1] + o[1] * r.uniform(0, 15) + R * np.sin(a0 + u)
        for d in (dt, dc): d.line([(a * K, b * K) for a, b in zip(x, y)], fill=225, width=5, joint='curve')
    down = lambda im: np.asarray(im.resize((W, H), Image.LANCZOS)).astype(float) / 255
    return down(tone), down(cover)

def stipple(tone):
    """Error diffusion on a half-size grid with jittered weights: a grain, not a screen."""
    g = np.asarray(Image.fromarray((tone * 255).astype('u1')).resize((W // 2, H // 2), Image.LANCZOS)).astype(float) / 255
    h, w = g.shape
    out = np.zeros_like(g); buf = g.copy(); th = .5 + rng.uniform(-.3, .3, g.shape)
    for y in range(h):
        xs = range(w) if y % 2 == 0 else range(w - 1, -1, -1); s = 1 if y % 2 == 0 else -1
        for x in xs:
            v = buf[y, x]
            if g[y, x] < .035: continue
            o = 1. if v > th[y, x] else 0.; out[y, x] = o; e = v - o
            if 0 <= x + s < w: buf[y, x + s] += e * .4375
            if y + 1 < h:
                buf[y + 1, x] += e * .3125
                if 0 <= x - s < w: buf[y + 1, x - s] += e * .1875
                if 0 <= x + s < w: buf[y + 1, x + s] += e * .0625
    a = np.kron(out, np.ones((2, 2)))[:H, :W]
    a = np.pad(a, ((0, H - a.shape[0]), (0, 0)))
    im = np.zeros((H, W, 4), 'u1'); im[..., :3] = 20; im[..., 3] = (nd.gaussian_filter(a, .45) * 255).astype('u1')
    return Image.fromarray(im)

# ---------- beanie ----------
CX, HALF, TOP, BASE = 537., 312., 486., 800.       # dome
CL, CR, CTOP, CBOT = 182., 884., 742., 896.        # cuff
SAG_T, SAG_B = 50., 58.

def noise(shape, sx, sy):
    n = nd.gaussian_filter(rng.standard_normal(shape), (sy, sx)); return n / n.std()

def lookup(tex, u, v):
    return nd.map_coordinates(tex, [np.mod(v, tex.shape[0]), np.mod(u, tex.shape[1])], order=1, mode='wrap')

FIB = [noise((1024, 2048), .8, 6), noise((1024, 2048), 1.6, 1.6), noise((1024, 2048), 14, 26)]

def beanie(rot=0., tag=True, ss=1):
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    # -- dome: a slightly squared-off half ellipse
    nx = (xx - CX) / HALF
    ny = np.clip((BASE - yy) / (BASE - TOP), -1, 1)
    wob = .006 * np.sin(xx / 31) + .004 * np.sin(xx / 13 + 1)
    r = (np.abs(nx) ** 2.12 + np.clip(ny, 0, 1) ** 2.12)
    dome = np.clip((1 + wob - r) * 60, 0, 1) * (yy < BASE + 10)
    hw = np.maximum((1 - np.clip(ny, 0, .999) ** 2.12) ** (1 / 2.12), .06)
    th = np.arcsin(np.clip(nx / hw, -1, 1)) + rot
    def knit(theta, v, n, amp):
        ph = theta * n / np.pi
        rib = np.abs(np.sin(np.pi * ph))            # raised column, dark groove
        frac = np.mod(ph, 1) - .5
        st = np.sin((v + np.abs(frac) * 26) / 4.6)  # little V stitches
        fib = lookup(FIB[0], theta * 420 + np.sin(v / 7) * 2, v * 1.3) * .5 + lookup(FIB[1], theta * 520, v) * .5
        big = lookup(FIB[2], theta * 300, v)
        return amp * (rib ** .8 - .60) * 1.7 + .20 * st * rib + .20 * fib + .08 * big
    kd = knit(th, yy - TOP, 40, .85)
    nz = np.sqrt(np.clip(1 - np.clip(r, 0, 1), 0, 1))
    light = .40 + .55 * np.clip(-.30 * nx + .62 * ny + .55 * nz, 0, 1.2) - .20 * np.abs(nx) ** 3
    light *= np.clip(1 - .72 * np.exp(-((CTOP - SAG_T * (1 - nx ** 2) - yy) / 22).clip(0) ), .25, 1)
    rim = .20 * np.clip((r - .86) / .14, 0, 1)
    cd = 46 * light * (1 + .62 * kd) + 34 * rim + 6
    # -- cuff
    mid, half = (CL + CR) / 2, (CR - CL) / 2
    q = (xx - mid) / half
    t0 = CTOP - SAG_T * (1 - q ** 2) + 2.6 * np.abs(np.sin(np.arcsin(np.clip(q, -1, 1)) * 44)); b0 = CBOT + 26 - SAG_B * (1 - q ** 2)
    f = np.clip((yy - t0) / (b0 - t0), 0, 1)
    edge = np.minimum(yy - t0, b0 - yy); side = (1 - np.abs(q)) * half
    rad = 30.; dx, dy = np.clip(rad - side, 0, None), np.clip(rad - edge, 0, None)
    cuff = np.clip((rad - np.hypot(dx, dy)) / 2 + .5, 0, 1) * (np.abs(q) < 1)
    thc = np.arcsin(np.clip(q, -1, 1)) + rot
    kc = knit(thc, yy - CTOP + 400, 36, 1.05)
    lc = .56 + .30 * np.sin(np.pi * np.clip(f, 0, 1)) ** .6 - .06 * f - .16 * np.abs(q) ** 3 - .10 * q
    cc = 50 * lc * (1 + .70 * kc) + 5 + 26 * np.exp(-((f - .05) / .05) ** 2)
    col = cd * (1 - cuff) + cc * cuff
    a = np.maximum(dome * (1 - cuff), cuff)
    rgb = np.stack([col, col * 1.0, col * 1.02], -1).clip(0, 255)
    im = Image.fromarray(np.dstack([rgb, a * 255]).astype('u1'), 'RGBA')
    # -- loose fibres, on the surface and past the edge
    big = im.resize((W * 2, H * 2), Image.LANCZOS); d = ImageDraw.Draw(big, 'RGBA')
    sil = nd.binary_erosion(a > .5, iterations=2) ^ (a > .5)
    ys, xs = np.nonzero(sil & (yy < BASE - 40) | sil & (np.abs(q) > .97))
    gx, gy = nd.gaussian_filter(a, 6, order=(0, 1)), nd.gaussian_filter(a, 6, order=(1, 0))
    for i in rng.choice(len(ys), min(1900, len(ys) * 4)):
        x, y = xs[i], ys[i]; n = np.array([-gx[y, x], -gy[y, x]]); n /= np.hypot(*n) + 1e-6
        t = np.array([-n[1], n[0]]); v = n * rng.uniform(1, 7) + t * rng.normal(0, 6); g = int(rng.uniform(30, 62))
        d.line([x * 2, y * 2, (x + v[0]) * 2, (y + v[1]) * 2], fill=(g, g, g, int(rng.uniform(40, 120))), width=1)
    ys, xs = np.nonzero(a > .9)
    for i in rng.choice(len(ys), 15000):
        x, y = xs[i], ys[i]; an = rng.normal(np.pi / 2, .5); l = rng.uniform(3, 10); g = int(rng.choice([10, 14, 44, 54, 66]) + rng.uniform(-6, 6))
        d.line([x * 2, y * 2, (x + np.cos(an) * l) * 2, (y + np.sin(an) * l) * 2], fill=(g, g, g, int(rng.uniform(16, 60))), width=1)
    im = big.resize((W, H), Image.LANCZOS)
    # Drawing faint fibres also thins the alpha: put it back, or whatever is under the hat shows through.
    im.putalpha(Image.fromarray(np.maximum(np.asarray(im)[..., 3], (a * 255)).astype('u1')))
    if tag:
        # -- woven tag on the side of the cuff
        lab = Image.new('RGBA', (400, 132), (0, 0, 0, 0)); ld = ImageDraw.Draw(lab)
        ld.rounded_rectangle([0, 0, 399, 131], 22, fill=(58, 70, 226, 255)); ld.rectangle([0, 96, 399, 131], fill=(44, 54, 190, 255))
        try: fnt = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 64)
        except OSError: fnt = ImageFont.load_default(64)
        ld.text((200, 56), '#adib', font=fnt, fill='white', anchor='mm')
        lab = lab.rotate(90, expand=True).resize((34, 102), Image.LANCZOS).rotate(-2, expand=True, resample=Image.BICUBIC)
        im.alpha_composite(lab, (int(CR) - 6, 812))
    return im

def mascot(c=11):
    """The pixel critter, furious, in the same V stitches as the cuff. Its own picture, so the page can shake it."""
    W_, H_ = 28, 23; g = np.zeros((H_, W_), int)
    g[5:19, 3:25] = 1                                              # body
    g[6:11, 0:2] = 1; g[9:12, 1:4] = 1; g[6:11, 26:28] = 1; g[9:12, 24:27] = 1   # fists up
    for x in (5, 9, 17, 21): g[19:23, x:x + 2] = 1                 # legs
    for x, y in [(6, 7), (7, 7), (7, 8), (8, 8), (9, 8), (9, 9), (10, 9), (11, 9), (11, 10)]: g[y, x] = g[y, 27 - x] = 0        # brows
    g[10:13, 8:10] = 0; g[10:13, 18:20] = 0                        # eyes
    g[15, 11:17] = 0; g[16, 10] = g[16, 17] = 0; g[16, 11] = g[16, 16] = 0                      # a proper scowl
    for x, y in [(23, 0), (23, 1), (22, 1), (25, 0), (25, 1), (26, 1), (22, 3), (23, 3), (23, 4), (26, 3), (25, 3), (25, 4)]: g[y, x] = 2   # anger mark
    K = 4; im = Image.new('RGBA', ((W_ + 2) * c * K // 2, (H_ + 2) * c * K // 2), (0, 0, 0, 0)); s = c * K / 2
    bed = Image.new('L', im.size, 0); bd = ImageDraw.Draw(bed)
    for y, x in zip(*np.nonzero(g)): bd.rectangle([(x + .8) * s, (y + .8) * s, (x + 2.2) * s, (y + 2.2) * s], fill=190)
    im.putalpha(bed.filter(ImageFilter.GaussianBlur(s * .35))); im = Image.composite(im, im, bed); d = ImageDraw.Draw(im)
    for y, x in zip(*np.nonzero(g)):
        t = rng.uniform(.93, 1.03) * (1.03 - .006 * y); col = np.array([250, 243, 228] if g[y, x] == 1 else [255, 98, 84]) * t
        px, py = (x + 1.5) * s, (y + 1.5) * s
        for k in (-1, 1):
            d.line([px + k * .36 * s, py - .42 * s, px + k * .12 * s, py + .42 * s], fill=tuple(col.clip(0, 255).astype(int)) + (255,), width=int(s * .66))
            d.line([px + k * .46 * s, py - .40 * s, px + k * .24 * s, py + .34 * s], fill=(120, 108, 90, 70), width=max(1, int(s * .07)))
    return im

def eraser(sides=False):
    """White behind the hat: hides the hair that would stick out around it."""
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    d.rectangle([20, 360, 1100, 800], fill=255)
    q = np.linspace(-1, 1, 60); mid, half = (CL + CR) / 2, (CR - CL) / 2
    low = [(mid + half * v, CBOT - 12 - SAG_B * (1 - v ** 2)) for v in q]
    d.polygon([(60, 700), (60, 850)] + low + [(1060, 850), (1060, 700)], fill=255)
    if sides:
        # Beside the cuff the curls start on a slope, as if pressed out from under it, not on a flat cut.
        d.polygon([(20, 700), (CL + 14, 700), (CL + 14, CBOT - 6), (CL - 30, CBOT + 34), (20, CBOT + 150)], fill=255)
        d.polygon([(1100, 700), (CR - 14, 700), (CR - 14, CBOT - 6), (CR + 30, CBOT + 34), (1100, CBOT + 150)], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(5)); im = Image.new('RGBA', (W, H), (255, 255, 255, 0)); im.putalpha(m); return im

if __name__ == '__main__':
    what = sys.argv[1:] or ['head', 'hat', 'spin']
    if 'head' in what:
        t = head(); Image.fromarray(((1 - t) * 255).astype('u1')).resize((560, 858), Image.LANCZOS).save(OUT / 'head-tone.webp', quality=90)
        stipple(t).save(OUT / 'head-stipple.webp', quality=88, method=6)
    if 'hat' in what:
        beanie().save(OUT / 'beanie-solid.webp', quality=88, method=6); eraser().save(OUT / 'eraser.webp'); eraser(True).save(OUT / 'eraser-live.webp'); mascot().save(OUT / 'mascot.webp', quality=92)
    if 'spin' in what:
        N = 16; sheet = Image.new('RGBA', (182 * N, 160))
        for i in range(N):
            f = beanie(rot=2 * np.pi * i / N, tag=False).crop((165, 470, 905, 930)).resize((182, 113), Image.LANCZOS)
            sheet.alpha_composite(f, (182 * i, 26))
        sheet.save(OUT / 'beanie-spin-solid.webp', quality=86)
