// THE WAIT, IN THE HEADSET: Nan's hallway (vrhall.js) round you while a house is got ready behind it, so there's always
// something steady to stand in: never a black view, never a frozen one. It's a scene of its own with its own camera, drawn by
// main.js's one loop. What shows how far it's got is a separate piece that plugs in (setPiece): the plain card below until
// one's chosen.
//   a piece: (hall, group) => { update(dt, k, words), dispose() }: put what you like in `group` (you stand at 0, 0, 0 looking
//   down -z, the living-room door 3.3 m ahead); k is how far it's got, 0 to 1
import * as THREE from 'three';
import { Hall, HALL } from './vrhall.js';
import { canvasTex } from '../textures.js';
import { roomEnvTex } from '../levels/sandybay_tex.js';
import { handsIn, handsIdle } from '../player.js';

const YOU = { x: 0, z: 0.6 }, _f = new THREE.Vector3(), _p = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
// put you (your real head, wherever you're stood in your own room) at a spot, facing a way. Only inside a headset frame
export function standAt(renderer, rig, x, y, z, yaw) {
  const c = renderer.xr.getCamera(), f = _f.set(0, 0, -1).applyQuaternion(c.quaternion); if (Math.hypot(f.x, f.z) < 0.3) f.set(0, f.y > 0 ? -1 : 1, 0).applyQuaternion(c.quaternion);      // (looking right up or down: the way the top of your head points)
  const turn = yaw - Math.atan2(-f.x, -f.z), p = _p.set(c.position.x, 0, c.position.z).applyAxisAngle(UP, turn);
  rig.rotation.set(0, turn, 0); rig.position.set(x - p.x, y, z - p.z); rig.updateMatrixWorld(true);
}

function plainCard(hall, group) {
  let shown = -1, said = null, cv = null; const t = canvasTex(768, 256, (g) => { cv = g.canvas; });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.32), new THREE.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(0, 1.5, -1.5); group.add(m);
  return { update(dt, k, words) { const n = Math.round(k * 50); if (n === shown && words === said) return; shown = n; said = words; const g = cv.getContext('2d');
    g.clearRect(0, 0, 768, 256); g.fillStyle = '#fbf6ea'; g.beginPath(); g.roundRect(6, 6, 756, 244, 26); g.fill(); g.fillStyle = '#8e1a26'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 54; do g.font = `700 ${s}px Georgia, serif`; while (g.measureText(words).width > 690 && (s -= 2) > 20); g.fillText(words, 384, 92);
    g.fillStyle = '#e4dac6'; g.beginPath(); g.roundRect(84, 160, 600, 34, 17); g.fill(); g.fillStyle = '#1f6a4a'; g.beginPath(); g.roundRect(84, 160, Math.max(34, 600 * k), 34, 17); g.fill(); t.needsUpdate = true; },
    dispose() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); t.dispose(); } };
}

export class Waiting {
  constructor(renderer, comfort = null) {
    this.r = renderer; this.comfort = comfort; const pm = new THREE.PMREMGenerator(renderer), sky = roomEnvTex(); this.env = pm.fromEquirectangular(sky); pm.dispose(); sky.dispose();
    this.hall = new Hall({ env: this.env.texture }); this.scene = this.hall.scene;
    this.rig = new THREE.Group(); this.cam = new THREE.PerspectiveCamera(70, 1, 0.05, 120); this.cam.position.y = 1.6; this.rig.add(this.cam); this.scene.add(this.rig); this.rig.position.set(YOU.x, 0, YOU.z);
    this.group = new THREE.Group(); this.group.position.set(YOU.x, 0, YOU.z); this.scene.add(this.group);
    this.on = false; this.k = 0; this.words = ''; this.setPiece(plainCard);
  }
  setPiece(make) { if (this.piece) this.piece.dispose(); this.piece = make(this.hall, this.group); }
  // (you're stood in it, facing the living-room door, from the next picture on)
  show(words) { this.k = 0; this.words = words; this.on = true; this.place = true; handsIn(this.rig); this.last = performance.now(); }
  hide() { this.on = false; }
  // how far it's got: it only ever goes up
  at(k) { this.k = Math.max(this.k, Math.min(1, k)); }
  frame() {
    const t = performance.now(), dt = Math.min(0.1, (t - this.last) / 1000); this.last = t; const xr = this.r.xr.isPresenting;
    const C = this.comfort; if (this.place && xr) { this.place = false; if (C) C.wear(this.cam); standAt(this.r, this.rig, YOU.x, C ? C.measure(this.r.xr.getCamera().position.y) : 0, YOU.z, 0); } if (C && xr) C.update(dt, 0);
    if (!xr) { const a = innerWidth / innerHeight; if (this.cam.aspect !== a) { this.cam.aspect = a; this.cam.updateProjectionMatrix(); } }
    this.hall.update(dt); this.piece.update(dt, this.k, this.words); handsIdle(); this.r.render(this.scene, this.cam);
  }
  dispose() { this.piece.dispose(); this.env.dispose(); }
}
export { HALL };
