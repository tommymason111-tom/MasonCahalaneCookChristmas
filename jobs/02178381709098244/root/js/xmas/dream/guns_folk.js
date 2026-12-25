// WHAT THE GUNS DO TO EVERYBODY ELSE: the neighbours (npc.js), wherever they are, sat down or walking about. It takes as many shots as one of the police: a yelp for each, then over they go, lie there
// seeing stars and disappear in a puff, and they're back again in a bit. A bang sends them flying; anybody only on the edge of it gets up again after, with something to say about it. It's a cartoon: nobody's ever hurt. Never the family, never Teddy, never anybody at Nan's: nothing here knows they're there. And it's nothing to do with the police
// (cops.js): it doesn't score and it doesn't bring them.
//   aim(A, o, d, wide)       guns_hits.js's answer, put right if one of them's in the way of it (or near enough to where it's pointed: wide)
//   blast(P, r, power, kind) kind 'blast' (a rocket) or 'bounce' (the ray gun): all of them within r of it, harder the nearer. And whatever's loose, if it's in the clubhouse (guns_club.js)
//   What they're hit with goes through Local.launch (npc.js), the same as when it's a car
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _t = V(), _u = V(), _v = V(), _w = V(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (L) => L[Math.floor(Math.random() * L.length)];
// ({you}: whoever's playing. {who}: one of the others who went up with them)
const BANG = ['Who ordered the FIREWORKS?', 'Ooh! Do it again! No. Don\'t.', 'I felt that in my PAPER HAT!', 'I give that landing a nine.', 'Well! THAT blew the cobwebs out!', '{you}! Was that the pudding?', 'My cracker had a joke in it. That didn\'t.', 'Merry Christmas to you too, {you}!'];
const TWO = ['{who}! You flew LOVELY!', 'Wave to {who}! They\'re still coming down!', '{who} and me, we\'re thinking of joining the circus.'];
const IN = ['{you}! INDOORS?', 'Did anybody see where my drink went?', 'That\'s one way to clear a room!', 'Best seat in the house, that was. Where\'s it gone?', 'Right. Who\'s putting all this back?', 'That\'s coming out of the raffle money!', 'Next round\'s on YOU, {you}.', 'I\'ve just seen the top of the wardrobe. We haven\'t GOT a wardrobe.'];
export class Folk {
  constructor(G) { this.G = G; this.d = G.d; this.who = new WeakMap(); this.t = 0; this.up = new Set(); this.best = null; this.said = []; this.todo = []; this.now = false; this.found = { d: 0, point: V(), normal: V(), who: null, part: '' }; }
  get on() { const N = this.d.g.npc; return N && N.on || NONE; }
  can(c) { return !c.gone && !(c.faded < 0.5) && c.state !== 'grabbed' && !!(c.launch && c.rag && c.rag.root) && !this.G.hits.nans(c.pos); }
  card(c) { let k = this.who.get(c); if (!k) this.who.set(c, k = { folk: true, c, t: -9, hit: (h) => this.hit(c, h) }); return k; }
  chest(c, out) { const p = c.rag.parts.chest.body.position; return out.set(p.x, p.y, p.z); }
  // the nearest of them along a line: any bit of them (as cops.js does it)
  ray(o, u, max) { let who = null, part = null, bd = max; for (const c of this.on) { if (!this.can(c)) continue; const b = c.rag.parts.pelvis.body.position, bx = b.x - o.x, by = b.y - o.y, bz = b.z - o.z, t = bx * u.x + by * u.y + bz * u.z; if (t < -1.2 || t > bd + 1.2 || bx * bx + by * by + bz * bz - t * t > 1.5) continue;
    for (const p of c.rag.list) { const q = p.body.position, x = q.x - o.x, y = q.y - o.y, z = q.z - o.z, k = x * u.x + y * u.y + z * u.z; if (k < 0 || k > bd) continue; const D = p.def, r = D.sphere || (D.t ? D.t + 0.03 : 0.16); let e = x * x + y * y + z * z - k * k; if (D.t) { _v.copy(D.dir).applyQuaternion(p.body.quaternion); const h = D.half[1], a = clamp((o.x + u.x * k - q.x) * _v.x + (o.y + u.y * k - q.y) * _v.y + (o.z + u.z * k - q.z) * _v.z, -h, h), X = x + _v.x * a, Y = y + _v.y * a, Z = z + _v.z * a, kk = X * u.x + Y * u.y + Z * u.z; e = X * X + Y * Y + Z * Z - kk * kk; } if (e > r * r) continue; const d = k - Math.sqrt(Math.max(0, r * r - e)); if (d < bd) { bd = Math.max(0, d); who = c; part = p; } } }
    if (!who) return null; const h = this.found, pt = h.point.copy(o).addScaledVector(u, bd), q = part.body.position; h.d = bd; h.normal.set(pt.x - q.x, pt.y - q.y, pt.z - q.z).normalize(); h.who = this.card(who); h.part = part.name; return h; }      // (the same one every time: guns_hits.js copies what it wants out of it)
  aim(A, o, d, wide) {
    if (!this.on.length || (A.who && A.helped)) return; const H = this.G.hits, h = this.ray(o, d, A.d); if (h) { H.took(A, h, o, d, false); return; } if (!wide || A.who || A.tyre >= 0) return;
    let best = null, bk = wide, bd = 0; for (const c of this.on) { if (c.down || !this.can(c)) continue; this.chest(c, _t).sub(o); const l = _t.length(); if (l > 60 || l < 0.4) continue; _t.divideScalar(l); const cs = _t.dot(d); if (cs < 0.9) continue; const off = Math.max(0, Math.acos(Math.min(1, cs)) - 0.16 / l); if (off < bk) { bk = off; best = c; bd = l; _u.copy(_t); } }
    if (!best || H.cast(o, _u, bd).d < bd - 0.6) return; const k = this.ray(o, _u, bd + 1.5); if (k && k.who.c === best) H.took(A, k, o, _u, true); }
  // shot: a yelp, or over they go if that's finished them. (A minigun has eighteen goes a second at them: they're shoved along, not thrown up again each time)
  hit(c, { point, dir, power = 1, kind = 'bullet' }) { if (!this.can(c)) return; const K = this.card(c), down = c.state === 'ko'; if (down && this.t - K.t < 0.16) return; K.t = this.t; if (!down && kind === 'bullet') { const q = point && c.rag.nearestPart(point, 0.25); if (c.stung(dir, power * (q && q.name === 'head' ? 1.7 : 1))) { if (this.G.fx && point) this.G.fx.stars(point, 3, 0.07); return; } } const l = Math.hypot(dir.x, dir.z) || 1, p = kind === 'pellet', v = (p ? 1.9 + 1.4 * Math.min(2.25, power) : 1.8 + 1.3 * power) * (down ? 0.4 : 1); if (c.launch(_w.set(dir.x / l * v, (p ? 1.9 : 1.2) * (down ? 0.4 : 1), dir.z / l * v), 'shot', true) && !down) { this.up.add(c); if (this.G.fx && point) this.G.fx.stars(point, 5, 0.09); } }
  blast(P, r, power, kind) {
    if (this.G.hits.nans(P)) return; const I = this.G.club, inn = I.in(P), L = []; for (const c of this.on) { if (!this.can(c)) continue; const q = c.rag.parts.pelvis.body.position; const x = q.x - P.x, z = q.z - P.z, d = Math.hypot(x, q.y - P.y, z), R = inn && kind === 'blast' ? r + 1 : r; if (d > R || this.G.hits.safe(P, q)) continue; const k = clamp(power * (1 - 0.75 * d / R), 0.6, 1.7), l = Math.hypot(x, z), a = Math.random() * 6.28, f = (kind === 'bounce' ? 6.5 : 5.2) * k * (inn ? 0.85 : 1), up = (kind === 'bounce' ? 5.4 * Math.sqrt(k) + 1 : 5.6 * Math.sqrt(k)) * (inn ? 0.8 : 1);
      L.push([d, c, d > R * 0.72, (l > 0.05 ? x / l : Math.sin(a)) * f, up, (l > 0.05 ? z / l : Math.cos(a)) * f]); }
    // (it gets to the nearest first, and one to a picture after that: they're not all done in the one that's got the bang in it as well)
    let told = false; const room = () => { if (!told) { told = true; I.blast(P, kind); } };      // (then what's in the clubhouse, before the rest of them)
    if (L.length) { L.sort((a, b) => a[0] - b[0]); L.forEach(([, c, edge, x, y, z], i) => { const go = () => { if (this.can(c) && c.launch(_w.set(x, y, z), kind, !edge)) this.up.add(c); }; if (i) this.later(go); else { go(); room(); } }); const b = L.find(q => q[2]); if (b) this.best = { c: b[1], who: (L.find(q => q !== b) || [])[1], inn, t: 0 }; } room(); }
  later(fn) { if (!this.todo.length && !this.busy) this.now = false; this.todo.push(fn); }
  line(b) { const L = b.inn ? BANG.concat(IN, IN) : BANG.slice(); if (b.who && !b.who.gone) L.push(...TWO); const F = L.filter(s => !this.said.includes(s)), s = pick(F.length ? F : L); this.said.push(s); if (this.said.length > 8) this.said.shift(); return s; }
  update(dt) {
    this.t += dt; if (this.todo.length) { if (this.now) { this.busy = true; try { this.todo.shift()(); } finally { this.busy = false; } } else this.now = true; } for (const c of this.up) if (c.gone || c.state !== 'ko') this.up.delete(c);      // (kept out of the walls and the ceiling by the park's own bounce(): levels/clubin.js keep())
    // whoever was nearest has something to say about it, once they're up
    const b = this.best; if (b) { b.t += dt; const c = b.c; if (c.gone || b.t > 14) this.best = null; else if (c.state !== 'ko' && !c.down && b.t > 0.6) { this.best = null; if (c.say && c.faded === 1) c.say(c.fill(this.line(b), b.who ? b.who.name : ''), 3.6); } else if (c.pendingLine) c.pendingLine = null; } }
  reset() { this.up.clear(); this.best = null; this.todo.length = 0; }
}
const NONE = [];
