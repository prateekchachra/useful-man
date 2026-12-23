// How a body takes a low sun: the fine hairs on cloth, skin and coats catch it along every edge, and thin things let it through.
// It hangs on the lights themselves, so a shadow puts it out and a camp fire lights it too.
import * as THREE from 'three'
const EDGE = `#include <lights_physical_pars_fragment>
  uniform vec4 sunK; uniform vec3 sunC;
  void RE_Direct_Low(const in IncidentLight l, const in vec3 p, const in vec3 n, const in vec3 v, const in vec3 cn, const in PhysicalMaterial m, inout ReflectedLight r) {
    RE_Direct_Physical(l, p, n, v, cn, m, r);
    float nl = dot(n, l.direction), e = 1. - clamp(dot(n, v), 0., 1.), b = clamp(-dot(l.direction, v), 0., 1.); b *= b;
    vec3 c = min(l.color, vec3(6.)), own = m.diffuseColor * 1.3 + sunC;
    r.directDiffuse += c * own * sunK.x * e * e * e * clamp((nl + .35) / 1.35, 0., 1.) * (.22 + 1.7 * b);
    r.directDiffuse += c * own * sunK.y * b * b * (.25 + .75 * e) * clamp(.75 - nl * .5, 0., 1.);
    if (sunK.z > 0.) { vec3 w = vec3(.32, .11, .05) * sunK.z; r.directDiffuse += max(vec3(0.), (nl + w) / (1. + w) - max(0., nl)) * l.color * BRDF_Lambert(m.diffuseColor) * .7; } }
  #undef RE_Direct
  #define RE_Direct RE_Direct_Low`
// fuzz: the glowing fringe. thru: light passing through. flesh: the soft red edge of a shadow on skin. tone: the colour of the fine hairs.
export function low(s, { fuzz = .3, thru = 0, flesh = 0, tone = '#2a2018' } = {}) {
  s.uniforms.sunK = { value: new THREE.Vector4(fuzz, thru, flesh, 0) }; s.uniforms.sunC = { value: new THREE.Color(tone) }
  s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', EDGE)
}
// Tilt a surface by a height in metres.
export const BUMP = `vec3 tilt(vec3 vp, vec3 N, float h, float face){ vec3 a=dFdx(vp),b=dFdy(vp),r1=cross(b,N),r2=cross(N,a); float d=dot(a,r1)*face; vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(d)*N-g); }`
