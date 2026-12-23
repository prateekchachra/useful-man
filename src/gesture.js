// Hands that say what the words mean. Each gesture is where the upper arm and the forearm point, how the palm turns and what the fingers do.
// Directions are [out to the side, up, forward] from the body, so one table serves both arms. A gesture has a wind-up (from) and a strike (to), and lands on a stressed word.
import * as THREE from 'three'
const O = 0, F = 1 // open hand, fist
//        upper arm           forearm            palm: 0 inwards, 1 up, -1 down    fingers   index
const A = {
  point: { from: [[.55, -.45, .55], [.10, .95, .25], 0, F, .1], to: [[.18, -.50, .85], [-.12, .10, 1], -.6, F, 0] },
  jab: { from: [[.45, -.75, .35], [-.05, .75, .65], 0, F, 0], to: [[.20, -.35, .92], [-.05, .02, 1], -.3, F, 0] },
  chop: { from: [[.60, -.10, .65], [.10, 1, .10], 0, O, .05], to: [[.25, -.75, .60], [-.10, -.22, 1], 0, O, .05] },
  fist: { from: [[.60, -.40, .55], [.05, .95, .20], 0, F, 1], to: [[.32, -.72, .62], [-.12, .62, .80], 0, F, 1] },
  sweep: { from: [[.20, -.70, .60], [-.70, .20, .70], -.4, O, .1], to: [[.85, -.35, .45], [.80, .20, .55], .5, O, .1] },
  up: { from: [[.35, -.85, .35], [.05, -.05, 1], 1, O, .1], to: [[.62, -.45, .55], [.35, .80, .55], .8, O, .1] },
  chest: { from: [[.55, -.70, .40], [.05, .45, .9], .3, O, .2], to: [[.42, -.80, .42], [-.80, .30, .42], 0, O, .25] },
  brow: { from: [[.40, -.70, .55], [-.10, .60, .75], 0, O, .4], to: [[.38, -.28, .82], [-.42, .88, -.02], 0, O, .45] },
  shield: { from: [[.45, -.65, .55], [.05, .75, .70], -.5, O, .25], to: [[.42, -.35, .78], [.02, .88, .45], -1, O, .15] },
  plead: { from: [[.40, -.80, .40], [-.15, .35, .9], .5, O, .3], to: [[.25, -.55, .80], [-.12, .22, 1], 1, O, .1] },
  droop: { from: [[.35, -.90, .25], [.10, .05, 1], .5, O, .3], to: [[.45, -.88, .25], [.40, -.42, .82], 1, O, .3] },
  wring: { from: [[.28, -.88, .38], [-.55, .02, .82], 0, F, .7], to: [[.30, -.84, .42], [-.62, .14, .76], .3, F, .7] },
  weigh: { from: [[.35, -.88, .30], [.10, .10, 1], .8, O, .15], to: [[.38, -.78, .48], [.22, .38, .9], 1, O, .15] },
  stop: { from: [[.40, -.75, .5], [.0, .55, .85], -.4, O, .1], to: [[.22, -.42, .88], [.02, .50, .87], -1, O, .02] },
  hush: { from: [[.40, -.75, .50], [.15, .25, .95], -1, O, .1], to: [[.45, -.80, .45], [.20, -.10, .97], -1, O, .08] },
}
// mood: [gesture, 1 or 2 hands, how likely]; size of it all; seconds between; what the hands do while listening
export const MOODS = {
  rage: { g: [['point', 1, 3], ['jab', 1, 2], ['chop', 1, 3], ['fist', 1, 2], ['fist', 2, 1.5], ['sweep', 2, 2], ['up', 2, 1.5]], size: 1.0, gap: 1.25, snap: 6.2, rest: ['fist', 2, .16] },
  anger: { g: [['point', 1, 3], ['chop', 1, 3], ['fist', 1, 2], ['sweep', 1, 2], ['up', 2, 1.2]], size: .95, gap: 1.45, snap: 5.6, rest: ['fist', 1, .10] },
  coldanger: { g: [['point', 1, 2], ['stop', 1, 2], ['weigh', 1, 2], ['hush', 1, 1]], size: .72, gap: 1.9, snap: 4.3, rest: null },
  fear: { g: [['shield', 2, 4], ['plead', 2, 3], ['chest', 1, 1], ['brow', 1, 1], ['up', 2, 1]], size: 1.0, gap: 1.4, snap: 5.4, rest: ['shield', 2, .55], shake: 1 },
  worried: { g: [['plead', 2, 2], ['wring', 2, 3], ['brow', 1, 1.5], ['up', 2, 1.5], ['chest', 1, 1]], size: .85, gap: 1.6, snap: 4.5, rest: ['wring', 2, .75], shake: .35 },
  tired: { g: [['droop', 2, 3], ['brow', 1, 2], ['droop', 1, 2]], size: .7, gap: 2.3, snap: 2.9, rest: null },
  grave: { g: [['chest', 1, 3], ['droop', 2, 2], ['weigh', 1, 2], ['brow', 1, 1]], size: .78, gap: 2.2, snap: 3.2, rest: null },
  soft: { g: [['chest', 1, 3], ['plead', 1, 2], ['weigh', 2, 1.5], ['droop', 2, 1]], size: .75, gap: 2.0, snap: 3.4, rest: null },
  false: { g: [['sweep', 2, 3], ['up', 2, 2], ['chest', 1, 2], ['sweep', 1, 2]], size: 1.0, gap: 1.7, snap: 4.5, rest: null },
  wary: { g: [['stop', 1, 2], ['weigh', 1, 2], ['hush', 1, 1.5], ['point', 1, 1]], size: .7, gap: 1.9, snap: 4.0, rest: null },
  still: { g: [['hush', 1, 2], ['weigh', 1, 2]], size: .5, gap: 2.8, snap: 2.9, rest: null },
  calm: { g: [['weigh', 1, 3], ['sweep', 1, 1.5], ['weigh', 2, 1.5], ['chest', 1, 1]], size: .7, gap: 1.9, snap: 3.7, rest: null },
}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Qt = () => new THREE.Quaternion()
// A closed hand. The thing held lies across the palm, along the line of the knuckles; every joint is bent until the finger touches it.
// Returns where that line runs, in the hand's own space, and the bend of each joint. Worked out once, from the real shape of this hand.
const NAMES = ['index', 'middle', 'ring', 'pinky']
export function grip(g, bones, s, radius) {
  const hand = bones['hand_' + s], J = (f, j) => bones[`${f}_0${j}_${s}`]; if (!hand || !NAMES.every(f => J(f, 1) && J(f, 3))) return null; g.updateMatrixWorld(true)
  const inv = hand.matrixWorld.clone().invert(), H = b => b.getWorldPosition(V()).applyMatrix4(inv), sz = g.getWorldScale(V()).y, k1 = NAMES.map(f => H(J(f, 1))), mid = k1.reduce((a, b) => a.add(b), V()).multiplyScalar(1 / 4), axis = H(J('index', 1)).sub(H(J('pinky', 1))).normalize(), out = mid.clone().addScaledVector(axis, -mid.dot(axis)).normalize(), curled = NAMES.map(f => H(J(f, 3))).reduce((a, b) => a.add(b), V()).multiplyScalar(1 / 4).sub(mid)
  const palm = curled.clone().addScaledVector(axis, -curled.dot(axis)).addScaledVector(out, -curled.dot(out)).normalize(), unit = 1 / hand.getWorldScale(V()).y, R = (radius + .0095) * unit // flesh between the bone and the shaft
  const at = mid.clone().addScaledVector(palm, R + .004 * unit).addScaledVector(out, .006 * unit), off = p => { const d = p.clone().sub(at); return d.addScaledVector(axis, -d.dot(axis)) }, pose = [], turn = V().crossVectors(out, palm).normalize() // bending: from pointing out, towards the palm
  for (const f of NAMES) { const P = [1, 2, 3].map(j => H(J(f, j))), tip = P[2].clone().add(P[2].clone().sub(P[1]).multiplyScalar(.85)); P.push(tip); for (let j = 0; j < 3; j++) { let best = 1e9, ang = 0; for (let a = -.5; a <= 1.75; a += .02) { const q = P[j + 1].clone().sub(P[j]).applyAxisAngle(turn, a).add(P[j]), m = q.clone().add(P[j]).multiplyScalar(.5), e = Math.abs(off(q).length() - R * 1.08) + Math.max(0, R * .93 - off(m).length()) * 4 + Math.abs(a) * .0004 * unit; if (e < best) { best = e; ang = a } } for (let i = j + 1; i < 4; i++) P[i].sub(P[j]).applyAxisAngle(turn, ang).add(P[j]); const b = J(f, j + 1), w = b.getWorldQuaternion(Qt()), hw = hand.getWorldQuaternion(Qt()); pose.push({ b, q: b.userData.q.clone().multiply(Qt().setFromAxisAngle(turn.clone().applyQuaternion(hw).applyQuaternion(w.invert()).normalize(), ang)) }) } }
  // the thumb crosses over the top of the fingers from the other side
  const t1 = J('thumb', 1), t2 = J('thumb', 2), t3 = J('thumb', 3); if (t1 && t2 && t3) { const P = [t1, t2, t3].map(H), tip = P[2].clone().add(P[2].clone().sub(P[1]).multiplyScalar(.9)), hw = hand.getWorldQuaternion(Qt()), want = at.clone().addScaledVector(palm, R * .75).addScaledVector(out, R * .75).addScaledVector(axis, .021 * unit); let best = 1e9, sol = null; const rel = b => hw.clone().invert().multiply(b.getWorldQuaternion(Qt()))
    for (let a = -.9; a <= .9; a += .15) for (let c = -.9; c <= .9; c += .15) for (let e = -.2; e <= .9; e += .15) { const q1 = Qt().setFromAxisAngle(axis, a).multiply(Qt().setFromAxisAngle(turn.clone().cross(out).normalize(), c)), p2 = P[1].clone().sub(P[0]).applyQuaternion(q1).add(P[0]), p3 = P[2].clone().sub(P[0]).applyQuaternion(q1).add(P[0]), pt = tip.clone().sub(P[0]).applyQuaternion(q1).add(P[0]), q2 = Qt().setFromAxisAngle(axis, e), z = pt.clone().sub(p2).applyQuaternion(q2).add(p2), y3 = p3.clone().sub(p2).applyQuaternion(q2).add(p2), err = z.distanceTo(want) + Math.max(0, R - off(y3).length()) * 3 + (Math.abs(a) + Math.abs(c) + Math.abs(e)) * .0012 * unit; if (err < best) { best = err; sol = [q1, q2.clone()] } }
    const [q1, q2] = sol, loc = (b, q) => { const r0 = rel(b); return b.userData.q.clone().multiply(r0.clone().invert().multiply(q).multiply(r0)) }; pose.push({ b: t1, q: loc(t1, q1) }, { b: t2, q: loc(t2, q1.clone().invert().multiply(q2).multiply(q1)) }) }
  const m = Qt().setFromUnitVectors(V(0, 1, 0), axis), face = palm.clone().applyQuaternion(m.clone().invert()); m.multiply(Qt().setFromAxisAngle(V(0, 1, 0), Math.atan2(face.x, face.z))) // y along the shaft, z out of the palm
  return { at, axis, quat: m, hand, close() { for (const x of pose) x.b.quaternion.copy(x.q) } }
}
// Arms that carry something the whole time: a spear stood upright beside the foot.
const CARRY = { spear: [[.30, -.93, .06], [.16, -.10, 1]] }
export function hands(g, bones, { calm = 1, only, carry } = {}) {
  if (!bones.upperarm_r || !bones.hand_r) return null
  g.updateMatrixWorld(true); const inv = Qt().copy(g.getWorldQuaternion(Qt())).invert(), at = n => g.worldToLocal(bones[n].getWorldPosition(V())), arms = ['r', 'l'].map(s => {
    const k = s === 'r' ? -1 : 1, sh = at('upperarm_' + s), el = at('lowerarm_' + s), wr = at('hand_' + s), dir = n => inv.clone().multiply(bones[n + '_' + s].getWorldQuaternion(Qt())), fingers = []
    // the fingers close about the line of the knuckles
    if (bones['index_01_' + s] && bones['pinky_01_' + s]) { const line = at('pinky_01_' + s).sub(at('index_01_' + s)).normalize(), down = at('middle_01_' + s).sub(wr).normalize(), palm = V(-k, 0, 0), sg = Math.sign(V().crossVectors(line, down).dot(palm)) || 1; for (const f of ['index', 'middle', 'ring', 'pinky']) for (const j of [1, 2, 3]) { const b = bones[`${f}_0${j}_${s}`]; if (b) fingers.push({ b, ax: line.clone().multiplyScalar(sg).applyQuaternion(dir(`${f}_0${j}`).invert()).normalize(), f, j }) } const th = bones['thumb_02_' + s]; if (th) fingers.push({ b: th, ax: line.clone().multiplyScalar(sg).applyQuaternion(dir('thumb_02').invert()).normalize(), f: 'thumb', j: 1 }) }
    return { s, k, up: bones['upperarm_' + s], lo: bones['lowerarm_' + s], ha: bones['hand_' + s], u0: el.clone().sub(sh).normalize(), f0: wr.clone().sub(el).normalize(), qu: dir('upperarm'), ql: dir('lowerarm'), qh: dir('hand'), fingers, U: el.clone().sub(sh).normalize(), L: wr.clone().sub(el).normalize(), roll: 0, curl: 0, idx: 0, w: 0, vU: V(), vL: V(), vr: 0, vw: 0, vc: 0, goal: null, gw: 0, gU: null, gL: V(), gr: 0, gc: 0, gi: 0 }
  })
  let last = '', wait = 0, hold = 0, phase = 0, now = null, mood = 'calm', side = 0, pace = 4; const T = V(), q = Qt(), q2 = Qt(), p = Qt(), gq = Qt(), rnd = Math.random
  const set = (a, P, w) => { a.goal = P; a.gw = w }
  function strike(amount) { // a stressed word
    const M = MOODS[mood] || MOODS.calm; if (wait > 0) return; let L = M.g.filter(x => x[0] !== last), r = rnd() * L.reduce((s, x) => s + x[2], 0), c = L[0]; for (const x of L) if ((r -= x[2]) < 0) { c = x; break } last = c[0]
    if (rnd() < .6) side = 1 - side; const first = only ? 'rl'.indexOf(only) : side; now = { a: A[c[0]], two: c[1] === 2 && !only, first, size: M.size * calm * (.82 + .25 * amount), jit: [rnd() * .24 - .12, rnd() * .24 - .12, rnd() * .2 - .1] }; phase = .10 + 1.1 / M.snap; hold = .55 + rnd() * .6 + 2.6 / M.snap; wait = phase + hold * .7 + M.gap * (.8 + rnd() * .6)
  }
  function update(dt, t, talking, m) {
    if (dt <= 0) return; mood = m; const M = MOODS[mood] || MOODS.calm; wait -= dt; if (now) { if (phase > 0) phase -= dt; else if ((hold -= dt) < 0) now = null }
    const P = now && now.a[phase > 0 ? 'from' : 'to'], rest = M.rest && A[M.rest[0]].to
    arms.forEach((a, i) => { if (carry && a.s === 'r') { set(a, [...CARRY[carry], 0, 1, 1], 1); a.w = 1; return } if (P && (now.two || i === now.first)) set(a, P, now.size); else if (rest && (M.rest[1] === 2 || i === side) && !(only && a.s !== only)) set(a, rest, M.rest[2] * calm * (talking ? 1 : .8)); else a.gw = 0 })
    g.getWorldQuaternion(gq); const n = Math.min(4, Math.ceil(dt / .012)), h = dt / n, sn = pace += (M.snap * (now && phase <= 0 ? 1.12 : .85) - pace) * (1 - Math.exp(-dt * 5))
    for (const a of arms) {
      const P = a.goal, big = a.w * (M.shake || 0), jx = big * (Math.sin(t * 7.3 + a.k) * .007 + Math.sin(t * 11.9) * .004), jy = big * Math.sin(t * 9.1 + a.k * 2) * .008; if (P) { // The target itself glides from pose to pose, and the arm follows it like something with weight. Nothing starts or stops at once.
        const J = now?.jit || [0, 0, 0], [u, f, r, c, ix] = P; if (!a.gU) { a.gU = a.U.clone(); a.gL.copy(a.L); a.gr = a.roll; a.gc = a.curl; a.gi = a.idx } for (let i = 0; i < n; i++) { const K = sn * sn * 2.2, D = 2.85 * sn, e = 1 - Math.exp(-h * sn * 1.5); a.gU.lerp(T.set((u[0] + J[0]) * a.k, u[1] + J[1] * .5, u[2]).normalize(), e); a.gL.lerp(T.set((f[0] + J[0]) * a.k, f[1] + J[2], f[2]).normalize(), e); a.gr += (r - a.gr) * e; a.gc += (c - a.gc) * e; a.gi += (ix - a.gi) * e; T.copy(a.gU).normalize().sub(a.U).multiplyScalar(K).addScaledVector(a.vU, -D); a.vU.addScaledVector(T, h); a.U.addScaledVector(a.vU, h).normalize(); T.copy(a.gL).normalize().sub(a.L).multiplyScalar(K).addScaledVector(a.vL, -D); a.vL.addScaledVector(T, h); a.L.addScaledVector(a.vL, h).normalize(); a.vr += ((a.gr - a.roll) * K - a.vr * D) * h; a.roll += a.vr * h; a.curl += (a.gc - a.curl) * Math.min(1, h * sn * 1.6); a.idx += (a.gi - a.idx) * Math.min(1, h * sn * 1.6) } }
      for (let i = 0; i < n; i++) { const k = a.gw > a.w ? Math.min(sn, 4.2) : 2.6; a.vw += ((a.gw - a.w) * k * k - a.vw * 2 * k) * h; a.w = Math.max(0, Math.min(1, a.w + a.vw * h)) } if (a.w < .002) { if (!a.gw) { a.U.copy(a.u0); a.L.copy(a.f0); a.vU.set(0, 0, 0); a.vL.set(0, 0, 0); a.goal = null; a.gU = null } }
      const w = a.w; if (w < .002) { for (const x of a.fingers) x.b.quaternion.copy(x.b.userData.q); continue }
      // upper arm, then forearm, each turned from where it rests to where it should point, then put back into its parent's terms
      const put = (b, rest0, turn) => { b.parent.getWorldQuaternion(p); b.quaternion.copy(p.invert().multiply(gq).multiply(turn).multiply(rest0)); b.updateMatrixWorld(true) }
      q.setFromUnitVectors(a.u0, T.copy(a.U).setX(a.U.x + jx).normalize()); const U = Qt().slerp(q, w); put(a.up, a.qu, U)
      q2.setFromUnitVectors(a.f0, T.set(a.L.x + jx * 1.5, a.L.y + jy, a.L.z).normalize()); const L = Qt().slerp(q2, w), axis = a.f0.clone().applyQuaternion(L); put(a.lo, a.ql, L.clone().premultiply(Qt().setFromAxisAngle(axis, a.roll * a.k * w * .7)))
      put(a.ha, a.qh, L.clone().premultiply(Qt().setFromAxisAngle(axis, a.roll * a.k * w * 1.45)))
      const fist = a.curl * w; for (const x of a.fingers) { const c = x.f === 'index' ? a.idx * w : x.f === 'thumb' ? fist * .5 : fist + a.idx * w * .5 * (1 - a.curl); x.b.quaternion.copy(x.b.userData.q).multiply(q.setFromAxisAngle(x.ax, c * (x.j === 1 ? 1.25 : x.j === 2 ? 1.5 : .9))) }
    }
  }
  return { strike, update, arms, force(name, m, two) { mood = m || mood; now = { a: A[name], two, first: 0, size: 1, jit: [0, 0, 0] }; phase = 0; hold = 1e9 } }
}
