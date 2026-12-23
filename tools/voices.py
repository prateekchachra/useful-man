"""Record every spoken line with Kokoro-82M (Apache 2.0), which runs on this machine and costs nothing.
   node tools/lines.mjs > lines.json; python tools/voices.py lines.json <model dir> public/audio/v [part/parts]
   To use other recordings (a studio, ElevenLabs), replace the mp3 files under the same names and run tools/voice_index.py again."""
import json, sys, os, re, subprocess, numpy as np
src, MD, OUT = sys.argv[1:4]; part, parts = map(int, (sys.argv[4] if len(sys.argv) > 4 else '0/1').split('/')); os.makedirs(OUT, exist_ok=True)
import onnxruntime as rt
o = rt.SessionOptions(); o.intra_op_num_threads = 3
from kokoro_onnx import Kokoro
K = Kokoro.from_session(rt.InferenceSession(f'{MD}/kokoro-v1.0.onnx', o, providers=['CPUExecutionProvider']), f'{MD}/voices-v1.0.bin'); SR = 24000
# who: [(voice, weight)...], speed, semitones, language
V = {'narrator': ([('bm_george', 1)], .90, -.6), 'nergui': ([('am_puck', .6), ('bf_lily', .4)], 1.0, 2.6), 'jamukha': ([('am_fenrir', .6), ('am_onyx', .4)], .98, -2.2), 'buqa': ([('am_liam', .7), ('bm_fable', .3)], 1.02, 1.0), 'sergeant': ([('am_onyx', .6), ('am_santa', .4)], .95, -2.5),
 'temujin': ([('am_michael', .55), ('bm_lewis', .45)], .92, -1.4), 'qutu': ([('bm_lewis', .6), ('am_eric', .4)], .86, -.8), 'tatatunga': ([('bm_daniel', .5), ('zm_yunjian', .5)], .90, -1.0), 'guard': ([('am_onyx', 1)], .98, -1.8), 'rider': ([('am_adam', 1)], 1.05, -1.0),
 'mingan': ([('zm_yunxi', .45), ('am_echo', .55)], .97, -.6), 'shun': ([('zm_yunyang', .4), ('am_puck', .6)], 1.0, .8), 'mother': ([('bf_emma', .55), ('zf_xiaoxiao', .45)], .93, -.4), 'qutuqu': ([('bm_daniel', .6), ('am_eric', .4)], .87, -.9), 'sentry': ([('am_puck', .7), ('am_liam', .3)], 1.03, 1.4),
 'chagatai': ([('am_fenrir', .5), ('am_adam', .5)], 1.0, -1.8), 'ogedei': ([('bm_fable', .5), ('am_michael', .5)], .95, -.2), 'scholar': ([('bm_george', .5), ('im_nicola', .5)], .90, .5), 'saran': ([('bf_isabella', .6), ('af_nicole', .1), ('af_kore', .3)], .96, -1.2), 'father': ([('im_nicola', .55), ('em_alex', .45)], .98, -1.0),
 'daud': ([('em_alex', .5), ('bm_fable', .5)], .98, .2), 'tolui': ([('am_echo', .5), ('am_fenrir', .5)], 1.0, -.4), 'archer': ([('hm_omega', .4), ('em_alex', .6)], 1.03, -.4), 'captain': ([('am_onyx', .5), ('bm_lewis', .5)], .90, -1.9), 'keeper': ([('im_nicola', .5), ('am_adam', .5)], 1.0, .2), 'widow': ([('bf_isabella', .7), ('af_kore', .3)], .90, -.8), 'khan': ([('am_michael', .4), ('am_onyx', .35), ('bm_lewis', .25)], .82, -2.4)}
# the ten battles between
V |= {'sorqan': ([('bm_daniel', .5), ('am_adam', .5)], .92, -.4), 'searcher': ([('am_onyx', .5), ('am_puck', .5)], 1.02, -1.8), 'toghrul': ([('bm_lewis', .6), ('bm_george', .4)], .88, -2.6), 'borte': ([('bf_isabella', .6), ('af_kore', .4)], .97, -.3), 'nogai': ([('am_liam', .5), ('bm_fable', .5)], 1.02, -.9),
 'jamukhaold': ([('am_fenrir', .6), ('am_onyx', .4)], .90, -2.9), 'damlord': ([('am_onyx', .6), ('am_santa', .4)], .96, -2.8), 'weiming': ([('bm_daniel', .5), ('zm_yunjian', .5)], .90, -.3), 'gatelord': ([('zm_yunxi', .5), ('am_eric', .5)], 1.03, -.2), 'jafar': ([('em_alex', .6), ('im_nicola', .4)], .98, -1.2), 'chenghui': ([('bm_george', .4), ('zm_yunyang', .6)], .86, -1.2),
 'moran': ([('am_echo', .6), ('zm_yunjian', .4)], 1.04, -.9), 'ghuri': ([('hm_omega', .5), ('am_adam', .5)], .94, -1.6), 'ighraq': ([('am_onyx', .5), ('em_alex', .5)], .98, -2.8), 'amin': ([('bm_fable', .5), ('hm_psi', .5)], .96, -1.0), 'mstislav': ([('am_michael', .4), ('am_fenrir', .6)], 1.04, -2.0), 'ploskinya': ([('am_adam', .6), ('im_nicola', .4)], .92, -1.8),
 'tangutking': ([('zm_yunxi', .5), ('bm_fable', .5)], .92, -.4), 'kurd': ([('em_alex', .5), ('am_onyx', .5)], .95, -1.5), 'lastcaptain': ([('hm_omega', .5), ('am_fenrir', .5)], .98, -1.7), 'oldkhan': ([('am_michael', .4), ('am_onyx', .35), ('bm_lewis', .25)], .74, -2.2), 'officer': ([('am_eric', .7), ('zm_yunxi', .3)], 1.0, -.8)}
