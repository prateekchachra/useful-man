// Every line that is spoken aloud, as JSON for tools/voices.py. The key is what the game looks a recording up by.
import { SCENES, PEOPLE, LEVELS, GROUPS } from '../src/story.js'
import { FILMS } from '../src/films.js'
import { lines } from '../src/core.js'
import { voiceKey, spoken } from '../src/voicekey.js'
const out = new Map(), add = (who, text, mood, lv = 0) => { const s = spoken(text); if (s) out.set(voiceKey(who, text), { who, text: s, mood, lv }) }
FILMS.forEach(f => f.forEach(b => add('narrator', b.t, 'calm')))
for (const sc of SCENES) {
  sc.intro.forEach(t => add('narrator', t, 'calm'))
  for (const n of Object.values(sc.nodes)) {
    for (const l of lines(n.say)) for (const part of l.split('\n')) { const m = part.match(/^([A-Z]+): (.*)$/s); add(m ? m[1].toLowerCase() : GROUPS[sc.who]?.[0] || sc.who, m ? m[2] : part, n.mood, sc.lv) }
    for (const c of n.choices || []) add('you' + LEVELS[sc.lv].you, c.t, n.mood, sc.lv)
  }
}
for (const [id, p] of Object.entries(PEOPLE)) if (!GROUPS[id]) add(id, 'Well? Has your tongue been cut out?', 'anger')
console.log(JSON.stringify(Object.fromEntries(out)))
