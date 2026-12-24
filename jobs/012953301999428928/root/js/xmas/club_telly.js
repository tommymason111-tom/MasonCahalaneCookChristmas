// THE CLUBHOUSE'S FOUR TELLIES: the big one on the wall at each end and the two hung over the bar. Dark till somebody puts one on.
//   headset   point at one: the trigger puts it on, and then it's the next channel; the grip switches it off
//   screen    tap it: on, then the next channel. The button switches it on and off
//             (after the last channel it goes off by itself)
// The channels: the match and the log fire (club_channels.js), then all of the family's own (extras/telly_shows.js, the same ones as Nan's telly). Each telly's on its own channel, and two that end
// up on the same one show the same picture. However many are on, only one's painted at a time, ten or so a second between them, and only the ones you can see: four cost what one does.
import * as THREE from 'three';
import { SHOWS, W, H, fuzz, badge } from './extras/telly_shows.js';
import Nans from './extras/telly.js';
import { OURS } from './club_channels.js';

const ALL = [...OURS, ...SHOWS], RATE = 0.09, V = () => new THREE.Vector3(), _d = V();
// each screen's corners, as the room was built (the building's metres): bottom left, bottom right, top right, top left, as you look at it; and where its first channel is
const SETS = [
  { q: [[4.946, 1.468, -9.744], [6.582, 1.468, -9.744], [6.582, 2.378, -9.744], [4.946, 2.378, -9.744]], n: 0 },
  { q: [[7.318, 1.418, 13.344], [5.722, 1.418, 13.344], [5.722, 2.308, 13.344], [7.318, 2.308, 13.344]], n: 0 },
  { q: [[4.615, 1.851, -3.718], [4.935, 1.851, -4.436], [4.967, 2.195, -4.422], [4.647, 2.195, -3.703]], n: 1 },
  { q: [[3.573, 1.959, -6.447], [3.977, 1.959, -7.014], [4.009, 2.347, -6.991], [3.604, 2.347, -6.425]], n: 2 },
];
export default class {
  constructor(C) { this.C = C; this.sets = []; this.wait = 0; this.next = 0; this.F = {}; this.seen = new Set(); }
  async load() {
    const C = this.C; for (const S of SETS) { const q = S.q.map(p => V().set(...p)), out = V().subVectors(q[1], q[0]).cross(V().subVectors(q[3], q[0])).normalize(), at = q.reduce((a, p) => a.add(p), V()).multiplyScalar(0.25), w = q[0].distanceTo(q[1]), h = q[0].distanceTo(q[3]);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(q.flatMap(p => p.clone().addScaledVector(out, 0.003).toArray())), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeBoundingSphere(); g.userData.keep = true;
      const s = { g, m: null, at, out, w, h, ch: S.n, n: S.n, on: false, T: null, world: C.world(at.x, at.y, at.z), wout: out.clone().transformDirection(C.group.matrixWorld) }; this.sets.push(s); const ry = Math.atan2(out.x, out.z);
      C.spot({ key: 'telly', at: at.toArray(), half: [w / 2, h / 2, 0.05], ry, far: 7.5, size: Math.min(w, h) * 0.32, word: () => s.on ? 'TELLY OFF' : 'TELLY ON', hint: 'Telly: trigger for on, and the next channel. Grip for off', use: (p, h, k) => { if (s.on && (k === 'sq' || k === 'button')) this.off(s); else this.go(s); } }); } }
  // a picture to paint on: made when a telly's first put on, and kept
  paper() { const c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = b.width = W; c.height = b.height = H; const x = c.getContext('2d'); x.fillRect(0, 0, W, H); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.userData.keep = true; return { c, b, x, t, m: new THREE.MeshBasicMaterial({ map: t, color: 0xdedede, toneMapped: false }) }; }
  go(s) {
    if (s.on) { s.ch = (s.ch + 1) % ALL.length; if (s.ch === s.n) { this.off(s); return; } } else { s.on = true; if (!s.T) { s.T = this.paper(); s.m = new THREE.Mesh(s.g, s.T.m); s.m.name = 'clubhouse: a telly'; s.m.userData.live = s.m.userData.park = true; s.m.raycast = () => {}; s.m.matrixAutoUpdate = false; this.C.group.add(s.m); s.m.updateMatrixWorld(true); } }
    const S = s.show = ALL[s.ch]; s.t = 0; s.f = 0; s.bg = false; s.m.visible = true; s.sayT = 2.4; for (const id of S.who) this.face(id); for (const id of ALL[(s.ch + 1) % ALL.length].who) this.face(id); this.C.say('click', s.at.x, s.at.y, s.at.z, 0.7); this.paint(s); if (S.jingle) Nans.prototype.tune.call({ g: this.C.g, at: s.world }, S.jingle);
  }
  off(s) { if (!s.on) return; s.on = false; s.m.visible = false; this.C.say('click', s.at.x, s.at.y, s.at.z, 0.6); }
  face(id) { if (!this.F[id]) { const i = this.F[id] = new Image(); i.decoding = 'async'; i.src = `./assets/faces/${id}.png`; } }
  paint(s) { const T = s.T, g = T.x; g.globalAlpha = 1; if (s.t < 0.26) fuzz(g, s.f++); else { if (!s.bg) { const b = T.b.getContext('2d'); b.clearRect(0, 0, W, H); s.show.back(b); s.bg = true; } g.drawImage(T.b, 0, 0); s.show.draw(g, s.t - 0.26, this.F); if (s.t < 2.6) badge(g, s.ch + 1); } T.t.needsUpdate = true; }
  // can you see it? (in front of it, and it's not behind you)
  sees(s) { const p = this.C.g.player; _d.subVectors(s.world, p.head); if (_d.dot(s.wout) > -0.05 || _d.lengthSq() > 400) return false; return _d.normalize().dot(p.fwd) > 0.2; }
  update(dt) {
    let any = false; for (const s of this.sets) if (s.on) { any = true; s.t += dt; if (s.sayT > 0 && (s.sayT -= dt) <= 0) this.spot(s); } if (!any || (this.wait -= dt) > 0) return; this.wait = RATE;
    for (let i = 0; i < this.sets.length; i++) { const s = this.sets[(this.next + i) % this.sets.length]; if (!s.on || !this.sees(s)) continue; this.next = (this.next + i + 1) % this.sets.length; this.paint(s); return; } }
  // whoever's on it, if they've come along to the club and they're in front of it
  spot(s) { for (const id in s.show.say || {}) { const c = this.C.g.cast.find(q => q.id === id); if (!c || c.down || !c.rag || c.rag.mode !== 'anim' || this.seen.has(s.show.id + id)) continue; _d.subVectors(c.rag.root, s.world); if (_d.dot(s.wout) < 0.3 || _d.lengthSq() > 49) continue; this.seen.add(s.show.id + id); c.say(s.show.say[id], 2); return; } }
  reset() { for (const s of this.sets) if (s.on) { s.on = false; s.m.visible = false; } this.seen.clear(); }
  dispose() { for (const s of this.sets) { if (s.m) s.m.removeFromParent(); s.g.dispose(); if (s.T) { s.T.t.dispose(); s.T.m.dispose(); s.T.c.width = s.T.b.width = 1; } } this.sets.length = 0; }
}
