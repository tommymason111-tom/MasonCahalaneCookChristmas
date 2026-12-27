// THE BACKFLIP (tinsel.js): jump, up in the air, and over backwards he goes, once, in about 0.8 s: slow into it, quick through the middle, slow out of it. Pressed again on the way, the second follows straight on from the first.
//   In the headset your view goes over with him, about your own head, and your hands with it (BACKFLIPS TURN YOUR VIEW, in the comfort panel: vrcomfort.js flip). On a screen the picture goes over.
//   Whatever stops it, landing, a line, a wall, it's finished off quickly and smoothly and it comes back exactly level: nothing's added up, the room's put back where it was after every picture.
//   Only the picture's turned (tilt: main.js, either side of drawing it). Everything the game works out, where he is, what he's pointing at, is as if he were upright
import * as THREE from 'three';
const V = () => new THREE.Vector3(), _a = V(), _q = new THREE.Quaternion(), ROUND = Math.PI * 2, LONG = 0.8, STOP = 0.32;

export class Flip {
  constructor(H, T) { this.H = H; this.T = T; this.goal = 0; this.a = 0; this.w = 0; this.t = 0; this.long = 1; this.a0 = this.w0 = 0; this.axis = V().set(1, 0, 0); this.pos = V(); this.q = new THREE.Quaternion(); this.tipped = false; this.cut = false; this.items = [[V(), new THREE.Quaternion(), null], [V(), new THREE.Quaternion(), null]]; }
  off() { this.goal = this.a = this.w = 0; this.t = this.long = 1; this.cut = false; if (this.tipped) this.tilt(false); }
  get on() { return this.goal > 0 || this.a !== 0; }
  get turns() { const C = this.H.g.player.comfort; return !C || C.flip !== false; }
  // (from wherever he's got to, and however fast he's going round, to there in so long)
  plan(goal, long) { this.a0 = this.a; this.w0 = this.w; this.goal = goal; this.t = 0; this.long = long; }
  go() { const L = this.H.look, l = Math.hypot(L.x, L.z) || 1; if (!this.on) { this.axis.set(-L.z / l, 0, L.x / l); this.a = this.w = 0; this.plan(ROUND, LONG); } else this.plan(this.goal + ROUND, Math.max(0.05, this.long - this.t) + LONG * 0.85); this.cut = false; }
  // it's over: on round the way he's going, or back, if he'd hardly begun
  hurry() { if (!this.on || this.cut) return; this.cut = true; const left = Math.ceil((this.a - 0.7) / ROUND) * ROUND; this.plan(Math.max(0, left), Math.min(STOP, Math.max(0.12, this.long - this.t))); }
  update(dt) {
    if (!this.on) return; const u = Math.min(1, (this.t += dt) / this.long); if (u >= 1) { this.a = this.w = this.goal = 0; this.cut = false; return; }
    const n = u * u, m = n * u, D = this.long; this.a = (2 * m - 3 * n + 1) * this.a0 + (m - 2 * n + u) * D * this.w0 + (3 * n - 2 * m) * this.goal; this.w = ((6 * n - 6 * u) * this.a0 + (6 * u - 6 * n) * this.goal) / D + (3 * n - 4 * u + 1) * this.w0;
    if (!this.H.xr && this.turns) { const c = this.H.o.camera; c.rotateX(this.a); c.updateMatrixWorld(true); } }
  // a place in the room, turned over with him
  turn(v) { return v.sub(this.H.g.player.head).applyQuaternion(_q).add(this.H.g.player.head); }
  // the room he's stood in, tipped over about his head just for the picture, and put back
  tilt(on) {
    const P = this.H.g.player, R = P.rig; if (!on) { if (!this.tipped) return; this.tipped = false; R.position.copy(this.pos); R.quaternion.copy(this.q); R.updateMatrixWorld(true); for (const s of this.items) if (s[2]) { s[2].position.copy(s[0]); s[2].quaternion.copy(s[1]); s[2] = null; } return; }
    if (this.tipped || !this.a || !this.H.xr || !this.turns) return; this.tipped = true; this.pos.copy(R.position); this.q.copy(R.quaternion); _q.setFromAxisAngle(this.axis, this.a); this.turn(R.position); R.quaternion.premultiply(_q); R.updateMatrixWorld(true);
    // (and what's in his hands, and the ends of his cords)
    P.hands.forEach((h, i) => { const o = h.held && !h.held.dead && h.held.obj, s = this.items[i]; if (!o || !s) return; s[0].copy(o.position); s[1].copy(o.quaternion); s[2] = o; this.turn(o.position); o.quaternion.premultiply(_q); });
    for (const l of this.T.lines) if (l.mode === 'held' && l.hand) this.turn(l.mat.uniforms.uA.value); }
}
