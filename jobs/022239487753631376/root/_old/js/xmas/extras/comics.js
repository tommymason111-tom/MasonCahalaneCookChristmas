// JIMMY'S COMICS, left lying about the house (Free Roam, both houses): four of them, and the poster off the wall of the room he sleeps in when he stays over. Pick one up and read it.
//   headset: the trigger turns the page (or the other hand's finger: the right half goes on, the left goes back)      phone: tap the page      computer: click, or E
// What's in them, and how it's drawn: comics_look.js. They're put wherever there's room once the little details have finished (the details' map knows what's where), a bit of work at a time.
// Lying there they're one picture between the four of them; the pages you're reading are drawn when you pick one up, and thrown away when you put it down.
import * as THREE from 'three';
import { sfx } from '../../audio.js';
import { fingerTip } from '../../player.js';
import { KEYS } from '../hud.js';
import { wallsAround, clearOfSigns } from '../details_find.js';
import { size } from '../../things.js';
import { Held } from './held.js';
import { COMICS, page, poster, PW, PH, PAGES } from './comics_look.js';

// how big one is (m), how thick, how far up it the middle is (your hand's at the bottom), and its poster
const CW = 0.19, CH = 0.285, THICK = 0.004, MID = CH / 2 - 0.03, F = THICK / 2, POST = [0.5, 0.75];
const CELL = [336, 504], SHEET = 1024, TALL = 1152, TURN = 0.55;      // (each on the picture they share; and a page you're reading, how many dots high)
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), clamp = THREE.MathUtils.clamp, ease = (k) => k * k * (3 - 2 * k), any = (L) => L[Math.floor(Math.random() * L.length)];
// where each one goes: [which, the rooms with a table or a shelf to try (the first there's room in), and whose floor if there isn't: never the kitchen's]
const SPARE = ['yellowBedroom', 'bed2'], PLACES = [['tuesday', ['lounge', 'dining', 'kitchen'], ['lounge', ...SPARE]], ['leftovers', ['kitchen', 'dining', 'lounge', 'study', 'utility'], ['lounge', ...SPARE]], ['binman', null, SPARE], ['halfnine', [...SPARE, 'redBedroom', 'bed'], ['redBedroom', 'bed', ...SPARE]]];
const HIS = { leftovers: ["Careful! That's number TWELVE!", "Captain Leftovers! Mind the corners. MIND the CORNERS."], binman: ["That's the one with the SOFA! Don't tell anybody about the sofa!", "Ooh, the Night Bin Man. Have you got clean hands?"], halfnine: ["The TUT's on page three. It's the best TUT they ever drew.", "Number thirty! I queued for that. In a QUEUE."], tuesday: ["That's a number ONE! There are only NINE of them!", "Breathe the other way! It's a collector's item!"] };
const THEIRS = { joan: ["Those are our Jimmy's, darling. He's had them since he was little. Well. Since he was SHORTER.", "Ooh, is that the one with the gravy? I like the one with the gravy."], lisa: ["I've been picking them comics up for twenty YEARS.", "He knows if one's been moved. Don't ask me how. He KNOWS."], karen: ["They want to go in a pile. In number order. With the edges straight."], paul: ["Thirty-five pence! What's it worth NOW, though?"], michael: ["I used to deliver them. Never read one. ...I read one."], tommy: ["It says \"hands off, Tommy\" on the front. On ALL of them. That's just hurtful."], sophie: ["He used to read me those. He did all the VOICES."], charli: ["Is that the one about the queue? I actually like the one about the queue."] };
const MINE = { leftovers: "Number twelve! I haven't read this since... Tuesday.", binman: "It's the sofa one! I know how it ends. I'm reading it anyway.", halfnine: "Page three. The TUT. Every time.", tuesday: "A number one. Don't breathe, Jimmy. Don't breathe." };

