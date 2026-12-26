// Hundreds of soldiers and horses, each kind from one mesh. Every movement was posed bone by bone in Blender and stored as moving vertices,
// and each stride is tied to the ground it covers, so a planted foot stays planted.
import * as THREE from 'three'
import { LIGHT } from './at.js'
import { moves } from './pack.js'
import { low, BUMP } from './sunlit.js'
import { steer, solids, clear } from './steer.js'
let D, H; const R = (a, b) => a + Math.random() * (b - a), PI = Math.PI, { sin, cos, min, max } = Math
async function vat(name) {
  const { m, buf, q, k } = await moves(`models/${name}`), n = m.verts * m.rows, W = 2048, Hh = Math.ceil(n / W), P = new Float32Array(W * Hh * 4), N = new Float32Array(W * Hh * 4)
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { P[i * 4 + c] = m.lo[c] + q[i * 3 + c] / 65535 * (m.hi[c] - m.lo[c]); N[i * 4 + c] = k[i * 3 + c] / 127 }
  const T = a => { if (LIGHT) a = Uint16Array.from(a, THREE.DataUtils.toHalfFloat); const t = new THREE.DataTexture(a, W, Hh, THREE.RGBAFormat, LIGHT ? THREE.HalfFloatType : THREE.FloatType); t.needsUpdate = true; return t }; return { m, P: T(P), N: T(N), index: new Uint32Array(buf, m.at_index, m.tris * 3), mat: new Float32Array(buf, m.at_mat, m.verts * 4) }
}
export async function loadCrowd() { if (!D) [D, H] = await Promise.all([vat('crowd'), vat('horse')]) }
// One instanced mesh whose instances each play their own frame. an: first frame, frames, phase, tint
class Herd {
  constructor(g, d, n, frag, mat, key) {
    const { m } = d, G = new THREE.BufferGeometry(); G.setIndex(new THREE.BufferAttribute(d.index, 1)); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(m.verts * 3), 3)); G.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(m.verts * 3).fill(.577), 3)); const id = new Float32Array(m.verts); for (let i = 0; i < m.verts; i++) id[i] = i; G.setAttribute('vid', new THREE.BufferAttribute(id, 1)); G.setAttribute('vm', new THREE.BufferAttribute(d.mat, 4)); const rest = new Float32Array(m.verts * 3), r0 = (m.stand || m.idle).start * m.verts, px = d.P.image.data; for (let i = 0; i < m.verts; i++) for (let c = 0; c < 3; c++) rest[i * 3 + c] = px[(r0 + i) * 4 + c]; G.setAttribute('rest', new THREE.BufferAttribute(rest, 3)); this.an = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.an.setUsage(THREE.DynamicDrawUsage); G.setAttribute('an', this.an); this.bn = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.bn.setUsage(THREE.DynamicDrawUsage); G.setAttribute('bn', this.bn); this.a = this.an.array
    const vs = `attribute float vid; attribute vec4 vm, an, bn; attribute vec3 rest; varying vec3 vR; varying vec4 vM; varying float tint; uniform highp sampler2D vP, vN; vec3 at(highp sampler2D t, float f){ int i=int(f*${m.verts}.+vid+.5); return texelFetch(t, ivec2(i%2048, i/2048), 0).xyz; } vec3 clip(highp sampler2D t, vec3 q){ float f=q.z*q.y, a=floor(f), b=mod(a+1., q.y); return mix(at(t, q.x+a), at(t, q.x+b), f-a); } vec3 now(highp sampler2D t){ vec3 v=clip(t, an.xyz); return bn.w>.002 ? mix(v, clip(t, bn.xyz), bn.w) : v; }\nvoid main() {`
    const patch = s => { s.uniforms.vP = { value: d.P }; s.uniforms.vN = { value: d.N }; s.vertexShader = s.vertexShader.replace('void main() {', vs).replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(now(vN));').replace('#include <begin_vertex>', 'vec3 transformed = now(vP); vM = vm; if (vm.a > 1.5) { vM.a -= 2.; if (an.w >= 4.) transformed = vec3(0.); } vR = rest; tint = an.w;') }
    mat.onBeforeCompile = s => { patch(s); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec4 vM; varying vec3 vR; varying float tint; float hs(vec3 p){ return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55); } float ns(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }\nvoid main() {'); s.fragmentShader = s.fragmentShader.replace('void main() {', BUMP + ' float bH = 0.;\nvoid main() {').replace('#include <normal_fragment_maps>', 'normal = tilt(-vViewPosition, normal, bH, gl_FrontFacing ? 1. : -1.);'); low(s, { fuzz: key === 'horse' ? .8 : .55, tone: '#30251a' }); frag(s) }; const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); dm.onBeforeCompile = patch; mat.customProgramCacheKey = () => 'herd' + key; dm.customProgramCacheKey = () => 'herdd' + d.m.verts // the shader's text holds numbers of its own, so it cannot be shared
    this.mesh = new THREE.InstancedMesh(G, mat, n); this.mesh.customDepthMaterial = dm; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; g.add(this.mesh); this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ'; this.m = m
  }
  put(i, clip, p, tint) { const c = this.m[clip], j = i * 4; this.o.updateMatrix(); this.mesh.setMatrixAt(i, this.o.matrix); this.a[j] = c.start; this.a[j + 1] = c.frames; this.a[j + 2] = p; this.a[j + 3] = tint }
  // Melt one movement into the next: the old pose fades out while the new one starts.
  blend(i, clip, p, w) { const c = this.m[clip], b = this.bn.array, j = i * 4; b[j] = c.start; b[j + 1] = c.frames; b[j + 2] = p; b[j + 3] = w * w * (3 - 2 * w) }
  done() { this.mesh.instanceMatrix.needsUpdate = true; this.an.needsUpdate = this.bn.needsUpdate = true }
}
// Two armies can stand on one field. Theirs wear other cloth and other plate (tint above 2); a tint above 4 is a prisoner, in plain cloth and without armour.
const ss = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x) }
const FOE = { jin: ['#5a2018', '#54555a'], shah: ['#3f5560', '#8a7448'], tribe: ['#4d5238', '#4a3a26'] }
const soldiers = (g, n, foe) => { const [cloth, plate] = FOE[foe] || FOE.tribe, v3 = c => { const k = new THREE.Color(c); return `vec3(${k.r.toFixed(3)},${k.g.toFixed(3)},${k.b.toFixed(3)})` }
  return new Herd(g, D, n, s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `float side=floor(tint*.5+.01), tn=tint-side*2.; float lac = step(.98, tn)*(1.-step(.5,side)); vec3 arm = mix(vec3(.30,.31,.33) * (.6 + .6 * tn), vec3(.085,.030,.018) * tn, lac); arm=mix(arm, ${v3(plate)}*(.35+.5*tn), step(.5,side)); float isArm = step(.3, vM.a) * step(.45, vM.b); vec3 cl=vM.rgb*mix(tn,1.,vM.a*.6); float lum=dot(vM.rgb,vec3(.33)); float skin=step(1.35, vM.r/max(.001,vM.g))*step(.12,vM.r); cl=mix(cl, ${v3(cloth)}*(.35+lum*7.)*tn, step(.5,side)*(1.-skin)*(1.-step(.3,vM.a))*.75); cl=mix(cl, mix(vec3(.085,.066,.046),vec3(.060,.062,.066),step(.9,tn))*(.45+min(lum,.16)*5.)*tn, step(1.5,side)*(1.-skin)); arm=mix(arm, cl, step(1.5,side)); float px=length(fwidth(vR)), nr=1.-smoothstep(.003,.016,px), md=1.-smoothstep(.012,.05,px);
      float fold=ns(vR*vec3(17.,4.5,17.)+tn*9.), grit=ns(vR*vec3(58.,52.,58.)+tn*5.), wv=ns(vR*vec3(420.,420.,420.)), wear=smoothstep(.45,.8,ns(vR*8.+tn*21.)*.6+grit*.4);
      float fine=ns(vR*vec3(150.,130.,150.)); cl*=mix(1.,(.70+.50*fold)*(.92+.10*grit+.08*fine),md); cl*=mix(1.,.80+.40*wv,nr*(1.-skin)); cl=mix(cl,vec3(.120,.090,.060)*(.8+.3*fine),(1.-skin)*clamp(smoothstep(.80,.0,vR.y)*(.48+.12*grit+.14*fine)+wear*.10,0.,.70)); // folds, weave, and the dust of the road from the hem up
      arm*=mix(1.,.66+.55*grit,md); arm=mix(arm,arm*vec3(.52,.40,.31),wear*.65*(1.-lac)); float scr=smoothstep(.80,.93,ns(vR*vec3(520.,38.,520.)))*nr; arm=mix(arm,arm*1.9+.03,scr*.7*(1.-wear)); // grime in the hollows, bright scratches on the high places
      vec2 lp=vec2(atan(vR.x,vR.z+.02)*7.,vR.y*21.); lp.x+=.5*floor(mod(lp.y,2.)); vec2 lf=fract(lp); float lam=(1.-pow(abs(lf.x-.5)*2.,2.))*.5+(1.-lf.y)*.5; arm*=mix(1.,(.62+.45*smoothstep(.0,.16,lf.y))*(.80+.25*smoothstep(.0,.10,min(lf.x,1.-lf.x)))*(.86+.3*hs(vec3(floor(lp),3.))),md*step(.72,vR.y)*step(vR.y,1.52)); lam*=step(.72,vR.y)*step(vR.y,1.52); // rows of small plates
      bH=mix(fold*.016*md+wv*.0007*nr,grit*.0014*md+scr*.0004+lam*.0050*md,isArm);
      diffuseColor.rgb = mix(cl, arm, isArm); float hard = isArm * lac;`).replace('#include <roughnessmap_fragment>', 'float mt=vM.a*(1.-step(1.5,side)); float roughnessFactor = mix(.92, mix(.22 + .30 * wear + .08 * grit, .20 + .22 * wear, hard), mt);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mt * (1. - hard) * .92;') }, new THREE.MeshStandardMaterial({ roughness: .85, side: THREE.DoubleSide }), 'man' + foe) }
