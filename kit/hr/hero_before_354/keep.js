// KEPT ONCE IT'S MADE (hero.js): each of the four is made once, and put on and taken off after that. So what he was in the middle of has to go back to how it was when he was new: remember() makes a note of every plain number, word and yes or no on him
// and on each of his parts, and back() puts them back. (What they've got hold of, and what's showing, is their own off() to see to)
const plain = (v) => v === null || (typeof v !== 'object' && typeof v !== 'function'), small = (v) => (Array.isArray(v) ? v.length < 9 && v.every(plain) : !!v && Object.getPrototypeOf(v) === Object.prototype && Object.values(v).every(plain));
export function remember(h, H) {
  const N = [], seen = new Set(), one = (o) => { if (seen.has(o)) return; seen.add(o); for (const k of Object.keys(o)) { const v = o[k]; if (plain(v)) { if (v !== undefined) N.push([o, k, v]); } else if (small(v)) N.push([v, null, Array.isArray(v) ? v.slice() : { ...v }]); else if (o === h) for (const q of Array.isArray(v) ? v : [v]) if (q && q.H === H && q !== H.body && typeof q.off === 'function' && !q.dead) one(q); } };
  one(h); return N; }
export function back(N) { for (const [o, k, v] of N) if (k !== null) o[k] = v; else if (Array.isArray(v)) { o.length = v.length; for (let i = 0; i < v.length; i++) o[i] = v[i]; } else Object.assign(o, v); }
