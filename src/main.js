import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import * as C from './core.js'
import * as A from './audio.js'
import * as L from './loading.js'
import { map, art } from './map.js'
import { SCENES, PEOPLE, LEVELS, ledger } from './story.js'
import { FILMS } from './films.js'
import { voiceKey, spoken } from './voicekey.js'
import { person } from './people.js'
import { build, FILMSETS, FLY } from './world.js'

const $ = s => document.querySelector(s), ui = $('#ui'), qs = new URLSearchParams(location.search), FAST = qs.has('fast'), still = matchMedia('(prefers-reduced-motion: reduce)').matches
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), wait = ms => new Promise(r => setTimeout(r, FAST ? ms / 20 : ms))
const V = (x, y, z) => new THREE.Vector3(x, y, z), store = { get: k => { try { return JSON.parse(localStorage.getItem('uman.' + k)) } catch { return null } }, set: (k, v) => { try { v === null ? localStorage.removeItem('uman.' + k) : localStorage.setItem('uman.' + k, JSON.stringify(v)) } catch {} } }

// ---------- picture
const gl = new THREE.WebGLRenderer({ canvas: $('#gl'), powerPreference: 'high-performance' }); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.AgXToneMapping; gl.toneMappingExposure = 1.5
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .08, 400), comp = new EffectComposer(gl, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }))
// The scene is drawn once, smoothed, and keeps its distances; everything after it is flat work on that picture.
const depth = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); depth.depthTexture = new THREE.DepthTexture(4, 4)
const ao = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tD: { value: null }, n: { value: .08 }, r: { value: 400 }, th: { value: new THREE.Vector2(1, 1) } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse,tD; uniform float n,r; uniform vec2 th;
vec3 P(vec2 p){ float d=texture2D(tD,p).x,z=n*r/(r-d*(r-n)); return vec3((p*2.-1.)*th*z,-z); } float h(vec2 p){ return fract(52.98*fract(dot(p,vec2(.0671,.00583)))); }
void main(){ vec3 c=texture2D(tDiffuse,u).rgb,p=P(u); if(-p.z>60.){ gl_FragColor=vec4(c,1.); return; } vec3 N=normalize(cross(dFdx(p),dFdy(p))); float o=0.,a0=h(gl_FragCoord.xy)*6.283; for(int i=0;i<20;i++){ float q=(float(i)+.5)/20.,a=a0+float(i)*2.39996; float R=mix(.035,.24,step(.5,fract(float(i)*.5+.25))); vec2 s=u+vec2(cos(a),sin(a))*sqrt(q)*R/(th*2.*-p.z); vec3 v=P(s)-p; float l=length(v); o+=max(0.,dot(N,v)/(l+1e-4)-.12)*smoothstep(R*1.8,R*.4,l); }
 o=clamp(1.-o/20.*2.3,0.,1.); float l=dot(c,vec3(.33)); c*=mix(vec3(o*1.02,o*.97,o*.95)+vec3(.06,.015,0.)*(1.-o),vec3(1.),smoothstep(1.2,3.,l)); gl_FragColor=vec4(c,1.); }` })
const dof = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tD: { value: depth.depthTexture }, f: { value: 1.6 }, k: { value: 1 }, px: { value: new THREE.Vector2() }, n: { value: .08 }, r: { value: 400 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse,tD; uniform float f,k,n,r; uniform vec2 px;
float z(vec2 p){ float d=texture2D(tD,p).x; return n*r/(r-d*(r-n)); } float coc(float d){ return clamp(abs(1.-f/d)*k-.05,0.,1.)*(d<f?.55:1.); }
void main(){ float d=z(u),c=coc(d); vec3 s=texture2D(tDiffuse,u).rgb; float w=1.; float R=11.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583)))); for(int i=1;i<49;i++){ float q=float(i)-j,a=q*2.39996+j*6.283,l=sqrt(q/48.)*R; vec2 p=u+vec2(cos(a),sin(a))*l*px; float e=z(p),b=coc(e); float m=e<d-.12?b:min(b,c); m=smoothstep(l-1.5,l+1.5,m*R); vec3 g=min(texture2D(tDiffuse,p).rgb,vec3(9.)); s+=g*m; w+=m; } gl_FragColor=vec4(s/w,1.); }` })
comp.addPass(ao); comp.addPass(dof); ao.textureID = 'scene'; ao.uniforms.tDiffuse.value = depth.texture; ao.uniforms.tD.value = depth.depthTexture; dof.uniforms.tD.value = depth.depthTexture // ShaderPass clones its uniforms, and a cloned depth texture is never drawn to
// the lens blur is sampled sparsely; a second small pass, only where it is already blurred, melts the grain
const melt = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tD: { value: null }, f: { value: 1.6 }, k: { value: 1 }, px: { value: new THREE.Vector2() }, n: { value: .08 }, r: { value: 400 } }, vertexShader: dof.material.vertexShader, fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse,tD; uniform float f,k,n,r; uniform vec2 px; float z(vec2 p){ float d=texture2D(tD,p).x; return n*r/(r-d*(r-n)); } float coc(float d){ return clamp(abs(1.-f/d)*k-.05,0.,1.)*(d<f?.55:1.); }
void main(){ float d=z(u),c=coc(d); vec3 s=texture2D(tDiffuse,u).rgb; if(c>.12){ float w=1.; for(int i=0;i<16;i++){ float a=float(i)*2.39996,l=sqrt((float(i)+.7)/16.)*3.6*c; vec2 p=u+vec2(cos(a),sin(a))*l*px; float m=step(.12,coc(z(p))); s+=texture2D(tDiffuse,p).rgb*m; w+=m; } s/=w; } gl_FragColor=vec4(s,1.); }` }); comp.addPass(melt); melt.uniforms.tD.value = depth.depthTexture
// The air itself: dust that glows towards the sun, and shafts where something stands in front of it.
const air = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tD: { value: null }, n: { value: .08 }, r: { value: 400 }, th: { value: new THREE.Vector2(1, 1) }, sun: { value: new THREE.Vector3(0, 0, 1) }, col: { value: new THREE.Color() }, k: { value: 0 }, sh: { value: 1 }, sky: { value: new THREE.Vector3(1, 1, 1) } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse,tD; uniform float n,r,k,sh; uniform vec2 th; uniform vec3 sun,col,sky; float z(vec2 p){ float d=texture2D(tD,p).x; return n*r/(r-d*(r-n)); }
void main(){ vec3 c=texture2D(tDiffuse,u).rgb; float d=z(u); vec3 v=normalize(vec3((u*2.-1.)*th,-1.)); if(d>380.) c*=sky*mix(vec3(1.),mix(vec3(.46,.60,.82),vec3(.98,.92,.84),smoothstep(-.15,1.,dot(v,sun))),step(.9,sh)); float a=max(0.,dot(v,sun)), dust=1.-exp(-min(d,70.)*.015), f=(pow(a,5.)*.42+pow(a,24.)*.45+.05)*dust;
  if(sun.z<-.08&&sh>0.){ vec2 s=(sun.xy/-sun.z/th)*.5+.5, st=(s-u)/22.; float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583)))), o=0.,w=0.; vec2 p=u+st*j; for(int i=0;i<22;i++){ float g=1.-float(i)/22.; if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.) o+=smoothstep(40.,120.,z(p))*g; else o+=g*.6; w+=g; p+=st; } o/=w; f=mix(f,f*o*1.9,sh)+pow(a,7.)*o*o*.20*sh*smoothstep(-.08,-.4,sun.z); }
  gl_FragColor=vec4(mix(c,col,clamp(f*k,0.,.62)),1.); }` }); comp.addPass(air); air.uniforms.tD.value = depth.depthTexture
