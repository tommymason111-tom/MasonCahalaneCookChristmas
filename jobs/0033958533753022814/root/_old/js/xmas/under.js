// THE SOFT DARK UNDER EVERYTHING ELSE. People's feet and the family's cars have had theirs since the light went in (lightfeet.js); this is the same for whatever can be picked up, put down or
// thrown: mugs, plates, food, presents, cushions, chairs, and Teddy. Without it they all looked laid on top of the picture instead of stood on the table. It's as wide and as long as the thing is,
// turned the way it's turned, dark right at its edge and gone a couple of centimetres out; lift the thing and it spreads and fades. All of it goes in the one draw that was there already.
//   under = new Under(game); under.tick()      each picture, last thing (after items.keepUp and loose.keepUp)
//   What's lying still is worked out once and kept (what it's stood on, and how near the edge: nothing dark ever hangs out over the end of a shelf). Only what's moving is looked at each picture, and only its own place in the list is written and sent.
import * as THREE from 'three';
import * as feet from '../lightfeet.js';
import { foodSize } from '../foods.js'; import { LIGHT } from '../lightpacks.js'; import { BIG_HEADSET } from '../quality.js';
// (how far off they're worth having: past that you'd not see them. Nearer in a headset, where there's least to spare)
const ROOM = feet.THINGS, FAR = BIG_HEADSET ? 4.5 : 7.5, SLICE = 16, _c = new THREE.Vector3(), _q = new THREE.Quaternion(), S = { a: 0, b: 0, h: 0, fx: 0, fz: 1, round: false };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// a box of this size (half of it), turned like that, seen from above: which way it lies, half its length and width, and half how tall it stands
function lie(hx, hy, hz, q) { const { x, y, z, w } = q, H = [hx, hy, hz], X = AX, Y = AY, Z = AZ; X[0] = 1 - 2 * (y * y + z * z); X[1] = 2 * (x * y - z * w); X[2] = 2 * (x * z + y * w); Y[0] = 2 * (x * y + z * w); Y[1] = 1 - 2 * (x * x + z * z); Y[2] = 2 * (y * z - x * w); Z[0] = 2 * (x * z - y * w); Z[1] = 2 * (y * z + x * w); Z[2] = 1 - 2 * (x * x + y * y);
  let k = 0, m = -1; for (let i = 0; i < 3; i++) { const l = Math.hypot(X[i], Z[i]) * H[i]; if (l > m) { m = l; k = i; } } const n = Math.hypot(X[k], Z[k]) || 1, fx = X[k] / n, fz = Z[k] / n; S.fx = fx; S.fz = fz; S.a = S.b = S.h = 0; for (let i = 0; i < 3; i++) { S.a += Math.abs(-X[i] * fz + Z[i] * fx) * H[i]; S.b += Math.abs(X[i] * fx + Z[i] * fz) * H[i]; S.h += Math.abs(Y[i]) * H[i]; } }
