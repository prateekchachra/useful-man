// Close-up surfaces. Everything is projected from the shape's own resting position, so weave and wear have no seams and never swim.
import * as THREE from 'three'
import { low } from './sunlit.js'
const NZ = `float s1(vec3 p){ p=fract(p*vec3(.1031,.1130,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float s3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(s1(i),s1(i+vec3(1,0,0)),f.x),mix(s1(i+vec3(0,1,0)),s1(i+vec3(1,1,0)),f.x),f.y),mix(mix(s1(i+vec3(0,0,1)),s1(i+vec3(1,0,1)),f.x),mix(s1(i+vec3(0,1,1)),s1(i+vec3(1,1,1)),f.x),f.y),f.z); }
float sf(vec3 p){ return s3(p)*.5+s3(p*2.03+5.)*.27+s3(p*4.1+9.)*.15+s3(p*8.3+2.)*.08; }
// tilt the normal by a height field, in metres, using screen derivatives
vec3 bumpy(vec3 vp, vec3 N, float h, float face){ vec3 a=dFdx(vp),b=dFdy(vp),r1=cross(b,N),r2=cross(N,a); float d=dot(a,r1)*face; vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(d)*N-g); }
`
const vert = (s, extra = '', set = '') => { s.vertexShader = s.vertexShader.replace('void main() {', `varying vec3 rP, rN; ${extra}\nvoid main() { rP = position; rN = normal; ${set}`) }
const T = { value: null }

// Woven, felted or tanned: colour from the scan's light and dark only, so the dye chosen for the person stays true.
export function fabric(m, { col, nor, rep, k = 1, contrast = 1, wear = .5, dust = '#8a7458', dusty = .5, crease = .0022, scale = 1, fuzz = .5 }) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { fC: { value: col }, fN: { value: nor }, fR: { value: rep }, fK: { value: k }, fW: { value: new THREE.Vector3(contrast, wear, dusty) }, fD: { value: new THREE.Color(dust) }, fS: { value: new THREE.Vector2(crease, scale) } }); vert(s); low(s, { fuzz })
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 rP, rN; uniform sampler2D fC, fN; uniform float fR, fK; uniform vec3 fW, fD; uniform vec2 fS; ${NZ}
      float ridge(vec3 p){ float n=1.-abs(2.*s3(p)-1.); return n*n; }
      mat3 frame(vec3 p, vec3 N, vec2 u){ vec3 a=dFdx(p),b=dFdy(p); vec2 x=dFdx(u),y=dFdy(u); vec3 q=cross(b,N),r=cross(N,a),t=q*x.x+r*y.x,w=q*x.y+r*y.y; float d=max(dot(t,t),dot(w,w)),c=d==0.?0.:inversesqrt(d); return mat3(t*c,w*c,N); }
      vec3 wt; vec2 ua,ub,uc;\nvoid main() { wt=pow(abs(normalize(rN)),vec3(6.)); wt/=wt.x+wt.y+wt.z; ua=rP.zy*fR; ub=rP.xz*fR+.37; uc=rP.xy*fR+.71; float wearN=sf(rP*7.), wearF=sf(rP*38.); vec3 cp=rP*fS.y; cp+=.03*vec3(s3(cp*9.),s3(cp*9.+4.),s3(cp*9.+8.)); float cH=ridge(cp*vec3(13.,21.,13.))*.62+ridge(cp*vec3(31.,40.,31.)+3.)*.27+s3(cp*90.)*.11;`)
      .replace('#include <map_fragment>', `vec3 fq = texture2D(fC,ua).rgb*wt.x+texture2D(fC,ub).rgb*wt.y+texture2D(fC,uc).rgb*wt.z; vec3 fm = max(textureLod(fC,vec2(.5),20.).rgb, vec3(.004)); float cav=mix(1.,.72+.42*cH,min(1.,fS.x*300.)); float fl = cav*pow(clamp(dot(fq,vec3(.33))/dot(fm,vec3(.33)),0.,2.4), fW.x);
        diffuseColor.rgb *= fl * (1.-fW.y*.55*smoothstep(.45,.75,wearN)); diffuseColor.rgb = mix(diffuseColor.rgb, fD*(.35+.5*fl), fW.z*clamp(smoothstep(.52,.80,wearF*.45+wearN*.55)*.35 + smoothstep(.62,.02,rP.y)*(.35+.9*wearF)*.75,0.,.85));`)
      .replace('#include <normal_fragment_maps>', `{ vec3 vp=-vViewPosition, N0=normal, acc=vec3(0.); vec3 na=texture2D(fN,ua).xyz*2.-1., nb=texture2D(fN,ub).xyz*2.-1., nc=texture2D(fN,uc).xyz*2.-1.; na.xy*=fK; nb.xy*=fK; nc.xy*=fK; float fc=gl_FrontFacing?1.:-1.;
        mat3 A=frame(vp,N0,ua),B=frame(vp,N0,ub),Q=frame(vp,N0,uc); A[0]*=fc;A[1]*=fc;B[0]*=fc;B[1]*=fc;Q[0]*=fc;Q[1]*=fc; if(wt.x>.02) acc+=wt.x*(A*na); if(wt.y>.02) acc+=wt.y*(B*nb); if(wt.z>.02) acc+=wt.z*(Q*nc); normal=bumpy(vp, normalize(acc), cH*fS.x, fc); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness * (.80 + .3 * fl) , .2, 1.);')
  }; m.customProgramCacheKey = () => 'fabric'; return m
}

