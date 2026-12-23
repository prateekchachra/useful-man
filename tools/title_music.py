"""Title music, mixed from three openly licensed recordings (see CREDITS.md).
Usage: python title_music.py <folder with khuur.mp3 chyl.ogg karg.mp3> <out.mp3>   Needs numpy and ffmpeg."""
import sys, subprocess, numpy as np
D, OUT = sys.argv[1:3]; R = 44100; L = 84 * R; rng = np.random.default_rng(3)
def load(f, a, b, st=0, hp=40):  # st: semitones, by plain resampling, so voices also get deeper and slower
    r = 2 ** (st / 12); raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(a), '-t', str(b - a), '-i', f'{D}/{f}', '-ac', '1', '-af', f'highpass=f={hp},asetrate={int(48000 * r)},aresample={R}' if f.endswith('ogg') else f'highpass=f={hp},asetrate={int(44100 * r)},aresample={R}', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, 'f4').astype(float)
def fade(x, i, o): x = x.copy(); n, m = int(i * R), int(o * R); x[:n] *= np.linspace(0, 1, n) ** 1.5; x[-m:] *= np.linspace(1, 0, m) ** 1.5; return x
def level(x, rms): return x * rms / np.sqrt(np.mean(x[np.abs(x) > .02 * np.abs(x).max()] ** 2))
def put(bus, x, at, g=1, pan=0): i = (int(at * R) + np.arange(len(x))) % L; bus[0][i] += x * g * np.cos((pan + 1) * np.pi / 4); bus[1][i] += x * g * np.sin((pan + 1) * np.pi / 4)
dry, wet = np.zeros((2, L)), np.zeros((2, L))
karg = level(load('karg.mp3', 3, 11, -2.97, 30), .1); g = 5 * R  # the drone: overlapping grains, equal-power
w = np.sin(np.linspace(0, np.pi, g))
for k in range(int(L / (g / 2)) + 1):
    if k * g // 2 >= L: break
    s = rng.integers(0, len(karg) - g); put(dry, karg[s:s + g] * w, k * 2.5, .42, (-.5, .5)[k % 2]); put(wet, karg[s:s + g] * w, k * 2.5, .25)
v = level(fade(load('chyl.ogg', 2.0, 17.1, -1.42), 1.2, .8), .13); f = level(fade(load('khuur.mp3', 124.1, 167.1, -.07, 90), .1, .6), .11)
for at in (3, 65): put(dry, v, at, .8, -.12); put(wet, v, at, .75)  # the voice calls, the fiddle answers, the voice returns
put(dry, f, 20.5, .75, .15); put(wet, f, 20.5, .7)
n = int(3.2 * R); t = np.arange(n) / R  # a wide, dark hall
F = np.fft.rfft(wet, axis=1); H = []
for c in range(2):
    ir = rng.standard_normal(n) * np.exp(-t * 2.1) * np.minimum(1, t / .02); S = np.fft.rfft(ir, L); fr = np.fft.rfftfreq(L, 1 / R); S = S / (1 + (fr / 2600) ** 2); H.append(S / np.sqrt(np.sum(ir ** 2)))
mix = dry + np.fft.irfft(F * np.array(H), L, axis=1) * 1.1  # circular, so the tail wraps into the start
mix = np.tanh(mix / np.abs(mix).max() * 1.6) * .8
full = np.concatenate([mix[:, -R:], mix, mix[:, :R]], 1).T.astype('f4')  # a second of overlap each side for a seamless loop
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', '2', '-i', '-', '-b:a', '160k', '-metadata', 'title=Title music, A Useful Man', '-metadata', 'copyright=CC BY-SA 4.0, see CREDITS.md', OUT], input=full.tobytes(), check=True)
