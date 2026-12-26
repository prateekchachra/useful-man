// Make itch/a-useful-man-itch.zip, the same game for itch.io: node tools/itch.mjs
// itch allows 1,000 files, 500 MB unpacked and only relative addresses, so the 1,295 recordings are joined, one file for each film and each scene.
import { build } from 'vite'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { SCENES, LEVELS, GROUPS, PEOPLE } from '../src/story.js'
import { FILMS } from '../src/films.js'
import { lines } from '../src/core.js'
import { voiceKey } from '../src/voicekey.js'
const root = path.resolve(import.meta.dirname, '..'), out = path.join(root, 'itch'), dir = path.join(out, 'game'), zip = path.join(out, 'a-useful-man-itch.zip')
process.chdir(root); await build({ base: './', logLevel: 'error', build: { outDir: dir, emptyOutDir: true } })
for (const f of fs.readdirSync(path.join(dir, 'assets'))) if (f.endsWith('.css')) { const c = path.join(dir, 'assets', f); fs.writeFileSync(c, fs.readFileSync(c, 'utf8').replace(/url\((['"]?)\/(?!\/)/g, 'url($1../')) }
const V = path.join(dir, 'audio/v'), index = JSON.parse(fs.readFileSync(path.join(V, 'index.json'))), left = new Set(Object.keys(index))
const pack = (name, keys) => { const parts = []; let at = 0; for (const k of keys) { if (!left.delete(k)) continue; const f = path.join(V, k + '.mp3'), b = fs.readFileSync(f); index[k].push(name, at, b.length); at += b.length; parts.push(b); fs.rmSync(f) } if (parts.length) fs.writeFileSync(path.join(V, name + '.bin'), Buffer.concat(parts)) }
FILMS.forEach((f, i) => pack('film' + (i + 1), f.map(b => voiceKey('narrator', b.t))))
SCENES.forEach((sc, i) => { const K = sc.intro.map(t => voiceKey('narrator', t)); for (const n of Object.values(sc.nodes)) { for (const l of lines(n.say)) for (const part of l.split('\n')) { const m = part.match(/^([A-Z]+): (.*)$/s); K.push(voiceKey(m ? m[1].toLowerCase() : GROUPS[sc.who]?.[0] || sc.who, m ? m[2] : part)) } for (const c of n.choices || []) K.push(voiceKey('you' + LEVELS[sc.lv].you, c.t)) } pack('scene' + i, K) })
pack('rest', [...left]); fs.writeFileSync(path.join(V, 'index.json'), JSON.stringify(index)); fs.copyFileSync('CREDITS.md', path.join(dir, 'CREDITS.md'))
const all = fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => path.join(f.parentPath, f.name)).filter(f => !f.endsWith('.DS_Store') || fs.rmSync(f)), size = all.map(f => fs.statSync(f).size), sum = size.reduce((a, b) => a + b)
if (all.length > 1000 || sum > 500e6 || Math.max(...size) > 200e6 || all.some(f => path.relative(dir, f).length > 240)) throw Error('itch would refuse this')
fs.rmSync(zip, { force: true }); execFileSync('zip', ['-qrX', '-1', zip, '.'], { cwd: dir })
console.log(all.length, 'files', (sum / 1e6).toFixed(0), 'MB unpacked,', (fs.statSync(zip).size / 1e6).toFixed(0), 'MB zipped')
