// MIGHTY JIM (hero.js says how a hero's made). SKY's file: this is the plainest beginning of it, a fist held out to fly, to be filled in
import * as THREE from 'three';
const _v = new THREE.Vector3();
export default class Mighty {
  static info = { id: 'mighty', moves: [{ id: 'fly', name: 'FLY', big: true, hold: true, how: { vr: 'Hold a fist out in front of you and squeeze', phone: 'Hold FLY and look where you want to go', pc: 'Hold X and look where you want to go' } }] };
  constructor(H) { this.H = H; this.btn = false; }
  async load() {}
  on() {}
  off() { this.btn = false; }
  press(h, k) { return true; }
  release(h, k) {}
  button(id, down) { if (id === 'fly') this.btn = down; return true; }
  update(dt) {
    const H = this.H, B = H.body; let n = 0, far = 0; _v.set(0, 0, 0); if (H.xr) { for (const h of H.hands) if (h.here && h.fist && !h.full) { n++; far = Math.max(far, h.out); _v.add(h.dir); } } else if (this.btn) { n = 1; far = 1; _v.copy(H.look); }
    if (n && _v.lengthSq() > 0.01) B.set(_v.setLength(n > 1 ? B.FLY.flat : B.FLY.easy + (B.FLY.fast - B.FLY.easy) * far * far), 16); H.lit('fly', n > 0); }
}