export default class Comics {
  constructor(E) { this.E = E; this.g = E.g; this.all = []; this.wait = 1; this.job = null; this.made = false; this.gone = false; this.k = null; this.i = 0; this.want = 0; this.turn = 0; this.dir = 0; this.raise = 0; this.poke = false; this.said = new Set(); this.todo = null; this.look = 0; }
  get roam() { return this.g.modeId === 'roam'; }
  get vr() { return this.g.renderer.xr.isPresenting; }

  // ---------------------------------------------------------------- finding room for them, and drawing them: a bit at a time
  *build(D) {
    const g = this.g, R = g.room, Z = R.zones || {}, M = D.map; if (!M || !M.vStart) return;
    try { document.fonts.load('600 30px Fredoka'); } catch (e) {} yield;
    // (whatever's been put down, or come since the map was made)
    const bb = new THREE.Box3(); for (const e of R.loose || []) if (e.mesh.visible) { bb.setFromObject(e.mesh); if (bb.max.x - bb.min.x < 1.5) M.markBox(bb.expandByScalar(0.02)); } yield;
    const at = []; for (const [id, tops, floors] of PLACES) { let s = null; for (const [L, floor] of [[tops || [], false], [floors, true]]) for (const n of L) if (Z[n] && !s) s = yield* this.room(M, Z[n], floor); if (s) at.push([id, s]); }
    if (at.length) {
      const c = document.createElement('canvas'); c.width = c.height = SHEET; const x = c.getContext('2d'); x.fillStyle = '#e9e2d2'; x.fillRect(0, 0, SHEET, SHEET);
      for (let i = 0; i < 5; i++) { const J = page(x, COMICS[i % 4], i < 4 ? 0 : 3); for (;;) { x.save(); x.beginPath(); const px = i % 3 * CELL[0], py = Math.floor(i / 3) * CELL[1]; x.rect(px, py, ...CELL); x.clip(); x.translate(px, py); x.scale(CELL[0] / PW, CELL[1] / PH); const done = J.next().done; x.restore(); if (done) break; yield; } }
      const T = this.sheet = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; this.mat = new THREE.MeshStandardMaterial({ map: T, roughness: 0.5 }); this.leaves();
      const m = new THREE.Mesh(shape(0), this.mat); m.add(this.A.o, this.B.o); this.A.o.visible = this.B.o.visible = true; yield* this.sent(m); m.geometry.dispose(); this.A.o.removeFromParent(); this.B.o.removeFromParent();
      for (const [id, s] of at) { this.put(id, s); yield; } }
    const w = yield* this.wall(D, SPARE.map(n => Z[n]).find(Boolean)); if (!w) return;
    const c = document.createElement('canvas'); c.width = 640; c.height = 960; const x = c.getContext('2d'); x.scale(640 / PW, 960 / PH); for (const _ of poster(x)) yield;
    const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; const p = new THREE.Mesh(new THREE.PlaneGeometry(...POST), new THREE.MeshStandardMaterial({ map: T, roughness: 0.62 })); p.name = 'extra poster'; p.receiveShadow = true; p.userData.live = true; p.position.set(w.x + w.nx * 0.004, w.y, w.z + w.nz * 0.004); p.rotation.set(0, Math.atan2(w.nx, w.nz), 0.012, 'YXZ'); yield* this.sent(p); p.visible = !this.gone; g.scene.add(p); this.post = p; }
  // (its shaders made and its pictures sent, as extras.js does for them all)
  *sent(m) { let done = false; this.E.ready(m).then(() => { done = true; }, () => { done = true; }); while (!done) yield; }
  // the first clear place in a room: a bit of a table or a shelf, or the floor by a wall
  *room(M, z, floor) {
    const R = this.g.room, mx = (z.x0 + z.x1) / 2, mz = (z.z0 + z.z1) / 2, P = []; for (let x = z.x0 + 0.35; x < z.x1; x += 0.7) for (let y = z.z0 + 0.35; y < z.z1; y += 0.7) P.push([x, y]); P.sort((a, b) => Math.hypot(a[0] - mx, a[1] - mz) - Math.hypot(b[0] - mx, b[1] - mz));
    const wall = (x, y) => { for (let a = 0; a < 6.2; a += 0.785) { const i = M.idx(x + Math.cos(a) * 0.34, y + Math.sin(a) * 0.34); if (i >= 0 && M.wall[i]) return true; } return false; };
    const inside = (x, y) => x > z.x0 && x < z.x1 && y > z.z0 && y < z.z1 && (!R.indoors || R.indoors(x, y)) && (!floor || wall(x, y));
    for (const [x, y] of P) { const fy = R.floorAt ? R.floorAt(x, y) || 0 : 0, s = M.place(x, y, CW + 0.02, CH + 0.02, 0.22, { rad: 0.45, step: 0.09, ry: Math.random() * 6.28, turns: true, floorOnly: floor, notFloor: !floor, lo: floor ? -9 : fy + 0.3, hi: floor ? 99 : fy + 1.1, inside, anySide: true }); yield; if (s) return s; }
    return null; }
  // (nor is what's hung on a wall on the map: Nan's silver mirror had half the poster behind it)
  bare(w, a, b) { const R = this.g.room, S = R.scale || 1; for (const q of R.stood || []) { const x = q.x * S - w.x, z = q.z * S - w.z, off = x * w.nx + z * w.nz; if (off < -0.12 || off > 0.35) continue; const d = size(q.id); if (!d) continue; const k = q.k || 1, up = d[1] * (k[1] || k), wide = Math.max(d[0] * (k[0] || k), d[2] * (k[2] || k)) / 2; if (q.y - up < b && q.y + up > a && Math.abs(z * w.nx - x * w.nz) < POST[0] / 2 + wide + 0.04) return false; } return true; }
  // a clear bit of wall for the poster
  *wall(D, z) {
    if (!z) return null; const R = this.g.room, M = D.map, cx = (z.x0 + z.x1) / 2, cz = (z.z0 + z.z1) / 2, fy = R.floorAt ? R.floorAt(cx, cz) || 0 : 0, Y = fy + 1.5, a = Y - POST[1] / 2, b = Y + POST[1] / 2;
    for (const h of wallsAround(D, cx, Y, cz, 5).sort((p, q) => p.d - q.d)) for (const o of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.5, -1.5]) { yield; const tx = -h.nz, tz = h.nx, w = M.wallRay(h.x + tx * o + h.nx * 0.3, Y, h.z + tz * o + h.nz * 0.3, -h.nx, -h.nz, 0.6); if (!w || w.see) continue; const px = w.x + w.nx * 0.2, pz = w.z + w.nz * 0.2; if (px < z.x0 || px > z.x1 || pz < z.z0 || pz > z.z1) continue; if (M.wallClear(w, POST[0] / 2 + 0.03, a, b, 0.2) && clearOfSigns(D, w, POST[0] / 2 + 0.03, a, b) && this.bare(w, a, b)) return { ...w, y: Y }; }
    return null; }
  put(id, s) {
    const n = COMICS.findIndex(c => c.id === id), C = COMICS[n], m = new THREE.Mesh(shape(n), this.mat); m.castShadow = m.receiveShadow = true; const q = new THREE.Quaternion().setFromAxisAngle(UP, s.ry).multiply(_q.setFromAxisAngle(X, -Math.PI / 2)), at = V().set(0, -MID, 0).applyQuaternion(q).add(_a.set(s.x, s.y + F + 0.0015, s.z));
    const K = { C, id, n, m }; K.held = new Held(this.E, { name: C.name + ' comic', mesh: m, mass: 0.12, at: at.toArray(), quat: q, lean: 8, curl: { thumb: 0.62, index: 0.88, middle: 0.88, ring: 0.9, pinky: 0.9 }, word: () => 'PAGE', go: (ray) => this.go(K, ray), took: () => this.took(K), left: () => this.left(K) }); K.held.e.putDown = true; this.all.push(K);
    if (!document.getElementById('xk-css')) { const st = document.createElement('style'); st.id = 'xk-css'; st.textContent = '#btn-eat[data-l="PAGE"]{--bc:rgba(200,40,60,.92);--glow:#ffd45a}#btn-eat[data-l="PAGE"]::before{content:"📖"}#btn-grab[data-l="PUT DOWN"]{--bc:rgba(40,60,110,.85)}#btn-grab[data-l="PUT DOWN"]::before{content:"✋"}'; document.head.appendChild(st); } }
  // (another game in the same house: they're put away for it, and they're back in Free Roam)
  show(on) { this.gone = !on; const l = this.g.room.loose, L = this.E.o.loose; for (const K of this.all) { const e = K.held.e; if (on) { if (!l.includes(e)) l.push(e); } else { K.held.home(); for (const a of [l, L.list]) { const i = a.indexOf(e); if (i >= 0) a.splice(i, 1); } } K.m.visible = on; } L.refresh(); if (this.post) this.post.visible = on; }

  // ---------------------------------------------------------------- reading one
  // the two pages: the one you're looking at, and the next, drawn ready behind it. Each hangs by its left edge, with plain paper on the back
  leaves() {
    this.plain = new THREE.MeshStandardMaterial({ color: '#e9e2d2', roughness: 0.8 }); const G = this.leaf = new THREE.PlaneGeometry(CW, CH); G.translate(CW / 2, MID, 0); const B = this.under = new THREE.PlaneGeometry(CW, CH); B.rotateY(Math.PI); B.translate(CW / 2, MID, -0.0002);
    const one = () => { const c = document.createElement('canvas'); c.width = c.height = 4; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const o = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })), b = new THREE.Mesh(B, this.plain); o.add(b); o.position.x = -CW / 2; o.visible = false; return { o, b, c, t, n: -1, ok: false, J: null }; };
    this.A = one(); this.B = one(); }
  took(K) {
    if (this.k) this.close(); this.k = K; this.i = 0; this.want = 0; this.turn = 0; this.dir = 0; this.raise = 0; this.poke = true; this.turned = 0; K.m.add(this.A.o, this.B.o); if (K.held.flat) this.over(13); this.draw(this.A, 0); this.draw(this.B, 1); sfx('rustle', K.m.position, 0.7);
    this.E.tell('📚', K.C.name, `${K.C.no}. One of Jimmy's. ${this.vr ? 'Pull the trigger to turn the page' : KEYS ? 'Click to turn the page' : 'Tap the page to turn it'}`, 3.6);
    if (!this.said.has(K.id)) { this.said.add(K.id); this.todo = { t: 2.2, K }; } }
  left(K) { K.m.renderOrder = 0; if (this.k === K) this.close(); }
  close() { const K = this.k; this.k = null; this.todo = null; for (const P of [this.A, this.B]) { P.o.removeFromParent(); P.o.visible = false; P.J = null; P.ok = false; P.n = -1; P.t.dispose(); P.c.width = P.c.height = 4; } if (K) K.m.renderOrder = 0; }
  over(n) { this.k.m.renderOrder = n; for (const P of [this.A, this.B]) P.o.renderOrder = P.b.renderOrder = n; }
  // a page, begun: a bit of it's drawn each picture, in update()
  draw(P, n) { P.n = n; P.ok = false; P.o.visible = false; if (P.c.height !== TALL) { P.t.dispose(); P.c.width = TALL * PW / PH; P.c.height = TALL; } const x = P.c.getContext('2d'); x.setTransform(TALL / PH, 0, 0, TALL / PH, 0, 0); P.J = page(x, this.k.C, n); }
  bit(P) { if (!P.J || (this.turn && P.o.visible)) return false; if (P.J.next().done) { P.J = null; P.ok = true; P.t.needsUpdate = true; if (P === this.A && !this.turn) { this.lay(P, 0); P.o.visible = true; } } return true; }
  // how far round it's been turned: 0 it's facing you, 1 it's folded right round behind
  lay(P, k) { P.o.rotation.y = -k * (Math.PI * 2 - 0.02); P.o.position.z = k >= 0.5 ? -F - 0.0008 : F + 0.0008; P.b.visible = k > 0.01; }
  next(d = 1) { if (!this.k || this.turn) return; if (d < 0 && this.i === 0) return; this.want = d; const n = (this.i + d + PAGES) % PAGES; if (this.B.n !== n) this.draw(this.B, n); }
  begin() { const d = this.dir = this.want, B = this.B; this.want = 0; this.turn = 1e-4; B.o.visible = true; if (d > 0) { this.lay(B, 0); B.o.position.z = F + 0.0004; } else this.lay(B, 1); const h = this.k.held.h; if (h && h.pulse) h.pulse(0.25, 25); sfx('rustle', this.k.m.position, 0.6); }
  end() { const A = this.A; this.A = this.B; this.B = A; A.o.visible = false; this.lay(this.A, 0); this.i = this.A.n; this.turn = 0; this.draw(this.B, (this.i + 1) % PAGES); if (++this.turned === 1) this.E.found('comics'); if (this.i === PAGES - 1 && !this.said.has('end')) { this.said.add('end'); this.todo = { t: 1.6, end: true }; } }

  go(K, ray) { if (this.k !== K) return false; if (!ray) { this.next(); return true; } if (this.tap(ray)) return true; const R = this.g.room; if (R.doorTap && R.doorTap(ray, 3)) return true; if (KEYS) this.next(); return true; }
  tap(ray) { const K = this.k; if (!K || !K.held.flat || !K.held.ready) return false; _m.copy(K.m.matrixWorld).invert(); _a.copy(ray.origin).applyMatrix4(_m); _b.copy(ray.direction).transformDirection(_m); if (_b.z > -0.01) return false; const t = (F - _a.z) / _b.z, x = (_a.x + _b.x * t) / CW + 0.5, y = (_a.y + _b.y * t - MID) / CH + 0.5; if (x < -0.05 || x > 1.05 || y < -0.05 || y > 1.05) return false; this.next(x < 0.33 && this.i > 0 ? -1 : 1); return true; }
  // the other hand's finger on the page
  fingers(K) { const h = K.held.h, side = h.handedness === 'left' ? 'right' : 'left'; if (!fingerTip(side, _a)) { this.poke = true; return; } K.m.worldToLocal(_a); const x = _a.x / CW + 0.5, y = (_a.y - MID) / CH + 0.5, z = _a.z - F; if (x < -0.05 || x > 1.05 || y < -0.05 || y > 1.05 || z > 0.022) { this.poke = false; return; } if (z > 0.009 || z < -0.035 || this.poke) return; this.poke = true; for (const o of this.g.player.hands) if (o.handedness === side && o.pulse) o.pulse(0.4, 25); if (K.held.ready) this.next(x < 0.5 && this.i > 0 ? -1 : 1); }
  // on a screen it's held up in front of you, as big as there's room for
  lift(p, K, k) { const c = p.camera, m = K.m, t = Math.tan(c.fov * Math.PI / 360), tall = c.aspect < 1, d = Math.max(0.12, (CH + 0.01) / (2 * t * (tall ? 0.74 : 0.9)), (CW + 0.01) / (2 * t * c.aspect * (tall ? 0.94 : 0.5))); c.updateMatrixWorld(true); c.getWorldQuaternion(_q); _a.set(0, -MID + (tall ? 0.16 : 0.03) * t * d, -d).applyMatrix4(c.matrixWorld); m.position.lerp(_a, k); m.quaternion.slerp(_q, k); m.updateMatrixWorld(true); K.held.wrap(p.flatHandModel, 'right'); }

  update(dt) {
    if (!this.made) { if (!this.roam || this.E.calm || this.dead || !this.E.o.loose) return; if ((this.wait -= dt) > 0) return; this.wait = 0.05; if (!this.job) { const d = this.E.o.details && this.E.o.details(); if (!d || !d.ready) { this.wait = 0.5; return; } this.job = this.build(d.D); } if (this.job.next().done) { this.made = true; this.job = null; } return; }
    if (this.roam === this.gone) this.show(this.roam); if (this.gone) return;
    for (const K of this.all) K.held.update(dt);
    if (this.post && (this.look -= dt) < 0) { this.look = 0.6; if (!this.said.has('post') && this.E.near(this.post.position.x, this.post.position.z, 1.7)) { this.said.add('post'); this.about(null, true); } }
    const T = this.todo; if (T && (T.t -= dt) < 0) { this.todo = null; this.about(T.K); }
    const K = this.k; if (!K || !K.held.h) return; const p = this.g.player; if (K.held.flat) { this.raise = clamp(this.raise + dt / 0.4, 0, 1); this.lift(p, K, ease(this.raise)); } else this.fingers(K);
    if (!this.bit(this.A)) this.bit(this.B); if (this.want && !this.turn && this.A.ok && this.B.ok) this.begin();
    if (this.turn) { this.turn = Math.min(1, this.turn + dt / TURN); const k = ease(this.turn); this.lay(this.dir > 0 ? this.A : this.B, this.dir > 0 ? k : 1 - k); if (this.turn >= 1) this.end(); } }
  // somebody's got something to say about it: him, if he's about, or whoever's nearest
  about(K, post) {
    const G = this.g, jim = G.me === 'jimmy', L = post ? "Nan let me put that up. It's staying up." : K ? jim ? MINE[K.id] : any(HIS[K.id]) : "Good, isn't it? Don't tell me how it ends. I KNOW how it ends."; if (jim) { if (G.hud && G.hud.toast) G.hud.toast(`“${L}”`, 3); return; }
    const near = (c) => c && !c.down && c.rag && c.rag.mesh && !(c.speakT > 0) && this.E.near(c.rag.root.x, c.rag.root.z, 7), j = G.who && G.who('jimmy'); if (near(j)) { j.say(L, 3); return; } if (!K) return;
    let b = null, bd = 9; for (const c of G.cast) { if (!THEIRS[c.id] || !near(c)) continue; const d = Math.hypot(c.rag.root.x - G.player.head.x, c.rag.root.z - G.player.head.z); if (d < bd) { bd = d; b = c; } } if (b) b.say(any(THEIRS[b.id]), 3); }
  reset() { for (const K of this.all) K.held.home(); }
  dispose() { this.dead = true; if (this.k) this.reset(); for (const K of this.all) K.held.dispose(); this.all = []; if (this.post) { this.post.removeFromParent(); this.post.geometry.dispose(); this.post.material.map.dispose(); this.post.material.dispose(); this.post = null; } for (const P of [this.A, this.B]) if (P) { P.t.dispose(); P.o.material.dispose(); } for (const o of [this.sheet, this.mat, this.plain, this.leaf, this.under]) if (o) o.dispose(); }
}
// a closed comic: the front's its own cover, the back's the page of things to send off for, and the edges are paper
function shape(n) {
  const G = new THREE.BoxGeometry(CW, CH, THICK), u = G.attributes.uv; for (let i = 0; i < 16; i++) u.setXY(i, 0.5, 0.004); const cell = (v, i) => { const x = (i % 3) * CELL[0], y = Math.floor(i / 3) * CELL[1]; for (let q = 0; q < 4; q++) u.setXY(v + q, (x + 1 + (q % 2) * (CELL[0] - 2)) / SHEET, 1 - (y + 1 + (q >> 1) * (CELL[1] - 2)) / SHEET); }; cell(16, n); cell(20, 4); G.clearGroups(); G.translate(0, MID, 0); return G; }
