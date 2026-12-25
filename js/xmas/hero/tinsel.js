// THE TINSELATOR (hero.js says how a hero's made). SWING's file: this is the plainest beginning of it, a rope to whatever's pointed at, to be filled in
import * as THREE from 'three';
const _v = new THREE.Vector3();
export default class Tinsel {
  static info = { id: 'tinsel', moves: [{ id: 'swing', name: 'SWING', big: true, hold: true, how: { vr: 'Point up at something and hold the trigger', phone: 'Hold SWING, looking up at something', pc: 'Hold X, looking up at something' } }] };
  constructor(H) { this.H = H; this.at = null; this.len = 0; this.by = null; }
  async load() {}
  on() {}
  off() { this.let(); }
  press(h, k) { if (k !== 'trigger') return false; this.hang(h); return true; }
  release(h, k) { if (this.by === h && k === 'trigger') this.let(); }
  button(id, down) { if (id === 'swing') down ? this.hang(this.H.hands[1]) : this.let(); return true; }
  hang(h) { const H = this.H, B = H.body, q = B.ray(h.palm, h.aim, 45, {}); this.at = q && q.y > H.eye.y + 1 ? new THREE.Vector3(q.x, q.y, q.z) : new THREE.Vector3().copy(H.eye).addScaledVector(H.look, 9).setY(H.eye.y + 9); this.by = h; this.len = this.at.distanceTo(H.eye) * 0.94; B.mode('swing');
    B.rope = (p, v) => { _v.set(p.x, p.y + B.eyeUp, p.z).sub(this.at); const d = _v.length(); if (d <= this.len) return; _v.divideScalar(d); p.addScaledVector(_v, this.len - d); const n = v.dot(_v); if (n > 0) v.addScaledVector(_v, -n); }; H.lit('swing', true); }
  let() { if (!this.at) return; this.at = this.by = null; this.H.body.rope = null; this.H.lit('swing', false); }
  update(dt) {}
}