V['king'] = V['tangutking']
YOU = [([('bm_fable', .6), ('am_puck', .4)], .97, 1.9), ([('bm_fable', .7), ('bm_daniel', .3)], .95, .6), ([('bm_fable', .7), ('bm_daniel', .3)], .95, .5), ([('bm_fable', .6), ('bm_daniel', .4)], .94, 0), ([('bm_fable', .6), ('bm_daniel', .4)], .94, -.2)] + [([('bm_fable', .5), ('bm_lewis', .5)], .91, -.7)] * 5 + [([('am_puck', .5), ('bf_lily', .5)], 1.0, 4.4), ([('bm_fable', .6), ('am_puck', .4)], .98, 3.0), ([('bm_fable', .4), ('bm_lewis', .6)], .89, -1.2), ([('bm_george', .4), ('bm_lewis', .6)], .85, -1.0)]
MOOD = {'rage': (1.13, 1.0), 'anger': (1.07, .5), 'coldanger': (.95, .2), 'fear': (1.10, .3), 'worried': (1.02, .1), 'tired': (.92, 0), 'grave': (.92, 0), 'still': (.94, 0), 'soft': (.94, 0), 'false': (1.02, 0), 'wary': (1.0, 0), 'calm': (.98, 0)}
SAY = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'say.json')))  # how names are said
def clean(t):
    for a, b in SAY.items(): t = re.sub(r'(?<![A-Za-z])' + re.escape(a) + r'(?![A-Za-z])', b, t)
    return re.sub(r'\b[A-Z]{2,}\b', lambda m: m[0].lower(), t)
def shift(x, st):  # pitch and voice size together, tempo kept
    r = 2 ** (st / 12); p = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'asetrate={int(SR * r)},aresample={SR},atempo={1 / r:.4f}', '-f', 'f32le', '-'], input=x.astype('f4').tobytes(), capture_output=True); return np.frombuffer(p.stdout, 'f4').copy()
L = json.load(open(src)); keys = [k for i, k in enumerate(sorted(L)) if i % parts == part]
for k in keys:
    f = f'{OUT}/{k}.mp3'
    if os.path.exists(f): continue
    d = L[k]; w = d['who']; mix, sp, st = YOU[int(w[3:])] if w.startswith('you') else V[w]; ms, hot = MOOD[d['mood']]
    if w.startswith('you') or w == 'narrator': ms, hot = 1 + (ms - 1) * (.35 if w != 'narrator' else 0), 0
    style = sum(K.get_voice_style(v) * a for v, a in mix) / sum(a for _, a in mix); x, sr = K.create(clean(d['text']), voice=style, speed=sp * ms, lang='en-gb', trim=True)
    x = shift(np.asarray(x, 'f4'), st + hot * .9)
    if hot: x = np.tanh(x / (np.abs(x).max() + 1e-6) * (1 + 1.5 * hot)) # pushed voices thicken
    if d['mood'] == 'fear' and not w.startswith('you'): t = np.arange(len(x)) / SR; x = x * (1 - .16 * (.5 + .5 * np.sin(2 * np.pi * 6.3 * t + np.sin(t * 3)))) # a shake in the breath
    x = np.concatenate([np.zeros(int(.04 * SR)), x, np.zeros(int(.12 * SR))]).astype('f4'); lv = -19 + 3.5 * hot - (1.5 if d['mood'] in ('soft', 'still', 'tired') else 0)
    eq = 'highpass=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.5' + (',aecho=0.8:0.35:38|61:0.10|0.06' if w != 'narrator' else '')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'{eq},loudnorm=I={lv}:TP=-2:LRA=9', '-ar', '24000', '-b:a', '56k', f], input=x.tobytes(), check=True)
print('part', part, len(keys))
