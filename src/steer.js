// Nobody walks through a tent. Whoever moves keeps to a straight lane in his own reckoning, and is drawn bent round whatever stands in it, the way water goes round a stone.
// A solid is { x, z, r } or { o, r } for something that has a place of its own. Lanes are squeezed, never crossed, so a column stays a column.
const { sin, cos, abs, max, min, hypot } = Math
const REACH = 2.7, WIDE = 2.3
export const solids = g => g.userData.solids ||= []
function bend(q, L, x, z, s, c, body, keep) {
  for (let k = 0; k < L.length; k++) { const b = L[k]; if (b.q === q) continue; const bx = b.o ? b.o.position.x : b.x, bz = b.o ? b.o.position.z : b.z, r = b.r + body, dx = x - bx, dz = z - bz, u = dx * s + dz * c, a = abs(u); if (a > r * REACH) { if (keep && a > r * REACH + 1.5) keep.delete(b); continue }
    const v = dx * c - dz * s, w = r * WIDE; let side = keep?.get(b); if (!side) { side = v < 0 ? -1 : 1; keep?.set(b, side) } const l = v * side; if (l > w || l < -w) continue
    const t = 1 - a / (r * REACH), bell = t * t * (3 - 2 * t), off = bell * r * (1 - max(0, l) / w) - min(0, l) * bell; x += c * side * off; z -= s * side * off }
  for (const b of L) { if (b.q) continue; const bx = b.o ? b.o.position.x : b.x, bz = b.o ? b.o.position.z : b.z, d = hypot(x - bx, z - bz), r = b.r + body * .5; if (d < r && d > .01) { x = bx + (x - bx) * r / d; z = bz + (z - bz) * r / d } } // between two that stand close together
  return [x, z]
}
// Fires that burn into one another are one obstacle.
export function blaze(g, x, z, r) { const L = solids(g); let b; while ((b = L.find(b => b.n === 'fire' && hypot(b.x - x, b.z - z) < b.r + r + .8))) { L.splice(L.indexOf(b), 1); const d = hypot(b.x - x, b.z - z), R = max(r, b.r, (d + r + b.r) / 2); if (R > r && d > .01) { const k = R === b.r ? 1 : (R - r) / d; x += (b.x - x) * k; z += (b.z - z) * k } r = R } L.push({ x, z, r, n: 'fire' }) }
// Two men who fight inside a tent are moved, together, to the nearest open ground.
export function clear(pair, L) {
  for (let n = 0; n < 24; n++) { const x = pair.reduce((a, q) => a + q.ax, 0) / pair.length, z = pair.reduce((a, q) => a + q.az, 0) / pair.length, b = L.find(b => !b.q && hypot(x - (b.o ? b.o.position.x : b.x), z - (b.o ? b.o.position.z : b.z)) < b.r + 1.5); if (!b) return; if (n > 5) { const a = n * 2.4, s = .5 * n; for (const q of pair) { q.ax += cos(a) * s; q.az += sin(a) * s; q.x = q.ax; q.z = q.az } continue }
    const bx = b.o ? b.o.position.x : b.x, bz = b.o ? b.o.position.z : b.z, d = hypot(x - bx, z - bz) || .01, k = (b.r + 1.55 - d) / d; for (const q of pair) { q.ax += (x - bx) * k; q.az += (z - bz) * k; q.x = q.ax; q.z = q.az } }
}
// Where somebody at (x, z), heading w, is really drawn: q.dx, q.dz, and how far he turns to follow the curve.
export function steer(q, L, w, body, dt, fade = 1) {
  if (!L.length) { q.dx = q.dz = q.dw = 0; return } const s = sin(w), c = cos(w), keep = q.sides ||= new Map(), e = .35
  const [x, z] = bend(q, L, q.x, q.z, s, c, body, keep), [x1, z1] = bend(q, L, q.x + s * e, q.z + c * e, s, c, body, keep); let dx = (x - q.x) * fade, dz = (z - q.z) * fade
  // a jump, such as coming round again from the rear, is not something to glide through
  const far = q.px === undefined || hypot(q.x - q.px, q.z - q.pz) > 2.5, k = far ? 1 : 1 - Math.exp(-dt * 9); q.px = q.x; q.pz = q.z; if (far) keep.clear()
  let mx = (dx - (q.dx || 0)) * k, mz = (dz - (q.dz || 0)) * k; const m = hypot(mx, mz), top = max(1.2, (q.rv || q.v || 1) * 1.1) * dt; if (!far && m > top) { mx *= top / m; mz *= top / m } q.dx = (q.dx || 0) + mx; q.dz = (q.dz || 0) + mz // nobody can sidestep faster than he can run
  let t = Math.atan2(x1 - x, z1 - z) - w; t = ((t + 3 * Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; t = max(-1.1, min(1.1, t)) * fade; q.dw = (q.dw || 0) + (t - (q.dw || 0)) * (far ? 1 : 1 - Math.exp(-dt * 6))
}
