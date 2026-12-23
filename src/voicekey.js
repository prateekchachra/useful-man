// A short stable name for one spoken line. Stage directions in brackets are acted, not said.
export const spoken = t => t.replace(/\([^)]*\)/g, ' ').replace(/\.\.\./g, ', ').replace(/^[\s,.]+/, '').replace(/\s+/g, ' ').trim()
export function voiceKey(who, text) { let a = 5381, b = 52711; for (const ch of who + '|' + spoken(text)) { const c = ch.codePointAt(0); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0 } return who.replace(/\d/g, '') + '_' + a.toString(36) + b.toString(36).slice(0, 3) }
