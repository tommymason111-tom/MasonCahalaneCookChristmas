// WHAT THE FLYER AND THE SUN HERO SHARE (mighty.js, sunny.js): their light and wind (beams.js), their sounds, what a beam comes up against, and what it does to it. Made once for a house, whichever of them's on.
//   const S = await Sky.of(H)
//   S.cast(from, dir, far)     the first thing that way: { d, p, n, what }   what: 'person' (.who), 'food' (.item), 'candle' (.it), 'kit' (.it: something of kit.js's to aim at), 'solid', or '' (nothing: out to far). One answer, used again: read it, don't keep it
//   S.warm(hit, dt, kind)      a beam's been on that for dt: a candle lights, bread toasts, somebody hops
//   S.people(pos, r)           whoever's within r: the family and the neighbours        S.hop(c, from)   makes them hop        S.blow(pos, dir, r, k)   wind: people stagger or go over, loose things are off
//   S.wobble(pos, k)           the ornaments shake
import * as THREE from 'three';
import { early } from '../../early.js'; import { onLeave, picture } from '../../pace.js';
import { Beams, LOOKS } from './beams.js'; import { Rush } from './rush.js'; import { Arms } from './arms.js'; import { Kit } from './kit.js'; import { SkySound } from './sky_sound.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _o = { d: 0, nx: 0, ny: 0, nz: 0 }, _i = V(), rnd = (a, b) => a + Math.random() * (b - a), TOAST = new THREE.Color(0.50, 0.27, 0.11);
const TOASTY = /^(bap|roll|bread|toast|crumpet|muffin|bun|stuffing|yorkshire|sausageroll|mincepie|pigs|roast|marsh|pizza|doughnut|cookie|biscuit|cheese)/i;
let CUR = null; onLeave(() => { if (CUR) { CUR.dispose(); CUR = null; } });

export class Sky {
  static async of(H) { if (!CUR || CUR.H !== H) { if (CUR) CUR.dispose(); CUR = new Sky(H); } const S = CUR; if (!S.ok) await (S.coming || (S.coming = S.load().finally(() => { S.coming = null; }))); return S; }      // (asked for twice at once: once)
  constructor(H) { this.H = H; this.g = H.g; this.snd = new SkySound(); this.arms = new Arms(H); this.kit = new Kit(H, this); this.targets = null; this.t = 0; this.B = new Beams(H.g.scene); this.rush = new Rush(this.B.all); this.hits = null; this.hit = { d: 0, p: V(), n: V(0, 1, 0), what: '', who: null, item: null, it: null, foe: null, far: false }; this.hot = new Map(); this.hopT = new Map(); this.toast = []; this.shake = 0; this.dead = false; this.ok = false; this.on = false; }
  async load() { const on = () => !this.dead; await early(this.B.all, this.B.pics, on, this.H.wanted); if (this.dead) return; this.ok = true; }
  rest() { return this.rested || (this.rested = this.more(() => !this.dead)); }
  // (he can be up and away by now. What there is to aim at, and what's out there to be hit, come after)
  async more(on) { await picture(); if (!on()) return; try { await this.kit.load(); if (this.on && on()) this.kit.on(); } catch (e) { console.warn('hero, something to aim at', e); } if (this.dead) return; if (this.g.room.park && !this.hits) try { const m = await import('../dream/guns_hits.js'); if (!this.dead) { const o = this.H.o; this.hits = new m.Hits({ g: this.g, o: { driving: o.driving }, guns: null, cops: null }); } } catch (e) { console.warn('hero, what is out there', e); } }
  dispose() { this.dead = true; this.arms.off(); this.kit.dispose(); this.snd.off(); this.rush.dispose(); this.B.dispose(); this.untoast(); this.hits = null; }
  start() { const K = this.g.room.park; if (K && K.buildings) K.buildings().catch(() => {});      /* (he'll be over the clubhouse in seconds: it can't wait its turn) */ this.on = true; this.arms.on(); this.kit.on(); }
  stop() { this.on = false; this.arms.off(); this.kit.off(); this.snd.off(); this.rush.stop(); this.B.clear(); this.untoast(); this.hot.clear(); this.hopT.clear(); }
  update(dt) { this.t += dt; this.arms.shut(); this.B.update(dt); this.kit.update(dt); this.settle(dt); const H = this.hits, p = this.g.player.head; if (H) this.sort(p, !(this.g.room.indoors && this.g.room.indoors(p.x, p.z))); }
  // (the park's own triangles, sorted a bit at a time while there's a suit on, so a beam ends on what you can see. As often as every other picture's spare time: guns_true.js says how much)
  // (and what a beam's first look round wants, a square of the park at a time, then a few looks that nobody sees: the first beam was a picture that came very late, making all of it there and then)
  sort(p, out) { const H = this.hits, T = H.true; this.odd = !this.odd; if (this.odd || T.bad) return; try { if (H.soon(p)) return; if (out && (this.tried = this.tried || 0) < 8) { const a = this.tried++ * 0.8; H.past(_a.copy(p), _b.set(Math.sin(a), -0.12, Math.cos(a)).normalize(), 120, H.H); return; } if (out) T.tick(p); } catch (e) { T.bad = true; console.warn('hero, sorting', e); } }

