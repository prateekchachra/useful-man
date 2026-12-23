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
  // Press what a mouse would press: whatever is on top at that point. Anything covering a button is written down as an error.
  const covered = new Set(), press = b => {
    if (!b) return; const r = b.getBoundingClientRect(); let bad = 0; for (const f of [.04, .3, .5, .7, .96]) for (const g of [.2, .8]) if (!b.contains(document.elementFromPoint(r.x + r.width * f, r.y + r.height * g))) bad++
    const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (bad) { const m = `COVERED ${bad}/10 ${b.id || b.className} "${b.textContent.slice(0, 24)}" by ${top?.id || top?.className || top?.tagName}`; if (!covered.has(m)) { covered.add(m); log.push(m) } }
    if (b.contains(top)) { window.pressed = (window.pressed || 0) + 1; top.click ? top.click() : b.click() } else b.click()
  }
  for (;;) {
    await new Promise(r => setTimeout(r, 60)); const s = get(), h = $('h2')?.textContent; if (h && h !== shown) { shown = h; log.push(h) }
    if ($('#new')) { if (log.length) return log.push('TITLE'); if (!$('#black').classList.contains('on')) press($('#new')); await new Promise(r => setTimeout(r, 300)); continue } if ($('#leave')) { log.push('film'); press($('#leave')); await new Promise(r => setTimeout(r, 400)); continue }
    if ($('#death')) return log.push('DEAD'); if ($('h2') && !$('#cues') && $('#ok')) { if (/Return/.test($('#ok').textContent)) return log.push('END'); press($('#ok')); await new Promise(r => setTimeout(r, 200)); continue }
    if ($('#next')) { for (let i = 0; i < 40 && document.querySelector('.hot:not([style*="top"])'); i++) await new Promise(r => setTimeout(r, 50)); await new Promise(r => setTimeout(r, 120)); document.querySelectorAll('.hot:not(.done)').forEach(press); press($('#next')); continue }
    if ($('.cue') && !$('.cue.picked') && s) { const read = s.read === null && !s.told.length && $('.cue span') === null; const k = read ? C.scene(s).read.options.findIndex(o => o.ok) : pick(s, mode); document.querySelectorAll('.cue').forEach(b => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!b.contains(e)) log.push('COVERED answer by ' + (e?.id || e?.className || e?.tagName)) }); press($(`.cue[data-k="${k}"]`)); await new Promise(r => setTimeout(r, 100)); continue }
    $('#skip')?.click()
  }
}
