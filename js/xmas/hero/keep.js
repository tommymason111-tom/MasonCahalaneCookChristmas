// KEPT ONCE IT'S MADE (hero.js): each of the four is made once, and put on and taken off after that. So what he was in the middle of has to go back to how it was when he was new: remember() makes a note of every plain number, word and yes or no on him
// and on each of his parts, and back() puts them back. (What they've got hold of, and what's showing, is their own off() to see to. What all four of them share isn't touched)
const plain = (v) => v === null || (typeof v !== 'object' && typeof v !== 'function'), small = (v) => (Array.isArray(v) ? v.length < 9 && v.every(plain) : !!v && Object.getPrototypeOf(v) === Object.prototype && Object.values(v).every(plain));
export function remember(h, H) {
  const N = [], seen = new Set([H.smash, H.suit, H.fx, H.lines, H.raid, H.round, H.card, H.screen, H.trunk, H.body, H.folk, H.flow, H.cars, H.theme, H.radio, h.S]), one = (o) => {
    if (seen.has(o)) return; seen.add(o); const q = { o, has: new Set(Object.keys(o)), L: [], M: [] }; N.push(q);
    for (const k of q.has) { const v = o[k]; if (plain(v)) q.L.push([k, v]); else if (small(v)) q.M.push([v, Array.isArray(v) ? v.slice() : { ...v }]); else if (o === h) for (const p of Array.isArray(v) ? v : [v]) if (p && p.H === H && typeof p.off === 'function') one(p); } };
  one(h); return N; }
export function back(N) { for (const { o, has, L, M } of N) { for (const [k, v] of L) o[k] = v; for (const [q, v] of M) if (Array.isArray(v)) { q.length = v.length; for (let i = 0; i < v.length; i++) q[i] = v[i]; } else Object.assign(q, v); for (const k of Object.keys(o)) if (!has.has(k) && plain(o[k])) delete o[k]; } }
