// SOMETHING YOU PICK UP AND USE (Lisa's scanner, the roll of wrapping paper). It's one of the house's loose things (loose.js), so it's picked up, put down,
// thrown and lit up the way everything else is; and while it's in your hand it does something:
//   headset    the trigger. (Taken with the trigger, it stays in your hand when that comes up; the grip lets go of it, as ever. Real fingers: a pinch holds it)
//   phone      tap where you want it, or the button on the right    computer: click, or E
// The loose thing itself carries the hooks the rest of the game asks about: `use` { word, go(ray) } (main.js) and `keep(h)` (player.js).
//   new Held(E, { name, mesh, mass, at: [x, y, z], quat, lean, nudge, curl, pull, word: () => 'BEEP' or '', go(ray, h), took(h), left() })
// The mesh's own space, in metres: nought in the middle of the fist round it, -Z ahead, up +Y. (lean: how far the grip rakes back, in degrees)
import * as THREE from 'three';
import { fist } from '../wheel.js';
import { thumb } from '../dream/guns_look.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rad = Math.PI / 180, _p = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = V(), _c = V(), _m = new THREE.Matrix4(), _i = new THREE.Matrix4(), X = V(1, 0, 0), UP = V(0, 1, 0), O = V(), ease = (t) => t * t * (3 - 2 * t);
const FLAT = { handedness: 'right', grip: null }, INV = {}; for (const s of ['left', 'right']) { const F = fist({ handedness: s }); INV[s] = new THREE.Matrix4().makeBasis(F.a, F.n, F.f).setPosition(F.at).invert(); }
const CURL = { thumb: 0.5, index: 0.5, middle: 0.80, ring: 0.82, pinky: 0.84 };
let styled = false;
export class Held {
  constructor(E, o) {
    this.E = E; this.o = o; this.g = E.g; this.p = E.g.player; this.L = E.o.loose; this.h = null; this.sq = this.was = false; this.k = 1; this.kick = 0; this.pull = 0; this.from = { p: V(), q: new THREE.Quaternion() }; this.aim = new THREE.Quaternion(); this.hand = null; this.look = V(); this.lookT = 0; this.pose = { ...(o.curl || CURL) };
    const m = o.mesh; m.name = m.name || 'extra ' + o.name; m.userData.live = true; m.position.set(...o.at); if (o.quat) m.quaternion.copy(o.quat); this.g.scene.add(m); m.updateMatrixWorld(true); this.at0 = m.position.clone(); this.q0 = m.quaternion.clone();
    const s = Math.sin((o.lean || 0) * rad), c = Math.cos((o.lean || 0) * rad), a = V(0, -c, s), f = V(0, -s, -c); this.H = {}; for (const k of ['left', 'right']) { const n = k === 'left' ? V().crossVectors(a, f) : V().crossVectors(f, a); this.H[k] = new THREE.Matrix4().makeBasis(a, n, f).setPosition(...(o.nudge || [0, 0, 0])).multiply(INV[k]); }
    const e = this.e = { mesh: m, kind: 'object', name: o.name, mass: o.mass || 0.3 }; this.g.room.loose.push(e); this.L.refresh(); e.grip = { p: V(), q: new THREE.Quaternion(), curl: 0.8, type: 'shaft', pose: this.pose };      // (its own grip, not one worked out from its shape. 'shaft': the fingertips don't nudge it about)
    const me = this; e.use = { get word() { return me.ready ? o.word() : ''; }, go(ray) { if (!me.ready || !o.word()) return false; return o.go(ray, null) !== false; } }; e.keep = (h) => !h.isHand && !this.sq;
    if (!styled) { styled = true; const st = document.createElement('style'); st.textContent = '#btn-eat[data-l="BEEP"] { --bc: rgba(214,24,34,0.9); --glow: #ff5a4a; } #btn-eat[data-l="BEEP"]::before { content: "🏷️"; } #btn-eat[data-l="WRAP"] { --bc: rgba(200,30,90,0.9); --glow: #ff8ac0; } #btn-eat[data-l="WRAP"]::before { content: "🎁"; }'; document.head.appendChild(st); }
  }
  // point it at this for a moment (a phone: where you tapped)
  lookAt(v, secs = 0.4) { this.look.copy(v); this.lookT = secs; }
  // it's in your hand and you could use it
  get ready() { return !!this.h && !this.E.calm && !this.p.menuLock && !this.p.handsOff; }
  get flat() { return this.h === FLAT; }
  buzz(k, ms) { const h = this.h; if (h && h.pulse) h.pulse(k, ms); }
  update(dt) {
    const e = this.e, p = this.p, h = e.heldBy || (this.L.held === e ? FLAT : null);
    if (h !== this.h) { this.free(); if (this.h && !h) { this.h = null; this.o.left && this.o.left(); } if (h) { const s = e.snap; this.h = h; this.k = 0; this.was = !!h.sel; this.from.p.copy(s ? s.p : e.mesh.position); this.from.q.copy(s ? s.q : e.mesh.quaternion); this.o.took && this.o.took(h); } }
    if (!h) return; if (this.E.calm) { this.home(); return; }
    this.sq = !!h.sq; const down = !!h.sel;
    this.kick *= Math.exp(-dt * 14); this.pull += ((down || this.kick > 0.3 ? 1 : 0) - this.pull) * Math.min(1, dt * 26); this.k = Math.min(1, this.k + dt / 0.18); this.pose.index = CURL.index + 0.16 * this.pull;
    this.lookT -= dt; this.place(h);
    // (the trigger, once it's pointed where your hand is: loose.js has only just held it its own way, and a shot from there went into the floor)
    if (!h.isHand && h !== FLAT) { if (down && !this.was && this.ready) this.o.go(null, h); this.was = down; }
  }
  // where it is: in the middle of your fist, pointed where your hand is (a screen: at whatever's in the middle of it)
  place(h) {
    const p = this.p, m = this.e.mesh, side = h.handedness === 'left' ? 'left' : 'right'; let root = null;
    if (h === FLAT) { const c = p.camera, G = FLAT.grip = p.flatGrip; if (!G) return; c.updateWorldMatrix(true, false); G.updateWorldMatrix(true, false); fist(FLAT, _p); c.getWorldQuaternion(_q2); if (this.o.flat) this.aim.copy(_q2).multiply(this.o.flat); else if (this.lookT > 0) this.aim.setFromRotationMatrix(_m.lookAt(_p, this.look, UP)); else { _c.copy(_p).applyMatrix4(_i.copy(c.matrixWorld).invert()); _c.set(-_c.x, -_c.y - (this.o.rise || 0), -6 - _c.z).normalize(); this.aim.copy(_q2).multiply(_q.setFromRotationMatrix(_m.lookAt(O, _c, UP))); } root = p.flatHandModel; }
    else { if (h.isHand) _p.copy(h.palm); else { h.grip.updateWorldMatrix(true, false); fist(h, _p); root = h.ctrlHand; } h.ctrl.updateWorldMatrix(true, false); h.ctrl.getWorldQuaternion(this.aim); }
    _q.copy(this.aim); if (this.kick > 0.002) _q.multiply(_q2.setFromAxisAngle(X, 0.22 * this.kick)); m.position.copy(_p); m.quaternion.copy(_q); const z = this.p.scale || 1; if (m.scale.x !== z) m.scale.setScalar(z);      // (you've shrunk, say: it's the size it was in your hand)
    if (this.k < 1) { const k = ease(this.k); m.position.lerpVectors(this.from.p, _p, k); m.quaternion.slerpQuaternions(this.from.q, _q, k); }
    m.updateMatrixWorld(true); this.wrap(root, side);
  }
  // the drawn hand, closed round it
  wrap(M, side) {
    if (!M || !M.ready) return; const R = M.root; if (this.hand && this.hand !== M) this.free(); this.hand = M; _m.copy(this.e.mesh.matrixWorld).multiply(this.H[side]); if (R.parent) { R.parent.updateWorldMatrix(true, false); _m.premultiply(_i.copy(R.parent.matrixWorld).invert()); }
    _m.decompose(_p, _q, _s); const k = ease(this.k); R.position.lerp(_p, k); R.quaternion.slerp(_q, k); R.scale.copy(_s); R.updateMatrixWorld(true); if (this.o.thumb) { M.update(); thumb(M, side); }
  }
  free() { if (this.e.mesh.scale.x !== 1) this.e.mesh.scale.setScalar(1); const M = this.hand; if (!M) return; this.hand = null; M.root.position.set(0, 0, 0); M.root.quaternion.identity(); M.root.scale.setScalar(1); if (M.ready) M.update(); }
  // out of your hand and back where it lives
  home() {
    const e = this.e, L = this.L, h = e.heldBy; this.free(); if (h) { L.releaseVR(h); h.extra = null; } else if (L.held === e) L.drop(); L.flying.delete(e); e.vel = e.spin = e.snap = null; e.hit = null; const was = this.h; this.h = null; if (was) this.o.left && this.o.left();
    const m = e.mesh; if (m.parent !== this.g.scene) this.g.scene.add(m); m.position.copy(this.at0); m.quaternion.copy(this.q0); m.updateMatrixWorld(true);
  }
  dispose() { this.home(); const l = this.g.room.loose, i = l.indexOf(this.e); if (i >= 0) l.splice(i, 1); const j = this.L.list.indexOf(this.e); if (j >= 0) this.L.list.splice(j, 1); this.e.mesh.removeFromParent(); this.e.mesh.geometry.dispose(); }
}
