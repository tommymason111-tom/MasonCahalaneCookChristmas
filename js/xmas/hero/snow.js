// THE VANISHER (hero.js says how a hero's made). SWING's file: this is the plainest beginning of it, point and let go, to be filled in
import * as THREE from 'three';
const _v = new THREE.Vector3();
export default class Snow {
  static info = { id: 'snow', moves: [{ id: 'vanish', name: 'VANISH', big: true, hold: true, how: { vr: 'Point where you want to be, squeeze the trigger and let go', phone: 'Hold VANISH, look where you want to be, and let go', pc: 'Hold X, look where you want to be, and let go' } }] };
  constructor(H) { this.H = H; }
  async load() {}
  on() {}
  off() {}
  press(h, k) { return k === 'trigger'; }
  release(h, k) { if (k === 'trigger') this.go(h); }
  button(id, down) { if (id === 'vanish' && !down) this.go(this.H.hands[1]); return true; }
  go(h) { const H = this.H, B = H.body, q = B.ray(h.palm, h.aim, 30, {}); _v.copy(h.palm).addScaledVector(h.aim, q ? Math.max(0, q.d - 0.4) : 12); _v.y = Math.max(_v.y - (q && q.ny > 0.5 ? 0.4 : 1), B.floor(_v.x, _v.z)); H.fx.snow(H.eye); if (B.jumpTo(_v)) { H.fx.snow(_v); H.did('vanish'); } }
  update(dt) {}
}
