// The address of a file, with a mark that changes when the file does. See vite.config.js.
const V = typeof __FILES__ === 'undefined' ? {} : __FILES__
export const at = f => V[f.replace(/^\//, '')] ? `${f}?v=${V[f.replace(/^\//, '')]}` : f
