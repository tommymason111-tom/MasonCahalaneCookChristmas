// LITTLE NOTES AT NAN'S (both her houses): how things are done, on a bit of paper by the thing itself, the way people really do. Small, out of the way, and nothing of Nan's is moved or covered.
//   the fridge     a note under a magnet, up out of the way of Nan's own. In Nan's Hangry it's what she wants, and where it is, and it changes as she does; in a food fight it's that; the rest of the time it's what there is to do
//   the taps       a slip taped up by the kitchen sink            Teddy       on the fridge's other door (Sandy Bay)
//   Fling          a chalkboard stood on the grass by the run-up: whose go, how it's done, and who's furthest           (a car says how to get in it on its own door: drive.js)
// Written with a felt pen (chalk.js's hand), one line a picture and only when what it says has changed; a sheet and its magnet or tape are one flat drawing between them. On a door, it goes round with it.
import * as THREE from 'three';
import { Chalkboard, fold, join, leave } from './board.js';
import { write, line, wide } from './chalk.js';
import { quiet } from './vrparts.js';
import { KEYS } from './hud.js';
import { aName, zoneAt } from './feednan.js';
import { myTurn } from '../pace.js';

const INK = '#22304e', RED = '#b3202a', SOFT = '#4c5566';
// a sheet of paper: put up with a magnet (at the top), or two bits of tape. Its bottom corners lift a touch
class Sheet {
  constructor({ into, at, ry = 0, w, h, hold = 'magnet', paper = '#fbf6e6', lined = true, px = 1500, name, turn = 0, seed = 4 }) {
    this.w = w; this.h = h; this.k = px / 1000; this.jobs = []; this.key = null; this.o = { paper, lined, seed, hues: hold === 'magnet' ? ['#c2242c', '#d9474c'] : ['#e6dcb4'] }; const G = this.root = new THREE.Group(); G.name = name; const cv = this.cv = document.createElement('canvas'); cv.width = Math.round(w * px); this.ph = Math.round(h * px); cv.height = this.ph + 24; this.g = cv.getContext('2d'); this.blank(); const t = this.tex = new THREE.CanvasTexture(cv);      // (blank paper until it's written on: it was a black square for its first moments)
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData.keep = true;
    const p = new THREE.PlaneGeometry(w, h, 6, 8), P = p.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / w, v = 0.5 - P.getY(i) / h; P.setZ(i, 0.0012 + 0.009 * Math.max(0, v - 0.45) ** 2 * (1 + 2.2 * Math.abs(u)) * 3); } p.computeVertexNormals();
    // (the magnet's red, or the tape, is a dab of paint on a strip under the writing: so it goes with the paper, and it's one thing to draw and not two)
    const U = p.attributes.uv; for (let i = 0; i < U.count; i++) U.setY(i, 1 - (1 - U.getY(i)) * this.ph / cv.height); const S = [p.toNonIndexed()], add = (g, x, y, z, c, r = 0) => { g.rotateZ(r); g.translate(x, y, z); const q = g.toNonIndexed(), a = q.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, (c * 24 + 12) / cv.width, 1 - (this.ph + 18) / cv.height); g.dispose(); S.push(q); };
    if (hold === 'magnet') { const at = h / 2 - 0.02, disc = (a, b, d, n, z, c) => { const g = new THREE.CylinderGeometry(a, b, d, n, 1, true); g.rotateX(Math.PI / 2); add(g, 0, at, z, c); add(new THREE.CircleGeometry(a, n), 0, at, z + d / 2, c); }; disc(0.0125, 0.0135, 0.0065, 20, 0.005, 0); disc(0.0085, 0.0085, 0.001, 18, 0.0086, 1); } else for (const k of [-1, 1]) add(new THREE.PlaneGeometry(0.036, 0.014), k * (w / 2 - 0.008), h / 2 - 0.007, 0.0022, 0, k * -0.62);
    let n = 0; for (const g of S) n += g.attributes.position.count; const M = new THREE.BufferGeometry(); for (const [k, z] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * z); let o = 0; for (const g of S) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } M.setAttribute(k, new THREE.BufferAttribute(a, z)); } for (const g of S) g.dispose(); p.dispose();
    const o = this.sheet = new THREE.Mesh(M, new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); quiet(o); o.userData.park = true; o.geometry.userData.keep = true; o.raycast = () => {}; o.name = name; o.matrixAutoUpdate = false; G.add(o);
    G.position.set(...at); G.rotation.set(0, ry, turn, 'YXZ'); into.add(G); G.updateMatrixWorld(true); join(this); }
  blank() { const g = this.g, { paper, hues } = this.o; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = paper; g.fillRect(0, 0, this.cv.width, this.cv.height); hues.forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 24, this.ph + 12, 24, 12); }); }
  // S: { name, rows: [[big, small, 'now'?]...], foot }
  put(key, S) {
    if (key === this.key) return; this.key = key; const W = this.w * 1000, H = this.h * 1000, m = W * 0.07, T = Math.min(H * 0.1, W * 0.13), top = H * 0.115 + T, foot = S.foot ? H * 0.13 : 0, gap = (H - top - H * 0.05 - foot - m * 0.5) / S.rows.length, { lined, seed } = this.o;
    this.jobs = [(g) => { g.pen = true; this.blank(); g.setTransform(this.k, 0, 0, this.k, 0, 0); if (lined) { g.strokeStyle = 'rgba(90,130,180,0.20)'; g.lineWidth = 0.35; for (let y = top + 4; y < H - 4; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } } const s = g.createLinearGradient(0, H * 0.7, 0, H); s.addColorStop(0, 'rgba(120,100,60,0)'); s.addColorStop(1, 'rgba(120,100,60,0.08)'); g.fillStyle = s; g.fillRect(0, 0, W, H); },
      (g) => { write(g, S.name, W / 2, top, T, { align: 'center', c: RED, fit: W - m * 2, w: T * 0.12, seed }); const w = Math.min(W - m * 2, wide(S.name, T)); line(g, [[W / 2 - w / 2, top + T * 0.28], [W / 2 + w / 2, top + T * 0.22]], { c: RED, w: T * 0.07 }); },
      ...S.rows.map((r, i) => (g) => { const [a, b] = r, y = top + H * 0.05 + gap * i, z0 = Math.min(W * 0.12, gap * (b ? 0.42 : 0.52)), Z = fold(a, W - m * 2, gap * (b ? 0.62 : 0.94), z0), q = b ? fold(b, W - m * 2, gap * 0.36, Math.min(Z.z * 0.74, z0 * 0.72)) : { lines: [], z: 0 }, tall = Z.lines.length * Z.z * 1.45 + q.lines.length * q.z * 1.45; let o = y + (gap - tall) / 2; Z.lines.forEach((l, k) => write(g, l, W / 2, o + Z.z * (1.1 + k * 1.45), Z.z, { align: 'center', c: INK, w: Z.z * (r[2] ? 0.125 : 0.1), seed: i + k + 2 })); o += Z.lines.length * Z.z * 1.45; q.lines.forEach((l, k) => write(g, l, W / 2, o + q.z * (1.1 + k * 1.45), q.z, { align: 'center', c: SOFT, w: q.z * 0.1, seed: i + k + 7 })); }),
      ...(S.foot ? [(g) => { const L = fold(S.foot, W - m * 2, foot, W * 0.075); L.lines.forEach((l, k) => write(g, l, W / 2, H - foot + L.z * (0.6 + k * 1.4), L.z, { align: 'center', c: RED, w: L.z * 0.1, seed: k + 3 })); }] : []), () => { this.tex.needsUpdate = true; }]; }
  step() { const f = this.jobs.shift(), g = this.g; g.setTransform(this.k, 0, 0, this.k, 0, 0); try { f(g); } catch (e) { this.jobs = []; console.warn('note', e); } }
  finish() { while (this.jobs.length) this.step(); }
  dispose() { leave(this); this.jobs = []; this.root.removeFromParent(); this.sheet.geometry.dispose(); this.sheet.material.dispose(); this.tex.dispose(); this.cv.width = 1; }
}

