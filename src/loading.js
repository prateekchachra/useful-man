// While the world is being put together: riders on a ridge at dusk, and something true to read.
import { art, rider } from './map.js'
export const FACTS = [
  'A Mongol rider travelled with three or four horses, and changed to a fresh one before he reached the fight.',
  'Every soldier was one of ten. The ten chose their own leader, and they answered for one another.',
  'Yurt is a Turkic word. The Mongol word for the felt tent is ger, and it can be taken down in about an hour.',
  'The army carried dried milk curd. A rider put a piece in his water bag in the morning, and it was food by the evening.',
  'The Secret History of the Mongols was written soon after Genghis Khan died. Nobody knows who wrote it.',
  'Whistling arrows had a hollow head of bone. They carried orders across a field too loud for shouting.',
  'Relay stations stood about a day\'s ride apart. A messenger with a metal tablet could take a fresh horse at any of them.',
  'The Mongol bow is wood, horn and sinew glued together. It takes about a year to make one.',
  'Craftsmen were usually spared, and marched away. Weavers from Samarkand ended up working in the north of China.',
  'Genghis Khan could not read. He ordered his sons to learn, from a prisoner.',
  'Shigi Qutuqu, the judge in this story, was found as a small child in a wrecked camp, and brought up in Temujin\'s family.',
  'Marmot hunting taught patience. The great winter hunt, the nerge, taught whole armies to close a circle.',
]
let cv, on = 0, t0, fi = Math.random() * FACTS.length | 0, sheet, dark, last = 0, X = 0
const hill = (x, k) => Math.sin(x * .0021 * k + k * 7) * .5 + Math.sin(x * .0057 * k + k) * .27 + Math.sin(x * .013 * k + k * 3) * .1
function draw(now) {
  if (!on) return; const g = cv.getContext('2d'), d = Math.min(2, devicePixelRatio), W = cv.width = innerWidth * d | 0, H = cv.height = innerHeight * d | 0, t = (now - t0) / 1000, u = H / 900; X += Math.min(.05, (now - last) / 1000) * 330; last = now
  const s = g.createLinearGradient(0, 0, 0, H * .8); s.addColorStop(0, '#100c12'); s.addColorStop(.5, '#4a2420'); s.addColorStop(.86, '#c4622c'); s.addColorStop(1, '#f0a052'); g.fillStyle = s; g.fillRect(0, 0, W, H)
  const sx = W * .70, sy = H * .55, r = g.createRadialGradient(sx, sy, 0, sx, sy, H * .55); r.addColorStop(0, '#ffd79a'); r.addColorStop(.12, '#ffc079d0'); r.addColorStop(.16, '#ff9c5040'); r.addColorStop(1, '#ff9c5000'); g.fillStyle = r; g.fillRect(0, 0, W, H)
  g.fillStyle = '#1a0f10'; for (let i = 0; i < 7; i++) { const a = t * .12 + i * .9, x = sx + Math.cos(a) * (180 + i * 34) * u, y = H * .30 + Math.sin(a * 1.4) * 40 * u + i * 12 * u, w = (13 + i) * u, f = Math.sin(t * 8 + i * 2) * .6 * w; g.beginPath(); g.moveTo(x - w, y - f); g.quadraticCurveTo(x - w * .4, y - f * .2 - 2 * u, x, y); g.quadraticCurveTo(x + w * .4, y - f * .2 - 2 * u, x + w, y - f); g.quadraticCurveTo(x, y + 5 * u, x - w, y - f); g.fill() }
  for (const [k, y, a, c, v] of [[.6, .62, 95, '#6d3526', .05], [.9, .69, 70, '#43211c', .14], [1.3, .76, 42, '#24120f', .34]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, H * y - hill(x / u + X * v, k) * a * u); g.lineTo(W, H); g.fill() }
  const top = x => H * .80 - hill(x / u + X, .55) * 34 * u - Math.sin((x / u + X) * .05) * 1.5 * u; if (sheet) for (let i = 0; i < 9; i++) { const x = ((i * 233 + Math.sin(t * .5 + i * 1.7) * 60 + 80) % 2100) / 2100 * W * 1.05 - W * .02, y = top(x) + (i % 3) * 7 * u; for (let k = 0; k < 6; k++) { const q = (t * 1.6 + k / 6 + i * .17) % 1; g.fillStyle = `rgba(150,86,52,${.20 * (1 - q)})`; g.beginPath(); g.arc(x - (30 + q * 150) * u, y - (8 + q * 26) * u, (9 + q * 34) * u, 0, 7); g.fill() } rider(g, dark, t * 27 + i * 6.3, x, y + 7 * u, (150 + (i % 3) * 16) * u) }
  g.fillStyle = '#080505'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, top(x)); g.lineTo(W, H); g.fill()
  if (t > 7 * (cv.n + 1)) { cv.n++; fact() } requestAnimationFrame(draw)
}
const fact = () => { fi = (fi + 1) % FACTS.length; const p = document.querySelector('#fact'); if (p) { p.innerHTML = ''; const s = document.createElement('p'); s.textContent = FACTS[fi]; p.append(s) } }
art().then(a => { sheet = a[1]; dark = document.createElement('canvas'); dark.width = sheet.width; dark.height = sheet.height; const g = dark.getContext('2d'); g.drawImage(sheet, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0b0606'; g.fillRect(0, 0, 9999, 9999) }).catch(() => {})
export function show() { if (on) return; on = 1; document.querySelector('#load').classList.add('off'); const el = document.querySelector('#load'); el.classList.add('on'); cv = el.querySelector('canvas'); cv.n = 0; t0 = last = performance.now(); fact(); requestAnimationFrame(draw) }
export function hide() { if (!on) return Promise.resolve(); document.querySelector('#load').classList.remove('on'); return new Promise(r => setTimeout(() => { on = 0; r() }, 700)) }
// Runs some work. The riders only appear if it takes long enough to notice, and then they stay long enough to be seen.
export async function during(work, first, patience = 2200) { let t; const k = setTimeout(() => { t = performance.now(); show() }, first ? 0 : patience); try { return await work } finally { clearTimeout(k); if (on) { const left = (first ? 2600 : 1500) - (performance.now() - (t ?? t0)); if (left > 0) await new Promise(r => setTimeout(r, left)); await hide() } else document.querySelector('#load').classList.remove('on') } }
