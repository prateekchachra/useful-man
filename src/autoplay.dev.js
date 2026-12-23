// Development only (?auto): plays the whole story through the real interface, using the tested rules to pick a surviving line.
import * as C from './core.js'
const best = (s, d = 0) => { // depth-first search for a path to 'won', else 'scraped'
  if (s.result) return s.result === 'dead' ? -1 : s.result === 'won' ? 2 : 1; if (d > 14) return 0
  let v = -1; for (const c of C.choices(s)) { v = Math.max(v, best(C.speak(s, c.k), d + 1)); if (v === 2) break } return v
}
export function pick(s, mode) { const L = C.choices(s).map(c => [c.k, best(C.speak(s, c.k))]).sort((a, b) => b[1] - a[1]); return (mode === 'die' ? L.at(-1) : L[0])[0] }
export async function auto(get, mode) {
  if (mode === 'hold') return // for looking at the picture
  const $ = q => document.querySelector(q), log = window.autolog = []; let shown = ''; addEventListener('error', e => log.push('ERR ' + e.message)); addEventListener('unhandledrejection', e => log.push('REJ ' + e.reason))
  for (;;) {
    await new Promise(r => setTimeout(r, 60)); const s = get(), h = $('h2')?.textContent; if (h && h !== shown) { shown = h; log.push(h) }
    if ($('#new')) { if (log.length) return log.push('TITLE'); if (!$('#black').classList.contains('on')) $('#new').click(); await new Promise(r => setTimeout(r, 300)); continue } if ($('#leave')) { log.push('film'); $('#leave').click(); await new Promise(r => setTimeout(r, 400)); continue }
    if ($('#death')) return log.push('DEAD'); if ($('h2') && !$('#cues') && $('#ok')) { if (/Return/.test($('#ok').textContent)) return log.push('END'); $('#ok').click(); await new Promise(r => setTimeout(r, 200)); continue }
    if ($('#next')) { document.querySelectorAll('.hot:not(.done)').forEach(b => b.click()); $('#next').click(); continue }
    if ($('.cue') && !$('.cue.picked') && s) { const read = s.read === null && !s.told.length && $('.cue span') === null; const k = read ? C.scene(s).read.options.findIndex(o => o.ok) : pick(s, mode); $(`.cue[data-k="${k}"]`)?.click(); await new Promise(r => setTimeout(r, 100)); continue }
    $('#skip')?.click()
  }
}
