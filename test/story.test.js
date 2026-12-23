import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SCENES, PEOPLE, MOODS, LEVELS, ECHOES } from '../src/story.js'
import { FILMS } from '../src/films.js'
import * as C from '../src/core.js'

const door = (i, f = {}, g = { w: 0, s: 10 }) => ({ ...C.newGame(), ...C.enter(i), f, g })
function walk(s, visit, depth = 0) {
  assert.ok(depth < 12, 'conversation loops')
  assert.ok(MOODS.includes(C.mood(s)), `mood ${C.mood(s)}`)
  assert.ok(typeof C.say(s) === 'string' && C.say(s).length)
  if (s.result) return visit(s)
  const cs = C.choices(s)
  assert.ok(cs.length >= 2, `${SCENES[s.i].id}/${s.node} offers ${cs.length}`)
  assert.ok(cs.some(c => !C.fatal(s, c)), `${SCENES[s.i].id}/${s.node}: every line is fatal`)
  for (const c of cs) walk(C.speak(s, c.k), visit, depth + 1)
}
const flagSets = [{}, { promise: true, sparedBuqa: true, falseSack: true }, { sparedBuqa: true }, { falseSack: true }, { promise: true }, { sparedBank: true, savedScribe: true, sparedBuqa: true, soldLiu: true }, { sparedBank: true }]

test('every node a choice points to exists and is reachable', () => {
  for (const sc of SCENES) {
    assert.ok(PEOPLE[sc.who]); const hit = new Set([sc.start])
    for (const n of Object.values(sc.nodes)) for (const c of n.choices || []) {
      assert.ok(sc.nodes[c.to], `${sc.id} -> ${c.to}`); hit.add(c.to)
      assert.ok(c.c && c.c.length <= 22, `${sc.id}: cue for "${c.t}"`)
      assert.ok(c.how && c.why, `${sc.id}: "${c.t}" teaches nothing`)
      if (c.needs) assert.ok((sc.clues || []).some(k => k.id === c.needs), c.needs)
    }
    assert.deepEqual(Object.keys(sc.nodes).filter(k => !hit.has(k)), [], sc.id)
    if (sc.trial) assert.ok(!sc.read && !sc.clues && sc.timed); else assert.equal(sc.read.options.filter(o => o.ok).length, 1)
  }
})
test('every path ends, and each scene can be won and lost or scraped, with or without clues', () => {
  SCENES.forEach((sc, i) => {
    for (const f of flagSets) for (const seen of sc.trial ? [[]] : [[], sc.clues.map(c => c.id)]) {
      const n = {}; walk({ ...door(i, f), seen }, s => { n[s.result] = (n[s.result] || 0) + 1 })
      assert.ok(n.won > 0, `${sc.id} cannot be won with ${JSON.stringify(f)} seen=${seen.length}`)
      assert.ok(n.dead > 0, `${sc.id} cannot kill you`); assert.ok(n.scraped > 0, `${sc.id} is all or nothing`)
      if (f === flagSets[0]) console.log(sc.id.padEnd(8), seen.length ? 'clues' : 'blind', JSON.stringify(n))
    }
  })
})
test('greedy best play reaches a top ending; worst surviving play still ends', () => {
  for (const sign of [1, -1]) {
    let s = C.newGame()
    while (!s.done) {
      s = { ...s, seen: (C.scene(s).clues || []).map(c => c.id) }; let best = null
      walk(s, e => { if (e.result === 'dead') return; const v = sign * (e.p.t + e.p.r + 2 * e.g.w - e.g.s); if (!best || v > best.v) best = { v, e } })
      s = C.next(best.e)
    }
    const e = C.finale(s); console.log(sign > 0 ? 'best' : 'worst', s.g, e.title); assert.ok(e.text)
    if (sign > 0) assert.ok(s.g.w >= 90)
  }
})

test('in a timed scene, silence is always an available answer', () => {
  for (const sc of SCENES.filter(x => x.timed)) for (const n of Object.values(sc.nodes)) if (n.choices) assert.equal(n.choices.filter(c => c.silent && !c.needs && !c.if).length, 1, sc.id)
})

test('twenty battles in order, each with one hard choice and one person', () => {
  assert.equal(LEVELS.length, 20); assert.equal(FILMS.length, 21)
  LEVELS.forEach((_, lv) => { const x = SCENES.filter(s => s.lv === lv); assert.equal(x.length, 2); assert.equal(x.filter(s => s.trial).length, 1) })
  assert.deepEqual(SCENES.map(s => s.lv), SCENES.map(s => s.lv).toSorted((a, b) => a - b))
})
test('every line on screen is one a voice can read, and every speaker is known', () => {
  for (const sc of SCENES) for (const [id, n] of Object.entries(sc.nodes)) for (const l of C.lines(n.say)) { assert.equal(typeof l, 'string', `${sc.id}/${id}`); if (n.black) assert.match(l, /^[A-Z]+: /) }
  for (const f of flagSets) for (const e of Object.values(ECHOES)) { const r = e({ f }); assert.ok(r === null || typeof r === 'string') }
})
test('two silences kill, one does not', () => {
  const a = C.hush(door(0)); assert.equal(a.result, null); assert.equal(C.hush(a).result, 'dead')
})
test('the flowchart holds every node', () => { for (const sc of SCENES) assert.equal(Object.keys(C.chart(sc).depth).length, Object.keys(sc.nodes).length) })

test('it gets harder: the second half kills more often, thinks faster, and says why', () => {
  const risk = sc => { let n = 0, d = 0; for (const x of Object.values(sc.nodes)) for (const c of x.choices || []) { n++; if (sc.nodes[c.to].end === 'dead') { d++; assert.ok(c.rule, `${sc.id}: "${c.c}" kills without a rule`) } } return d / n }
  const avg = f => { const x = SCENES.filter(f).map(risk); return x.reduce((a, b) => a + b) / x.length }
  assert.ok(avg(s => s.lv >= 10) > avg(s => s.lv < 5) * 1.3); assert.ok(C.seconds({ i: 39 }) < C.seconds({ i: 0 }))
})
