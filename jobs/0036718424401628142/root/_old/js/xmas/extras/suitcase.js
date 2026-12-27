// CHARLI'S SUITCASE. It's stood on one of those folding stands (SPOT), covered in stickers, with sand coming out of the corner and a bit of sunshine round the lid. Every so often it gives a
// jump. Open it and everybody's on the beach (beach.js), till you go home through it again, or the time's up.
//   in the headset: a hand each side of it, trigger or grip, and lift. One hand and it only rattles, and says so.      anywhere else: tap it, or click it
// Free Roam only (it'd take everybody away from Nan's dinner)
import * as THREE from 'three';
import { sfx } from '../../audio.js';
import { snd } from '../details_sound.js';
import { Away } from './away.js';
import { Beach } from './beach.js';
import * as B from './beach_shapes.js';
import { made } from '../made.js';

export const SPOT = { sandybay: [-3.38, -2.47, 0], tewkes: [1.47, -2.82, Math.PI] };      // (x, z, the way its front faces. Sandy Bay: the end of the hall, by the red bedroom. Tewkes Road: the spare room, beside the chest of drawers)
const SECS = 300, OPEN = 1.85, C = B.CASE, _v = new THREE.Vector3(), _w = new THREE.Vector3(), clamp = THREE.MathUtils.clamp, SANDY = ['#f0d9a0', '#e2c082', '#fbeac0', '#fff4c8'];
// the picture on the pop-up: a palm, the sun and the sea
const ICON = (g, S) => { g.save(); g.beginPath(); g.arc(S / 2, S / 2, S * 0.5, 0, 7); g.clip(); const k = g.createLinearGradient(0, 0, 0, S); k.addColorStop(0, '#39a7e6'); k.addColorStop(0.5, '#bfeaf5'); g.fillStyle = k; g.fillRect(0, 0, S, S); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(S * 0.3, S * 0.28, S * 0.105, 0, 7); g.fill(); g.fillStyle = '#16a3b6'; g.fillRect(0, S * 0.54, S, S * 0.2); g.fillStyle = '#eafcf8'; g.fillRect(0, S * 0.70, S, S * 0.03); g.fillStyle = '#f5d99a'; g.beginPath(); g.ellipse(S * 0.5, S * 1.0, S * 0.75, S * 0.29, 0, 0, 7); g.fill();
  g.strokeStyle = '#8a5a30'; g.lineWidth = S * 0.05; g.lineCap = 'round'; g.beginPath(); g.moveTo(S * 0.60, S * 0.80); g.quadraticCurveTo(S * 0.62, S * 0.55, S * 0.70, S * 0.36); g.stroke(); g.strokeStyle = '#2f8a3e'; g.lineWidth = S * 0.045; for (const [a, l] of [[-2.9, 0.27], [-2.35, 0.2], [-0.8, 0.2], [-0.2, 0.25], [2.6, 0.2], [0.6, 0.18]]) { g.beginPath(); g.moveTo(S * 0.70, S * 0.36); g.quadraticCurveTo(S * (0.70 + Math.cos(a) * l * 0.6), S * (0.30 + Math.sin(a) * l * 0.7), S * (0.70 + Math.cos(a) * l), S * (0.40 + Math.sin(a) * l * 0.55)); g.stroke(); } g.restore(); };