// where each one goes (looked at, stood in front of it: none of them touches anything that was there). In the house's metres, or door: in that door's own, so it goes round with it
const Y90 = Math.PI / 2, PLACES = {
  sandybay: { fridge: { door: "the freezer's door", at: [0.0345, 1.485, 0.2], ry: Y90, w: 0.27, h: 0.35, turn: 0.015 }, teddy: { door: "the fridge's door", at: [0.0345, 1.505, -0.225], ry: Y90, w: 0.23, h: 0.27, turn: -0.03, paper: '#eaf3fb', lined: false }, taps: { at: [3.03, 1.955, -4.9235], w: 0.135, h: 0.16, hold: 'tape', lined: false, px: 2000 } },
  tewkes: { fridge: { door: 'the fridge', at: [0.3, 1.271, 0.0135], w: 0.225, h: 0.29, turn: 0.012 }, taps: { at: [-4.165, 1.42, -10.9292], w: 0.135, h: 0.16, hold: 'tape', lined: false, px: 2000 } } };

export class HomeNotes {
  constructor(g, { place, mode, scene, renderer, camera }) { this.g = g; this.R = renderer; this.cam = camera; this.place = place; this.mode = mode; this.scene = scene; this.P = PLACES[place] || {}; this.N = {}; this.wait = 1; this.was = null; this.todo = Object.keys(this.P); this.F = null; }
  get xr() { return this.g.renderer.xr.isPresenting; }
  make(id) { const o = this.P[id], R = this.g.room; let into = this.scene; if (o.door) { const d = (R.doors || []).find(q => q.name === o.door); if (!d || !d.group) return; into = d.group; } const n = this.N[id] = new Sheet({ into, name: `a note: ${id}`, ...o }); this.ready(n.root); }
  // (its paints made ready before it's shown, so there's no hitch when it is)
  ready(o) { if (!this.R || !this.R.compileAsync) return; o.visible = false; const on = () => { o.visible = true; }; this.R.compileAsync(o, this.cam, this.scene).then(on, on); }
  words(id) {
    const g = this.g, m = this.mode && this.mode(), xr = this.xr;
    if (id === 'fridge') {
      if (g.fight && g.fight.on) return { name: 'FOOD FIGHT!', rows: [['Grab some food'], ['Throw it back!'], ['Get behind something', 'they\'ll throw it at you']], foot: 'Not at Nan!' };
      if (m && m.want && m.hunger) return { name: 'Nan wants', rows: [[aName(m.want).replace(/^./, c => c.toUpperCase()), m.tgtIn || 'have a look round', 1], ['Bring it to her', xr ? 'hold it up to her mouth' : 'and press GIVE']], foot: 'Before she gets hangry!' };
      if (m && m.lane) return { name: 'Fling the Family', rows: [['It\'s outside!', 'on the grass'], ['The board tells you how']] };
      return { name: 'Things to do', rows: [['Open the chocolates', xr ? 'hold the tub, pull the lid off' : KEYS ? 'hold a tub, press E' : 'hold a tub, press OPEN'], this.place === 'sandybay' ? ['Pop to the clubhouse', 'darts, pool and drinks'] : ['Play ball with Teddy', 'pick it up and throw it'], ['Go for a drive', 'stand by a car door']], foot: 'No throwing food! Karen' }; }
    if (id === 'taps') return { name: 'Kitchen tap', rows: xr ? [['Lift it for more'], ['Turn it for hot']] : [[KEYS ? 'Click it: cold' : 'Tap it: cold'], ['Again: hot'], ['Once more: off']] };
    if (id === 'teddy') return { name: 'Teddy', rows: xr ? [['Stroke him'], ['Hand out low: his paw'], ['Throw his ball']] : [[KEYS ? 'Click him to stroke him' : 'Tap him to stroke him'], ['Throw his ball']], foot: 'No chocolate!' };
    return { name: '', rows: [['']] }; }
  // Fling's board, stood on the grass on two legs beside the run-up, on the side nobody's queueing
  fling(m) {
    const l = m && m.lane; if (!l) { if (this.F) { this.F.dispose(); this.F = null; } return; } if (!this.F) { const p = m.at(-0.9, -(l.laneW / 2 + 0.75)), y = this.g.room.floorAt ? this.g.room.floorAt(p.x, p.z) || 0 : 0; this.F = new Chalkboard({ into: this.scene, at: [p.x, y + 0.86, p.z], ry: Math.atan2(m.at(-2.8, 0).x - p.x, m.at(-2.8, 0).z - p.z), w: 0.86, h: 1.02, tilt: -0.16, legs: 0.86, name: 'how to fling', px: 760, ledge: false }); this.ready(this.F.root); }
    const R = m.results || [], best = R.length ? R.reduce((a, b) => b.d > a.d ? b : a) : null, c = m.cur, nm = (q) => q.id === 'joan' ? 'Nan' : q.cfg && q.cfg.name || q.name, xr = this.xr, S = { name: c ? `${nm(c)}'s up` : 'Fling!', big: 100, z: 64, rows: [[xr ? 'Side button: grab them' : KEYS ? 'Click to grab them' : 'GRAB them'], ['Run at the white line'], [xr ? 'Swing, and let go' : 'THROW at the line!', 'not over it']], foot: best && best.d > 0 ? `Furthest: ${best.name}, ${best.d.toFixed(1)} m` : `${m.queue ? m.queue.length : ''} to fling` }; this.F.howto(JSON.stringify(S), S); }
  update(dt) {
    if ((this.wait -= dt) > 0) return; if (this.todo.length) { if (!myTurn('notes')) return; this.wait = 0.25; this.make(this.todo.shift()); return; } this.wait = 0.25;      // (making one waits for a picture with room for it: pace.js)
    const m = this.mode && this.mode(); if (m && m.lane || this.F) this.fling(m); for (const id in this.N) { const S = this.words(id); this.N[id].put(JSON.stringify(S), S); } }
  dispose() { for (const id in this.N) this.N[id].dispose(); this.N = {}; this.todo = []; if (this.F) this.F.dispose(); this.F = null; }
}
