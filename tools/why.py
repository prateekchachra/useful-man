"""What you hear when you die: somebody asking why. python tools/why.py <model dir> <foley source dir>, then run tools/foley.py.
One voice (Kokoro-82M, Apache 2.0) three times over: far below itself, nearly itself, and as breath. The echo arrives before the word does."""
import sys, subprocess, numpy as np
from kokoro_onnx import Kokoro
MD, OUT = sys.argv[1:3]; SR = 44100; rng = np.random.default_rng(5); K = Kokoro(f'{MD}/kokoro-v1.0.onnx', f'{MD}/voices-v1.0.bin')
def word(mix, text, sp, st, slow):
    x, sr = K.create(text, voice=sum(K.get_voice_style(v) * a for v, a in mix), speed=sp, lang='en-gb', trim=True); r = 2 ** (st / 12)
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', f'asetrate={int(sr * r)},aresample={SR},atempo={max(.5, slow / r):.4f}', '-f', 'f32le', '-'], input=np.asarray(x, 'f4').tobytes(), capture_output=True, check=True).stdout, 'f4').copy(); return y / np.abs(y).max()
def breath(x, w=1024):  # the same mouth, with the voice taken out of it
    h = w // 4; win = np.hanning(w); y = np.zeros(len(x) + w); nz = rng.standard_normal(len(x) + w)
    for i in range(0, len(x) - w, h): E = np.abs(np.fft.rfft(x[i:i + w] * win)); E = np.convolve(E, np.ones(9) / 9, 'same'); N = np.fft.rfft(nz[i:i + w] * win); y[i:i + w] += np.fft.irfft(E * N / (np.abs(N) + 1e-6)) * win
    y = np.diff(y, prepend=0); return y / np.abs(y).max()
def pad(x, at, n): z = np.zeros(n); m = min(len(x), n - at); z[at:at + m] = x[:m]; return z
def conv(x, ir): m = 1 << int(np.ceil(np.log2(len(x) + len(ir)))); return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:len(x)]
n = int(4.6 * SR); at = int(.95 * SR); dark = [('am_onyx', .6), ('am_fenrir', .4)]
low, mid = word(dark, 'Whyyy?', .62, -7.5, .72), word(dark, 'Whyyy?', .70, -2.5, .80); hush = breath(word([('am_michael', .5), ('bf_lily', .5)], 'Why?', .60, 0, .72)); print('lengths', [round(len(x) / SR, 2) for x in (low, mid, hush)])
dry = pad(np.tanh(low * 2.2), at, n) * .42 + pad(np.tanh(mid * 1.6), at + int(.02 * SR), n) * .62 + pad(hush, at - int(.05 * SR), n) * .34 + pad(hush, at + int(.95 * SR), n) * .15
t = np.arange(int(3.2 * SR)) / SR; out = []
for c in (0, 1):
    ir = np.cumsum(rng.standard_normal(len(t))); ir = np.diff(ir, prepend=0) * np.exp(-t * 1.9); ir = np.convolve(ir, np.ones(10) / 10, 'same'); ir /= np.sqrt((ir ** 2).sum()); wet = conv(dry, ir); back = conv(dry[::-1], ir)[::-1]; back[at + int(.1 * SR):] *= 0; back[at - int(.05 * SR):at + int(.1 * SR)] *= np.linspace(1, 0, int(.15 * SR)); back[:int(.5 * SR)] *= np.linspace(0, 1, int(.5 * SR)) ** 1.5; out.append(dry * 1.1 + wet * .30 + back * .5)
x = np.stack(out, 1); e = int(1.2 * SR); x[-e:] *= (np.linspace(1, 0, e) ** 1.3)[:, None]; x = np.tanh(x / np.abs(x).max() * 1.5); x *= .9 / np.abs(x).max()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'highpass=45', '-b:a', '192k', f'{OUT}/why.mp3'], input=x.astype('f4').tobytes(), check=True)
