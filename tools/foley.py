"""Cut and mix the CC0 recordings into game sounds. python tools/foley.py <dir of source mp3s> public/audio
Loops carry a spare second at each end, so an mp3's padding never reaches the seam. Short sounds share one file, with a list of where each starts."""
import sys, json, subprocess, numpy as np
from concurrent.futures import ThreadPoolExecutor
S, O = sys.argv[1:3]; SR = 44100; rng = np.random.default_rng(3)
def load(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{S}/{n}.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').reshape(-1, 2).copy()
def save(x, f, br): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', br, f], input=np.clip(x, -1, 1).astype('f4').tobytes(), check=True)
def fast(n): return 1 << int(np.ceil(np.log2(n))) if n < 1 << 20 else int(np.ceil(n / (1 << 18))) << 18  # a length the transform likes
def eq(x, lo=0, hi=1e9, soft=2):
    N = fast(len(x)); F = np.fft.rfft(x, N, axis=0); f = np.fft.rfftfreq(N, 1 / SR); g = np.ones_like(f)
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** (2 * soft))
    if hi < 1e9: g *= 1 / np.sqrt(1 + (f / hi) ** (2 * soft))
    return np.fft.irfft(F * g[:, None], N, axis=0)[:len(x)].astype('f4')
def rate(x, r): n = int(len(x) / r); t = np.arange(n) * r; return np.stack([np.interp(t, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1).astype('f4')
def rms(x): return float(np.sqrt((x ** 2).mean()) + 1e-9)
def level(x, db): x = x * (10 ** (db / 20) / rms(x)); return np.tanh(x * 1.1) / 1.1
def even(x, w=1.2, k=.75):  # calm a recording's swells, so a loop does not announce itself
    n = int(SR * w); c = np.cumsum(np.pad((x ** 2).mean(1).astype('f8'), (n // 2 + 1, n - n // 2 - 1), 'edge')); e = np.sqrt((c[n:] - c[:-n]) / n)[:len(x)] + 1e-4; return x * ((np.median(e) / e) ** k).clip(.2, 4)[:, None]
def cyc(x, L, x0=0.):  # L seconds that meet themselves, 2 s crossfade
    n, f = int(L * SR), 2 * SR; a = x[int(x0 * SR):]; a = a if len(a) >= n + f else np.concatenate([a, a[::1]] * int(np.ceil((n + f) / len(a))))[:n + f]; y = a[:n].copy(); w = np.linspace(0, 1, f)[:, None]; y[:f] = a[:f] * np.sqrt(w) + a[n:n + f] * np.sqrt(1 - w); return y.astype('f4')
def loop(name, x, db, br='96k'): x = level(x, db); save(np.concatenate([x[-SR:], x, x[:SR]]), f'{O}/{name}.mp3', br); return name, round(len(x) / SR, 1), round(20 * np.log10(rms(x)), 1), round(float(np.abs(x).max()), 2)
def far(x, hi, wet=.35):  # distance: dull, and smeared by the ground it crossed
    n = int(SR * 1.3); ir = rng.standard_normal((n, 2)).astype('f4') * np.exp(-np.arange(n) / SR * 5)[:, None]; m = fast(len(x) + n); y = np.fft.irfft(np.fft.rfft(x, m, axis=0) * np.fft.rfft(ir, m, axis=0), m, axis=0)[:len(x)]; return eq(x + y * (wet * rms(x) / rms(y)), 60, hi)
def add(*L): n = min(len(x) for x, _ in L); return sum(x[:n] * (g / rms(x)) for x, g in L).astype('f4')
LOOPS = dict(
  wind=lambda: loop('wind', add((cyc(even(eq(load('wind1'), 50, 5000)), 40), 1), (cyc(even(eq(load('wind3'), 50, 6000)), 40), .7)), -21),
  fire=lambda: loop('fire', cyc(even(eq(load('fire1'), 70), 2, .4), 30, 3), -20),
  blaze=lambda: loop('blaze', add((cyc(even(eq(load('fire3'), 45, 9000)), 34, 6), 1), (cyc(even(eq(rate(load('fire2'), .7), 35, 1400)), 34), .8)), -18),
  war=lambda: loop('war', add((cyc(even(far(load('battle2'), 5200)), 40), 1), (cyc(even(far(load('battle1'), 4200)), 40), .7), (cyc(even(far(load('clash'), 4200), 2.5), 40), .45), (cyc(even(far(load('mob'), 1500)), 40), .5)), -18),
  gallop=lambda: loop('gallop', add((cyc(even(eq(load('gallop')[int(4.4 * SR):int(9.8 * SR)], 45), .5, .5), 22), .8), (cyc(even(far(rate(load('gallop')[int(4.6 * SR):int(9.6 * SR)], .87), 1500), .5), 22), 1), (cyc(even(far(rate(load('gallop')[int(4.4 * SR):int(9.4 * SR)], 1.12), 2600), .5), 22), .6)), -18),
  river=lambda: loop('river', add((cyc(even(load('river')), 30), 1), (cyc(even(eq(rate(load('river2'), .8), 40, 1600)), 30), .7)), -20),
  panic=lambda: loop('panic', cyc(even(far(load('panic'), 3400)), 45, 8), -20),
  camp=lambda: loop('camp', cyc(even(far(load('market'), 1300)), 45, 12), -24, '64k'),
  march=lambda: loop('march', cyc(even(eq(load('march'), 50, 6000)), 30, 3), -20),
  heart=lambda: loop('heart', cyc(even(eq(load('heart'), 30, 300)), 20, 3), -16, '64k'),
)
def cut(n, a, d, fade=.12, lo=0, hi=1e9, r=1., pk=.9):
    x = load(n)[int(a * SR):int((a + d) * SR)].copy(); x = eq(x, lo, hi) if lo or hi < 1e9 else x; x = rate(x, r) if r != 1 else x; k = min(len(x), int(fade * SR)); x[-k:] *= np.linspace(1, 0, k)[:, None] ** 1.5; j = int(.003 * SR); x[:j] *= np.linspace(0, 1, j)[:, None]; return x * (pk / (np.abs(x).max() + 1e-6))
def boom(n, a, r):  # weight under the crack: the same blast, slowed and dulled
    x = cut(n, a, 6, 2.5, r=r); y = cut(n, a, 4, 2, 0, 190, r * .55); m = max(len(x), len(y)); z = np.zeros((m, 2), 'f4'); z[:len(x)] += x * .7; z[:len(y)] += y * .8; return np.tanh(z * 1.2) * .85
def drum():
    a, b = cut('kick', 0, .88, .5, r=.55), cut('tom', 0, .36, .25, r=.42); n = int(1.8 * SR); z = np.zeros((n, 2), 'f4'); z[:min(n, len(a))] += a[:n]; z[:min(n, len(b))] += b[:n] * .8; ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 4)[:, None]; w = np.fft.irfft(np.fft.rfft(z, 2 * n, axis=0) * np.fft.rfft(ir, 2 * n, axis=0), 2 * n, axis=0)[:n]; z = z + eq(w.astype('f4'), 0, 700) * (.25 * rms(z) / rms(w)); z[-SR // 2:] *= np.linspace(1, 0, SR // 2)[:, None]; return (z * (.9 / np.abs(z).max())).astype('f4')
def blade(f0=1240, long=.95, slide=.30):  # a good sword coming free: a real blade's slide, smoothed, that opens into a clear ring. Steel rings at the odd spacings of a bar, each a pair a hair apart, so it shimmers
    n = int((long + .35) * SR); s = np.arange(n) / SR; z = np.zeros((n, 2), 'f4'); a = cut('draw', 4.12, .40, .24, 1500, 6200, 1.06); m = int(.10 * SR); a[:m] *= (np.sin(np.linspace(0, np.pi / 2, m)) ** 2)[:, None]; z[:len(a)] += a * (slide * .10 / rms(a)); on = .13; r = np.zeros((n, 2), 'f4'); q = np.maximum(s - on, 0); rise = np.clip(q / .045, 0, 1); rise = rise * rise * (3 - 2 * rise)
    for k, (ratio, g, d) in enumerate(((1, .15, 1.), (1.51, .22, .95), (2.17, .30, .85), (2.76, .30, .75), (3.44, .20, .62), (4.31, .13, .5))):
        for c in (0, 1): r[:, c] += g * np.exp(-q * 5.2 / (long * d)) * rise * (np.sin(2 * np.pi * f0 * ratio * q + c * .7) + .6 * np.sin(2 * np.pi * (f0 * ratio + 2.4 + k) * q + k))
    z += r * .30; ir = rng.standard_normal((int(.6 * SR), 2)).astype('f4') * np.exp(-np.arange(int(.6 * SR)) / SR * 8)[:, None]; w = np.fft.irfft(np.fft.rfft(z, 2 * n, axis=0) * np.fft.rfft(ir, 2 * n, axis=0), 2 * n, axis=0)[:n]; z = eq((z + w * (.14 * rms(z) / rms(w))).astype('f4'), 500, 8000); e = SR // 4; z[-e:] *= np.linspace(1, 0, e)[:, None] ** 1.5; return (z * (.8 / np.abs(z).max())).astype('f4')
SHOTS = {'boom1': lambda: boom('ex1', 0, .9), 'boom2': lambda: boom('ex2', .25, .85), 'boom3': lambda: boom('ex4', 0, .9), 'boom4': lambda: boom('ex3', 0, .8), 'drum': drum,
  **{f'clash{i+1}': (lambda t: lambda: cut('clash', t - .03, 1.1, .4))(t) for i, t in enumerate((.72, 3.44, 6.28, 15.32, 17.62, 19.88))},
  **{f'arrow{i+1}': (lambda t: lambda: cut('arrows', t - .05, .9, .3))(t) for i, t in enumerate((.48, 1.56, 2.64, 3.7))}, 'hit1': lambda: cut('arrowhit', 0, .45, .2), 'hit2': lambda: cut('arrowhit', .54, .4, .2),
  'neigh1': lambda: cut('whinny', .7, 2.6, .5), 'neigh2': lambda: cut('whinny', 5.0, 2.2, .5), 'neigh3': lambda: cut('whinny2', .75, 2.4, .5), 'trumpet1': lambda: cut('trumpet', .98, 2.4, .5), 'trumpet2': lambda: cut('trumpet', 13.9, 2.4, .5),
  'cry1': lambda: cut('cry1', .05, 2.6, .6), 'cry2': lambda: cut('cry2', .05, 2.4, .6), 'cry3': lambda: cut('cry3', .3, 2.2, .7), 'cry4': lambda: cut('cry4', .3, 2.2, .7), 'draw': lambda: cut('draw', .45, 1.4, .4), 'clank': lambda: cut('clank', .3, .5, .25), 'breath': lambda: cut('breath', 1, 6, 1.5),
  'why': lambda: cut('why', 0, 4.5, .4), 'pick': lambda: blade(1370, .75, .62), 'level': lambda: blade(1090, 1.9, .75), 'tick': lambda: cut('sticks', .29, .10, .07, 300, 7000, 1, .7), 'hover': lambda: cut('draw', 6.93, .11, .09, 1200, 6500, 1., .5), 'page': lambda: cut('paper', .62, .8, .3, 200), 'clue': lambda: cut('draw', 6.92, .24, .17, 900, 8000, 1.08, .7)}
with ThreadPoolExecutor(5) as X:
    for r in X.map(lambda k: LOOPS[k](), LOOPS): print(*r)
    cuts = list(X.map(lambda k: SHOTS[k](), SHOTS))
P, M, t = [np.zeros((SR, 2), 'f4')], {}, 1.
for k, x in zip(SHOTS, cuts): M[k] = [round(t, 4), round(len(x) / SR, 4)]; P += [x, np.zeros((SR // 4, 2), 'f4')]; t += (len(x) + SR // 4) / SR
P = np.concatenate(P); save(P, f'{O}/shots.mp3', '128k'); json.dump(M, open(f'{O}/shots.json', 'w'), separators=(',', ':'))
# read it back: does the decoder put each sound where the list says it is?
d = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{O}/shots.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, 'f4').reshape(-1, 2)
bad = [k for k, (a, n) in M.items() if np.abs(d[int(a * SR):int((a + n) * SR)]).max() < .25 or np.abs(d[int((a - .1) * SR):int((a - .02) * SR)]).max() > .08]; print(len(M), 'short sounds', round(t, 1), 's; misplaced:', bad, 'offset', round((len(d) - len(P)) / SR * 1000, 1), 'ms')
