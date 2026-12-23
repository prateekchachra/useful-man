// Hair and fur. A beard hair is far thinner than a dot on the screen, so drawn as it is it breaks into specks.
// Each hair is turned to face the lens and never drawn thinner than about one dot; to make up for it, fewer of them are drawn from further off.
import * as THREE from 'three'
export const dots = { value: 800 } // how many rows of dots the picture is drawn with
// The models hold each hair as a ribbon of triangles. Find, for every corner: the middle of the ribbon, which way the hair runs, and which hair it is.
export function comb(geo) {
  if (geo.attributes.hS) return
  const P = geo.attributes.position, I = geo.index.array, n = P.count, S = new Float32Array(n * 4), O = new Float32Array(n * 4), hits = new Uint8Array(n), up = new Uint32Array(n).map((_, i) => i), X = new Float32Array(n * 3); for (let i = 0; i < n; i++) { X[i * 3] = P.getX(i); X[i * 3 + 1] = P.getY(i); X[i * 3 + 2] = P.getZ(i) }
  const root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }, d2 = (a, b) => (X[a * 3] - X[b * 3]) ** 2 + (X[a * 3 + 1] - X[b * 3 + 1]) ** 2 + (X[a * 3 + 2] - X[b * 3 + 2]) ** 2
  for (let t = 0; t < I.length; t += 3) {
    let u = I[t], v = I[t + 1], w = I[t + 2]; const a = d2(u, v), b = d2(v, w), c = d2(w, u); if (b < a && b <= c) [u, v, w] = [v, w, u]; else if (c < a && c < b) [u, v, w] = [w, u, v]
    const L = Math.sqrt(Math.min(a, b, c)) / 2, T = [0, 1, 2].map(k => X[w * 3 + k] - (X[u * 3 + k] + X[v * 3 + k]) / 2), l = Math.hypot(...T) || 1
    for (const [p, q, s] of [[u, v, -1], [v, u, 1]]) { for (let k = 0; k < 3; k++) { S[p * 4 + k] += s * T[k] / l; O[p * 4 + k] = (X[q * 3 + k] - X[p * 3 + k]) / 2 } O[p * 4 + 3] = L; hits[p]++ }
    up[root(u)] = root(v); up[root(w)] = root(v)
  }
  for (let i = 0; i < n; i++) { const r = root(i) * 0.61803398875; S[i * 4 + 3] = r - Math.floor(r); if (!hits[i]) O[i * 4 + 3] = 0 }
  geo.setAttribute('hS', new THREE.BufferAttribute(S, 4)); geo.setAttribute('hO', new THREE.BufferAttribute(O, 4))
}
export function strand(s) {
  s.uniforms.dots = dots
  s.vertexShader = s.vertexShader.replace('void main() {', 'attribute vec4 hS, hO; uniform float dots;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed += hO.xyz;')
    .replace('#include <project_vertex>', `#include <project_vertex>
    { vec3 run = hS.xyz;
      #ifdef USE_SKINNING
        run = (skinMatrix * vec4(run, 0.)).xyz;
      #endif
      vec3 across = cross((modelViewMatrix * vec4(run, 0.)).xyz, normalize(mvPosition.xyz)); across /= length(across) + 1e-7;
      float dot1 = -mvPosition.z * 2. / (projectionMatrix[1][1] * dots), tip = smoothstep(.0, .00009, hO.w), least = .36 * dot1, half_ = max(hO.w, least * mix(.45, 1., tip)), keep = clamp(.000125 / least, .2, 1.);
      mvPosition.xyz += across * half_ * step(hS.w, keep); gl_Position = projectionMatrix * mvPosition; }`)
}