const coatOf = () => Math.random() < .12 ? R(2.2, 2.9) : R(.5, 1.7)
const horses = (g, n) => new Herd(g, H, n, s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'float grey=step(2.,tint), tn=tint-grey*1.4; float body=step(.25,vM.r)*step(.12,vM.g)*step(vM.b,.09); float n1=ns(vR*vec3(9.,5.,9.)), n2=ns(vR*vec3(70.,16.,70.)), leg=smoothstep(.72,.42,vR.y); vec3 bay=mix(vec3(.026,.018,.014), vec3(.078,.034,.016), smoothstep(.55,.85,tn)); bay=mix(bay, vec3(.125,.082,.042), smoothstep(1.28,1.42,tn)); bay*=(.62+.42*n1+.34*n2)*(.85+.2*tn); bay=mix(bay, bay*1.5, smoothstep(1.10,.88,vR.y)*(1.-leg)*step(1.3,tn)); bay=mix(bay, vec3(.018,.013,.011), leg*.88); bay=mix(bay, vec3(.10,.075,.05), smoothstep(.55,.0,vR.y)*n1*.6); float cloth=step(3.,vM.r/max(.001,vM.g)); vec3 own=mix(vM.rgb, mix(vec3(.085,.020,.013),mix(vec3(.030,.042,.055),vec3(.075,.052,.028),step(.95,tn)),step(.72,tn))*1.1, cloth); body*=1.-cloth; diffuseColor.rgb=mix(own, mix(bay, vec3(.25,.24,.22)*tn*.8*(.62+.4*n1+.2*n2)*(1.-.55*leg), grey), body); float px=length(fwidth(vR)), nr=1.-smoothstep(.003,.016,px), md=1.-smoothstep(.012,.06,px), hr=ns(vR*vec3(330.,30.,190.)); diffuseColor.rgb*=mix(1.,.84+.32*hr,nr*body); bH=(n2*.0045*md+hr*.0008*nr)*body+ns(vR*vec3(300.))*.0008*nr*(1.-body);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.86, .50 + .30 * n2, body);') }, new THREE.MeshStandardMaterial({ roughness: .78, side: THREE.DoubleSide }), 'horse')
// where a rider's seat meets the saddle, above the horse's feet
const SEAT = .50, seatBob = p => .075 * sin(2 * PI * (p - .38)) + .03

