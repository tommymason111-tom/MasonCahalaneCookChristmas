// THE CLUBHOUSE'S THINGS (extras/clubhouse.js fetches this as you walk up). One class to a kind of thing, in the club_*.js files WHAT names; this is what they share:
//   C.E, C.g, C.club, C.group      the extras (E.tell and all that), the game, levels/clubin.js's ClubInside, and what the room's drawn in. Everything's in the building's own metres
//   C.lift                         taking one thing out of the room's shapes so it can move (club_lift.js)
//   C.spot({ at, half, ry, far, size, word, hint, on, use })   something to point at. at, half, ry: a box round it. far: how far off it'll do. on(): is it there to be used just now?
//                                  word: what the button on a screen says when you're looking at it (or a function). hint: a few words, said once, the first time you point at it
//                                  use(at, h, k): it's been pressed (at: just where. h: the hand, or null for a screen. k: 'sel' the trigger, 'sq' the grip, 'tap', or 'button')
//   C.say(name, x, y, z, vol)      a sound from there       C.once(key, text)   how something's done, said once a visit (in the headset: on your left wrist)
//   C.someone(a, b, r)             whoever's in the way between two places (the building's metres), or null
//   C.floor(x, z, y)               the highest thing under a place
// IN THE HEADSET whatever your empty hand points at is lit the way everything else is (reach.js's ring and line), and the trigger or the grip uses it. Food, loose things, doors and
// Teddy come first. ON A SCREEN it's a tap (or the button, while you're looking at it).
//   each class: constructor(C), async load(), update(dt), and if it wants them press(h, k), tap(ray), word, sit(), dim(k) (the lights: 1 on, less off), reset(), dispose()
import * as THREE from 'three';
import { picture } from '../pace.js';
import { sfx } from '../audio.js';
import { more } from './stretch.js';
import { Lift } from './club_lift.js';

const WHAT = ['darts', 'telly', 'chairs', 'doors', 'lights', 'juke', 'fan', 'sway', 'tree', 'blinds', 'bingo', 'boards'];
const V = () => new THREE.Vector3(), _o = V(), _d = V(), _p = V(), _q = V(), _w = V(), _c = V(), _quat = new THREE.Quaternion(), AIM = { s: null, t: 0, at: V() };
const free = (h) => h.tracked && !h.isHand && h.ctrl && !h.held && !h.heldPart && !h.remoteGrab && !h.extra && !h.door && !(h.own && h.own.cue);
export { free };

export class ClubThings {
  constructor(E, club) { this.E = E; this.g = E.g; this.club = club; this.group = club.group; this.lift = new Lift(club); this.spots = []; this.parts = []; this.by = {}; this.t = 0; this.told = new Set(); this.over = [null, null]; this.look = null; this.lookT = 0; this.inv = club.group.matrixWorld.clone().invert(); this.me = V(); this.dead = false; }
  async load() { const rest = () => new Promise(r => setTimeout(r, 30)).then(picture); for (const n of WHAT) { try { const m = await import(`./club_${n}.js`); if (this.dead || !this.lift.ok) return; const it = new m.default(this); if (it.load) await it.load(); if (this.dead || !this.lift.ok) { it.dispose && it.dispose(); return; } this.parts.push(it); this.by[n] = it; } catch (e) { console.warn('clubhouse ' + n, e); } await rest(); } }
  get xr() { return this.g.renderer.xr.isPresenting; }
  get calm() { return this.E.calm; }

