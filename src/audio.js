// Every sound is a recording: loops for a place, one file of short sounds, and a voice file per line. Where they come from: CREDITS.md. Cut by tools/foley.py.
import { at } from './at.js'
let ac, out, bed, voice, on = true, hall
const BASE = (import.meta.env?.BASE_URL ?? '/') + 'audio/', R = (a, b) => a + Math.random() * (b - a), pickOf = a => a[Math.random() * a.length | 0]
const get = f => fetch(at(BASE + f)).then(r => { if (!r.ok) throw Error(f); return r }), decode = f => get(f).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b))
// ---------- loops. Each file carries a spare second at both ends, so the seam is never heard.
const LOOPS = ['wind', 'fire', 'blaze', 'war', 'gallop', 'river', 'panic', 'camp', 'march'], loops = {}; let want = {}, hits = {}, timer
function bring(n) { if (loops[n]) return loops[n].p; const v = ac.createGain(), l = loops[n] = { v }; v.gain.value = 0; v.connect(bed); return l.p = (async () => { const b = await decode(n + '.mp3').catch(() => null); if (!b) return l; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 1; s.loopEnd = b.duration - 1; s.connect(v); s.start(0, R(1, b.duration - 2)); l.s = s; return l })() }
const fade = (n, g, k = .9) => { const l = loops[n]; if (l?.v) l.v.gain.setTargetAtTime(g, ac.currentTime, k) }
// ---------- short sounds
let shots, map; const FAM = { boom: ['boom1', 'boom2', 'boom3', 'boom4'], clash: [1, 2, 3, 4, 5, 6].map(i => 'clash' + i), arrow: [1, 2, 3, 4].map(i => 'arrow' + i), hit: ['hit1', 'hit2'], neigh: ['neigh1', 'neigh2', 'neigh3'], trumpet: ['trumpet1', 'trumpet2'], cry: ['cry1', 'cry2', 'cry3', 'cry4'] }
export function shot(name, { g = .5, pan = 0, rate = 1, far = 0, delay = 0, to } = {}) {
  if (!ac || !shots || !map) return; const m = map[FAM[name] ? pickOf(FAM[name]) : name]; if (!m) return; const s = ac.createBufferSource(), v = ac.createGain(), p = ac.createStereoPanner(), t = ac.currentTime + delay; s.buffer = shots; s.playbackRate.value = rate; v.gain.value = g; p.pan.value = pan; let last = v
  if (far) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 5200 - 4300 * far; v.connect(f); last = f; const w = ac.createGain(); w.gain.value = .5 * far; f.connect(w).connect(hall) } s.connect(v); last.connect(p).connect(to || bed); s.start(t, m[0], m[1])
}
export function start() {
  if (ac) return ac.resume()
  ac = new AudioContext(); out = ac.createGain(); out.gain.value = on ? .9 : 0; const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; out.connect(c).connect(ac.destination); bed = ac.createGain(); bed.connect(out); voice = ac.createGain(); voice.gain.value = 1.25; voice.connect(out)
  const n = ac.sampleRate * 1.8 | 0, ir = ac.createBuffer(2, n, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { l += (Math.random() * 2 - 1 - l) * .22; d[i] = l * Math.exp(-i / ac.sampleRate * 3.4) } } hall = ac.createConvolver(); hall.buffer = ir; hall.connect(bed) // the open air, answering
  decode('shots.mp3').then(b => { shots = b }).catch(() => {}); get('shots.json').then(r => r.json()).then(m => { map = m }).catch(() => {}); timer = setInterval(tickHits, 120); set(want)
}
export function set(o = {}) { want = o; hits = o.hits || {}; if (!ac) return; for (const n of LOOPS) if (o[n] || loops[n]) { const g = o[n] || 0; if (g) Promise.resolve(bring(n)).then(() => { if (want === o) fade(n, g) }); else fade(n, 0) } }
// The things that happen near you, at the rate a place asks for: { clash: 1.2 } is a bit more than one a second.
function tickHits() { if (ac.state !== 'running') return; for (const k in hits) if (Math.random() < hits[k] * .12) { const d = Math.random(); if (k === 'arrow') { const pan = R(-.8, .8); shot('arrow', { g: R(.10, .32), pan, rate: R(.9, 1.15), far: d * .4 }); shot('hit', { g: R(.10, .3), pan: pan * .6, delay: R(.35, .6), rate: R(.8, 1.1) }) } else shot(k, { g: (k === 'clash' ? .30 : k === 'cry' ? .20 : .26) * (1 - .7 * d), pan: R(-.9, .9), rate: k === 'cry' ? R(.82, 1.02) : R(.88, 1.1), far: k === 'clash' ? .2 + d * .6 : .35 + d * .6 }) } }
// Your own heart, when somebody is deciding about you.
// k: 0 at ease, 1 about to die. Every beat is its own sound, so the heart can race, pound, and lose its rhythm. Call it each frame; it answers with 1 on a beat.
let hb, next = 0, beats = [], still = false
export function heart(k) {
  if (!ac || ac.state !== 'running') return 0; hb ||= { p: decode('heart.mp3').then(b => { hb.b = b }).catch(() => {}) }; const t = ac.currentTime; if (still || k < .04) { next = Math.max(next, t + .1); beats = beats.filter(b => b > t); return 0 }
  while (hb.b && next < t + .12) { // 62 beats a minute at ease, past 160 at the end
    next = Math.max(next, t); const s = ac.createBufferSource(), v = ac.createGain(), f = ac.createBiquadFilter(), odd = k > .55 && Math.random() < (k - .5) * .5; f.type = 'lowpass'; f.frequency.value = 240 + 900 * k; s.buffer = hb.b; s.playbackRate.value = .88 + .28 * k + R(-.03, .03) * k; v.gain.value = Math.min(1.5, .10 + 1.45 * k * k + .25 * k) * (odd ? 1.2 : R(.92, 1.05)); s.connect(f).connect(v).connect(out); s.start(next, 4.18, .56); beats.push(next); next += 60 / (62 + 104 * k) * (odd ? R(.55, 1.65) : 1 + R(-.05, .05) * k)
  }
  const n = beats.length; beats = beats.filter(b => b > t); return n > beats.length ? 1 : 0
}
// It stumbles, and stops.
export function stopHeart() { if (!ac || !hb?.b) return; still = true; const t = ac.currentTime; for (const [d, g, r] of [[.05, 1.4, 1.0], [.42, 1.2, .95], [1.25, 1.0, .86], [2.6, .6, .74]]) { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = hb.b; s.playbackRate.value = r; v.gain.value = g; s.connect(v).connect(out); s.start(t + d, 4.18, .56) } setTimeout(() => { still = false }, 4200) }
export const why = () => shot('why', { g: .95, delay: .35, to: out })
export const drum = (g = .7) => shot('drum', { g: g * .8, to: out }), boom = (g = .8, hot = 0, pan = 0) => shot('boom', { g: .25 + g * .75, pan, rate: R(.82, 1.08) * (hot ? .9 : 1), far: Math.max(0, .8 - g) })
export const tick = () => shot('tick', { g: .26, to: out }), pick = () => shot('pick', { g: .20, rate: R(.98, 1.02), to: out }), level = () => shot('level', { g: .26, to: out }), clue = () => shot('clue', { g: .24, rate: R(.97, 1.05), to: out }), page = () => shot('page', { g: .4, rate: R(.95, 1.05), to: out }); let lastHover = 0
export const hover = () => { const t = performance.now(); if (t - lastHover < 70) return; lastHover = t; shot('hover', { g: .05, rate: R(.95, 1.15), to: out }) }
export function mute(m) { on = !m; if (ac) out.gain.setTargetAtTime(on ? .9 : 0, ac.currentTime, .05) }
// ---------- voices
let index, now; const cache = new Map(); get('v/index.json').then(r => r.json()).then(m => { index = m }).catch(() => { index = {} })
export const length = k => index?.[k]?.[0] || 0
// On itch, which allows a thousand files, the lines of one scene travel in one file (tools/itch.mjs); the index then says which, where and how long.
const packs = new Map(), line = k => { const [, , p, from, n] = index[k]; if (p === undefined) return decode(`v/${k}.mp3`); if (!packs.has(p)) { const b = get(`v/${p}.bin`).then(r => r.arrayBuffer()); packs.set(p, b); b.catch(() => packs.delete(p)); if (packs.size > 6) packs.delete(packs.keys().next().value) } return packs.get(p).then(b => ac.decodeAudioData(b.slice(from, from + n))) }
export function ready(k) { if (!ac || !index?.[k]) return null; if (!cache.has(k)) { cache.set(k, line(k).catch(() => null)); if (cache.size > 40) cache.delete(cache.keys().next().value) } return cache.get(k) }
export function hush() { if (!now) return; const n = now; now = null; n.v.gain.setTargetAtTime(0, ac.currentTime, .04); setTimeout(() => { try { n.s.stop() } catch {} }, 200); bed.gain.setTargetAtTime(1, ac.currentTime, .5) }
// Plays a line. Answers with its length and a function that says how loud the voice is at this moment, for the mouth.
export async function say(k, { pan = 0, off = 0, g = 1 } = {}) {
  hush(); const b = await ready(k); if (!b) return null; hush(); const s = ac.createBufferSource(), v = ac.createGain(), p = ac.createStereoPanner(), w = ac.createGain(); s.buffer = b; v.gain.value = g; p.pan.value = pan; w.gain.value = off ? .5 : .07; let a = v; if (off) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; v.connect(f); a = f } s.connect(v); a.connect(p).connect(voice); a.connect(w).connect(hall); s.start(); const t0 = ac.currentTime, e = index[k][1]; const me = now = { s, v }; bed.gain.setTargetAtTime(.62, t0, .15); s.onended = () => { if (now === me) { now = null; bed.gain.setTargetAtTime(1, ac.currentTime, .6) } }
  const level = () => { if (now !== me) return 0; const x = (ac.currentTime - t0) * 20, i = x | 0, q = j => (e.charCodeAt(j) - 48 || 0) / 9; return i < e.length ? q(i) + ((i + 1 < e.length ? q(i + 1) : 0) - q(i)) * (x - i) : 0 }
  level.shape = [...e].map(c => (c.charCodeAt(0) - 48) / 9); return { dur: b.duration, level }
}
// Title music: throat singing and horse-head fiddle.
let song, wantSong = false
const file = () => song ||= decode('title.mp3').then(b => { const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = 1; s.loopEnd = b.duration - 1; v.gain.value = 0; s.connect(v).connect(out); s.start(0, 1); return { v, s } }).catch(() => (song = null))
export const running = () => ac?.state === 'running'
export async function music(play) { wantSong = play; if (!ac || (!play && !song)) return; const m = await file(); if (!m || wantSong !== play) return; m.v.gain.cancelScheduledValues(ac.currentTime); m.v.gain.setTargetAtTime(play ? .75 : 0, ac.currentTime, play ? .9 : 1.3); if (!play) { song = null; setTimeout(() => m.s.stop(), 9000) } }
export const debug = () => ({ state: ac?.state, loops: Object.fromEntries(Object.entries(loops).map(([k, l]) => [k, l.s ? +l.v.gain.value.toFixed(2) : '…'])), shots: !!shots, voice: !!now, cached: cache.size, index: Object.keys(index || {}).length })
