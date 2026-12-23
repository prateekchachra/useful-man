// Loads a Blender-made person and brings them to life: breathing, gaze, blinking, speech and temper.
import { at } from './at.js'
import * as THREE from 'three'
import { score } from './speech.js'
import { fabric, forged } from './surface.js'
import { low, BUMP } from './sunlit.js'
import { glb } from './pack.js'
import { hands } from './gesture.js'
const tl = new THREE.TextureLoader(), cache = {}
export function tex(name, map, rep = 1, srgb = map === 'col') { const k = name + map + rep; return cache[k] ||= (() => { const t = tl.load(at(`tex/${name}_${map}.webp`)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 16; t.userData.keep = true; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t })() }
// Light bleeding through skin: soften the terminator and warm it, on top of the baked pores.
const skinShader = m => { m.onBeforeCompile = s => { low(s, { fuzz: .34, thru: .10, flesh: 1, tone: '#3a2015' }); s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 rP;\nvoid main() { rP = position;')
  // weather on a face: road dust, a flush of blood, and sweat that breaks into small sparks
  s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 rP; ${BUMP} float k1(vec3 p){ p=fract(p*vec3(.1031,.1130,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); } float k3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(k1(i),k1(i+vec3(1,0,0)),f.x),mix(k1(i+vec3(0,1,0)),k1(i+vec3(1,1,0)),f.x),f.y),mix(mix(k1(i+vec3(0,0,1)),k1(i+vec3(1,0,1)),f.x),mix(k1(i+vec3(0,1,1)),k1(i+vec3(1,1,1)),f.x),f.y),f.z); }
    float sm, sw, sp;\nvoid main() { float pw=length(fwidth(rP)), nr=1.-smoothstep(.0004,.0016,pw); sm=k3(rP*22.)*.6+k3(rP*61.)*.4; sp=k3(rP*1500.)*nr; sw=smoothstep(.52,.80,k3(rP*34.+9.)*.6+k3(rP*120.)*.4);`)
    .replace('#include <map_fragment>', `#include <map_fragment>\n diffuseColor.rgb*=mix(vec3(.90,.86,.83),vec3(1.09,1.04,1.02),sm); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.70,.58),smoothstep(.56,.80,sm)*.45);`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor-sw*.16+(sm-.5)*.14,.24,1.);')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=tilt(-vViewPosition,normal,sp*.00010,gl_FrontFacing?1.:-1.);') } }
// scan, tiles per metre, relief, contrast, wear, dust
const CLOTH = { cloth: ['caban', 4.2, 1.5, 1.5, .5, .55], trim: ['quatrefoil_jacquard_fabric', 7.5, 1.2, 1.3, .35, .2], felt: ['caban', 3.2, 2, 1.6, .5, .3], turban: ['rough_linen', 4.4, 1.3, 1.3, .3, .2], belt: ['fabric_leather_01', 3, 1.4, 1.3, .7, .1], boots: ['fabric_leather_01', 2.6, 1.5, 1.4, .8, .9], trousers: ['rough_linen', 4, 1.4, 1.3, .5, .8] }
const HARD = { steel: { roughness: .36, metalness: 1, color: '#7d8188' }, brass: { roughness: .3, metalness: 1, envMapIntensity: 1.4 }, maskiron: { roughness: .34, metalness: 1, envMapIntensity: 1.5, color: '#54565b' }, silver: { roughness: .3, metalness: 1, envMapIntensity: 1.4 }, platesteel: { roughness: .36, metalness: 1, color: '#7d8188' }, lacquer: { roughness: .32, metalness: 0, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1.3, color: '#5a130d' } }
const MOOD = {
  rage: { browDown: 1, squint: .35, snarl: .75, flare: .8, stretch: .25, wide: .2 }, anger: { browDown: .85, squint: .4, snarl: .3, flare: .4, press: .35 }, coldanger: { browDown: .55, squint: .5, press: .7, flare: .2 },
  wary: { browDown: .3, squint: .35, press: .15 }, tired: { browInnerUp: .3, squint: .45, frown: .3 }, worried: { browInnerUp: .8, frown: .4 }, fear: { browInnerUp: 1, wide: .6, stretch: .4 },
  false: { smile: .75, browUp: .3 }, soft: { browInnerUp: .3, smile: .3, squint: .15 }, calm: { browUp: .08 }, grave: { browInnerUp: .4, browDown: .2, frown: .35 }, still: { squint: .12, browDown: .08 },
}
// What the script says they are holding.
const HOLD = { bulgai: 'knife', saran: 'cord', jebe: 'bridle', tolui: 'arrow', chagaan: 'letter', khan: 'strap', oldkhan: 'strap' }
function held(kind) {
  const g = new THREE.Group(), M = (c, r = .8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide }), add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o }, V = (x, y, z) => new THREE.Vector3(x, y, z)
  const rope = (pts, r, c, flat = 1) => { const o = add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, r, 8), M(c, .85)); o.scale.z = flat; return o }
  if (kind === 'knife') { const s = new THREE.Shape(); s.moveTo(-.012, .05); s.lineTo(.012, .05); s.lineTo(.013, .19); s.quadraticCurveTo(.010, .235, -.010, .255); s.lineTo(-.012, .05); add(new THREE.ExtrudeGeometry(s, { depth: .002, bevelSize: .0015, bevelThickness: .0015, bevelSegments: 1 }), M('#c4c8cc', .22, 1)); add(new THREE.CylinderGeometry(.011, .013, .11, 10), M('#3a2415', .6), 0, -.01, 0); add(new THREE.BoxGeometry(.045, .008, .016), M('#a89668', .35, 1), 0, .047, 0) }
  if (kind === 'arrow') { add(new THREE.CylinderGeometry(.0042, .0042, .30, 7), M('#5a4128'), 0, .06, 0); add(new THREE.ConeGeometry(.010, .045, 4), M('#1d1310', .5, .6), 0, .23, 0); for (let k = 0; k < 4; k++) add(new THREE.ConeGeometry(.0016, .02, 3), M('#8a6a44'), Math.cos(k * 1.6) * .003, -.095, Math.sin(k * 1.6) * .003).rotation.x = Math.PI }
  if (kind === 'letter') { const l = add(new THREE.PlaneGeometry(.13, .17, 8, 8), M('#d8c9a4', .95), 0, .05, 0), a = l.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, Math.sin(a.getY(i) * 24) * .006 + a.getX(i) ** 2 * 1.2); l.geometry.computeVertexNormals(); add(new THREE.CylinderGeometry(.013, .014, .005, 16).rotateX(Math.PI / 2), M('#8e1f16', .4), 0, .02, .006) }
  if (kind === 'cord') { rope([V(0, .03, 0), V(.02, -.05, .02), V(-.01, -.14, .02), V(.015, -.25, .01), V(0, -.36, 0)], .0045, '#b39a68'); for (let k = 0; k < 8; k++) add(new THREE.IcosahedronGeometry(.0095, 1), M('#b39a68', .9), Math.sin(k * 1.9) * .012, -.03 - k * .042, .014) }
  if (kind === 'strap') rope([V(-.16, -.02, 0), V(-.08, .015, .02), V(0, .0, .015), V(.09, .012, .02), V(.17, -.05, 0), V(.19, -.16, -.01)], .010, '#5a3518', .35)
  if (kind === 'bridle') { rope([V(0, .02, 0), V(.05, -.12, .01), V(.03, -.30, .02), V(-.05, -.34, 0), V(-.05, -.15, -.01), V(0, .02, 0)], .007, '#4a2c16'); add(new THREE.TorusGeometry(.024, .0035, 8, 24), M('#b8b4aa', .3, 1), .03, -.31, .02) }
  return g
}
// A critically damped spring: it speeds up and slows down like something with weight, never jumps and never overshoots.
const spring = (x = 0) => ({ x, v: 0, to(target, w, dt) { const e = Math.exp(-w * dt), d = this.x - target, c = (this.v + w * d) * dt; this.x = target + (d + c) * e; this.v = (this.v - w * c) * e; return this.x } })
const SEATED = new Set(['qutuqu', 'khan', 'oldkhan']), REST = [0, 0, 0, 0, 0]
export async function person(id) {
  const g = (await glb(`models/${id}`)).scene, bones = {}, faces = []
  g.traverse(o => {
    if (o.isBone) { bones[o.name] = o; o.userData.q ||= o.quaternion.clone(); o.userData.p = o.position.clone() }
    if (!o.isMesh) return
    o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const m = o.material, n = m.name
    if (o.morphTargetDictionary) faces.push(o)
    if (n === 'skinGame') { m.normalScale.set(1.25, 1.25); for (const x of [m.map, m.normalMap, m.roughnessMap]) if (x) x.anisotropy = 16; m.envMapIntensity = .75; m.color.set('#cfc2ba'); skinShader(m) }
    else if (n === 'eyes') { m.transparent = true; m.roughness = .08; m.envMapIntensity = .7; m.color.set('#c9c0b8'); o.castShadow = false }
    else if (n === 'brows' || n === 'lashes') { m.transparent = true; m.depthWrite = false; m.side = THREE.DoubleSide; o.castShadow = false; if (n === 'brows') m.color.set('#554'); else m.opacity = .55 }
    else if (/^(hair|fur)/.test(n)) { m.side = THREE.DoubleSide; m.envMapIntensity = .45; if (n !== 'furbase') { o.castShadow = n === 'hair'; m.onBeforeCompile = s => { low(s, { fuzz: .5, thru: .5, tone: '#2e1f12' }); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')) } } } // a hair has no back: shade it by the face it grows on
    else if (HARD[n]) { const plate = /^(plate|lacquer)/.test(n); o.material = forged(new THREE.MeshPhysicalMaterial({ name: n, color: m.color.clone(), side: THREE.DoubleSide, ...HARD[n] }), { plate, lacquer: n === 'lacquer', tarnish: n === 'brass' ? .75 : n === 'silver' ? .35 : .6, hammer: n === 'brass' ? .5 : plate ? .5 : 1 }) }
    else if (CLOTH[n]) { const [t, rep, k, contrast, wear, dusty] = CLOTH[n], c = m.color.clone(), hide = /belt|boots/.test(n); if (/boots|trousers/.test(n)) c.multiplyScalar(1.6); o.material = fabric(new THREE.MeshPhysicalMaterial({ name: n, color: c, roughness: hide ? .58 : .95, sheen: hide ? 0 : .22, sheenRoughness: .55, sheenColor: c.clone().multiplyScalar(1.5), side: THREE.DoubleSide }), { col: tex(t, 'col'), nor: tex(t, 'nor'), rep, k, contrast, wear, dusty, fuzz: hide ? .12 : n === 'turban' ? .7 : .5 }) }
  })
  const w = {}; for (const f of faces) for (const k in f.morphTargetDictionary) w[k] = 0
  const wp = new THREE.Vector3(), e = new THREE.Euler(), q = new THREE.Quaternion(), look = new THREE.Vector3(), par = new THREE.Quaternion(), ax = new THREE.Vector3(); let blink = 2, bt = -1, talk = 0, mood = 'calm', open = 0, gaze = 1, seed = Math.random() * 50
  const yaw = spring(), pitch = spring(), nod = spring(), tip = spring(), lean = spring(), chin = spring(); let ay = 0, ap = 0, nodT = 0, nodK = 0, rest0 = 0
  let loudness, line = [], li = 0, lt = 0, mouth = [0, 0, 0, 0, 0], beat = 0, side = 1, away = 0, awayT = 3, sac = 0, sx = 0, sy = 0, ex = 0, ey = 0; const eyes = []; g.traverse(o => { if (o.isMesh && o.material.name === 'eyes') { o.material.map = o.material.map.clone(); eyes.push(o.material.map) } })
  const turn = (b, x, y, z) => { if (!b) return; b.parent.getWorldQuaternion(par); g.getWorldQuaternion(q); const inv = par.clone().invert().multiply(q); const r = inv.clone().multiply(new THREE.Quaternion().setFromEuler(e.set(x, y, z, 'YXZ'))).multiply(inv.clone().invert()); b.quaternion.copy(r.multiply(b.userData.q)) }
  const lower = (b, x) => { if (!b) return; b.updateWorldMatrix(true, false); const w = new THREE.Vector3(1, 0, 0).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())), wq = b.getWorldQuaternion(new THREE.Quaternion()); b.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(w.applyQuaternion(wq.invert()).normalize(), x)) }
  // The Khan and the old hardly need their hands; whoever is holding something talks with the other one.
  const H = hands(g, bones, { calm: id === 'khan' || id === 'oldkhan' ? .55 : SEATED.has(id) ? .85 : 1, only: /strap/.test(HOLD[id] || '') ? 'l' : null }), h0 = bones.hand_r && g.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(bones.hand_r.getWorldQuaternion(new THREE.Quaternion())).invert(), hq = new THREE.Quaternion()
  function stress(b) { beat = Math.max(beat, b); H?.strike(b) }
  const item = HOLD[id] && held(HOLD[id]), hp = new THREE.Vector3(), mp = new THREE.Vector3(); if (item) g.add(item)
  return {
    g, bones, hands: H, set mood(m) { mood = m }, get mood() { return mood }, say(d, text = '', level) { talk = d; loudness = level; line = score(text, Math.max(.4, d - .15), level?.shape); li = 0; lt = 0 }, set gaze(v) { gaze = v },
    // sit: on the ground with the legs out in front. kneel: back on the heels.
    pose(kind) { const [a, b, c] = kind === 'sit' ? [-1.42, .30, .1] : [-.62, 2.15, .6]; g.updateMatrixWorld(true); for (const s of ['l', 'r']) { const k = s === 'l' ? 1 : -1, far = kind === 'sit' && s === 'r' ? 1 : 0; turn(bones['thigh_' + s], a - far * .28, k * .10, k * .06); g.updateMatrixWorld(true); lower(bones['calf_' + s], b + far * .75); lower(bones['foot_' + s], c) } },
    headPos(v = new THREE.Vector3()) { return bones.head.getWorldPosition(v) },
    update(dt, t, cam) {
      const M = MOOD[mood] || {}, hot = mood === 'rage' ? 1 : mood === 'anger' ? .6 : .2; talk = Math.max(0, talk - dt)
      if ((blink -= dt) < 0) { bt = 0; blink = 1.6 + Math.random() * 4 } if (bt >= 0 && (bt += dt * 7) > 1) bt = -1
      // mouth: ease from one sound to the next, slightly ahead of the voice, the way lips really move
      const seated = SEATED.has(id); let want = REST; if (talk > 0) { lt += dt; while (li < line.length && line[li].t <= lt + .05) { const n = line[li++]; if (n.beat > .3) stress(n.beat) } want = li ? line[li - 1].k : REST } else line = []
      const heard = loudness && talk > 0 ? loudness() : null, loud = (.85 + hot * .55) * (heard === null ? 1 : .12 + 1.05 * heard); // when there is a recording, the jaw follows it
      for (let i = 0; i < 5; i++) mouth[i] += ((want[i] || 0) * (i ? 1 : loud) - mouth[i]) * Math.min(1, dt * (i === 4 ? 32 : 21)); beat = Math.max(0, beat - dt * 2.6); if ((rest0 -= dt) < 0 && beat > .45) { nodT = .22; nodK = Math.min(1, beat); rest0 = 1.1 + Math.random() * 1.3; side = Math.random() < .5 ? -1 : 1 } nodT -= dt // one nod for a phrase, not one for every word
      const sp = { open: mouth[0], stretch: mouth[1] * .55, narrow: mouth[2], smile: mouth[3], press: mouth[4] }, quiet = talk > 0 ? .55 : 1
      for (const k in w) { let v = (M[k] || 0) * (/snarl|frown|smile|press|stretch/.test(k) ? quiet : 1); if (k in sp) v = k === 'open' || k === 'narrow' ? sp[k] : Math.min(1, v + sp[k]); if (k === 'browUp') v += beat * (hot > .5 ? .1 : .45); if (k === 'browDown') v = Math.min(1, v + beat * (hot > .5 ? .35 : 0)); if (k === 'browInnerUp') v += .05 * Math.sin(t * .7 + seed); w[k] += (v - w[k]) * (k in sp && talk > 0 ? 1 : Math.min(1, dt * 4)) }
      const b = bt < 0 ? 0 : Math.sin(bt * Math.PI); for (const f of faces) for (const k in f.morphTargetDictionary) f.morphTargetInfluences[f.morphTargetDictionary[k]] = k === 'blink' ? b : k === 'squint' || k === 'wide' ? w[k] * (1 - b) * (k === 'squint' ? .62 : 1) : w[k]
      const br = Math.sin(t * (1.3 + hot * 1.5) + seed); turn(bones.spine_02, br * .008, 0, Math.sin(t * .37 + seed) * .010); turn(bones.spine_03, -br * .012 - lean.to(talk > 0 ? hot * .03 : 0, 3, dt), 0, 0); if (bones.clavicle_l) { bones.clavicle_l.position.copy(bones.clavicle_l.userData.p); bones.clavicle_r.position.copy(bones.clavicle_r.userData.p) }
      this.headPos(wp); look.copy(cam).sub(wp); g.getWorldQuaternion(q); look.applyQuaternion(q.invert()); const ty = THREE.MathUtils.clamp(Math.atan2(look.x, look.z), -.8, .8) * gaze, tp = THREE.MathUtils.clamp(-Math.atan2(look.y, Math.hypot(look.x, look.z)), -.4, .4) * gaze
      if (Math.hypot(ty - ay, tp - ap) > .07) { ay = ty; ap = tp } // the eyes follow small changes; the head only turns for a real one
      const Y = yaw.to(ay + away * .35, 3.4, dt), X = pitch.to(ap, 3.4, dt), N = nod.to(nodT > 0 ? nodK * (.07 + hot * .07) : 0, 9, dt), Z = tip.to(talk > 0 ? .035 * side : 0, 2.2, dt), J = chin.to(hot > .5 ? .05 : 0, 2.5, dt)
      if ((awayT -= dt) < 0) { away = away || talk > 0 && hot > .5 ? 0 : (Math.random() < .5 ? -1 : 1) * (.10 + Math.random() * .16); awayT = away ? .5 + Math.random() * .8 : 2 + Math.random() * 4 } if ((sac -= dt) < 0) { sac = .25 + Math.random() * 1.5; ex = (Math.random() - .5) * .010; ey = (Math.random() - .5) * .006 } sx += (ex + away * .09 - sx) * Math.min(1, dt * 34); sy += (ey - sy) * Math.min(1, dt * 34); for (const m of eyes) m.offset.set(sx, sy)
      H?.update(dt, t, talk > 0, mood)
      if (item) { (bones.middle_01_r || bones.hand_r).getWorldPosition(hp); (bones.index_02_r || bones.hand_r).getWorldPosition(mp); hp.lerp(mp, .5); if (HOLD[id] === 'strap') { bones.hand_l.getWorldPosition(mp); hp.lerp(mp, .5); hp.z += .05 } g.worldToLocal(hp); item.position.copy(hp); item.position.z += .012; if (/knife|arrow|letter/.test(HOLD[id])) item.rotation.set(.35, HOLD[id] === 'letter' ? .25 : .5, id === 'bulgai' ? .5 : .25); if (h0 && !/strap|cord/.test(HOLD[id])) { bones.hand_r.getWorldQuaternion(hq); g.getWorldQuaternion(q); item.quaternion.premultiply(q.invert().multiply(hq).multiply(h0)) } }
      turn(bones.neck_01, X * .4 + N * .6, Y * .4 + Math.sin(t * .23 + seed) * .012, Z * .4); g.updateMatrixWorld(true); turn(bones.head, X * .6 + N + J, Y * .6 + Math.sin(t * .29 + seed) * .016, Math.sin(t * .26 + seed) * .014 + Z)
    },
    dispose() { g.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); o.skeleton?.dispose(); for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap']) { const x = o.material[k]; if (x && !x.userData.keep) x.dispose() } o.material.dispose() }) },
  }
}
