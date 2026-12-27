// LAMP POSTS, BENCHES, BINS, TUBS (smash.js: lift, drop, throw): anything that's stood about out of doors that a car could knock over (crash_over.js), up and off with him, and thrown.
//
//   P = new Props(S)      P.find(x, z, far, look) -> { t, g, d } or null      P.grab(found, hand)      P.carry(dt)      P.let(hand, v)      P.back()
//
// It's knocked over by crash_over.js, as if a car had just leant on it: that takes it out of the picture it was in, tells the park it's gone and knows how to put it back. Only it's not left to fall: he's got hold of it.
import * as THREE from 'three';
import { sfx } from '../../audio.js';
import { Tumble, noise } from '../crash_fx.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, UP = V(0, 1, 0), X = V(1, 0, 0), Z = V(0, 0, 1), _p = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4();

export class Props {
  constructor(S, lift) { this.S = S; this.lift = lift; this.g = S.g; this.H = S.H; this.it = null; this.any = false; this.flying = []; }
  get K() { return this.lift.K; }
  find(x, z, far, look) { const K = this.K; if (!K || !K.over) return null; const Q = K.cell(x, z), L = []; const see = (t, r, kind) => { const d = Math.max(0, Math.hypot(t.x - x, t.z - z) - r); if (t.gone || d > far || (look && (t.x - x) * look.x + (t.z - z) * look.z < -0.2)) return; L.push([d, t, kind]); };
    for (const t of Q.O) see(t, t.r || 0.1, 'post'); if (!K.P) for (const t of Q.L) if (t.kind === 'house' && Math.max(t.hw, t.hl) < 0.75) see(t, Math.min(t.hw, t.hl), 'house'); L.sort((a, b) => a[0] - b[0]);
    for (const [d, t, kind] of L.slice(0, 3)) { let g = null; try { g = K.over.gives(kind, t, t.x, t.z); } catch (e) {} if (g && (g.how === 'lamp' || g.how === 'things' || (g.how === 'drawn' && !g.bush)) && g.kg < 140) return { t, g, d }; } return null; }
  grab({ t, g }, h) {
    const O = this.K.over, n = O.moving.length; let id = ''; if (g.how === 'things') id = O.about(t.x, t.z, 0.5).map(q => q.id).join(' '); O.fell(g, t, t.x, t.z, 0, 1, { ux: 0.02, uz: 0.02, w: 0 }, { x: t.x, z: t.z - 1, ry: 0, v: 0.01 }); this.any = true; if (O.moving.length <= n) return null; const m = O.moving.pop(), o = m.o, pole = !(m instanceof Tumble);
    // (what's stood on its foot is held by its middle, as everything else is: and falls that way too, once it's let go)
    if (pole) { if (m.parts.some(e => !e.l)) { O.moving.push(m); return null; } const h2 = m.tall / 2; _m.makeTranslation(0, -h2, 0); for (const e of m.parts) e.l.premultiply(_m); o.quaternion.copy(m.q0); o.position.y += h2; }
    this.it = { m, o, pole, tall: pole ? m.tall : m.h.y * 2, hands: new Set(h ? [h] : []), t: 0, q0: o.quaternion.clone(), ry: this.lift.yaw, a: 0, b: 0, was: o.position.clone(), v: V() }; const k = g.how === 'lamp' ? 'lamp' : /bench/.test(id) ? 'bench' : null; if (k && this.H.say) this.H.say(k, { pos: o.position.clone() }); sfx(g.sound === 'clank' ? 'hit_metal' : 'hit_ceramic', o.position, 0.9); noise('timber', o.position, 0.3); return m; }
  carry(dt) {
    const I = this.it, { o } = I, P = this.g.player, yaw = this.lift.yaw, fx = Math.sin(yaw), fz = Math.cos(yaw), vr = this.lift.xr && I.hands.size && [...I.hands].every(h => h.palm); I.t += dt; let x = 0, y = 0, z = 0;
    if (vr) { for (const h of I.hands) { x += h.palm.x; y += h.palm.y; z += h.palm.z; } const n = I.hands.size; x /= n; y /= n; z /= n; if (I.pole) y += I.tall / 2 - 1.05; else { y += I.tall / 2 + 0.03; x += fx * 0.12; z += fz * 0.12; } } else { const s = clamp(I.t / 0.5, 0, 1); if (I.pole) { x = P.head.x + fx * 0.75 - fz * -0.3; z = P.head.z + fz * 0.75 - fx * 0.3; y = P.head.y - 1.25 + 0.35 * s + I.tall / 2; } else { x = P.head.x + fx * 0.85; z = P.head.z + fz * 0.85; y = P.head.y + 0.22 + I.tall / 2; } }
    const g = this.S.floor(x, z), k = 1 - Math.exp(-(vr ? 16 : 10) * dt), p = o.position; y = Math.max(y, g + I.tall / 2 + 0.02); p.x += (x - p.x) * k; p.y += (y - p.y) * k; p.z += (z - p.z) * k; I.v.set(p.x - I.was.x, p.y - I.was.y, p.z - I.was.z).divideScalar(Math.max(dt, 1e-3)); I.was.copy(p); const e = 1 - Math.exp(-6 * dt), top = I.pole ? 0.05 : 0.09; I.a += (clamp(I.v.z * -top, -0.4, 0.4) - I.a) * e; I.b += (clamp(I.v.x * top, -0.4, 0.4) - I.b) * e;
    o.quaternion.setFromAxisAngle(X, I.a).multiply(_q.setFromAxisAngle(Z, I.b)).multiply(_q2.setFromAxisAngle(UP, yaw - I.ry)).multiply(I.q0); o.updateMatrix(); this.K.over.draw(I.m); if (this.S.inside(P.head.x, P.head.z)) this.let(null, null); }
  let(h, v) { const I = this.it; if (!I) return false; const hard = v && Math.hypot(v.x, v.y, v.z) > 1.4; if (!hard && h && I.hands.size > 1 && I.hands.has(h)) { I.hands.delete(h); return true; } this.it = null; const K = this.K, half = I.pole ? V(0.09, I.tall / 2, 0.09) : I.m.h, m = new Tumble(I.o, half, K.ground); m.p = I.o.position; m.q = I.o.quaternion;
    if (hard) { const s = this.lift.xr ? 3.6 : 1.15, l = Math.hypot(v.x, v.z) * s, c = Math.min(1, 17 / Math.max(l, 1e-3)); m.kick(v.x * s * c, clamp(v.y * (this.lift.xr ? 1.8 : 1.1), 1, 9), v.z * s * c, I.pole ? 5 : 4); sfx('whoosh', m.p, 1); } else m.v.set(0, 0, 0); m.i = Math.max(m.i, 0.05); K.over.go(m, I.m.parts, I.m.sound); this.flying.push({ m, t: 0 }); return true; }
  // what's been thrown stops at a wall. (crash_over.js's own fall flat where they're knocked, and never get that far)
  update(dt) { if (this.it) this.carry(dt); for (let i = this.flying.length - 1; i >= 0; i--) { const q = this.flying[i], { m } = q; q.t += dt; if (m.still || q.t > 9) { this.flying.splice(i, 1); continue; } const p = m.p; if (this.S.inside(p.x, p.z) && !(q.x === undefined)) { p.x = q.x; p.z = q.z; m.v.x *= -0.3; m.v.z *= -0.3; if (!q.hit) { q.hit = true; noise('thud', p, 0.8); } } else { q.x = p.x; q.z = p.z; } } }
  back() { this.it = null; this.flying.length = 0; if (this.any && this.K && this.K.over) try { this.K.over.mend(); if (this.K.P) { this.K.P.dirty = true; if (this.K.P.stops) this.K.P.stops.forget(); } this.K.cells.clear(); } catch (e) { console.warn('props', e); } this.any = false; }
}