  people(at, r) { const L = this.near || (this.near = []); L.length = 0; const N = this.g.npc, all = this.g.cast; const add = (c) => { if (!c.rag || !c.rag.mesh || c.gone || L.includes(c)) return; const q = c.rag.parts.pelvis.body.position; if (Math.abs(q.x - at.x) < r && Math.abs(q.z - at.z) < r && Math.abs(q.y - at.y) < r) L.push(c); }; for (const c of all) add(c); if (N) for (const c of N.all) add(c); return L; }
  // ---------------------------------------------------------------- what's that way?
  // (beam: it's asked every picture, so who's in the way is only looked for ten times a second; in between, only those it's already on)
  cast(from, dir, far = 120, beam = false) {
    const R = this.hit, S = this.g.solid; let best = far; R.what = ''; R.who = R.item = R.it = null; R.n.copy(dir).negate();
    _a.copy(from).add(dir); if (S && S.done && S.hits(from, _a, Math.min(far, 70), _o)) { best = _o.d; R.what = 'solid'; R.n.set(_o.nx, _o.ny, _o.nz).normalize(); }
    if (this.hits) { try { const h = this.hits.past(from, dir, best, this.hits.H); if (h.what && h.d < best - 0.01) { best = h.d; R.what = 'solid'; R.n.copy(h.normal); } } catch (e) { this.hits = null; console.warn('hero, the park', e); } }
    else if (dir.y < -0.01) { const f = this.g.room.floorAt, y = f ? f(from.x, from.z) || 0 : 0, d = (from.y - y) / -dir.y; if (d < best) { best = d; R.what = 'solid'; R.n.set(0, 1, 0); } }
    // (a bit of help: things this small, this far off, only have to be nearly looked at)
    const its = this.g.items ? this.g.items.items : []; for (const it of its) { if (it.dead || it.heldBy) continue; const d = this.by(from, dir, it.pos, best + 0.25, 0.05 + (it.radius || 0.04)); if (d >= 0) { best = Math.max(0.1, d - 0.02); R.what = 'food'; R.item = it; R.n.copy(dir).negate(); } }
    for (const c of this.candles()) { const d = this.by(from, dir, c.top, best + 0.12, 0.09); if (d >= 0) { best = d; R.what = 'candle'; R.it = c; R.n.copy(dir).negate(); } }
    if (this.targets) for (const c of this.targets) { if (!c.live) continue; const d = this.by(from, dir, c.top, best + 0.12, c.r); if (d >= 0) { best = Math.max(0.1, d - c.r * 0.7); R.what = 'kit'; R.it = c; R.item = null; R.n.copy(dir).negate(); } }
    const W = this.onW || (this.onW = []), due = !beam || !(this.t < this.folkT) || this.t === this.folkAt, F = this.H.folk, l = Math.min(best, 70); if (beam && due) { if (this.t !== this.folkAt) { this.folkAt = this.t; this.folkT = this.t + 0.1; W.length = 0; } if (F) F.wake(from, dir, best); }
    for (const c of due ? this.people(_c.copy(from).addScaledVector(dir, l / 2), l / 2 + 2) : W) { const q = c.rag.parts.pelvis.body.position, m = this.by(from, dir, _b.set(q.x, q.y, q.z), best + 0.6, 1.3); if (m < 0) continue; if (beam && due && !W.includes(c)) W.push(c); for (const p of c.rag.list) { const k = p.body.position, d = this.by(from, dir, _b.set(k.x, k.y, k.z), best, p.name === 'head' ? 0.16 : 0.13); if (d >= 0 && d < best) { best = Math.max(0.1, d - 0.12); R.what = 'person'; R.who = c; R.item = R.it = null; R.n.copy(dir).negate(); } } }
    { const Q = this.H.raid.now, h = Q && Q.see(from, dir, best); if (h && h.dist < best) { best = Math.max(0.1, h.dist); R.what = 'foe'; R.foe = h.f; R.who = R.item = R.it = null; R.n.copy(dir).negate(); } }      // (a bad robot: raid.js)
    // (a car: cars.js knows just where. It may have been stopped by the box round one)
    { const C = this.H.cars, h = C && C.see(from, dir, Math.min(far, best + 4)); if (h && (h.d < best || (R.what === 'solid' && best > h.box - 0.1))) { best = h.d; R.what = 'car'; R.who = R.item = R.it = null; R.n.copy(h.n); } else if (C && R.what === 'solid' && C.L.length && dir.y < -0.01 && C.ghost(_b.copy(from).addScaledVector(dir, best))) { const f = this.g.room.floorAt, y = f ? f(from.x, from.z) || 0 : 0, d = (from.y - y) / -dir.y; if (d > best && d < best + 9) { best = d; R.n.set(0, 1, 0); } } }
    R.d = best; R.p.copy(from).addScaledVector(dir, best); return R; }
  // how far along a line it goes within r of a point (-1: it doesn't, or not before `far`)
  by(from, dir, at, far, r) { _e.subVectors(at, from); const d = _e.dot(dir); if (d < 0.05 || d > far) return -1; return _e.addScaledVector(dir, -d).lengthSq() < r * r ? d : -1; }
  candles() { const D = this.g.details; return (D && D.candles) || NONE; }