export class Crowd {
  // men: { x, z, ry, clip, v, home() } ; ground(x, z) gives the height underfoot. foe: how the other side is dressed.
  // act 'fight': holds a spot and trades blows; dies after `life` seconds, lies there, and another man runs up from `from`.
  // act 'dead': lies where he fell. act 'kneel': on his knees, waiting.
  constructor(g, men, ground = () => 0, foe) {
    this.men = men; this.ground = ground; this.solid = solids(g); (g.userData.movers ||= []).push(this); this.h = soldiers(g, men.length, foe); this.mesh = this.h.mesh
    men.forEach(q => { q.p = Math.random(); q.s = q.s || R(.95, 1.06); q.tint = R(.55, 1.25) + (q.cap ? 4 : q.foe ? 2 : 0); q.down = 0; q.rate = R(.92, 1.08); q.bow = R(-.06, .16); q.roll = R(-.025, .025); q.tilt = R(-.03, .05); q.step = R(.94, 1.07); q.wide = R(.93, 1.10); if (q.act === 'dead') this.lay(q); if (q.act === 'fight') { q.p = q.duel ? .5 : 0; q.ax = q.x; q.az = q.z; q.ary = q.ry; q.life = R(3, 26); q.clip = 'fight' } else if (!q.v && (q.clip === 'idle' || q.act === 'kneel') && !q.e) this.solid.push({ x: q.x, z: q.z, r: .28, q }) }); this.update(0, 0)
  }
  lay(q) { const k = Math.random(); q.act = 'dead'; q.pose = k < .62 ? ['fall', R(.90, .968), 0, 0, 0] : ['fall', R(.94, .968), 0, PI + R(-.12, .12), .31 * q.s]; q.p = q.pose[1]; q.sprawl = R(-.03, .03) }
  // men close to a blast are thrown, lie still, and are replaced from the rear
  shock(x, z, s) { for (const q of this.men) { if (q.down || q.act === 'dead' || q.act === 'kneel' || !(q.v || q.act)) continue; const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz); if (d < 2.4 * s) { q.down = .001; q.fx = dx / (d + .1); q.fz = dz / (d + .1); q.pw = (2.4 * s - d) * 1.3 + 1; q.fall = Math.atan2(-q.fx, -q.fz) } else if (d < 5 * s) q.duck = 1 } }
  update(t, dt) {
    if (dt && !this.open) { this.open = 1; for (const q of this.men) if (q.act === 'fight' && !q.duel) clear(q.mate ? [q, q.mate] : [q], this.solid) }
    const h = this.h, m = h.m, o = h.o; this.men.forEach((q, i) => {
      let go = 0;       o.rotation.set(0, q.ry, 0); let y = 0, clip = q.clip, key = '', p
      if (q.down) { q.down += dt; const f = min(1, q.down / .75); if (f < 1) { q.x += q.fx * q.pw * dt * 2.2; q.z += q.fz * q.pw * dt * 2.2 } y = .9 * q.pw * f * (1 - f) + .14 * f; o.rotation.y = q.fall; o.rotation.x = -PI / 2 * (1 - (1 - f) ** 2); p = q.p; if (q.down > 9) { q.down = 0; if (q.act) this.back(q); else q.home?.(q) } }
      else if (q.act === 'dead') { const s = q.pose; clip = s[0]; p = s[1]; o.rotation.x = s[2] + q.sprawl; o.rotation.z = s[3]; y = s[4] }
      else if (q.act === 'fight') {
        const dx = q.ax - q.x, dz = q.az - q.z, d = Math.hypot(dx, dz)
        if (q.fell) { q.fell += dt; clip = 'fall'; const T = q.slow; p = min(.968, q.fell / T); o.rotation.y = q.ry + q.spin * ss(q.fell / T); if (q.fell > q.lie) this.back(q) }
        else if (d > .15) { clip = 'run'; const v = q.rv, w = Math.atan2(dx, dz); q.p = (q.p + v * dt / (m.run.stride * q.s)) % 1; p = q.p; q.x += dx / d * min(d, v * dt); q.z += dz / d * min(d, v * dt); q.ry += ((w - q.ry + 3 * PI) % (2 * PI) - PI) * min(1, dt * 6); go = 1; steer(q, this.solid, w, .4, dt, min(1, d / 2)); o.rotation.y = q.ry + q.dw; if (d < .3) { q.x = q.ax; q.z = q.az; q.ry = q.ary } }
        else {
          // Both men follow one clock, half a turn apart, so a thrust always meets a parry. A man with nobody in front of him stands ready.
          const b = q.mate, there = !b || !b.fell && !b.down && Math.hypot(b.ax - b.x, b.az - b.z) <= .15, was = q.p; if (there && !q.alone) q.p = b && q.duel ? (b.p + .5) % 1 : (q.p + dt * q.rate / 2.9) % 1; else { q.alone = (q.alone || 0) + dt; q.p = .035 + .03 * sin(t * 1.5 + i); if (there && (b.alone || 0) > .6 && q.alone > .6) { q.alone = b.alone = 0; q.p = q.duel ? .5 : 0; b.p = q.duel ? 0 : .5; q.key = b.key = '' } } p = q.p; const hit = was < .755 && q.p >= .755 && q.p < .9; key = q.alone ? 'ready' : 'fight'
           q.ry += ((q.ary - q.ry + 3 * PI) % (2 * PI) - PI) * min(1, dt * 8); o.rotation.y = q.ry + sin(t * .4 + i) * .05; q.life -= dt; if (q.life < 0 && (hit || !b)) { q.fell = .001; q.lie = R(9, 22); q.slow = R(1.35, 1.75); q.spin = R(-.9, .9); q.alone = 0 } }
      }
      else if (q.act === 'kneel') { clip = 'kneel'; q.p = (q.p + dt * q.rate / 3.4) % 1; p = q.p; o.rotation.x = q.bow; o.rotation.y = q.ry + .05 * sin(t * .5 + i * 2) }
      else if (q.v) { q.duck = max(0, (q.duck || 0) - dt * .7); const v = q.v * (1 - .45 * q.duck); q.p = (q.p + v * dt / (m[clip].stride * q.s)) % 1; p = q.p; const w = q.ry + (q.weave ? sin(t * .5 + i) * .12 : 0); q.x += sin(w) * v * dt; q.z += cos(w) * v * dt; o.rotation.y = w; o.rotation.x = q.duck * .28 + q.tilt; o.rotation.z = q.roll; o.rotation.y += .03 * sin(t * .4 + i * 1.7); go = 1; steer(q, this.solid, q.ry, .4, dt); o.rotation.y += q.dw; if (q.out?.(q)) q.home(q) } else { q.p = (q.p + dt * q.rate / 5.5) % 1; p = q.p }
      if (!go && q.dx) { if (q.act === 'fight' && !q.fell) { const f = Math.exp(-dt * 6); q.dx *= f; q.dz *= f } } const X = q.x + (q.dx || 0), Z = q.z + (q.dz || 0); o.position.set(X, this.ground(X, Z) + y + (q.y || 0), Z); o.scale.set(q.s * q.wide, q.s, q.s); key ||= clip; if (q.key !== key) { q.mx = q.key && dt ? 1 : 0; q.oc = q.lc || clip; q.op = q.lp || 0; q.key = key } q.lc = clip; q.lp = p; q.mx = max(0, (q.mx || 0) - dt / (clip === 'fall' ? .16 : .32)); h.blend(i, q.oc, q.op, q.mx)
      h.put(i, clip, p, q.tint)
    }); h.done()
  }
  back(q) { q.fell = 0; q.key = ''; q.alone = .01; q.life = R(6, 30); q.dx = q.dz = 0; q.px = undefined; q.x = q.ax + R(-3, 3); q.z = q.az + (q.foe ? -1 : 1) * R(9, 15); q.rv = R(3, 4.2); q.ry = q.ary }
}
// Horses, with or without a man on them. { x, z, ry, v, gait: gallop | walk | stand, empty, turn, out, home }
export class Cavalry {
  constructor(g, L, ground = () => 0, foe) {
    this.L = L; this.ground = ground; this.solid = solids(g); (g.userData.movers ||= []).push(this); this.h = horses(g, L.length); L.forEach(q => { if (q.gait === 'stand') this.solid.push({ x: q.x, z: q.z, r: .75, q }); q.p = Math.random(); q.s = q.s || R(.94, 1.05); q.coat ??= coatOf(); q.gait ||= 'gallop'; q.tint = R(.55, 1.25) + (q.foe ? 2 : 0) }); this.men = L.filter(q => !q.empty); this.r = this.men.length ? soldiers(g, this.men.length, foe) : null; this.update(0, 0)
  }
  update(t, dt) {
    const h = this.h, o = h.o; let k = 0; this.L.forEach((q, i) => {
      const c = h.m[q.gait], v = q.gait === 'stand' ? 0 : q.v; if (v) { q.p = (q.p + v * dt / (c.stride * q.s)) % 1; if (q.turn) q.ry += q.turn * dt; const w = q.ry + (q.weave ?? .05) * sin(t * .6 + i); q.x += sin(w) * v * dt; q.z += cos(w) * v * dt; if (!q.free) steer(q, this.solid, q.ry, .85, dt); if (q.out?.(q)) q.home(q) }
      const X = q.x + (q.dx || 0), Z = q.z + (q.dz || 0), ry = q.ry + (q.dw || 0), y = this.ground(X, Z) + (q.y || 0), a = .7, sl = v ? Math.atan2(this.ground(X + sin(ry) * a, Z + cos(ry) * a) - this.ground(X - sin(ry) * a, Z - cos(ry) * a), 2 * a) : 0
      o.scale.setScalar(q.s); if (q.act === 'dead') { o.rotation.set(0, q.ry, PI / 2 * (i % 2 ? 1 : -1)); o.position.set(q.x, y + .22, q.z); h.put(i, 'gallop', (i * .37) % 1, q.coat); if (!q.empty) { o.scale.setScalar(.001); this.r.o.copy(o); this.r.put(k++, 'ride', 0, 0) } return }
      o.rotation.set(-sl, ry, q.turn ? -q.turn * .25 : 0); o.position.set(X, y, Z); h.put(i, q.gait, v ? q.p : 0, q.coat)
      if (!q.empty) { const r = this.r.o, g = q.gait === 'gallop'; r.scale.setScalar(q.s); r.rotation.copy(o.rotation); if (g) r.rotation.x += .10 + .06 * sin(2 * PI * (q.p - .1)); r.position.set(X, y + SEAT * q.s + (g ? seatBob(q.p) * q.s : v ? .018 * sin(4 * PI * q.p) : 0), Z); this.r.put(k++, 'ride', g ? q.p : v ? (q.p * 2) % 1 : (t * .2 + i * .3) % 1, q.tint) }
    }); h.done(); this.r?.done()
  }
}
