// THE CLUBHOUSE'S LIGHTS: a switch on the pillar you come in by and another down by the pool table (and any of the lamps does it too). Off, the room's lit by its windows, the tellies and the
// lamps over the pool table, which are on a switch of their own that nobody's ever found.
//   headset   point and press    screen   tap it, or the button
// The light's painted on the room itself (levels/clubin.js), so this is one number in its shader: it costs the same on or off.
import * as THREE from 'three';

// each switch: where its middle is on the wall, and which way it faces (the building's metres)
const PLATES = [[7.921, 1.1, 3.785, Math.PI / 2], [5.125, 1.28, 13.399, Math.PI]];
const LAMPS = [[8.3, 2.05, -9.6], [11.25, 2.05, -9.6], [3.5, 2.12, -3.96], [3.5, 2.14, -1.51], [5.37, 1.98, 13.22], [3.89, 1.98, 13.22], [8.7, 1.98, 13.22], [11.8, 1.98, 13.22], [3.5, 1.93, 4.39], [3.5, 1.93, 7.19], [3.5, 1.93, 8.96], [3.5, 1.93, 11.42], [7.77, 1.95, 2.24], [7.77, 1.95, -0.16], [7.77, 1.95, -3.03], [7.77, 1.95, -4.46]];
const SAY = ['Ooh! Who turned the lights out?', 'Very cosy. I can\'t see my crossword.', 'Is it bedtime already?', 'Has somebody not fed the meter?'];

export default class {
  constructor(C) { this.C = C; this.on = true; this.k = 1; this.parts = []; this.n = 0; this.quiet = 0; }
  load() {
    // the plates: a white square, and a rocker that's tipped one way or the other. One drawing for both
    const P = [], Q = [], I = [], M = new THREE.Matrix4(), v = new THREE.Vector3(), q = (a, c) => { const n = P.length / 3; for (const p of a) { v.set(...p).applyMatrix4(M); P.push(v.x, v.y, v.z); Q.push(...c); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    const slab = (x0, y0, x1, y1, z0, z1, z2, c) => { q([[x0, y0, z1], [x1, y0, z1], [x1, y1, z2], [x0, y1, z2]], c); const e = c.map(k => k * 0.55); q([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], c.map(k => k * 0.4)); q([[x0, y1, z2], [x1, y1, z2], [x1, y1, z0], [x0, y1, z0]], c); q([[x0, y0, z0], [x0, y0, z1], [x0, y1, z2], [x0, y1, z0]], e); q([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z2]], e); };
    const make = (on) => { P.length = Q.length = I.length = 0; for (const [x, y, z, ry] of PLATES) { M.makeRotationY(ry).setPosition(x, y, z); slab(-0.044, -0.044, 0.044, 0.044, 0, 0.007, 0.007, [0.7, 0.68, 0.62]); slab(-0.017, -0.027, 0.017, 0.027, 0.007, on ? 0.015 : 0.009, on ? 0.009 : 0.015, on ? [0.8, 0.78, 0.72] : [0.62, 0.6, 0.55]); slab(-0.006, 0.012, 0.006, 0.016, 0.009, on ? 0.0116 : 0.0142, on ? 0.0112 : 0.0148, [0.55, 0.03, 0.03]); } };
    make(true); const g = this.geo = new THREE.BufferGeometry(); g.setIndex(I.slice()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(Q), 3)); g.computeBoundingSphere(); g.userData.keep = true; this.make = (on) => { make(on); g.attributes.position.array.set(P); g.attributes.color.array.set(Q); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; };
    const m = this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); m.name = 'clubhouse: light switches'; m.userData.live = m.userData.park = true; m.raycast = () => {}; m.matrixAutoUpdate = false; this.C.group.add(m); m.updateMatrixWorld(true);
    const word = () => this.on ? 'LIGHTS OFF' : 'LIGHTS ON', use = () => { this.flip(); }; for (const [x, y, z, ry] of PLATES) this.C.spot({ key: 'lights', at: [x, y, z], half: [0.055, 0.055, 0.03], ry, far: 3.5, size: 0.055, word, hint: 'The lights: press for on and off', use }); for (const [x, y, z] of LAMPS) this.C.spot({ key: 'lamp', at: [x, y, z], half: [0.09, 0.11, 0.09], far: 3, size: 0.1, word, use: () => { use(); const w = this.C.by.sway; if (x > 7 && w) w.lamp(z); } });      // (the ones that hang swing as well: club_sway.js)
   
  }
  flip(quiet) { this.on = !this.on; this.make(this.on); const C = this.C, me = C.me; if (!quiet) { C.say('lightswitch', me.x, me.y - 0.3, me.z, 0.9); if (!this.on) this.remark(); } }
  // somebody'll have something to say about it, once in a while
  remark() { const C = this.C, N = C.g.npc && C.g.npc.on; if (!N || C.t < this.quiet) return; let b = null, bd = 9; const h = C.g.player.head; for (const c of N) { const d = Math.hypot(c.pos.x - h.x, c.pos.z - h.z); if (d < bd && !c.down && c.faded === 1) { bd = d; b = c; } } if (b) { this.quiet = C.t + 20; b.say(SAY[this.n++ % SAY.length], 3); } }
  update(dt) { const to = this.on ? 1 : 0; if (this.k === to) return; this.k = to > this.k ? Math.min(1, this.k + dt * 9) : Math.max(0, this.k - dt * 7); const c = 0.4 + 0.6 * this.k; this.C.club.lights(this.k); this.mesh.material.color.setScalar(c); for (const it of this.C.parts) if (it.dim) it.dim(c); }
  // (whatever's drawn by one of us, not by the room, goes down with it: dim(k) in the other club_*.js)
  reset() { if (!this.on) this.flip(true); }
  dispose() { this.C.club.lights(1); if (this.mesh) { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); } }
}
