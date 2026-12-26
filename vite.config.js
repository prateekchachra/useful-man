// Models, voices list and textures are kept by the browser for a day. Each gets an address that
// changes with its contents, so a returning player never mixes new code with old files.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
const V = {}
for (const d of ['models', 'tex', 'tex/s']) for (const f of readdirSync('public/' + d)) if (/\.\w+$/.test(f)) V[`${d}/${f}`] = 0
V['audio/v/index.json'] = 0
for (const f in V) V[f] = createHash('sha1').update(readFileSync('public/' + f)).digest('hex').slice(0, 7)
export default { define: { __FILES__: JSON.stringify(V) } }
