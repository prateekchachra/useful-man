// Opens the files made by tools/pack.mjs.
import { at, LIGHT } from './at.js'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
export const open = async f => { const r = await fetch(at(f + '.pack')); if (!r.ok) throw Error(f + ' ' + r.status); const b = await r.arrayBuffer(), h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b } // itch.io labels these files as gzip, so there the browser has already unpacked them
const parse = async f => loader.parseAsync(await open(f), '')
// On a phone: one model at a time, and its pictures at half size, a quarter of the memory.
async function halve(g) {
  const all = new Set(); g.scene.traverse(o => { for (const m of [o.material].flat()) for (const k in m) if (m[k]?.isTexture) all.add(m[k].source) })
  for (const s of all) { const b = s.data, w = b?.width, h = b?.height; if (!(Math.max(w, h) > 1024)) continue; s.data = await createImageBitmap(b, { resizeWidth: w >> 1, resizeHeight: h >> 1, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); b.close?.() } return g
}
let line = Promise.resolve()
export const glb = f => LIGHT ? (line = line.catch(() => {}).then(() => parse(f)).then(halve)) : parse(f)
// Baked movement: stored vertex by vertex through time, wanted frame by frame.
export async function moves(f) {
  const [m, buf] = await Promise.all([fetch(at(f + '.json')).then(r => r.json()), open(f), MeshoptDecoder.ready]), n = m.verts * m.rows, D = new Uint8Array(n * 12); MeshoptDecoder.decodeVertexBuffer(D, n, 12, new Uint8Array(buf, 0, m.packed)); const U = new Uint16Array(D.buffer), I = new Int8Array(D.buffer), q = new Uint16Array(n * 3), k = new Int8Array(n * 3); let i = 0
  for (let v = 0; v < m.verts; v++) for (let r = 0; r < m.rows; r++, i++) { const o = (r * m.verts + v) * 3; for (let c = 0; c < 3; c++) { q[o + c] = U[i * 6 + c]; k[o + c] = I[i * 12 + 6 + c] } } return { m, buf, q, k }
}
// The sky you see, and the smaller one that lights the scene.
export async function sky(f) {
  const [bmp, env] = await Promise.all([fetch(at(f + '.webp')).then(r => { if (!r.ok) throw Error(f); return r.blob() }).then(b => createImageBitmap(b, { colorSpaceConversion: 'none' })), open(f)]), W = LIGHT ? bmp.width * .75 | 0 : bmp.width, H = LIGHT ? bmp.height * .75 | 0 : bmp.height, g = new OffscreenCanvas(W, H).getContext('2d'); g.drawImage(bmp, 0, 0, W, H); const p = g.getImageData(0, 0, W, H).data, half = new Uint16Array(256).map((_, i) => { const s = i * i / 65025; return THREE.DataUtils.toHalfFloat(Math.min(6e4, s / (1 - s + 1e-6))) }), d = new Uint16Array(W * H * 4), one = THREE.DataUtils.toHalfFloat(1)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = (y * W + x) * 4, b = ((H - 1 - y) * W + x) * 4; d[b] = half[p[a]]; d[b + 1] = half[p[a + 1]]; d[b + 2] = half[p[a + 2]]; d[b + 3] = one } const make = (data, w, h, flip) => { const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.colorSpace = THREE.LinearSRGBColorSpace; t.flipY = flip; t.needsUpdate = true; return t }
  const e = new HDRLoader().parse(env), E = make(e.data, e.width, e.height, true); // which way the sun is: the brightest part of the lower sky
  let bx = 0, by = 0; const w = E.image.width, h = E.image.height, q = E.image.data, val = E.type === THREE.HalfFloatType ? THREE.DataUtils.fromHalfFloat : x => x; const col = new Float64Array(w); let top = 0; for (let x = 0; x < w; x++) { for (let y = 0; y < h / 2; y++) { const i = (y * w + x) * 4; col[x] += val(q[i]) + val(q[i + 1]) } if (col[x] > top) top = col[x] } for (let x = 0; x < w; x++) if (col[x] > top * .6) { const a = (x + .5) / w * 2 * Math.PI; bx += Math.cos(a) * col[x]; by += Math.sin(a) * col[x] }
  return { seen: make(d, W, H, false), light: E, sun: Math.atan2(by, bx) - Math.PI }
}