// Forged metal. `plate` reads the per-plate coordinates laid down in Blender: whole part = which plate, fraction = where on it.
export function forged(m, { plate = false, lacquer = false, tarnish = .5, hammer = 1 }) {
  m.onBeforeCompile = s => {
    vert(s, plate ? 'varying vec2 pU;' : '', plate ? 'pU = vec2(uv.x, 1. - uv.y);' : '')
    s.uniforms.tz = { value: new THREE.Vector2(tarnish, hammer) }
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 rP, rN; ${plate ? 'varying vec2 pU;' : ''} uniform vec2 tz; ${NZ}
      float mH=0., mR=0., mE=0., mO=1., mG=0., mS=0.;\nvoid main() {
      float px=length(fwidth(rP)), fade=1.-smoothstep(.0008,.0035,px), g1=sf(rP*31.), g2=sf(rP*140.), sc=0.;
      for(int i=0;i<3;i++){ float a=float(i)*1.9+.4; vec3 q=vec3(rP.x*cos(a)-rP.y*sin(a), rP.x*sin(a)+rP.y*cos(a), rP.z); float l=s3(vec3(q.x*2600.,q.y*34.,q.z*300.+float(i)*7.)); sc=max(sc,smoothstep(.86,.98,l)*smoothstep(.45,.7,s3(q*46.+float(i)*13.))); } sc*=fade;
      mG=smoothstep(.48,.78,g1*.6+g2*.4); mH=(sf(rP*75.)-.5)*.0011*tz.y - sc*.00006*fade; mS=sc;
      ${plate ? `vec2 id=floor(pU), f=(pU-id-.02)/.96; float r0=s1(vec3(id,3.)), r1=s1(vec3(id,8.)); vec2 mm=vec2((f.x-.5)*24.,f.y*50.); float ed=min(min(f.x,1.-f.x)*24.,f.y*50.), pf=1.-smoothstep(.0012,.005,px);
        float hole=9.; for(int j=0;j<2;j++) for(int k=0;k<2;k++) hole=min(hole,length(mm-vec2(k==0?-4.6:4.6, j==0?5.2:27.5))); float hh=1.-smoothstep(1.05,1.35,hole), rimr=smoothstep(2.3,1.5,hole)*(1.-hh);
        mE=(1.-smoothstep(.25,1.5,ed))*pf; mO=mix(1.,.50,smoothstep(.62,.86,f.y))*mix(1.,.70,smoothstep(1.6,.0,min(f.x,1.-f.x)*24.)*(1.-mE)); mO*=1.-.95*hh*pf; mH+=(min(ed,1.5)/1.5*.0005+rimr*.00022-hh*.0009)*pf; mR=(r0-.5); mG=clamp(mG+smoothstep(3.4,1.2,hole)*.5*g2*pf+smoothstep(.55,.85,f.y)*.35+(r1-.6)*.5,0.,1.);` : ''}`)
      .replace('#include <map_fragment>', lacquer ? `float chip=smoothstep(.60,.66,g2*.45+g1*.35+mE*.36); diffuseColor.rgb*=(.80+.5*mR+.35*g1); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.018,.010),chip); diffuseColor.rgb*=mO;`
        : `diffuseColor.rgb *= 1.+mR*.36; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(.46,.38,.31), mG*tz.x); diffuseColor.rgb = mix(diffuseColor.rgb, min(vec3(1.),diffuseColor.rgb*1.7+.06), max(mE*.75,mS*.6)*(1.-.5*mG)); diffuseColor.rgb*=mO; float rust=smoothstep(.70,.86,mG*.55+g2*.6)*tz.x; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.052,.022)*mO,rust*.8);`)
      .replace('#include <roughnessmap_fragment>', lacquer ? 'float roughnessFactor = mix(roughness+.12*g2, .85, chip);' : 'float roughnessFactor = clamp(roughness + mG*.26*tz.x + mR*.14 + (g2-.5)*.12 - mE*.10 + rust*.4, .16, .95);')
      .replace('#include <metalnessmap_fragment>', lacquer ? 'float metalnessFactor = 0.;' : 'float metalnessFactor = metalness*(1.-rust*.85);')
      .replace('#include <normal_fragment_maps>', `vec3 polish = normal; ${plate ? 'mH += (1.-pow(abs(f.x-.5)*2.,2.)) * .0016 * pf;' : ''} normal = bumpy(-vViewPosition, normal, mH, faceDirection); ${plate ? 'polish = bumpy(-vViewPosition, polish, (1.-pow(abs(f.x-.5)*2.,2.))*.0016*pf + (r1-.5)*(f.y-.5)*.0012*pf, faceDirection);' : ''}`)
      .replace('#include <clearcoat_normal_fragment_maps>', '#ifdef USE_CLEARCOAT\n clearcoatNormal = normalize(mix(normal, polish, .55));\n#endif')
      .replace('#include <opaque_fragment>', `{ vec3 rr=inverseTransformDirection(reflect(-normalize(vViewPosition),polish),viewMatrix); float band=smoothstep(-.06,.10,rr.y)*(1.-smoothstep(.16,.62,rr.y)), fr=pow(1.-clamp(dot(polish,normalize(vViewPosition)),0.,1.),4.), clean=1.-mG*.75; // polished metal mirrors the bright line where the sky meets the land
        vec3 sky=getIBLRadiance(normalize(vViewPosition),polish,.10); outgoingLight+=sky*(band*.55+fr*.8)*clean*mO*${lacquer ? '(.10+.5*fr)' : 'mix(vec3(.45),diffuseColor.rgb*1.6,.7)'}; }\n#include <opaque_fragment>`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectSpecular *= mix(1.,mO,.5);')
  }; m.customProgramCacheKey = () => 'forged' + plate + lacquer; return m
}