export default class Suitcase {
  constructor(E) { this.E = E; this.g = E.g; this.k = 0; this.to = 0; this.v = 0; this.t = 0; this.jump = 4; this.hold = [null, null]; this.state = 'shut'; this.at = null; }
  get roam() { return this.g.modeId === 'roam'; }
  // (the same house can go from one game to another without loading: begun in Nan's Hangry, it's made when you get to Free Roam)
  async late() { if (this.made || !this.roam) return; this.made = true; try { await this.load(); } catch (e) { console.warn('extras ' + this.id, e); } if (this.E.dead) this.dispose(); }
  async load() {
    const g = this.g, R = g.room, s = SPOT[R.placeId]; if (!s || !this.roam) return; this.made = true; const E = this.E, M = await made('suitcase'); if (E.dead) return; const { words } = await B.pictures(M), S = await B.caseShapes(M), lit = new THREE.MeshLambertMaterial({ vertexColors: true }), paint = new THREE.MeshLambertMaterial({ map: words, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, forceSinglePass: true });      // (flat: once is enough. Without that three.js draws it twice, and asks for its shader again both times, every picture)
    this.words = words; this.lit = lit; this.paint = paint;
    // (light coming up out of it: a soft sheet of it stood in the case, and a glow lying round the lid)
    const gv = document.createElement('canvas'); gv.width = 4; gv.height = 64; { const q = gv.getContext('2d'), l = q.createLinearGradient(0, 64, 0, 0); l.addColorStop(0, 'rgba(255,240,190,1)'); l.addColorStop(0.35, 'rgba(255,226,150,0.45)'); l.addColorStop(1, 'rgba(255,214,120,0)'); q.fillStyle = l; q.fillRect(0, 0, 4, 64); } const gt = new THREE.CanvasTexture(gv); gt.colorSpace = THREE.SRGBColorSpace; this.glowMat = new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, forceSinglePass: true, opacity: 0, fog: false, toneMapped: false });
    const beam = () => { const P = [], U = [], I = [], W = C.w / 2 - 0.03, D = C.d / 2 - 0.03, c = [[-W, -D], [W, -D], [W, D], [-W, D]]; for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], n = P.length / 3; for (const [q, y, o] of [[a, 0, 1], [b, 0, 1], [b, 0.62, 1.5], [a, 0.62, 1.5]]) { P.push(q[0] * o, y, q[1] * o); U.push(0.5, y ? 1 : 0); } I.push(n, n + 1, n + 2, n, n + 2, n + 3); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); return q; }, bg = beam();
    const one = (open) => { const G = new THREE.Group(), add = (geo, m, y = 0) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = m === lit; o.receiveShadow = true; G.add(o); return o; }; add(S.stand, lit); const top = new THREE.Group(); top.position.y = C.stand; G.add(top); const box = add(S.box, lit), lid = new THREE.Group(); top.add(box); lid.position.set(0, C.h, -C.d / 2); top.add(lid); lid.add(add(S.lid, lit), add(S.lidTop, paint)); const tag = add(S.tag, paint); tag.position.set(0.085, C.h - 0.075, C.d / 2 + 0.062); tag.rotation.z = 0.1; top.add(tag); const beam = add(bg, this.glowMat, 0.1); beam.castShadow = false; beam.renderOrder = 6; top.add(beam); if (open) lid.rotation.x = -OPEN; return { G, top, lid, tag, beam }; };
    // the one in the house
    const [x, z, yaw] = s, f = this.f = R.floorAt ? R.floorAt(x, z) || 0 : 0, me = this.me = one(false); me.G.name = "Charli's suitcase"; me.G.userData.live = true; me.G.position.set(x, f, z); me.G.rotation.y = yaw; this.at = new THREE.Vector3(x, f + C.stand + 0.12, z); this.yaw = yaw; this.spill(me.G); g.scene.add(me.G); me.G.updateMatrixWorld(true); this.block(x, z, yaw);
    me.G.visible = false; await E.ready(me.G); me.G.visible = true; const other = one(true); other.G.name = 'the way home'; this.other = other;
    this.A = Away.of(E); this.beach = new Beach(E, () => this.home()); await this.beach.load(this.A, words, other.G, M);
    // a tap, or a click: on it, whichever way you're looking at it (a door between you and it still wins)
    const base = this.base = R.doorTap; this.tapped = (ray, reach = 3) => { if (this.state === 'shut' && this.can()) { const d = _v.subVectors(this.at, ray.origin).dot(ray.direction); if (d > 0 && d < 3.4 && ray.distanceSqToPoint(this.at) < 0.13) { let shut = false; for (const q of R.doors || []) if (q.rayHit && q.rayHit(ray) < d - 0.1) shut = true; if (!shut) { this.open(); return true; } } } return base ? base.call(R, ray, reach) : false; }; R.doorTap = this.tapped;
  }
  // a bit of sand's got out: a small heap on the floor under one corner
  spill(G) {
    const N = 26, R = 9, P = [0, 0.05, 0], I = [], K = [0.60, 0.41, 0.19], w = (a, k) => k * (1 + 0.20 * Math.sin(a * 3 + 1) + 0.12 * Math.sin(a * 7) + 0.05 * Math.sin(a * 13 + 2)); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, grain = (j) => { const d = 0.74 + rnd() * 0.40 - j * 0.012; return [0.60 * d, 0.41 * d, 0.19 * d]; };
    for (let j = 1; j <= R; j++) for (let i = 0; i < N; i++) { const a = i / N * 6.283 + (j & 1) * 0.12, u = j / R, q = w(a, 0.19 * u); P.push(Math.sin(a) * q, j === R ? 0.0012 : 0.05 * Math.pow(1 - u, 1.35) + 0.0022 + 0.003 * rnd() * (1 - u), Math.cos(a) * q); K.push(...grain(j)); }
    for (let i = 0; i < N; i++) { const n = (i + 1) % N; I.push(0, 1 + i, 1 + n); for (let j = 0; j < R - 1; j++) { const a = 1 + j * N; I.push(a + i, a + N + i, a + N + n, a + i, a + N + n, a + n); } }
    // (and odd grains thrown out round it)
    for (let i = 0; i < 46; i++) { const a = rnd() * 6.283, q = w(a, 0.19 + rnd() * rnd() * 0.17), x = Math.sin(a) * q, z = Math.cos(a) * q, l = 0.0025 + rnd() * 0.004, b = rnd() * 6.283, k = P.length / 3; for (let e = 0; e < 3; e++) { P.push(x + Math.sin(b + e * 2.094) * l, 0.0016, z + Math.cos(b + e * 2.094) * l); K.push(0.55, 0.37, 0.17); } I.push(k, k + 1, k + 2); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const C4 = new Float32Array(K.length / 3 * 4).fill(1); for (let i = 0; i < K.length; i++) C4[Math.floor(i / 3) * 4 + i % 3] = K[i];      // (four numbers to a colour, as the case's have: with three, the two of them in the one material had its shader worked out afresh twice a picture)
    q.setAttribute('color', new THREE.BufferAttribute(C4, 4)); q.setIndex(I); q.computeVertexNormals(); const m = new THREE.Mesh(q, this.lit); m.position.set(0.33, 0.002, 0.2); m.receiveShadow = true; m.name = 'spilt sand'; G.add(m);
  }
  // you can't walk through it, and nobody plans to
  block(x, z, yaw) { const R = this.g.room, c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw)), w = (C.w * c + C.d * s) / 2, d = (C.w * s + C.d * c) / 2, b = { x0: x - w, x1: x + w, z0: z - d, z1: z + d, y1: this.f + C.stand + C.h + C.lid }; if (R.blockers) R.blockers.push(b); const n = R.nav; if (n && n.free) for (let X = b.x0 - 0.24; X <= b.x1 + 0.24; X += 0.1) for (let Z = b.z0 - 0.24; Z <= b.z1 + 0.24; Z += 0.1) { const k = n.idx(X, Z); if (k >= 0) n.free[k] = 0; } }
  can() { return this.roam && !this.E.calm && !(this.g.G && this.g.G.over) && !!this.A && !!this.beach && !!this.beach.P && !this.A.on && !this.A.busy; }

  // ---------------------------------------------------------------- in the headset: both hands
  press(h) {
    if (this.A && this.A.on && this.A.on === this.beach.P) return this.beach.press(h); if (this.state !== 'shut' || !this.at || !this.can() || !h.pos || h.held || h.extra || h.heldPart) return false;
    if (this.reach(h.pos) > 0.13) return false; const i = this.g.player.hands.indexOf(h); if (i < 0) return false; this.hold[i] = h; h.y0 = h.pos.y; h.pulse && h.pulse(0.6, 40); sfx('clack', h.pos, 0.6); this.v += 1.2; this.alone = 0; return true;
  }
  // (how far a hand is from the case itself)
  reach(p) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), dx = p.x - this.at.x, dz = p.z - this.at.z, X = dx * c - dz * s, Z = dx * s + dz * c, Y = p.y - this.f - C.stand; return Math.hypot(Math.max(0, Math.abs(X) - C.w / 2), Math.max(0, Math.abs(Z) - C.d / 2), Math.max(0, -Y, Y - C.h - C.lid)); }
  hands(dt) {
    const H = this.hold; for (let i = 0; i < 2; i++) { const h = H[i]; if (h && (!(h.sel || h.sq) || !h.source || this.reach(h.pos) > 0.75)) H[i] = null; } const [a, b] = H; if (!a && !b) { this.both = 0; return; }
    if (!a || !b) { this.both = 0; const h = a || b; this.to = 0.05 + 0.04 * Math.sin(this.t * 31); if (((this.alone = (this.alone || 0) + dt) > 0.7) && !(this.told > this.t)) { this.told = this.t + 9; this.E.tell('🙌', 'USE BOTH HANDS!', 'Hold it at each side, and lift the lid', 3.5); h.pulse && h.pulse(0.9, 90); sfx('hit_cardboard', this.at, 0.5); } return; }
    if (!this.both) { this.both = 0.001; a.y0 = a.pos.y; b.y0 = b.pos.y; sfx('unlock', this.at, 0.8); a.pulse && a.pulse(1, 70); b.pulse && b.pulse(1, 70); this.tick = 0; }
    this.both += dt; const up = ((a.pos.y - a.y0) + (b.pos.y - b.y0)) / 2; this.to = 0.12 + clamp(up / C.d * 1.25, 0, 1.3) + Math.min(0.2, this.both * 0.12); const n = Math.floor(this.k / 0.12); if (n !== this.tick) { this.tick = n; a.pulse && a.pulse(0.35, 18); b.pulse && b.pulse(0.35, 18); } if (this.k > 0.62 || this.both > 2.2) this.open();
  }

  // ---------------------------------------------------------------- open it
  open() { if (this.state !== 'shut' || !this.can()) return; this.state = 'opening'; this.ot = 0; this.hold[0] = this.hold[1] = null; sfx('unlock', this.at, 0.8); snd('creak', this.at, 0.7); }
  go() { const E = this.E; this.state = 'going'; if (!this.A.go(this.beach.P, { done: () => { this.state = 'there'; this.shut(); E.run(this, SECS, { icon: ICON, title: "CHARLI'S SUITCASE!", line: 'Paddle, kick the ball, build a castle, grab an ice cream. Go home through the case.', over: 'Nearly time to go home!', secs: 7, fade: 12, kind: 'place' }); sfx('fanfare', null, 0.35); } })) this.shut(); }
  shut() { this.k = this.to = this.v = 0; if (this.state !== 'there') this.state = 'shut'; this.pose(); }
  // home again: through the case, or the time's up
  home() { if (this.state !== 'there' || !this.A.on) return; this.state = 'back'; sfx('whoosh', null, 0.5); this.A.home({ done: () => { this.state = 'shut'; this.jump = 25; this.E.stop(this); this.E.tell('🏠', 'HOME AGAIN!', 'Shake the sand out of your shoes', 3); } }); }
  off() { if (this.state === 'there') { this.state = 'back'; if (!this.A.home({ done: () => { this.state = 'shut'; this.jump = 25; this.E.tell('🏠', 'HOME AGAIN!', 'Shake the sand out of your shoes', 3); } })) this.state = 'shut'; } }
  reset() { this.hold[0] = this.hold[1] = null; this.both = 0; if (this.A && this.A.on === (this.beach && this.beach.P)) this.A.home({ now: true }); this.state = 'shut'; this.jump = 8; this.shut(); }

  update(dt) {
    if (!this.made) this.late(); if (!this.me || !this.beach || !this.beach.P) return; this.t += dt; if (this.A.on) { if (this.state === 'there' && this.A.on === this.beach.P) this.glowMat.opacity = 0.5 + 0.1 * Math.sin(this.t * 2); return; }
    const p = this.g.player.head, d = Math.hypot(p.x - this.at.x, p.z - this.at.z), S = this.state; if (S === 'there' || S === 'back') { if (!this.A.busy) this.state = 'shut'; return; }
    if (d > 13 && S === 'shut') { if (this.me.G.visible) this.me.G.visible = false; return; } this.me.G.visible = true;
    if (S === 'opening') { this.ot += dt; this.to = this.ot < 0.18 ? 0.2 : OPEN; if (this.ot > 0.3 && !this.puffed) { this.puffed = true; sfx('whoosh', this.at, 0.7); this.g.crumbs.burst(_v.copy(this.at).setY(this.at.y + 0.1), SANDY, 40, 1.7, _w.set(0, 0.8, 0)); } if (this.ot > 0.85) { this.puffed = false; this.go(); } }
    else if (S === 'shut') { this.to = 0; if (this.can() && this.g.renderer.xr.isPresenting) this.hands(dt); else this.hold[0] = this.hold[1] = null;
      // (something in there wants to be out)
      if (!this.hold[0] && !this.hold[1] && d < 7 && (this.jump -= dt) < 0) { this.jump = 5 + Math.random() * 5; this.v += 2.1; sfx('hit_cardboard', this.at, 0.22); if (d < 4.5) snd('gull', this.at, 0.16); this.g.crumbs.burst(_v.set(this.at.x + Math.cos(this.yaw) * 0.34, this.at.y - 0.05, this.at.z - Math.sin(this.yaw) * 0.34), SANDY, 5, 0.35); } }
    // the lid's on a spring, and it bumps shut
    const n = dt > 0.04 ? 2 : 1, h = dt / n; for (let i = 0; i < n; i++) { this.v += ((this.to - this.k) * (S === 'opening' ? 190 : 260) - this.v * (S === 'opening' ? 15 : 20)) * h; this.k += this.v * h; } if (this.k < 0) { this.k = 0; this.v = Math.abs(this.v) > 0.5 ? -this.v * 0.35 : 0; } this.pose();
  }
  pose() { const m = this.me; if (!m) return; m.lid.rotation.x = -this.k; m.top.rotation.z = this.state === 'shut' ? Math.sin(this.t * 38) * Math.min(0.012, this.k * 0.12) : 0; m.tag.rotation.z = 0.1 + Math.sin(this.t * 2.1) * 0.03 + this.k * 0.2; const o = Math.min(1, this.k * 1.5) + 0.0; this.glowMat.opacity = o; m.beam.visible = o > 0.01; m.beam.scale.y = 0.25 + Math.min(1.2, this.k); }
  dispose() { this.reset(); const R = this.g.room; if (this.tapped && R.doorTap === this.tapped) R.doorTap = this.base; if (this.beach) this.beach.dispose(); if (this.me) { this.me.G.removeFromParent(); this.me.G.traverse(o => o.geometry && o.geometry.dispose()); } for (const m of [this.lit, this.paint, this.glowMat]) if (m) { if (m.map) m.map.dispose(); m.dispose(); } }
}
