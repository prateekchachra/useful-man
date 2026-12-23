// Three.js turns its few shadow samples by a different angle at every dot, which leaves a woven pattern on skin. More samples, all turned alike, give a clean soft edge.
import { ShaderChunk } from 'three'
const was = ShaderChunk.shadowmap_pars_fragment, now = was.replace(/shadow = \(\s*(?:texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample\( \d, 5, phi \) \* radius, shadowCoord\.z \) \)\s*\+?\s*){5}\) \* 0\.2;/,
  'shadow = 0.0; for ( int i = 0; i < 14; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 14, 0.7 ) * radius, shadowCoord.z ) ); shadow /= 14.0;')
if (now === was) console.warn('soft shadows: three.js changed, using its own'); else ShaderChunk.shadowmap_pars_fragment = now