// A winter coat: short hairs lying down and back, clumping, dark legs and muzzle, a pale mealy belly, mud to the knee.
export function coat(color, { dun = 0 } = {}) {
  const c = new THREE.Color(color), m = new THREE.MeshPhysicalMaterial({ color: c, roughness: .62, sheen: .35, sheenRoughness: .4, sheenColor: c.clone().multiplyScalar(1.4), side: THREE.DoubleSide })
  m.onBeforeCompile = s => {
    vert(s); s.uniforms.dun = { value: dun }; low(s, { fuzz: .75, tone: '#33261a' })
    s.fragmentShader = s.fragmentShader.replace('void main() {', `varying vec3 rP, rN; uniform float dun; ${NZ}\nvoid main() { float px=length(fwidth(rP)), near=1.-smoothstep(.0012,.006,px); vec3 q=rP; q.y+=sf(rP*6.)*.10; float hair=s3(vec3(q.x*620.,q.y*46.,q.z*330.))*.6+s3(vec3(q.x*240.,q.y*24.+5.,q.z*150.))*.4, clump=sf(vec3(q.x*42.,q.y*13.,q.z*34.));`)
      .replace('#include <map_fragment>', `float leg=smoothstep(.72,.38,rP.y+(clump-.5)*.12), muz=smoothstep(1.24,1.38,rP.z), sock=max(leg,muz*.85); float belly=smoothstep(-.2,-.95,normalize(rN).y)*smoothstep(.6,.8,rP.y); vec3 b=diffuseColor.rgb;
        b*=.72+.36*sf(rP*3.1)+.22*clump; b=mix(b,b*vec3(1.45,1.35,1.2)+.02,belly*.6); b=mix(b,vec3(.022,.016,.012),sock*.88); b=mix(b,vec3(.03,.02,.015),dun*smoothstep(.05,.02,abs(rP.x))*smoothstep(1.2,1.3,rP.y)*step(rP.z,.4)); b*=mix(1.,.62+.76*hair,near); b=mix(b,vec3(.17,.125,.085)*(.6+.6*clump),smoothstep(.42,.05,rP.y)*smoothstep(.35,.6,clump)*.75); diffuseColor.rgb=b;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(roughness + (clump-.5)*.4 - hair*.12*near, .3, 1.);')
      .replace('#include <normal_fragment_maps>', 'normal = bumpy(-vViewPosition, normal, hair*.0007*near + clump*.0045, gl_FrontFacing?1.:-1.);')
  }; m.customProgramCacheKey = () => 'coat'; return m
}