  // ---------------------------------------------------------------- what warmth does
  warm(R, dt, soft = false) {
    if (R.what === 'foe') return; if (R.what === 'kit') { R.it.warm(dt, soft); return; }
    if (R.what === 'candle') { if (R.it.light()) { this.snd.light(); this.B.sparks(R.it.top, UP, 5); } return; }
    if (R.what === 'person') { if (this.H.folk && this.H.folk.hit(R.p, _d.copy(R.n).negate(), 'beam', dt, { who: R.who })) return; this.singe(R.who, dt, soft, R.p); return; }
    if (R.what === 'food') { const it = R.item, k = Math.min(1, (this.hot.get(it) || 0) + dt * 0.75); this.hot.set(it, k); if (Math.random() < dt * 9) this.B.steam(it.pos, 0.6 + k * 0.6, k > 0.8 ? 0xcfc6bc : 0xf4f7fa); this.brown(it, k); return; } }
  // (toasted: its own colours, browner and browner. Its pictures are shared with every other one there is, so it's given its own the once, and they're the same shaders)
  brown(it, k) { if (!TOASTY.test(it.type)) return; let e = this.toast.find(q => q.it === it); if (!e) { if (this.toast.length > 11) this.untoast(this.toast.shift()); e = { it, L: [], k: 0, said: false }; it.obj.traverse(m => { if (!m.isMesh || Array.isArray(m.material) || !m.material.color) return; const own = m.material.clone(); e.L.push([m, m.material, own, own.color.clone()]); m.material = own; }); this.toast.push(e); }
    if (k - e.k > 0.03 || (k === 1 && e.k < 1)) { e.k = k; for (const [, , own, c] of e.L) own.color.copy(c).lerp(_t.copy(c).multiply(TOAST), k); } if (k >= 1 && !e.said) { e.said = true; this.snd.ping(); this.H.say('toast', { pos: it.pos }); } }
  untoast(one = null) { for (const e of one ? [one] : this.toast) for (const [m, was, own] of e.L) { if (m.material === own) m.material = was; own.dispose(); } if (!one) { this.toast.length = 0; this.hot.clear(); } }
  // on somebody: it only ever singes a hat, and they hop. A thread of smoke off the top of their head, and a word about it
  singe(c, dt, soft, at) { const T = this.hopT.get(c) || 0; if (T > this.t) { if (!soft && Math.random() < dt * 8) { c.headPos(_b); _b.y += 0.14; this.B.steam(_b, 0.7, 0x8d8880); } return; } this.hopT.set(c, this.t + 1.5); c.headPos(_b); _b.y += 0.13; if (!soft) { this.B.sparks(_b, UP, 7); for (let i = 0; i < 3; i++) this.B.steam(_b, 0.9, 0x8d8880); this.snd.ping(); } this.hop(c, at); this.H.say(soft ? 'warmed' : 'singed', { who: c, pos: _b }); }
  hop(c, from) { if (c.down) return; c.headPos(_c); _d.subVectors(_c, from || this.H.eye); if (c.neighbour) { c.jumpT = Math.max(c.jumpT || 0, 0.4); c.flinch(_d, 0.7); return; } const L = this.g.life; c.flinch(_d, 0.8); if (L && L.habits && !c.seated && c.state === 'idle') { if (c.habit) L.habits.stop(c); L.habits.start(c, 'startle'); } this.jumping = this.jumping || new Map(); if (!c.seated) this.jumping.set(c, 0); }
  // (both feet off the floor, for a moment: put on after they've been posed)
  settle(dt) { const J = this.jumping; if (J) for (const [c, t] of J) { const n = t + dt; if (n > 0.36 || c.down || !c.rag) { J.delete(c); continue; } J.set(c, n); c.rag.bob = (c.rag.bob || 0) + Math.sin(n / 0.36 * Math.PI) * 0.16; }
    if (this.shake > 0) { this.shake -= dt; } }

