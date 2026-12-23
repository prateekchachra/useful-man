"""The mouse pointer: a steppe dagger, tip at the top left. python tools/pointer.py public/ui"""
import sys, math
from PIL import Image, ImageDraw, ImageFilter
O = sys.argv[1]; S = 1056; K = S / 44  # drawn 24 times larger, then brought down
def rot(x, y):  # along the blade, across it -> picture; the tip is at (2, 2)
    a = math.pi / 4; return ((2 + x * math.cos(a) - y * math.sin(a)) * K, (2 + x * math.sin(a) + y * math.cos(a)) * K)
def poly(d, P, c): d.polygon([rot(*p) for p in P], fill=c)
def make(hot):
    im = Image.new('RGBA', (S, S)); d = ImageDraw.Draw(im); L = 33
    up = [(0, 0), (5, -1.9), (12, -3.1), (L, -3.3)]; lo = [(L, 3.3), (12, 3.1), (5, 1.9)]
    steel = ((255, 206, 140), (214, 128, 62), (120, 52, 24)) if hot else ((240, 243, 246), (150, 158, 168), (84, 90, 100))
    poly(d, up + [(L, 0)], steel[0]); poly(d, [(0, 0), (L, 0)] + lo, steel[1]); poly(d, [(9, -.45), (L, -.9), (L, .9), (9, .45)], steel[2])
    poly(d, [(0, 0), (5, -1.9), (12, -3.1), (12, -2.5), (5, -1.2)], (255, 255, 255))
    brass, dark, light = (201, 148, 58), (112, 74, 22), (247, 214, 132)
    poly(d, [(L - .4, -7), (L + 1.2, -7.6), (L + 3.2, -6), (L + 3.2, 6), (L + 1.2, 7.6), (L - .4, 7)], brass); poly(d, [(L - .4, -7), (L + 1.2, -7.6), (L + 1.2, 7.6), (L - .4, 7)], light)
    H = L + 3.2; poly(d, [(H, -2.5), (H + 6, -3), (H + 14, -2.4), (H + 14, 2.4), (H + 6, 3), (H, 2.5)], (122, 30, 22))
    for i in range(6): x = H + 1 + i * 2.2; poly(d, [(x, -2.9), (x + .8, -2.9), (x + 1.8, 2.9), (x + 1, 2.9)], (62, 12, 10))
    cx, cy = rot(H + 15.2, 0); r = 3 * K; d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=brass); d.ellipse([cx - r * .7, cy - r * .7, cx + r * .1, cy + r * .1], fill=light)
    a = im.split()[3]; edge = a.filter(ImageFilter.MaxFilter(25)); out = Image.new('RGBA', (S, S)); 
    if hot: g = a.filter(ImageFilter.GaussianBlur(46)).point(lambda v: min(255, int(v * 1.1))); out.paste((255, 122, 40, 255), (0, 0), g)
    k = Image.new('RGBA', (S, S)); k.paste((18, 10, 7, 255), (0, 0), edge); out = Image.alpha_composite(out, k); return Image.alpha_composite(out, im)
for n, hot in (('dagger', 0), ('dagger-hot', 1)):
    im = make(hot)
    for z, t in ((44, ''), (88, '@2x')): im.resize((z, z), Image.LANCZOS).save(f'{O}/{n}{t}.png', optimize=True)
# The tab icon: the same dagger, stouter so it still reads at 16 pixels, on a dark tile that suits light and dark tabs.
def tile(z, r):
    d = make(0); d = d.crop(d.getbbox()); n = 1056; d = d.rotate(-45, Image.BICUBIC, expand=True); d = d.crop(d.getbbox()); d = d.resize((int(d.width * 1.55), d.height)); d = d.rotate(45, Image.BICUBIC, expand=True); d = d.crop(d.getbbox()); d.thumbnail((int(n * .9),) * 2, Image.LANCZOS)
    im = Image.new('RGBA', (n, n)); ImageDraw.Draw(im).rounded_rectangle([0, 0, n - 1, n - 1], int(n * r), fill=(58, 24, 14, 255)); im.alpha_composite(d, ((n - d.width) // 2, (n - d.height) // 2)); return im.resize((z, z), Image.LANCZOS)
tile(64, .2).save(f'{O}/icon.png', optimize=True); tile(180, 0).convert('RGB').save(f'{O}/icon-180.png', optimize=True)