const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .20, .85, .95); bloom.highPassUniforms.smoothWidth.value = 1.6; comp.addPass(bloom); // the glow fades in; a hard limit drew an edge across bright skies
 comp.addPass(new OutputPass())
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, heat: { value: 0 }, dead: { value: 0 }, danger: { value: 0 }, pulse: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform float t,heat,dead,danger,pulse; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2))+t)*43758.5);}
void main(){ vec2 q=u-.5; float v=dot(q,q); float ca=.0012+heat*.0016; vec3 c=vec3(texture2D(tDiffuse,u-q*ca).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u+q*ca).b); vec2 e=1./vec2(textureSize(tDiffuse,0)); vec3 nb=texture2D(tDiffuse,u+vec2(e.x,0.)).rgb+texture2D(tDiffuse,u-vec2(e.x,0.)).rgb+texture2D(tDiffuse,u+vec2(0.,e.y)).rgb+texture2D(tDiffuse,u-vec2(0.,e.y)).rgb; vec3 sh=c-nb*.25; c=max(vec3(0.),c+clamp(sh*.5,-.035,.035)); float l=dot(c,vec3(.3,.59,.11)); c=mix(c,c*c*(3.-2.*c),.42); l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,mix(1.02,1.40,smoothstep(.03,.30,l))); float mx=max(c.r,max(c.g,c.b)), mn=min(c.r,min(c.g,c.b)), sat=(mx-mn)/(mx+.001); c=mix(c,mix(vec3(l),c,.70),smoothstep(.55,.95,sat)*smoothstep(.25,.8,mx)); c+=vec3(.008,.012,.018)*(1.-smoothstep(0.,.25,l)); c*=mix(vec3(.96,1.,1.05),vec3(1.03,1.,.95),smoothstep(.1,.7,l)); c*=1.-v*(.72+heat*.7); c=mix(c,vec3(l*1.0,l*.32,l*.26),dead*.8); { float k=danger*(.62+.38*pulse), e=smoothstep(.62-.42*k,1.02-.30*k,length(q*vec2(1.25,1.45))+.05*sin(atan(q.y,q.x)*5.+t*.8)); c=mix(c,vec3(l*1.05+.02,l*.42,l*.36),k*.38); c=mix(c,vec3(.36,.012,.006)*(.35+l*1.3),e*min(1.,k*1.15)); } c+=(h(gl_FragCoord.xy)-.5)*.028; gl_FragColor=vec4(c,1.); }` }); comp.addPass(grade)
const paint = () => { gl.setRenderTarget(depth); gl.clear(); gl.render(scene, cam); gl.setRenderTarget(null); comp.render() }
let scaleQ = Math.min(devicePixelRatio, 2)
function size() { const w = innerWidth, h = innerHeight; gl.setPixelRatio(scaleQ); gl.setSize(w, h, false); comp.setPixelRatio(scaleQ); comp.setSize(w, h); depth.setSize(w * scaleQ, h * scaleQ); dof.uniforms.px.value.set(1.5 / w, 1.5 / h); melt.uniforms.px.value.copy(dof.uniforms.px.value); cam.aspect = w / h; cam.updateProjectionMatrix() } addEventListener('resize', size); size()

// ---------- stage
const jump = qs.get('scene'); let set = null, cast = [], st = null, t = 0, last = performance.now(), shake = 0, heat = 0, dead = 0, fear = 0, jolt = 0, danger = 0, pulse = 0, shot = null, hots = [], frame = 0, slow = 0
const fill = new THREE.PointLight('#ffe9d2', 0, 5, 1.6); scene.add(fill) // the small light a cinematographer keeps beside the lens: it puts life in the eyes
const eye = V(0, 1.6, 1.7), aim = V(0, 1.6, 0), head = V(0, 0, 0), tmp = V(0, 0, 0)
// Shots are offsets from the face being filmed: position, look-at, lens.
const SHOTS = { pov: [[.10, .02, 1.62], [.10, -.10, 0], 30], close: [[-.22, .0, 1.05], [.05, -.03, 0], 27], low: [[.34, -.42, 1.25], [.06, .0, 0], 30], side: [[.92, .04, .98], [-.04, -.05, .0], 28], wide: [[-.85, .22, 3.0], [.15, -.30, 0], 34], look: [[.0, .06, 2.25], [0, -.30, 0], 38], talk: [[-.10, .0, 1.72], [.27, -.09, 0], 30] }
function cut(name, who = 0, drift = 1) { const [p, a, f] = SHOTS[name]; const portrait = innerWidth < innerHeight; shot = { name, p: V(...p), a: V(...(portrait ? [0, name === 'talk' ? .02 : a[1] + .06, 0] : a)), f: portrait ? f * 1.35 : f, who, t: 0, drift, x: Math.random() < .5 ? 1 : -1 } }
let fly = null; const ez = x => x * x * (3 - 2 * x), mix3 = (v, a, b, f) => v.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f)
function film(dt) {
  if (fly && !set) return // between two flights the screen is black
  if (fly) { fly.t += dt; const f = still ? .5 : ez(Math.min(1, fly.t / fly.T)) * .8 + Math.min(1, fly.t / fly.T) * .2; mix3(eye, fly.p0, fly.p1, f); mix3(aim, fly.l0, fly.l1, f); shake = Math.max(0, shake - dt * 1.4); const s = still ? 0 : shake * shake * .05 + .012; eye.x += Math.sin(t * 1.3) * s; eye.y = Math.max(eye.y, set.height(eye.x, eye.z) + 1.1) + Math.sin(t * 1.9) * s; cam.position.copy(eye); cam.lookAt(aim); fill.intensity = 0; if (Math.abs(cam.fov - fly.f) > .01) { cam.fov = fly.f; cam.updateProjectionMatrix() } const th = Math.tan(cam.fov * Math.PI / 360); ao.uniforms.th.value.set(th * cam.aspect, th); set.follow?.(eye, aim); dof.uniforms.f.value = melt.uniforms.f.value = eye.distanceTo(aim); dof.uniforms.k.value = melt.uniforms.k.value = .12; return }
  if (!shot || !cast.length) return; shot.t += dt; const p = cast[Math.min(shot.who, cast.length - 1)]; p.headPos(tmp); tmp.y += .09; if (!shot.h) shot.h = tmp.clone(); shot.h.lerp(tmp, Math.min(1, dt * 2)); const q = p.g.rotation.y, d = still ? 0 : shot.drift * Math.min(shot.t, 14)
  eye.copy(shot.p); eye.z -= d * .008; eye.x += d * .005 * shot.x; eye.applyAxisAngle(V(0, 1, 0), q).add(shot.h); aim.copy(shot.a).applyAxisAngle(V(0, 1, 0), q).add(shot.h)
  shake = Math.max(0, shake - dt * 1.4); const s = still ? 0 : shake * shake * .03 + heat * .0016, n = (a, b) => Math.sin(t * a) * Math.sin(t * b + 1); eye.x += n(1.1, .7) * .008 + n(31, 23) * s; eye.y += n(.9, .53) * .007 + n(37, 19) * s; cam.position.copy(eye); cam.lookAt(aim); fill.position.set(.28, .34, .1).applyQuaternion(cam.quaternion).add(eye); fill.intensity = (set?.fill ?? .55) * eye.distanceToSquared(tmp) ** .5; cam.rotation.z += n(27, 17) * s * .6
  if (Math.abs(cam.fov - shot.f) > .01) { cam.fov = shot.f; cam.updateProjectionMatrix() } const th = Math.tan(cam.fov * Math.PI / 360); ao.uniforms.th.value.set(th * cam.aspect, th); dof.uniforms.f.value = eye.distanceTo(tmp) - .05; dof.uniforms.k.value = shot.name === 'look' ? .55 : set?.war ? .30 : 1.0; melt.uniforms.f.value = dof.uniforms.f.value; melt.uniforms.k.value = dof.uniforms.k.value
}
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; const want = st ? st.p.a / 100 : 0; heat += (want - heat) * Math.min(1, dt * 1.5); 
  // Fear follows the conversation: how angry they are, how many mistakes you have made, and what the last answer did.
  fear += ((st && set && cast.length && !dead && $('#bars').classList.contains('on') ? Math.min(1, Math.max(0, (st.p.a - 30) / 62) ** 1.25 * .8 + st.strikes * .34) : 0) - fear) * Math.min(1, dt * 1.6); jolt *= Math.exp(-dt * .45); const k = Math.max(0, Math.min(1, fear + jolt)); if (A.heart(dead ? 0 : k)) pulse = 1; pulse *= Math.exp(-dt * 5.5); danger += ((dead ? 1.25 : Math.max(0, k - .34) / .66) - danger) * Math.min(1, dt * (dead ? 5 : 2.2)); grade.uniforms.danger.value = danger; grade.uniforms.pulse.value = still ? .5 : pulse
  cast.forEach(p => p.update(dt, t, eye)); film(dt); set?.update(t, dt, eye); grade.uniforms.t.value = t % 10; grade.uniforms.heat.value = Math.max(0, heat - .35); grade.uniforms.dead.value += (dead - grade.uniforms.dead.value) * Math.min(1, dt * 2)
  if (set) { const a = air.uniforms, L = set.air; a.th.value.copy(ao.uniforms.th.value); a.col.value.copy(L.col); a.k.value = L.k; a.sky.value.fromArray(L.sky); a.sh.value = L.shafts; a.sun.value.copy(L.dir).transformDirection(cam.matrixWorldInverse); paint() } else { gl.setClearColor(0); gl.clear() }
  for (const h of hots) { h.o(tmp).project(cam); h.el.style.left = Math.max(4, Math.min(96, (tmp.x + 1) * 50)) + '%'; if (innerWidth < innerHeight) h.el.classList.toggle('flip', tmp.x > .1); h.el.style.top = Math.max(12, Math.min(84, (1 - tmp.y) * 50)) + '%' }
  // keep it smooth: if frames run long for a while, render fewer pixels
  if (document.visibilityState === 'visible' && set && now - (loop.p || now) < 150 && ++frame > 60) { slow = slow * .97 + (now - (loop.p || now)) * .03; if (slow > 27 && scaleQ > .8) { scaleQ -= .15; slow = 16; frame = 0; size() } } loop.p = now
} requestAnimationFrame(loop)

// ---------- helpers
const html = s => { ui.innerHTML = s; return ui.firstElementChild }, black = on => { $('#black').classList.toggle('on', on); return wait(on ? 850 : 200) }
const press = sel => new Promise(r => { const b = $(sel); b.focus({ preventScroll: true }); b.onclick = () => { A.start(); r(b) } })
const BY = `<p class="small by">Created by Prateek: <a href="https://x.com/Darziniserves" target="_blank" rel="noopener">@Darziniserves on X</a> and <a href="https://www.linkedin.com/in/prateekchachra" target="_blank" rel="noopener">LinkedIn</a></p>`
const NAME = id => PEOPLE[id]?.name || id[0].toUpperCase() + id.slice(1)
let quick = null; const pause = ms => new Promise(r => { const k = setTimeout(done, FAST ? ms / 20 : ms); function done() { clearTimeout(k); quick = null; r() } quick = done })
addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && quick && !$('.cue') && !e.target.closest?.('button:not(#skip)')) { e.preventDefault(); quick() } })
// Every button answers the hand: a brush when you pass over it, wood when you press it.
addEventListener('pointerover', e => { const b = e.target.closest?.('button:not(#skip):not(#enter), a, .lesson'); if (b && e.pointerType === 'mouse' && !b.contains(e.relatedTarget)) A.hover() })
addEventListener('click', e => { const b = e.target.closest?.('button:not(#skip)'); if (!b) return; A.start(); if (b.classList.contains('hot')) A.clue(); else if (b.dataset.page !== undefined) A.page(); else A.pick(); const r = document.createElement('i'); r.className = 'tap'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; if (e.clientX || e.clientY) { document.body.append(r); setTimeout(() => r.remove(), 500) } }, true)
const FIRST = i => i === 0 || SCENES[i].lv !== SCENES[i - 1].lv, isTrial = () => !!C.scene(st).trial
async function clearStage() { fly = null; set?.dispose(); cast.forEach(p => { scene.remove(p.g); p.dispose() }); cast = []; hots = []; set = null }
async function stage(i, first) {
  await black(true); await clearStage(); const sc = SCENES[i]
  const ids = sc.who === 'princes' ? ['chagatai', 'ogedei'] : [sc.who]; const [w, ...ps] = await L.during(Promise.all([build(sc.set, scene, k => { shake = Math.max(shake, k) }), ...ids.map(id => person(PEOPLE[id].model || id))]).then(async r => { r.slice(1).forEach(p => scene.add(p.g)); await gl.compileAsync?.(scene, cam); return r }), first)
  ps.forEach((p, k) => { p.g.rotation.order = 'YXZ'; if (ids.length > 1) { p.g.position.set(k ? 1.15 : -1.15, 0, -.35); p.g.rotation.y = k ? -.5 : .5 } if (w.seat) p.g.position.y = -.50; if (w.pose) { p.g.position.y = w.pose.y || 0; p.g.rotation.x = w.pose.lean || 0; if (w.pose.as) p.pose(w.pose.as) } p.id = ids[k]; p.mood = 'calm' }); cast = ps; set = w
}
// One line, aloud. Resolves when it has been said, or when the player moves it along. Without a recording it stays up as long as it takes to read.
async function speak(who, text, { pan = 0, off = 0, mouth } = {}) {
  const key = voiceKey(who, text), read = 900 + text.length * 46; const v = FAST || !A.running() ? null : await A.say(key, { pan, off }); const d = v ? v.dur * 1000 + 320 : read; mouth?.(v ? v.dur : d / 1000 - .5, v?.level); await pause(d); A.hush()
}
async function subtitle(text, me) { // NPC lines may hold several speakers, one per line
  for (const part of text.split('\n')) {
    const m = part.match(/^([A-Z]+): (.*)$/s), who = m ? m[1].toLowerCase() : cast[0].id, line = m ? m[2] : part, at = cast.findIndex(p => p.id === who), k = Math.max(0, at), off = !me && at < 0
    let box = $('#sub'); if (!box) { ui.insertAdjacentHTML('beforeend', '<button id="skip" aria-label="Continue"></button><div id="sub"></div>'); box = $('#sub'); $('#skip').onclick = () => quick?.() }
    box.className = me ? 'me' : ''; box.innerHTML = `<b>${me ? 'You' : NAME(who)}</b>${esc(line)}`
    if (!me) { cast.forEach((p, j) => { p.mood = off ? p.mood : j === k || st.p.a > 60 ? C.mood(st) : 'coldanger' }); const hot = st.p.a > 55; if (!C.node(st).black) cut(set.two ? (k === shot?.who ? 'close' : 'talk') : set.pose ? ['pov', 'close', 'pov', 'talk'][Math.random() * 4 | 0] : hot ? ['close', 'low', 'pov'][Math.random() * 3 | 0] : ['pov', 'side', 'close', 'talk'][Math.random() * 4 | 0], k) }
    await speak(me ? 'you' + C.scene(st).lv : who, line, { pan: me ? 0 : off ? .55 : set.two ? (k ? .4 : -.4) : .08, off, mouth: me || off ? null : (d, level) => cast[k].say(d, line, level) })
  }
}
const clearSub = () => { $('#sub')?.remove(); $('#skip')?.remove() }
// Fetch what may be said next, so nobody pauses for breath on a slow line.
function prepare() { const n = C.node(st), sc = C.scene(st); for (const c of n.choices || []) { A.ready(voiceKey('you' + sc.lv, c.t)); const to = sc.nodes[c.to]; for (const l of C.lines(to?.say || '')) for (const part of l.split('\n')) { const m = part.match(/^([A-Z]+): (.*)$/s); A.ready(voiceKey(m ? m[1].toLowerCase() : sc.who === 'princes' ? 'chagatai' : sc.who, m ? m[2] : part)) } } }

// ---------- the history between the battles
const seenFilm = k => (store.get('films') || []).includes(k)
async function play(k, { again } = {}) {
  if (FAST || (seenFilm(k) && !again)) return; const beats = FILMS[k], lv = LEVELS[k]; await black(true); await clearStage(); A.set({ wind: .14 }); let stop = null, skipAll = false, vset = null, last = 0, turn = 0
  html(`<section id="film"><canvas id="map" aria-hidden="true"></canvas>${lv ? `<div id="card"><p>Battle ${k + 1} of ${LEVELS.length}</p><h2>${lv.name}</h2><p>${lv.when[0].toUpperCase() + lv.when.slice(1)}</p></div>` : ''}<button id="skip" aria-label="Next"></button><div id="say"></div><button id="leave">Skip the history</button></section>`)
  const cv = $('#map'); $('#skip').onclick = () => quick?.(); $('#leave').onclick = () => { skipAll = true; quick?.() }; beats.forEach(b => A.ready(voiceKey('narrator', b.t))); $('#leave').focus({ preventScroll: true })
  // the first flight is put together while the map is on screen
  const place = v => build(FILMSETS[k][v - 1], scene, q => { shake = Math.max(shake, q) }).then(async w => { await gl.compileAsync?.(scene, cam); return w }); let pre = beats[1]?.v || beats.find(b => b.v)?.v, coming = null
  for (let i = 0; i < beats.length && !skipAll; i++) {
    const b = beats[i], sec = Math.max(5, A.length(voiceKey('narrator', b.t)) || b.t.length * .058)
    if (b.m) { stop?.(); await art().catch(() => {}); stop = await map(cv, b.m, sec + 1).catch(() => null); cv.style.opacity = 1; await black(false); if (i === 0) await wait(700); if (!coming && beats[i + 1]?.v) { coming = place(beats[i + 1].v); coming.v = beats[i + 1].v } }
    else if (vset && b.v === last && !vset.over) { await black(true); if (skipAll) break; const [p0, p1, l0, l1, f] = FLY[vset.id], n = ++turn; // the same field from another side
      const mx = (p, k) => [p[0] * k, p[1], p[2]], q = innerWidth < innerHeight ? 1.35 : 1; fly = n % 2 ? { p0: mx(p1, -1), p1: mx(p0, -.55), l0: mx(l1, -1), l1: mx(l0, -1), f: f * .82 * q, T: sec + 1.5, t: 0 } : { p0: mx(p0, .5), p1: mx(p1, 1.1), l0, l1, f: f * .7 * q, T: sec + 1.5, t: 0 }; await black(false) }
    else { await black(true); if (skipAll) break; last = b.v; turn = 0; if (vset) { vset.dispose(); vset = null; set = null } vset = await L.during(coming?.v === b.v ? coming : place(b.v)); coming = null; set = vset; stop?.(); stop = null; cv.style.opacity = 0; const nx = beats.slice(i + 1).find(z => z.v && z.v !== b.v); if (nx) { coming = null; pre = nx.v } const [p0, p1, l0, l1, f] = FLY[vset.id]; const q = innerWidth < innerHeight ? 1.35 : 1; fly = { p0, p1, l0, l1, f: f * q, T: sec + 1.5, t: 0 }; vset.cue?.(sec); shake = 0; await black(false) }
    $('#say').textContent = b.t; $('#say').classList.add('on'); await speak('narrator', b.t); if (!skipAll) await pause(260); $('#say')?.classList.remove('on'); if (i === 0) $('#card')?.classList.add('gone')
  }
  A.hush(); store.set('films', [...new Set([...(store.get('films') || []), k])]); await black(true); stop?.(); if (coming) { const w = await coming; w.dispose() } if (set) await clearStage(); fly = null; html('<section></section>')
}

// ---------- chapters
const KHAN = SCENES.findIndex(s => s.id === 'khan')
async function title(first) {
  const sv0 = store.get('save'), sv = sv0 && SCENES[sv0.i]?.nodes[sv0.node] ? sv0 : null; st = null; if (!(set?.id === 'khan' && cast.length)) await stage(KHAN, first); cut('side', 0, .4); shot.a.x = -.55; dead = 0
  html(`<section id="title" class="full fade"><h1>A Useful Man</h1><div class="lede"><p>1187 to 1221. Ten battles, from the marshes of Mongolia to the river Indus, inside the army of Genghis Khan.</p><p>You have no weapon and no name. You have what you notice, and what you say.</p></div><button class="go" id="new">${sv ? 'Begin a new life' : 'Begin'}</button>${sv ? `<button class="go" id="cont">Continue: ${LEVELS[SCENES[sv.i].lv].name}, ${SCENES[sv.i].title}</button>` : ''}<button class="go" id="hist">Watch the history</button>${BY}<p class="small">One wrong sentence can end your life, and death is final. Best with sound. There is violence. The battles, the places and the great names are real. The words are invented, and so are the people nobody wrote down. Music: Giovanni Bortoluzzi (throat singing), Hjaarlmarch, and a fiddler at the Mongolian State Conservatory recorded by Gerrit Kalsbeek. <a href="https://commons.wikimedia.org/wiki/File:Throat_singing_-_Tuvan_Chylandyk_style.ogg" target="_blank" rel="noopener">Source</a>, remixed, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.</p></section>`)
  if (sv) { $('#new').before($('#cont')); $('#new').classList.add('quiet'); $('#cont').classList.add('first') } $('#hist').classList.add('quiet')
  const page = ui.firstElementChild // browsers allow no sound before a first press, so ask for one and let the song open the title
  if (!A.running() && !qs.has('auto')) { page.hidden = true; ui.insertAdjacentHTML('beforeend', '<button id="enter">Press any key</button>'); await black(false); await new Promise(r => { const go = e => { if (e.type === 'keydown' && (['Tab', 'Shift', 'Meta', 'Control', 'Alt', 'Escape'].includes(e.key) || e.target.closest?.('#opts'))) return; e.preventDefault(); removeEventListener('keydown', go); r() }; addEventListener('keydown', go); $('#enter').onclick = go }); $('#enter').remove(); page.hidden = false; A.start() }
  A.set({ ...set.snd, hits: null }); A.music(true); await black(false); const go = await new Promise(r => { $('#new').onclick = () => r(C.newGame()); if ($('#cont')) $('#cont').onclick = () => r(sv); $('#hist').onclick = () => r('hist') }); if (go === 'hist') return history(); st = go; A.music(false); run()
}
function history() {
  html(`<section class="full sheet"><h2>The history</h2><p class="lede">What happened between the battles. Each one takes two or three minutes, and you can skip ahead.</p><ol id="films">${FILMS.map((_, k) => `<li><button data-page data-k="${k}"><strong>${LEVELS[k]?.name || 'What came after'}</strong><span>${LEVELS[k]?.when || '1227 and later'}</span></button></li>`).join('')}</ol><button class="go quiet" id="ok">Back</button></section>`)
  document.querySelectorAll('#films button').forEach(b => { b.onclick = async () => { A.music(false); await play(+b.dataset.k, { again: 1 }); title() } }); $('#ok').onclick = () => title()
}
async function run() {
  for (;;) {
    store.set('save', st); const lv = C.scene(st).lv, fresh = st.told.length === 0; if (FIRST(st.i) && fresh && jump === null || qs.has('films')) await play(lv)
    await stage(st.i); const sc = C.scene(st), e = C.echo(st); cut(set.war ? 'wide' : 'look'); A.drum(.5)
    html(`<section class="full fade" id="intro"><div class="where">${LEVELS[lv].name}, ${sc.place.replace(LEVELS[lv].name + ', ', '')}</div><h2>${sc.title}</h2><div class="lede">${sc.intro.map((x, i) => `<p data-n="${i}">${x}</p>`).join('')}${e ? `<p class="echo">${e}</p>` : ''}</div><button class="go" id="ok">${sc.trial ? 'Go to them' : sc.timed ? 'Step into it' : 'Face them'}</button></section>`); await black(false)
    let gone = false; (async () => { if (FAST || !A.running()) return; for (const [i, x] of sc.intro.entries()) { if (gone) return; const v = await A.say(voiceKey('narrator', x)); if (gone) return A.hush(); $(`[data-n="${i}"]`)?.classList.add('now'); await wait((v?.dur || 0) * 1000 + 300); $(`[data-n="${i}"]`)?.classList.remove('now') } })(); prepare(); for (const l of C.lines(C.node(st).say)) A.ready(voiceKey(sc.who, l)); await press('#ok'); gone = true; A.hush()
    if (!sc.trial) await observe(); await talk(); if (st.result === 'dead') return die(); await flow(); st = C.next(st); if (st.done) return finish()
  }
}
const AT = p => ({ face: v => p.headPos(v).add(V(.0, .06, .08)), hand: v => p.bones.hand_r.getWorldPosition(v), belt: v => p.bones.spine_01.getWorldPosition(v).add(V(.05, .06, .16)), back: v => v.set(1.25, cast[0].headPos(V(0, 0, 0)).y - .02, -2.4), side: v => v.set(-.8, cast[0].headPos(V(0, 0, 0)).y - .62, -.1) })
async function observe() {
  const sc = C.scene(st), at = AT(cast[0]), limit = sc.timed ? 26 : 0; cast.forEach(p => { p.mood = C.mood(st) }); cut('look', 0, .5); if (set.two) { shot.p.set(1.25, .1, 3.0); shot.a.set(1.05, -.25, 0); shot.f = 42 } $('#bars').classList.add('on')
  html(`<section>${sc.clues.map(c => `<button class="hot" data-id="${c.id}">${c.label}</button>`).join('')}<div id="note"><b>Look before you speak</b>${set.war ? 'You have a few breaths. What you notice gives you more to say.' : 'What you notice gives you more to say.'}</div><button class="go" id="next">I have seen enough</button></section>`)
  const two = V(0, 0, 0); hots = sc.clues.map(c => ({ el: $(`[data-id=${c.id}]`), o: set.two && c.at === 'face' ? v => cast[1].headPos(v).add(two.set(0, .06, 0)) : set.two && c.at === 'hand' ? v => v.set(0, .5, -.4) : at[c.at] })); hots.forEach((h, k) => { if (['hand', 'side'].includes(sc.clues[k].at)) h.el.classList.add('flip') })
  let left; await new Promise(r => { for (const c of sc.clues) $(`[data-id=${c.id}]`).onclick = e => { st = C.look(st, c.id); e.currentTarget.classList.add('done'); $('#note').innerHTML = `<b>${c.label}</b>${c.text}`; if (st.seen.length === sc.clues.length) $('#next').textContent = 'Now read them' }; $('#next').onclick = r; if (limit && timer) left = setTimeout(r, limit * 1000 * timer) }); clearTimeout(left); hots = []; html('<section></section>')
  cut('talk'); await ask({ q: sc.read.q, list: sc.read.options.map((o, k) => ({ c: o.t, k })), secs: sc.timed || 40, plain: 1 }).then(async k => { if (k === null) return; const o = sc.read.options[k]; st = C.readPerson(st, k); html(`<section><button id="skip" aria-label="Continue"></button><div id="note"><b>${o.ok ? 'You read it right' : 'You misread it'}</b>${o.why}</div></section>`); $('#skip').onclick = () => quick?.(); await pause(1600 + o.why.length * 48) }); html('<section></section>')
}
let timer = store.get('timer') ?? 1; const TL = { 1: 'Timer: normal', 2: 'Timer: slow', 0: 'Timer: off' }; const tb = $('#time'); tb.textContent = TL[timer]; tb.onclick = () => { timer = timer === 1 ? 2 : timer === 2 ? 0 : 1; store.set('timer', timer); tb.textContent = TL[timer] }
let muted = !!store.get('muted'); const mb = $('#mute'), showMute = () => { A.mute(muted); mb.textContent = muted ? 'Sound off' : 'Sound on' }; showMute(); mb.onclick = () => { muted = !muted; store.set('muted', muted); showMute() }
function ask({ q, list, secs, plain }) {
  return new Promise(res => {
    list = [...list].sort(() => Math.random() - .5).sort((a, b) => !!a.silent - !!b.silent) // never let position give the answer away
    ui.classList.add('choosing'); $('#skip')?.remove(); const s = $('#ui > section') || html('<section></section>'); s.querySelector('#cues')?.remove(); if (q) { clearSub(); ui.insertAdjacentHTML('beforeend', `<div id="sub">${esc(q)}</div>`) }
    s.insertAdjacentHTML('beforeend', `<div id="cues">${timer ? '<div id="clock"><div></div></div>' : ''}${list.map((c, n) => `<button class="cue${c.needs ? ' seen' : ''}" data-k="${c.k}" style="animation-delay:${n * .07}s"><i>${n + 1}</i><strong>${esc(c.c)}</strong>${plain ? '' : `<span><em>${esc(c.t)}</em></span>`}</button>`).join('')}</div>`)
    const T = secs * 1000 * timer, t0 = performance.now(); let raf, tk = 0, over = false; const bar = $('#clock div')
    const end = async (k, el, quiet) => { if (over) return; over = true; cancelAnimationFrame(raf); removeEventListener('keydown', key); el?.classList.add('picked'); $('#cues')?.classList.add('cues-out'); if (quiet) A.pick(); await wait(el ? 420 : 100); $('#cues')?.remove(); ui.classList.remove('choosing'); clearSub(); res(k) }
    const key = e => { const b = [...document.querySelectorAll('.cue')], n = +e.key; if (n >= 1 && n <= b.length) return end(+b[n - 1].dataset.k, b[n - 1], 1); if (/Arrow(Up|Down)/.test(e.key)) { e.preventDefault(); const i = b.findIndex(x => x.classList.contains('sel')); b[i < 0 ? 0 : (i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus(); A.hover() } }; addEventListener('keydown', key)
    const sel = b => { document.querySelectorAll('.cue').forEach(x => x.classList.toggle('sel', x === b)) }; let touch = false
    document.querySelectorAll('.cue').forEach(b => { b.onpointerdown = e => { touch = e.pointerType === 'touch' && !plain && innerWidth <= 820 }; b.onpointerenter = e => { if (e.pointerType !== 'touch') sel(b) }; b.onfocus = () => { if (!touch) sel(b) }; b.onclick = () => { if (touch && !b.classList.contains('sel')) return sel(b); end(+b.dataset.k, b) } }) // on a phone, the first tap reads the line and the second says it
    if (timer) (function run() { const f = (performance.now() - t0) / T; if (f >= 1) return end(null); bar.style.transform = `scaleX(${1 - f})`; if (f > .7) { $('#clock').classList.add('late'); const n = Math.floor((performance.now() - t0) / (f > .88 ? 260 : 520)); if (n !== tk) { tk = n; A.tick() } } raf = requestAnimationFrame(run) })()
  })
}
async function dim() { if (C.node(st).black && !$('#black').classList.contains('on')) { A.set({ ...set.snd, hits: null, war: (set.snd.war || 0) * .4 }); await black(true) } }
async function talk() {
  html('<section></section>'); $('#bars').classList.add('on')
  while (!st.result) {
    await dim(); await subtitle(C.say(st)); prepare(); const cs = C.choices(st); cut('talk', shot?.who || 0); const k = await ask({ list: cs, secs: C.seconds(st) }), old = st; if (k === null) { st = C.hush(st); if (!st.result && st.node === old.node) { await subtitle('Well? Has your tongue been cut out?'); continue } } else { const c = C.node(st).choices[k]; cut('pov', shot?.who || 0); if (spoken(c.t)) await subtitle(c.t, true); st = C.speak(st, k) }
    const dT = st.p.t + st.p.r - old.p.t - old.p.r, dA = st.p.a - old.p.a, nm = cast.length > 1 ? 'The princes' : NAME(cast[0].id); if (st.result !== 'dead' && !isTrial()) { const o = []; if (Math.abs(dT) >= 6) o.push(`<div class="${dT > 0 ? 'up' : 'dn'}">${nm} ${cast.length > 1 ? 'trust' : 'trusts'} you ${dT > 0 ? 'more' : 'less'}</div>`); if (dA >= 14) o.push('<div class="dn">Another mistake will kill you</div>'); $('#toast')?.remove(); if (o.length) { ui.insertAdjacentHTML('beforeend', `<div id="toast">${o.join('')}</div>`); setTimeout(() => $('#toast')?.remove(), 3200) } } if (st.result !== 'dead') jolt = Math.max(-.35, Math.min(.6, (dA > 0 ? dA * .026 : dA * .02) - dT * .004)) // a wrong answer makes the heart leap, a right one lets it settle
    if (dA >= 14) { A.drum(.8); shake = Math.max(shake, .5) }
  }
  await dim(); await subtitle(C.say(st)); clearSub(); $('#toast')?.remove()
}
const lessons = L => L.map(x => `<div class="lesson ${(x.d.a || 0) >= 14 || (x.d.t || 0) + (x.d.r || 0) < 0 || x.how === 'Running out of time' ? 'bad' : 'good'}"><q>${esc(x.said)}</q><h3>${x.how}</h3><p>${x.why}</p>${x.rule ? `<p class="rule">${x.rule}</p>` : ''}</div>`).join('')
// The chapter as a map: lit where you went, dark where you did not. Boxes are choices; unexplored ones stay unnamed.
function chart() {
  const sc = C.scene(st), { depth, last, edges } = C.chart(sc), known = store.get('seen.' + sc.id) || []; const took = new Set(st.told.map(x => x.at + x.k)); store.set('seen.' + sc.id, [...new Set([...known, ...took])]); const cols = [...Array(last + 1)].map((_, d) => Object.keys(depth).filter(n => depth[n] === d)), W = 190, pos = {}; let H = 0
  const boxes = cols.map((c, x) => { let y = 0; const out = []; for (const n of c) { const es = edges.filter(e => e.from === n), y0 = y; if (!es.length) { out.push({ n, x, y, end: 1 }); y += 34 } for (const e of es) { out.push({ ...e, n, x, y }); y += 34 } pos[n] = { x, y: (y0 + y - 34) / 2 + 13 }; y += 14 } H = Math.max(H, y); return { out, y } }); boxes.forEach((b, x) => { const o = (H - b.y) / 2; b.out.forEach(k => { k.y += o }); cols[x].forEach(n => { pos[n].y += o }) })
  let lines = '', rects = ''; for (const b of boxes) for (const k of b.out) { const hit = k.end ? st.node === k.n : took.has(k.n + k.k), x = k.x * W; if (!k.end) { const p = pos[k.to], x1 = x + 152, y1 = k.y + 13, x2 = p.x * W, y2 = p.y; const d = x2 > x1 ? `M${x1} ${y1}C${x1 + 22} ${y1} ${x2 - 22} ${y2} ${x2} ${y2}` : `M${x1} ${y1}c18 0 18 ${(y2 - y1) / 2} 6 ${(y2 - y1) / 2}`; lines = hit ? lines + `<path class="hit" d="${d}"/>` : `<path d="${d}"/>` + lines } const label = k.end ? (sc.nodes[k.n].end === 'dead' ? 'Death' : hit ? (isTrial() ? 'You lived' : st.result === 'won' ? 'You rose' : 'You scraped by') : 'You lived') : hit || known.includes(k.n + k.k) ? k.cue : 'Not found'; rects += `<g class="${hit ? 'hit' : 'miss'}${k.end ? (sc.nodes[k.n].end === 'dead' ? ' deadend' : ' end') : ''}"><rect x="${x}" y="${k.y}" width="152" height="26"/><text x="${x + 9}" y="${k.y + 17.5}">${esc(label)}</text></g>` }
  return `<svg class="flow" viewBox="-2 -2 ${(last + 1) * W - 34} ${H + 4}" role="img" aria-label="Paths through this chapter">${lines}${rects}</svg>`
}
const flowHead = () => isTrial() ? 'You will remember this' : st.result === 'won' ? 'You rose a little' : 'You scraped by'
async function flow() { A.page(); black(false); const sc = C.scene(st), p = PEOPLE[sc.who]; await wait(400); $('#bars').classList.remove('on'); html(`<section class="full sheet"><h2>${flowHead()}</h2><p class="small" style="margin-top:6px">${sc.title}. Lit boxes are what you said. The rest are lives you did not live.</p><div class="cols"><div>${chart()}<p class="small"><b>${p.name}, ${p.role.toLowerCase()}.</b> ${p.bio}</p></div><div>${lessons(st.told)}</div></div><button class="go" id="ok">${st.i + 1 < SCENES.length ? 'Go on' : 'See what became of you'}</button></section>`); document.querySelector('#ok').dataset.page = ''; await press('#ok') }
async function die() {
  store.set('save', null); dead = 1; jolt = 0; A.stopHeart(); A.set({ wind: .2 }); A.boom(1); shake = 1; const L = st.told.slice(-2).map((x, i, a) => i === a.length - 1 && !x.rule ? { ...x, rule: 'One mistake can be forgiven. The second one is who they think you are.' } : x), sc = C.scene(st); black(false); await wait(900); $('#bars').classList.remove('on')
  html(`<section id="death" class="full"><h2>Your life ended here</h2>${L.at(-1)?.rule ? `<p class="moral"><b>The rule you broke</b>${L.at(-1).rule}</p>` : ''}<p class="lede">${LEVELS[sc.lv].name}, ${LEVELS[sc.lv].when}. ${sc.title}. You had come through ${sc.lv} of ${LEVELS.length} battles.</p><div class="cols"><div>${lessons(L)}</div><div>${chart()}</div></div><button class="go" id="ok">Begin a new life</button></section>`); await press('#ok'); dead = 0; st = C.newGame(); run()
}
async function finish() {
  store.set('save', null); await play(FILMS.length - 1, { again: 1 }); if (!cast.length) await stage(KHAN); cut('side', 0, .3); shot.a.x = -.4; A.set({ ...set.snd, hits: null }); A.music(true)
  const rows = ledger(st.f); html(`<section class="full sheet" id="ledger"><h2>Your book</h2><p class="lede">You kept a count of your own. These are the ones it was about.</p><ul>${rows.map(([t, ok], i) => `<li class="${ok ? 'lived' : 'lost'}" style="animation-delay:${.4 + i * .5}s">${t}</li>`).join('')}</ul><button class="go" id="ok" data-page>Close the book</button></section>`); await black(false); await press('#ok')
  const e = C.finale(st); A.drum(.6); html(`<section class="full fade" style="background:#060505d0"><h2>${e.title}</h2><p class="lede">${e.text}</p><button class="go" id="ok">Return to the beginning</button><p class="small">The conquests in this story killed very large numbers of people across Central Asia, Iran and China. Medieval writers disagree about how many. The game asks what one frightened person could do with words, not whether words were enough.</p>${BY}</section>`); await press('#ok'); title()
}

if (import.meta.env?.DEV) window.dbg = { draw(k) { if (k) { scaleQ = k; size() } paint() }, get set() { return set }, get st() { return st }, cut, get cast() { return cast }, gl, get shot() { return shot }, cam, scene, get q() { return scaleQ }, get ms() { return slow }, A, play, FLY, set fly(v) { fly = v }, clearStage, build, look: async (i, name = 'pov', who = 0) => { if (i !== null) { await stage(i); if (cast.length) cast.forEach(p => { p.mood = 'worried' }) } ui.innerHTML = ''; cut(name, who, 0); $('#black').classList.remove('on'); return SCENES[i ?? 0].id }, show: async id => { await clearStage(); set = await build(id, scene, k => { shake = Math.max(shake, k) }); $('#black').classList.remove('on'); ui.innerHTML = ''; const F = FLY[id]; if (F) { const [p0, p1, l0, l1, f] = F; fly = { p0, p1, l0, l1, f, T: 1e9, t: 0 } } return set.id } }
if (import.meta.env?.DEV && qs.has('auto')) import('./autoplay.dev.js').then(m => m.auto(() => st, qs.get('auto')))
if (jump !== null) { st = { ...C.newGame(), ...C.enter(+jump) }; run() } else if (qs.has('film')) { $('#load').classList.remove('on'); $('#black').classList.remove('on'); ui.innerHTML = '<button class="go" id="ok" style="margin:40vh 40vw">Play</button>'; press('#ok').then(() => play(+qs.get('film'), { again: 1 })).then(() => title()) } else title(true)