  // ---- what they share
  spot(s) { s.at = V().set(...s.at); s.half = V().set(...s.half); s.c = Math.cos(s.ry || 0); s.s = Math.sin(s.ry || 0); s.far = s.far || 4.5; s.size = s.size || Math.max(s.half.x, s.half.y, s.half.z); this.spots.push(s); return s; }
  local(p, out) { return out.copy(p).applyMatrix4(this.inv); }
  world(x, y, z, out = V()) { return out.set(x, y, z).applyMatrix4(this.group.matrixWorld); }
  say(name, x, y, z, vol = 1) { sfx(name, this.world(x, y, z, _w), vol); }
  once(key, text, secs = 3) { if (this.told.has(key)) return; this.told.add(key); const m = /^(?:The )?([^:!]{2,16})[:!] (.+)$/.exec(text), up = (s) => s[0].toUpperCase() + s.slice(1); if (this.g.hud) this.g.hud.tip('club', { title: m ? up(m[1]) : 'The clubhouse', line: m ? up(m[2]) : text, flat: text }, secs); }
  hint(text, secs = 3) { if (this.g.hud) this.g.hud.toast(text, secs); }
  floor(x, z, y = 9) { this.world(x, 0, z, _w); return this.club.top(_w.x, _w.z, y); }
  people() { return this.g.npc && this.g.npc.on ? this.g.npc.on.length ? this.g.cast.concat(this.g.npc.on) : this.g.cast : this.g.cast; }
  // is anybody on the way from a to b (each a place in the building)? r: how wide what's going there is
  someone(a, b, r = 0.03) { this.world(a.x, a.y, a.z, _p); this.world(b.x, b.y, b.z, _q).sub(_p); const L2 = Math.max(1e-6, _q.lengthSq());
    for (const c of this.people()) { if (!c.rag || !c.rag.root || Math.abs(c.pos.x - _p.x) > 12 || Math.abs(c.pos.z - _p.z) > 12) continue; for (const q of c.rag.list) { const m = q.body.position, x = m.x - _p.x, y = m.y - _p.y, z = m.z - _p.z, u = Math.max(0, Math.min(1, (x * _q.x + y * _q.y + z * _q.z) / L2)), dx = x - _q.x * u, dy = y - _q.y * u, dz = z - _q.z * u, R = (q.radius || 0.1) + r; if (dx * dx + dy * dy + dz * dz < R * R) return { c, part: q, u }; } } return null; }
  // the building's own ray for a real one
  ray(o, d) { _o.copy(o).applyMatrix4(this.inv); _d.copy(d).transformDirection(this.inv); return this; }
  // what that ray's on: the nearest spot (ease: how much bigger everything counts as, a metre away and further)
  pick(ease = 0) {
    AIM.s = null; AIM.t = 1e9; for (const s of this.spots) { if (s.on && !s.on()) continue; const x = _o.x - s.at.x, z = _o.z - s.at.z, a = x * s.c - z * s.s, b = _o.y - s.at.y, c = x * s.s + z * s.c, da = _d.x * s.c - _d.z * s.s, db = _d.y, dc = _d.x * s.s + _d.z * s.c, D = Math.hypot(a, b, c); if (D > s.far + s.size) continue; const e = ease * (0.4 + D * 0.6);
      let lo = 0, hi = s.far; for (let k = 0; k < 3; k++) { const p = k ? k > 1 ? c : b : a, q = k ? k > 1 ? dc : db : da, h = (k ? k > 1 ? s.half.z : s.half.y : s.half.x) + e; if (Math.abs(q) < 1e-6) { if (Math.abs(p) > h) hi = -1; continue; } const t0 = (-h - p) / q, t1 = (h - p) / q; lo = Math.max(lo, Math.min(t0, t1)); hi = Math.min(hi, Math.max(t0, t1)); } if (hi < lo || lo >= AIM.t) continue; AIM.t = lo; AIM.s = s; }
    if (AIM.s) AIM.at.copy(_d).multiplyScalar(AIM.t).add(_o); return AIM.s ? AIM : null;
  }
  // what a hand's on: right at it, it's that, whichever way the controller's pointing; or what it points at; or, up high, what it's nearly at
  at(h) { return this.touch(h, 0.05) || this.handRay(h).pick(0.03) || this.touch(h, 0.08, 1); }
  touch(h, r, up = 0) { this.local(h.pos, _o); let best = null, bd = 9; for (const s of this.spots) { if (s.on && !s.on()) continue; const x = _o.x - s.at.x, z = _o.z - s.at.z, a = x * s.c - z * s.s, b = _o.y - s.at.y, c = x * s.s + z * s.c, d = Math.hypot(Math.max(0, Math.abs(a) - s.half.x), Math.max(0, Math.abs(b) - s.half.y), Math.max(0, Math.abs(c) - s.half.z)), m = r + (up ? more(this.g.player, this.g.player.head.y + s.at.y - s.half.y - this.me.y) : 0); if (d > m || d - m >= bd) continue; bd = d - m; best = s;
      const u = Math.max(-s.half.x, Math.min(s.half.x, a)), w = Math.max(-s.half.z, Math.min(s.half.z, c)); AIM.at.set(s.at.x + u * s.c + w * s.s, s.at.y + Math.max(-s.half.y, Math.min(s.half.y, b)), s.at.z - u * s.s + w * s.c); } if (!best) return null; AIM.s = best; AIM.t = 0; return AIM; }
  // (its own line, out of the front of the controller)
  handRay(h) { h.ctrl.getWorldPosition(_p); _q.set(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(_quat)); return this.ray(_p, _q); }

