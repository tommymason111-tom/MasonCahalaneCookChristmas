// WHO A HERO'S POINTING AT, and having them stand still for it (tinsel_parcel.js, snow.js). Everybody: the family, and the neighbours when they're about.
import * as THREE from 'three';
const _a = new THREE.Vector3(), HIT = {};
export class Folk {
  constructor(H, far = 16) { this.H = H; this.far = far; }
  get people() { const g = this.H.g, n = g.npc; return n && n.all && n.all.length ? n.all : g.cast; }
  ok(c) { const r = c.rag; return !!r && !!r.mesh && r.group.visible && r.mode === 'anim' && !c.down && !c.hidden && !c.wrapped && !c.slip && !c.stayPut && c.state !== 'grabbed' && c !== this.H.g.player.me && !(c.life && c.life.k === 'fight'); }
  ground(x, z) { const R = this.H.g.room; return R.floorAt ? R.floorAt(x, z) || 0 : 0; }
  // who that hand's pointing at (wide: how far off the line, as a share of how far away they are, still counts). Not through a wall
  aimed(h, from = h.palm, way = h.aim, wide = 0.1) {
    let best = null, bs = 1e9; const flat = Math.hypot(way.x, way.z); if (flat < 0.1) return null; for (const c of this.people) { if (!this.ok(c)) continue; const R = c.rag.root; _a.set(R.x - from.x, 0, R.z - from.z); const far = _a.length(); if (far > this.far || far < 0.4 || _a.x * way.x + _a.z * way.z <= 0) continue; const y = this.ground(R.x, R.z), ty = from.y + way.y * far / flat, off = Math.abs(_a.x * way.z - _a.z * way.x) / flat, miss = Math.hypot(off, Math.max(0, y - ty, ty - y - (c.rag.height || 1.7))); if (miss > 0.3 + far * wide) continue; const s = miss + far * 0.05; if (s < bs) { bs = s; best = c; } }
    if (best) { const R = best.rag.root; _a.set(R.x, this.ground(R.x, R.z) + 1.1, R.z).sub(from); const d = _a.length(); if (this.H.body.ray(from, _a.divideScalar(d), Math.max(0.1, d - 0.5), HIT)) return null; } return best; }
  // whatever they were doing's over: they're ours for a moment. free() gives them back
  take(c) { const L = this.H.g.life; if (L && c.life) { if (L.habits && c.habit) L.habits.stop(c); L.release(c); } c.active = false; c.wrapped = true; c.moveTarget = null; c.path = null; if (c.state === 'walk') { c.state = 'idle'; c.stateT = 0; } }
  free(c, wait = 1.5 + Math.random() * 2) { c.wrapped = false; if (!c.rag) return; c.faceYaw = null; c.active = true; c.life = { k: 'none', until: 0 }; c.nextMove = wait; }
}

// WHAT A HAND'S POINTING AT that could be had from here: something to eat or drink, or one of the house's loose things (loose.js: not the big ones, and never a keepsake).   { food: true, it } or { food: false, it }, or null
const _p = new THREE.Vector3(), _d = new THREE.Vector3(), HIT2 = {};
export const where = (q, out) => (q.food ? out.copy(q.it.pos) : q.L.centreOf(q.it, out));
export function thing(H, from, way, far = 14) {
  const g = H.g, L = g.loose; let best = null, bs = -1; const see = (p, room, it, food) => { _d.subVectors(p, from); const d = _d.length(); if (d < 0.6 || d > far) return; const c = _d.dot(way) / d, off = Math.sqrt(Math.max(0, 1 - c * c)) * d; if (c < 0.8 || off > room + d * 0.055) return; const s = 1 - off / (room + d * 0.055) - d * 0.03; if (s > bs) { bs = s; best = { food, it, L }; } };
  for (const it of g.items.items) if (!it.dead && !(it.heldBy && it.heldBy.pos)) see(it.pos, 0.06, it, true); if (L) for (const e of L.list) if (!e.keepsake && !e.heldBy && e !== L.held && (e.mass || 0.3) < 2 && (e.size || 1) < 0.8) see(L.centreOf(e, _p), Math.min(0.2, (e.size || 0.2) * 0.4), e, false);
  if (best) { where(best, _p).sub(from); const d = _p.length(); if (H.body.ray(from, _p.divideScalar(d), Math.max(0.1, d - 0.4), HIT2)) return null; } return best; }
// on its way: nobody's got it, and it's wherever it's put
export function carry(q, p) { const it = q.it; if (q.food) { if (it.heldBy && it.heldBy.held === it) it.heldBy.held = null; it.heldBy = null; it.resting = false; it.shelf = false; it.vel.set(0, 0, 0); it.pos.copy(p); if (it.prev) it.prev.copy(p); } else { if (!q.took) { q.took = true; q.L.take(it); } q.L.place(it, p, it.mesh.quaternion); } }
// and into that hand (or down on the ground, if it's full, or it's been let go of)
export function give(H, q, h, keep = true) { const g = H.g, P = g.player, it = q.it, r = h.raw; if (q.food) { if (r) { if (keep && !r.held && !r.extra) P.takeItem(r, it, true); } else if (P.flatGrab && !(P.flatHolder && P.flatHolder.held)) P.flatGrab(it); return; } const L = q.L; if (r) { if (keep && !r.held && !r.extra) L.takeVR(r, it); else { L.held = it; L.drop(new THREE.Vector3(0, 0.5, 0)); } } else if (!(P.flatHolder && P.flatHolder.held) && !L.held) L.grab(it); else { const o = L.held; L.held = it; L.drop(new THREE.Vector3(0, 0.5, 0)); L.held = o; } }