const AX = [0, 0, 0], AY = [0, 0, 0], AZ = [0, 0, 0];
export class Under {
  constructor(game) { this.g = game; this.solo = !LIGHT[game.room.placeId]; if (this.solo) feet.ready(game.scene); this.L = []; this.next = []; this.at = 0; this.turn = 0; this.n = 0; this.dirty = true; this.R = FAR; this.food = new Map(); feet.things(this); }
  dispose() { feet.things(null); this.L.length = this.next.length = 0; }
  // where its middle is, how it's turned and how big it is. False: it's in nobody's way (in a hand it still has one, further down)
  of(t) {
    if (t.def) { const o = t.obj, p = o.position; if (t.dead || !o.visible || o.parent !== this.g.scene) return false; let z = this.food.get(t.type); if (!z) { const f = foodSize(t.type); this.food.set(t.type, z = { r: f.wide, hy: f.h / 2, my: (f.low + f.high) / 2 }); } const k = (t.sizeK || 1) * o.scale.x, c = o.children[0], cy = c ? c.position.y : 0, q = o.quaternion;
      const up = 1 - 2 * (q.x * q.x + q.z * q.z), y = z.my * k + cy * k; _c.set(p.x + 2 * (q.x * q.y - q.z * q.w) * y, p.y + up * y, p.z + 2 * (q.y * q.z + q.x * q.w) * y); lie(z.r * k * 0.92, z.hy * k, z.r * k * 0.92, q); S.round = Math.abs(up) > 0.8; return true; }
    const s = t.shape && t.shape.size, m = t.mesh; if (!s || !m.visible || !m.parent) return false; this.g.loose.centreOf(t, _c); m.matrixWorld.decompose(_p, _q, _s); lie(s.x / 2, s.y / 2, s.z / 2, _q); if (t._disc === undefined) t._disc = DISC.test(t.name || t.kind || ''); S.round = S.a > S.b * 0.88 && (t._disc || S.a < 0.13) && s.y > 0.02; return true; }
  still(t) { return t.def ? t.resting && !t.heldBy : !t.vel && !t.heldBy && t !== this.g.loose.held; }
  // its patch, worked out: into e.m (x, y, z, half its width and length with the soft edge, how much of that is solid, how dark, which way it's turned). quick: it's moving, so no looking for edges
  work(e, quick) {
    const t = e.t, m = e.m, R = this.g.room; m[6] = 0; if (!this.of(t)) return; const { a, b, h, fx, fz } = S, x = _c.x, z = _c.z, low = _c.y - h; let y = R.drawnOn ? R.drawnOn(x, z, low + 0.035, quick ? 1.3 : 0.09) : null; if (y === null) { e.wait = true; return; } e.wait = false;
    if (!(y > -1e8)) { y = this.g.items.floor(x, z); if (Math.abs(low - y) > (quick ? 1.3 : 0.09)) return; } const up = Math.max(0, low - y), k = 1 - up / 0.75; if (k <= 0) return;
    const p = clamp(0.012 + h * 0.34, 0.008, 0.055) * (1 + up * 5), tall = clamp((h - 0.0015) / 0.012, 0, 1); if (!tall) return; let l = p, r = p, f = p, c = p;
    if (!quick && y > this.g.items.floor(x, z) + 0.05) { const on = (d, s) => { const X = x + fx * d + fz * s, Z = z + fz * d - fx * s, v = R.drawnOn(X, Z, y + 0.02, 0.03); return v > -1e8; }, far = (d, s) => { for (let i = 3; i > 0; i--) if (on(d ? Math.sign(d) * (b + p * i / 3) : 0, s ? Math.sign(s) * (a + p * i / 3) : 0)) return p * i / 3; return -0.12 * (d ? b : a); }; f = far(1, 0); c = far(-1, 0); r = far(0, 1); l = far(0, -1); }
    const A = a + (l + r) / 2, B = b + (f + c) / 2, da = (r - l) / 2, db = (f - c) / 2; m[0] = x + fx * db + fz * da; m[1] = y + 0.0035; m[2] = z + fz * db - fx * da; m[3] = A; m[4] = B; const q = S.round ? 0.45 : 0.8; m[5] = q * Math.min(1, a / A); m[7] = q * Math.min(1, b / B); m[6] = 0.52 * tall * k * k / (1 + up * 2); m[8] = fx; m[9] = fz; }
  // everything about, a few at a time: whatever's near enough gets one
  look(P) {
    const g = this.g, A = g.loose ? g.loose.list : NO, B = g.items.items, n = A.length + B.length, end = Math.min(n, this.at + SLICE), r2 = this.R * this.R; for (let i = this.at; i < end; i++) { const t = i < A.length ? A[i] : B[i - A.length]; let x, y, z; if (t.def) { if (t.dead) continue; ({ x, y, z } = t.obj.position); } else { const w = t.mesh.matrixWorld.elements; x = w[12]; y = w[13]; z = w[14]; } if ((x - P.x) ** 2 + (z - P.z) ** 2 > r2 || Math.abs(y - P.y) > 4) continue; this.next.push(t); }
    this.at = end; if (end < n) return; this.at = 0; if (this.next.length > ROOM) { this.R = Math.max(2.5, this.R * 0.88); this.next.length = ROOM; } else if (this.next.length < ROOM * 0.7) this.R = Math.min(FAR, this.R * 1.06); const N = this.next; let same = N.length === this.n; for (let i = 0; i < N.length; i++) { const t = N[i]; if (this.L[i] !== t._u) same = false; this.L[i] = t._u || (t._u = { t, m: new Float32Array(10), x: NaN, y: 0, z: 0, q: 0, wait: false, live: false, still: 0 }); if (this.L[i].t !== t) same = false; } if (!same) { this.L.length = this.n = N.length; this.dirty = true; } N.length = 0; }
  // each picture: whatever's on the move, and a few of those lying still, in turn (one of them picked up is noticed within a tenth of a second, and is on the move from then on)
  tick() {
    const g = this.g, P = g.player.head; if (g.room.floorSeen) { this.look(P); if (this.dirty) { this.dirty = false; feet.changed(); } const L = this.L, n = this.n; for (let i = 0; i < n; i++) if (L[i].live) this.check(i, L[i]); this.left = 6; for (let k = Math.min(n, 16); k > 0 && this.left > 0; k--) { const i = this.turn = (this.turn + 1) % n; if (!L[i].live) this.check(i, L[i]); } }      // (not till the house's shapes are known: there'd be nothing to ask. And six worked out in a picture at most, so a roomful never comes all at once)
    for (const c of g.cast) this.own(c); if (this.solo) feet.update(g.scene, g.cast, g.room.floorAt, 1); }      // (solo: a house without its own light yet, so nobody else asks for them)
  // is it where it was? Then there's nothing to do. Moved: a quick look at what's under it, and once it's been still for a moment, a proper one
  check(i, e) {
    const t = e.t, d = !!t.def, p = d ? t.obj.position : t.mesh.position, q = d ? t.obj.quaternion : t.mesh.quaternion, s = q.x + q.y * 1.7 + q.z * 2.3 + (d ? t.obj.scale.x * 5 + (t.dead || !t.obj.visible ? 90 : 0) : t.mesh.visible ? 0 : 90), same = p.x === e.x && p.y === e.y && p.z === e.z && s === e.q; let quick = e.live = !this.still(t);
    if (same) { e.still = e.live ? Math.min(9, e.still + 1) : e.still < 8 ? 8 : 9; if (!e.wait && e.still !== 8) return; quick = false; } else e.still = quick ? 0 : 9; e.x = p.x; e.y = p.y; e.z = p.z; e.q = s; this.left--; this.work(e, quick); this.write(feet.slot, i, e.m); }
  // written where they're drawn from: each has its own place in the list, nothing in it if there's nothing to show
  write(one, i, m) { if (m[6] > 0.02) one(i, m[0], m[1], m[2], m[3] * 2, m[4] * 2, m[6], m[8], m[9], m[5], m[7]); else one(i, 0, 0, 0, 0, 0, 0); }
  put(one) { for (let i = 0; i < this.n; i++) this.write(one, i, this.L[i].m); return this.n; }
  // (everybody's had a dark round picture of their own since the start, a draw each, 4 mm over the bare boards: under the carpet, so nobody's ever seen it)
  own(c) { const o = c.fx && c.fx.children[0]; if (o && o.visible && o.isMesh) o.visible = false; }
  // what's always on the move, each picture: the neighbours, and Teddy (four paws and his tummy over the top of them; none while he's in somebody's arms)
  more(i, one, most) { const g = this.g, P = g.player.head, N = g.npc && g.npc.on, F = this.floor || (this.floor = (x, z) => (g.room.floorTop ? g.room.floorTop(x, z) : g.room.floorAt ? g.room.floorAt(x, z) || 0 : 0)); if (N) for (const c of N) { const at = c.rag && c.rag.root; if (at && (at.x - P.x) ** 2 + (at.z - P.z) ** 2 < 196) { this.own(c); i = feet.person(c, i, F, c.faded === undefined ? 1 : c.faded); } }
    const T = g.teddy, b = T && !T.gone && T.shade; if (b && b.on && i < most && T.root.visible) { const w = T.root.matrixWorld.elements, n = Math.hypot(w[8], w[10]) || 1, fx = w[8] / n, fz = w[10] / n, y = F(w[12], w[14]), up = Math.max(0, w[13] - y), k = 1 - up / 0.8; if (k > 0) one(i++, w[12] + fx * b.z, y + 0.0045, w[14] + fz * b.z, 0.34 * (1 + up), 0.56 * b.long * (1 + up), 0.55 * k * k, fx, fz, 0.1, 0.3); }
    return i; }
}
const DISC = /\b(bowl|plate|tin|tub|pot|globe|dish|wreath|bauble)/i;      // (round, however big: a small square one's as good as round)
const NO = [], _p = new THREE.Vector3(), _s = new THREE.Vector3();