  // ---- every picture
  update(dt) {
    this.t += dt; this.local(this.g.player.head, this.me); const calm = this.calm; for (const it of this.parts) if (it.update) try { it.update(dt); } catch (e) { if (!it.bad) { it.bad = true; console.warn('clubhouse', e); } }
    if (this.xr) this.point(); else if ((this.lookT -= dt) < 0) { this.lookT = 0.12; this.look = null; const p = this.g.player; if (!calm && !p.seated && !(p.flatHolder && p.flatHolder.held) && !(this.g.loose && this.g.loose.held)) { const cam = this.E.o.camera; cam.getWorldPosition(_p); cam.getWorldDirection(_q); const A = this.ray(_p, _q).pick(0.03); if (A && A.s.word) { this.look = A.s; this.lookAt = (this.lookAt || V()).copy(A.at); } } }
  }
  point() {
    const p = this.g.player, R = p.reach, off = this.calm || p.menuLock || p.handsOff || p.noGrab || p.wheelOpen || p.emoteLock; for (let i = 0; i < 2; i++) { const h = p.hands[i], S = R && R.sides[i]; let s = null; if (!off && S && free(h) && !(h.aim && h.aim.k) && !h.teddy) { const A = this.at(h); if (A) { s = A.s;
      this.world(s.at.x, s.at.y, s.at.z, _c); if (s.follow) this.world(A.at.x, A.at.y, A.at.z, _c); h.ctrl.getWorldPosition(_p); if (S.line) { const q = S.line.geometry.attributes.position; q.setXYZ(0, _p.x, _p.y, _p.z); q.setXYZ(1, _c.x, _c.y, _c.z); q.needsUpdate = true; S.line.visible = true; } if (S.ring && !s.noRing) { S.ring.material.color.setHex(0xffffff); this.E.o.camera.getWorldPosition(_p); S.ring.position.copy(_c); S.ring.lookAt(_p); S.ring.scale.setScalar(Math.max(0.8, Math.min(9, s.size / 0.052 * 0.8))); S.ring.visible = true; } } }
      if (s !== this.over[i]) { this.over[i] = s; if (s) { h.pulse(0.15, 18); if (s.hint) this.once(s.key || s.hint, s.hint); } } }
  }
  use(s, at, h, k) { if (h) h.pulse(0.6, 45); try { return s.use(at.clone(), h, k) !== false; } catch (e) { console.warn('clubhouse', e); return true; } }
  press(h, k) { if (this.calm || !this.xr) return false; for (const it of this.parts) if (it.press && it.press(h, k)) return true; if (!free(h) || h.aim && h.aim.k || h.teddy) return false; const A = this.at(h); if (!A) return false; const i = this.g.player.hands.indexOf(h); if (this.over[i] !== A.s) return false; return this.use(A.s, A.at, h, k); }
  // (ray: a real one. Somebody nearer than it, and it's them you tapped)
  tap(ray) { if (this.calm) return false; for (const it of this.parts) if (it.tap && it.tap(ray)) return true; const A = this.ray(ray.origin, ray.direction).pick(0.012); if (!A) return false; const s = A.s, at = A.at.clone(); if (this.someone(this.local(ray.origin, V()), at, 0.02)) return false; return this.use(s, at, null, 'tap'); }
  seatBy() { const h = this.g.player.head; for (const s of this.club.seats()) if (Math.hypot(s.x - h.x, s.z - h.z) < 1.25) return true; return false; }
  get word() { if (this.calm || this.xr) return null; for (const it of this.parts) { const w = it.word; if (typeof w === 'string' && w) return w; } const s = this.look; return s && (!s.on || s.on()) && !this.seatBy() ? (typeof s.word === 'function' ? s.word() : s.word) : null; }
  sit() { if (!this.word) return false; for (const it of this.parts) if (typeof it.word === 'string' && it.word) return it.sit(); return this.use(this.look, this.lookAt, null, 'button'); }
  reset() { for (const it of this.parts) if (it.reset) try { it.reset(); } catch (e) { console.warn('clubhouse', e); } this.over = [null, null]; this.look = null; }
  dispose() { this.dead = true; for (const it of this.parts) try { it.dispose && it.dispose(); } catch (e) { console.warn('clubhouse', e); } this.parts.length = 0; this.spots.length = 0; this.lift.dispose(); }
}
