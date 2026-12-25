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
