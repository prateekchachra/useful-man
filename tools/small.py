# Smaller copies of the surface pictures, for phones: python3 tools/small.py
import glob, os
from PIL import Image
os.makedirs('public/tex/s', exist_ok=True)
for f in sorted(glob.glob('public/tex/*_*.webp')):
    n = os.path.basename(f); k = n[:-5].rsplit('_', 1)[1]
    if k not in ('col', 'nor', 'arm'): continue
    im = Image.open(f).convert('RGB'); s = {'col': 768, 'nor': 768, 'arm': 384}[k] / max(im.size)
    im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS).save('public/tex/s/' + n, quality=88 if k == 'nor' else 82, method=6)
