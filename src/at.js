// The address of a file, with a mark that changes when the file does. See vite.config.js.
const V = typeof __FILES__ === 'undefined' ? {} : __FILES__
// A phone's browser closes a page that takes too much memory, so phones get smaller pictures. ?light tries it on a computer.
export const LIGHT = typeof matchMedia !== 'undefined' && (matchMedia('(hover: none) and (pointer: coarse)').matches || new URLSearchParams(location.search).has('light'))
export const at = f => V[f.replace(/^\//, '')] ? `${f}?v=${V[f.replace(/^\//, '')]}` : f