  // ---------------------------------------------------------------- wind
  // everybody in front of it and near staggers; close to, and hard, they go over (never Nan: it only does her hair). What's loose is off
  blow(pos, dir, r = 7, k = 1, wide = 0.35, say = 'blown') { let any = false; { const Q = this.H.raid.now; if (Q) Q.blow(pos, dir, r, k, wide); }
    if (this.H.folk) any = this.H.folk.hit(pos, dir, say === 'clap' ? 'clap' : 'bang', k, { r, wide });      // (people: folkhit.js)
    else for (const c of this.people(pos, r)) { if (c.down) continue; const q = c.rag.parts.chest.body.position; _d.set(q.x - pos.x, q.y - pos.y, q.z - pos.z); const d = _d.length(); if (d > r) continue; _d.divideScalar(d || 1); if (dir && _d.dot(dir) < wide) continue; if (d < r * 0.5 * k && c.id !== 'joan' && !c.seated) { c.knockOut('hit'); _i.copy(_d).multiplyScalar(5.5 * k * (1.2 - d / r)); _i.y += 2.4 * k; c.rag.hit(c.rag.parts.chest, _b.set(q.x, q.y, q.z), _i); } else c.flinch(_d, 1); if (this.H.say(say, { who: c, pos: _b.set(q.x, q.y, q.z) })) any = true; }
    const its = this.g.items ? this.g.items.items : []; for (const it of its) { if (it.dead || it.heldBy) continue; _d.subVectors(it.pos, pos); const d = _d.length(); if (d > r || d < 0.01) continue; _d.divideScalar(d); if (dir && _d.dot(dir) < wide) continue; it.resting = false; it.vel.addScaledVector(_d, 4.5 * k * (1 - d / r) + 1); it.vel.y += 1.6 * k; } return any; }
  wobble(pos, k = 1) { const L = this.g.life; if (L && L.startle && k > 0.5) L.startle(pos, 0.8); const T = this.g.room.tree; this.shake = 1; if (this.g.details && this.g.details.shake) this.g.details.shake(pos, k); void T; }
}
const UP = V(0, 1, 0), NONE = [], _t = new THREE.Color();
export { LOOKS, UP };
