"""Map artwork for the films, and the galloping riders of the loading screen. python tools/map.py <Natural Earth folder> public
Shaded relief, coast, lakes and rivers: Natural Earth, public domain. The riders are drawn from the game's own horse and soldier."""
import sys, os, json, zipfile, io, array, numpy as np
from PIL import Image, ImageDraw, ImageFilter
Image.MAX_IMAGE_PIXELS = None; NE, PUB = sys.argv[1:3]; X0, X1, Y0, Y1 = 18, 142, 18, 66; os.makedirs(PUB + '/map', exist_ok=True)
z = zipfile.ZipFile(f'{NE}/SR_50M.zip'); im = Image.open(io.BytesIO(z.read([n for n in z.namelist() if n.lower().endswith('.tif')][0]))).convert('L'); k = im.width / 360; im = im.crop((int((X0 + 180) * k), int((90 - Y1) * k), int((X1 + 180) * k), int((90 - Y0) * k))); W, H = im.size
gj = {n: json.load(open([f'{NE}/{f}' for f in os.listdir(NE) if n in f and f.endswith('json')][0])) for n in ('land', 'lakes', 'rivers')}
def lines(g):
    t, c = g['type'], g['coordinates']; return [c] if t == 'LineString' else c if t in ('MultiLineString', 'Polygon') else [r for p in c for r in p]
px = lambda P: [((x - X0) * k, (Y1 - y) * k) for x, y, *_ in P]
sea = Image.new('L', im.size, 255); d = ImageDraw.Draw(sea)
gj['lakes']['features'] = [f for f in gj['lakes']['features'] if f['geometry'] and 'eservoir' not in str(f['properties'].get('featurecla'))]  # no dams in 1220
ARAL = [(58.2, 44.4), (58.3, 45.3), (59.0, 46.0), (59.9, 46.4), (61.0, 46.7), (61.8, 46.5), (61.2, 45.7), (61.1, 44.8), (60.6, 44.1), (59.6, 43.6), (58.7, 43.7), (58.2, 44.4)]  # as it was before the rivers were taken
gj['lakes']['features'].append({'geometry': {'type': 'Polygon', 'coordinates': [ARAL]}, 'properties': {}})
for f in gj['land']['features']:
    for p in ([f['geometry']['coordinates']] if f['geometry']['type'] == 'Polygon' else f['geometry']['coordinates']):
        d.polygon(px(p[0]), fill=0); [d.polygon(px(r), fill=255) for r in p[1:]]  # the hole in Asia is the Caspian
for f in gj['lakes']['features']: [d.polygon(px(r), fill=255) for r in lines(f['geometry'])[:1]]
a = np.asarray(im, 'f4') / 255; s = np.asarray(sea.filter(ImageFilter.GaussianBlur(.7)), 'f4')[..., None] / 255
g = np.clip((a - .35) / .55, 0, 1)[..., None]; land = np.array([38, 27, 20]) * (1 - g) + np.array([186, 156, 116]) * g; near = np.asarray(sea.filter(ImageFilter.GaussianBlur(9)), 'f4')[..., None] / 255; water = np.array([15, 21, 27]) + np.array([26, 30, 30]) * (1 - near) * 1.6
Image.fromarray(np.clip(land * (1 - s) + water * s, 0, 255).astype('u1')).save(PUB + '/map/relief.jpg', quality=86)
R = []
for f in gj['rivers']['features']:
    if not f['geometry']: continue
    for l in lines(f['geometry']):
        P = [(round(x, 2), round(y, 2)) for x, y, *_ in l]
        if any(X0 < x < X1 and Y0 < y < Y1 for x, y in P): R.append([round(float(f['properties'].get('strokeweig') or f['properties'].get('scalerank') and max(.4, 2.6 - .3 * f['properties']['scalerank']) or 1), 2), [c for p in P[::1] for c in p]])
C = [[c for x, y, *_ in r for c in (round(x, 2), round(y, 2))] for n in ('land', 'lakes') for f in gj[n]['features'] if f['geometry'] for r in lines(f['geometry']) if any(X0 < p[0] < X1 and Y0 < p[1] < Y1 for p in r)]
json.dump({'box': [X0, X1, Y0, Y1], 'rivers': R, 'coast': C}, open(PUB + '/map/lines.json', 'w'), separators=(',', ':'))
# --- the riders: 20 frames of the gallop, in outline
def vat(n):
    m = json.load(open(f'{PUB}/models/{n}.json')); b = open(f'{PUB}/models/{n}.bin', 'rb').read(); N = m['verts'] * m['rows']; q = np.frombuffer(b, '<u2', N * 3).reshape(m['rows'], -1, 3) / 65535; lo, hi = np.array(m['lo']), np.array(m['hi']); return m, lo + q * (hi - lo), np.frombuffer(b, '<u4', m['tris'] * 3, m['at_index']).reshape(-1, 3)
h, HP, HT = vat('horse'); c, CP, CT = vat('crowd'); FW, FH, sc, ss = 190, 150, 48, 3; out = Image.new('L', (FW * 10, FH * 2))
for f in range(20):
    fr = Image.new('L', (FW * ss, FH * ss)); d = ImageDraw.Draw(fr); p = f / 20; bob = .075 * np.sin(2 * np.pi * (p - .38)) + .03 + .06; r = CP[c['ride']['start'] + int(p * c['ride']['frames'])]
    for P, T, o in ((HP[h['gallop']['start'] + f], HT, 0), (r, CT, bob)):
        x, y = (P[:, 2] * sc + 82) * ss, (FH - 8 - (P[:, 1] + o) * sc) * ss
        for t in T: d.polygon([(x[i], y[i]) for i in t], fill=255)
    out.paste(fr.resize((FW, FH), Image.LANCZOS), (FW * (f % 10), FH * (f // 10)))
o = Image.new('LA', out.size); o.putalpha(out); o.save(PUB + '/map/riders.png', optimize=True)
for f in os.listdir(PUB + '/map'): print(f, os.path.getsize(f'{PUB}/map/{f}') // 1024, 'KB')
print(W, H, len(R), len(C)); bg = Image.new('RGB', out.size, '#a08060'); bg.paste('#0a0806', mask=out); bg.save('/private/tmp/claude-501/s/588434043735/scratchpad/riders.png'); Image.open(PUB + '/map/relief.jpg').resize((1500, 580)).save('/private/tmp/claude-501/s/588434043735/scratchpad/relief.png')
