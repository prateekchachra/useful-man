// Mountains: ridges and spurs carved by a folded noise, then painted rock by rock in the shader.
import * as THREE from 'three'
import { tex } from './people.js'
const { sin, cos, abs, max, min, floor, PI } = Math, ss = THREE.MathUtils.smoothstep
const P = new Uint8Array(512); { let s = 1337; const a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]] } for (let i = 0; i < 512; i++) P[i] = a[i & 255] }
export function noise(x, z) { const X = floor(x), Z = floor(z), i = X & 255, k = Z & 255; let u = x - X, v = z - Z; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = P[P[i] + k], b = P[P[i + 1] + k], c = P[P[i] + k + 1], d = P[P[i + 1] + k + 1]; return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) / 255 }
// Sharp crests, with each smaller spur growing only where a bigger one already stands. 0 in the valleys, about 1 on the peaks.
export function ridged(x, z, n = 6) { let a = .56, w = 1, s = 0; for (let o = 0; o < n; o++) { let r = 1 - abs(2 * noise(x, z) - 1); r *= r * w; w = min(1, r * 2.1); s += r * a; a *= .5; const t = x * 1.62 - z * 1.22 + 17.3; z = x * 1.22 + z * 1.62 + 9.1; x = t } return s }
// Rock seen from far away: value noise with its slope, folded into gullies; layers laid down flat and then bent.
export const ROCK = `float mh(vec2 p); vec3 mn(vec2 p);
  vec4 broken(vec3 p, vec3 w, float px, float f0){ vec4 s=vec4(0.); float a=.5,f=f0; for(int i=0;i<4;i++){ float k=1.-smoothstep(.22,.60,f*px); if(k<=0.) break; vec2 q=vec2(1.,1.55)*f; vec3 A=mn(p.zy*q+float(i)*5.1), B=mn(p.xy*q+float(i)*9.7+31.); float ga=2.*A.x-1., gb=2.*B.x-1.; vec2 da=-2.*sign(ga)*A.yz*q, db=-2.*sign(gb)*B.yz*q; float ra=1.-abs(ga), rb=1.-abs(gb); s+=k*a*vec4(w.x*ra+w.z*rb, w.z*db.x, w.x*da.y+w.z*db.y, w.x*da.x); a*=.56; f*=2.17; } return s; }
  float mh(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  vec3 mn(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),d=6.*f*(1.-f); float a=mh(i),b=mh(i+vec2(1.,0.)),c=mh(i+vec2(0.,1.)),e=mh(i+1.); return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y, d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx)); }
  vec3 gullies(vec2 p, float px, float f0){ vec3 s=vec3(0.); float a=.5,f=f0,w=1.; mat2 m=mat2(1.,0.,0.,1.); for(int i=0;i<5;i++){ float k=1.-smoothstep(.22,.60,f*px); if(k<=0.) break; vec3 n=mn(m*p*f+float(i)*7.3); float g=2.*n.x-1., r=1.-abs(g); vec2 d=-2.*sign(g)*(n.yz*m)*f; s+=k*w*a*vec3(r*r,2.*r*d); w=clamp(r*r*1.7,.15,1.); a*=.5; f*=2.03; m=mat2(.8,.6,-.6,.8)*m; } return s; }
  vec2 strata(vec3 p, float px){ float b=p.y+p.x*.10-p.z*.07+(mn(p.xz*.035).x-.5)*9.+(mn(p.xz*.21+5.).x-.5)*1.6; float k=1.-smoothstep(.12,.45,px); float a=mn(vec2(b*.42,3.)).x, c=mn(vec2(b*1.35,11.)).x, e=mn(vec2(b*4.1,23.)).x; return vec2(a*.5+c*.32+mix(.5,e,k)*.18, smoothstep(.60,.72,c)*(1.-smoothstep(.76,.86,c))); }`
