// Turns a line into mouth shapes and gestures: which sound, when, and which words carry the weight.
const SH = { a: [.62, .15, 0, 0], e: [.36, .55, 0, .1], i: [.26, .7, 0, .15], o: [.52, 0, .7, 0], u: [.24, 0, 1, 0], w: [.14, 0, 1, 0], y: [.22, .5, 0, .1], m: [0, 0, 0, 0, 1], b: [0, 0, 0, 0, 1], p: [0, 0, 0, 0, 1], f: [.07, .2, 0, 0, .55], v: [.07, .2, 0, 0, .55], l: [.30, .25, 0, 0], r: [.2, 0, .45, 0], t: [.15, .35, 0, 0], d: [.17, .3, 0, 0], n: [.15, .25, 0, 0], s: [.09, .5, 0, 0], z: [.09, .5, 0, 0], c: [.18, .2, .1, 0], k: [.26, .15, 0, 0], g: [.26, .1, .1, 0], j: [.16, 0, .55, 0], h: [.34, .1, 0, 0], q: [.2, 0, .8, 0], x: [.12, .4, 0, 0] }
const LEN = { a: 1.5, e: 1.2, i: 1.15, o: 1.5, u: 1.35, m: 1.1, b: .9, p: .9, t: .65, d: .7, h: .6, ' ': .55, ',': 4.5, '.': 7, '!': 6, '?': 7, ':': 5 }
const WEAK = new Set('a an the to of in on at is it i you he she we they and or but for with my your his her me him them was be are do that this as if so not no'.split(' '))
export function score(line, dur, heard) { // -> [{ t, k: [open, stretch, narrow, smile, press], beat }]
  const s = line.toLowerCase().replace(/th/g, 'd').replace(/sh|ch/g, 'j').replace(/ph/g, 'f').replace(/ee|ea/g, 'i').replace(/oo/g, 'u').replace(/ou|ow/g, 'o').replace(/([a-z])e\b/g, '$1').replace(/([bcdfgklmnprst])\1/g, '$1'), out = []; let t = 0
  for (const w of s.split(/(\s+)/)) { const bare = w.replace(/[^a-z']/g, ''), caps = bare.length > 1 && new RegExp(`\\b${bare.slice(0, 3)}`, 'i').test((line.match(/\b[A-Z]{2,}\b/g) || []).join(' ')), beat = caps ? 1 : bare.length > 3 && !WEAK.has(bare) ? .35 + Math.min(.4, bare.length * .05) : 0; let first = 1; for (const c of w) { const k = SH[c] || [0, 0, 0, 0, 0]; out.push({ t, k: k.map((v, i) => i ? v : v * (caps ? 1.35 : beat ? 1.08 : .8)), beat: first && SH[c] ? beat : 0, len: LEN[c] ?? (SH[c] ? .85 : .3), stop: /[,.!?:;]/.test(c) }); if (SH[c]) first = 0; t += LEN[c] ?? (SH[c] ? .85 : .3) } }
  if (heard?.length > 4) return fit(out, heard); const f = dur / t; for (const o of out) o.t *= f; return out
}

// Lay the sounds over the recording itself: commas and full stops go where the voice really falls silent, and speech fills the rest.
// heard: how loud the voice is, twenty times a second, 0..1
function fit(out, heard) {
  const on = heard.map(v => v > .09), runs = []; for (let i = 0; i < on.length; i++) { if (!on[i]) continue; let j = i; while (j < on.length && (on[j] || on[j + 1] || on[j + 2])) j++; runs.push([i / 20, j / 20]); i = j } if (!runs.length) return out
  // group the sounds into phrases, split at punctuation; then give each stretch of voice the phrases that fit it best
  const phrases = [[]]; for (const o of out) { phrases.at(-1).push(o); if (o.stop) phrases.push([]) } const P = phrases.filter(p => p.some(o => o.len && !o.stop)), size = p => p.reduce((a, o) => a + (o.stop ? 0 : o.len), 0), total = P.reduce((a, p) => a + size(p), 0), voiced = runs.reduce((a, r) => a + r[1] - r[0], 0)
  while (runs.length > P.length) { let k = 1; for (let i = 1; i < runs.length; i++) if (runs[i][0] - runs[i - 1][1] < runs[k][0] - runs[k - 1][1]) k = i; runs[k - 1][1] = runs[k][1]; runs.splice(k, 1) } // a pause inside a phrase is only a breath
  let i = 0, left = total; runs.forEach((r, k) => { const mine = [], span = r[1] - r[0], rest = runs.slice(k).reduce((a, q) => a + q[1] - q[0], 0), want = left * span / rest; let got = 0; const spare = () => P.length - i > runs.length - k - 1
    while (i < P.length && spare() && (!mine.length || k === runs.length - 1 || Math.abs(got + size(P[i]) - want) < Math.abs(got - want))) { got += size(P[i]); mine.push(...P[i++]) } left -= got
    let t = r[0]; const f = span / (got || 1); for (const o of mine) { o.t = t; if (!o.stop) t += o.len * f } })
  return out.sort((a, b) => a.t - b.t)
}
