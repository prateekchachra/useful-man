"""Length and loudness of every recording, so mouths can follow them. python tools/voice_index.py public/audio/v"""
import sys, os, json, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
D = sys.argv[1]; F = sorted(f[:-4] for f in os.listdir(D) if f.endswith('.mp3'))
def one(k):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/{k}.mp3', '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], capture_output=True).stdout, 'f4'); n = 400; e = np.sqrt((np.pad(x, (0, -len(x) % n)).reshape(-1, n) ** 2).mean(1)); e = np.clip(e / (np.percentile(e, 92) + 1e-5), 0, 1); return k, [round(len(x) / 8000, 2), ''.join(chr(48 + int(v * 9)) for v in e)]
with ThreadPoolExecutor(6) as X: r = dict(X.map(one, F))
json.dump(r, open(f'{D}/index.json', 'w'), separators=(',', ':')); print(len(r), 'lines', round(sum(v[0] for v in r.values()) / 60, 1), 'minutes', os.path.getsize(f'{D}/index.json') // 1024, 'KB')