export function mountains(g, { r0 = 88, r1 = 330, h = 34, seed = 0, col = '#8d8274', snow = 0, crag }) {
  const N = 1024, M = 110, W = N + 1, n = W * (M + 1), V = new Float32Array(n * 3), I = new Uint32Array(N * M * 6), cv = new Float32Array(n); let q = 0
  for (let j = 0; j <= M; j++) { const f = (j / M) ** 1.25, r = r0 + (r1 - r0) * f, up = ss(f, 0, .55), foot = 3 * (1 - ss(f, 0, .12)); for (let k = 0; k <= N; k++) { const a = 2 * PI * (k % N) / N, x = cos(a) * r, z = sin(a) * r, i = (j * W + k) * 3, wx = x + 14 * (noise(x * .021 + 40, z * .021) - .5), wz = z + 14 * (noise(x * .021, z * .021 + 80) - .5)
    const big = max(.06, .62 + .55 * crag(x * .06 + seed, z * .06)), R = ridged(wx * .0165 + seed * 3.1, wz * .0165 + 50); V[i] = x; V[i + 1] = h * up * big * (.32 + .92 * R) + 2.2 * R * ss(f, 0, .1) - foot; V[i + 2] = z
    if (j < M && k < N) { const o = j * W + k; I[q++] = o; I[q++] = o + 1; I[q++] = o + W; I[q++] = o + 1; I[q++] = o + W + 1; I[q++] = o + W } } }
  // how far each place lies below its surroundings: hollows gather shadow, scree and snow
  const Y = (j, k) => V[(min(M, max(0, j)) * W + (k + N) % N) * 3 + 1]; for (let j = 0; j <= M; j++) for (let k = 0; k <= N; k++) { const y = Y(j, k); cv[j * W + k] = max(-1, min(1, ((Y(j, k - 3) + Y(j, k + 3) + Y(j - 2, k) + Y(j + 2, k)) / 4 - y) * .55 + ((Y(j, k - 9) + Y(j, k + 9) + Y(j - 5, k) + Y(j + 5, k)) / 4 - y) * .14)) }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(V, 3)); G.setAttribute('hollow', new THREE.BufferAttribute(cv, 1)); G.setIndex(new THREE.BufferAttribute(I, 1)); G.computeVertexNormals()
  const nn = G.attributes.normal; for (let j = 0; j <= M; j++) { const a = j * W, b = a + N; for (const c of ['X', 'Y', 'Z']) { const m = (nn['get' + c](a) + nn['get' + c](b)) / 2; nn['set' + c](a, m); nn['set' + c](b, m) } } if (nn.getY(W * 50) < 0) for (let i = 0; i < nn.array.length; i++) nn.array[i] *= -1
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(col).multiplyScalar(1.12), roughness: 1, side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'mountain'
  m.onBeforeCompile = s => { Object.assign(s.uniforms, { rock: { value: tex('cliff_side', 'col', 1) }, H: { value: h }, snow: { value: snow } })
    s.vertexShader = s.vertexShader.replace('void main() {', 'attribute float hollow; varying vec3 mp, mN; varying float mc;\nvoid main() { mp = position; mN = normal; mc = hollow;')
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 mp, mN; varying float mc; uniform sampler2D rock; uniform float H, snow; ${ROCK}\n vec3 gu, bN; float sno;\nvoid main() {`)
      .replace('#include <color_fragment>', `float px=length(fwidth(mp)); vec3 N=normalize(mN); gu=gullies(mp.xz+N.xz*mp.y*.35,px,.085); vec3 gr=vec3(gu.y,0.,gu.z)*mix(4.2,2.4,smoothstep(.3,.6,1.-N.y)); float st=1.-N.y; bN=normalize(N-(gr-N*dot(gr,N))*mix(.35,1.,smoothstep(.02,.35,st)));
        vec2 la=strata(mp,px); float steep=smoothstep(.20,.46,1.-bN.y), pat=mn(mp.xz*.045+30.).x*.6+mn(mp.xz*.19).x*.4; vec3 w=pow(abs(N),vec3(4.)); w/=w.x+w.y+w.z; vec4 br=broken(mp+vec3(0.,(la.x-.5)*2.,0.),w,px,.16); { vec3 e=br.yzw*1.15*steep; e-=N*dot(e,N); bN=normalize(bN-e+vec3(0.,(la.x-.5)*.8*steep,0.)); }
        vec3 tx=texture2D(rock,mp.zy/11.).rgb*w.x+texture2D(rock,mp.xz/11.).rgb*w.y+texture2D(rock,mp.xy/11.).rgb*w.z; float tl=dot(tx,vec3(.33));
        vec3 rk=diffuse*mix(vec3(.62,.60,.62),vec3(1.22,1.12,.98),la.x)*(.40+1.7*tl)*(.55+.80*br.x); rk=mix(rk,rk*vec3(1.22,.86,.66),smoothstep(.52,.70,pat)*.7); rk*=1.-.45*la.y;                             // layers, rusty bands, dark seams
        vec3 scree=diffuse*vec3(1.10,1.04,.94)*(.72+.5*mn(mp.xz*1.7).x), scrub=mix(diffuse*vec3(.66,.60,.38),vec3(.085,.083,.042),.55)*(.6+.9*mn(mp.xz*.9+4.).x);                                   // broken stone below the cliffs, thin green where it is gentle
        vec3 c=mix(mix(scree,scrub,smoothstep(.40,.62,pat+.25*(1.-mp.y/H)+.12*mc)*smoothstep(.36,.16,1.-bN.y)),rk,steep);
        sno=snow>0.?smoothstep(-.10,.10,mp.y/H-(1.02-snow*1.25)+(gu.x-.35)*-.30+mc*.22+(pat-.5)*.25)*smoothstep(.62,.36,1.-bN.y+.12*la.x):0.; c=mix(c,vec3(.66,.72,.80),sno*.94);
        c*=mix(1.,.42,clamp(mc,0.,1.))*(1.+.28*clamp(-mc,0.,1.))*(.62+.62*smoothstep(.02,.55,gu.x)); diffuseColor.rgb=c;`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(bN,0.)).xyz);')
      .replace('#include <fog_fragment>', `#ifdef USE_FOG
        float full=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth), far=smoothstep(70.,330.,vFogDepth), mist=exp(-max(0.,mp.y+2.)/(H*.16)); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,min(full,clamp(.10+.34*smoothstep(.006,.014,fogDensity)+.36*far+.40*mist,0.,.93)));
      #endif`) }
  const o = new THREE.Mesh(G, m); g.add(o); return o
}
