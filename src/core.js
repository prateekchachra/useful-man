// Rules only: no DOM, no three.js.
import { SCENES, PEOPLE, ECHOES, ending } from './story.js'
const cl = v => Math.max(0, Math.min(100, v))
export const SNAP = 88 // past this anger, or at full suspicion, you are killed whatever you were about to say
const val = (v, s) => typeof v === 'function' ? v(s) : v
const pick = (v, s) => Array.isArray(v) ? v.find(x => typeof x === 'string' || x[0](s)) : v, line = v => Array.isArray(v) ? v[1] : v // a list of [condition, line], plain line last

export function newGame() { return { i: 0, g: { w: 0, s: 10 }, f: {}, log: [], best: {}, ...enter(0) } }
export function enter(i) {
  const sc = SCENES[i]
  return { i, node: sc.start, p: { ...PEOPLE[sc.who].start }, seen: [], read: null, told: [], result: null, strikes: 0, quiet: 0 }
}
export const scene = s => SCENES[s.i]
export const node = s => scene(s).nodes[s.node]
export const say = s => line(pick(node(s).say, s))
export const mood = s => val(node(s).mood, s)
export function choices(s) {
  return (node(s).choices || []).map((c, k) => ({ ...c, k })).filter(c => (!c.if || c.if(s)) && (!c.needs || s.seen.includes(c.needs)))
}
export function look(s, id) { return s.seen.includes(id) ? s : { ...s, seen: [...s.seen, id] } }
// Reading someone correctly takes a little heat out before a word is said.
export function readPerson(s, k) {
  if (s.read !== null) return s
  const ok = !!scene(s).read.options[k].ok
  return { ...s, read: k, p: ok ? { ...s.p, a: cl(s.p.a - 6), t: cl(s.p.t + 4) } : s.p }
}
export const lines = v => (Array.isArray(v) ? v.map(line) : [v]) // everything a node might say
// Would this line get you killed? A serious mistake is forgiven once, and only where the story leaves a way back.
export function fatal(s, c) {
  const a = c.d?.a || 0, to = scene(s).nodes[c.to]
  return to.end === 'dead' || (a >= (scene(s).lv >= 9 ? 8 : 14) && s.strikes > 0) || // the further you get, the less they forgive
     (a >= 20 && !to.last)
}
export function speak(s, k) {
  const c = node(s).choices[k], d = c.d || {}, dies = fatal(s, c)
  const p = { a: cl(s.p.a + (d.a || 0)), t: cl(s.p.t + (d.t || 0)), r: cl(s.p.r + (d.r || 0)) }
  const g = { w: cl(s.g.w + (d.w || 0) * .55), s: cl(s.g.s + (d.s || 0) * .55) }
  const n = { ...s, p, g, f: { ...s.f, ...c.set }, strikes: s.strikes + ((d.a || 0) >= 14 ? 1 : 0), quiet: 0, told: [...s.told, { at: s.node, k, said: c.t, how: c.how, why: c.why, rule: c.rule, d }], node: c.to }
  if (dies || p.a >= SNAP || g.s >= 100) return { ...n, node: scene(s).nodes[c.to].end === 'dead' ? c.to : 'dead', result: 'dead' }
  if (node(n).end !== undefined) n.result = val(node(n).end, n)
  return n
}
// Time ran out. Some moments have their own silence; elsewhere they ask once more, and then they stop asking.
export function hush(s) {
  const k = node(s).choices.findIndex(c => c.silent)
  if (k >= 0) return speak(s, k)
  const told = [...s.told, { at: s.node, k: -1, said: '(You say nothing.)', how: 'Running out of time', why: 'They needed an answer, even a small one. "Let me think for a moment" would have held them.', rule: 'Always say something. Even "let me think" is an answer.', d: { a: 10 } }]
  return s.quiet || s.p.a + 10 >= SNAP ? { ...s, told, node: 'dead', result: 'dead' } : { ...s, told, quiet: 1, p: { ...s.p, a: cl(s.p.a + 10) } }
}
export const seconds = s => { const { timed, lv } = scene(s); return Math.round(timed ? timed * (1 - lv * .006) : 44 - lv * .85) } // less time to think, battle by battle
export const echo = s => ECHOES[scene(s).id]?.(s) || null
// Everything a chapter could have been, for the flowchart: columns of nodes by distance from the start.
export function chart(sc) {
  const depth = { [sc.start]: 0 }, q = [sc.start]
  while (q.length) { const id = q.shift(); for (const c of sc.nodes[id].choices || []) if (!(c.to in depth)) { depth[c.to] = depth[id] + 1; q.push(c.to) } }
  const last = Math.max(...Object.values(depth)); for (const id in depth) if (sc.nodes[id].end !== undefined) depth[id] = last
  return { depth, last, edges: Object.entries(sc.nodes).flatMap(([id, n]) => (n.choices || []).map((c, k) => ({ from: id, to: c.to, k, cue: c.c }))) }
}
// Death is final: there is no going back to the start of the scene, only a new life.
// Carry the camp-wide state forward.
export function next(s) { return s.i + 1 < SCENES.length ? { ...s, ...enter(s.i + 1) } : { ...s, done: true } }
export const finale = s => ending(s.g, s.f)
