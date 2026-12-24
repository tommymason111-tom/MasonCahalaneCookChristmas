// TEDDY'S TREASURE. Every couple of minutes, when he's near you and nobody wants him for anything, Teddy gets a whiff of something: a bark, his nose goes down,
// and he's off out to the grass with it (the back lawn at Sandy Bay, the strip down the side at Tewkes Road: the lawn there isn't real). Follow him: if you
// don't keep up he stops, looks round and tells you so. There he digs, the soil flying out behind him, and out comes something: a different thing every time till
// they've all been found. It lands by your feet and it's yours to pick up, throw, or have him fetch. The hole's filled in a bit later, and the last thing he
// found goes when he finds another. Free Roam only: in Nan's Hangry he's got his own jobs.
//
// Nearly everything he finds is one of the house's own models (things.js), so it costs no more to have.
import * as THREE from 'three';
import { part, merge, cyl, sph, box, vcPhong, vcLambert } from '../../geo.js';
import * as things from '../../things.js';

const V3 = THREE.Vector3, _a = new V3(), _b = new V3(), _d = new V3(), rnd = (a, b) => a + Math.random() * (b - a), ease = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const SOIL = ['#8a6e4f', '#6f563b', '#a58663', '#634c34', '#5f8f2c'], GOLD = ['#ffd45a', '#ffc12e', '#ffdf80'], DIGS = 4.4, HOLE = 45;
// what's down there. id: which of the house's models (or make: one of its own), k: how much bigger; flat: it lies down rather than standing on its end; mass: how heavy, kg
const FINDS = [
  { make: bone, name: 'Dinosaur bone', mass: 1.8, icon: '🦴', title: 'A DINOSAUR BONE!', line: "It's bigger than he is! Somebody ring the museum" },
  { make: chest, name: "Pirate's treasure", mass: 1.4, icon: '🏴‍☠️', title: 'PIRATE TREASURE!', line: "Oh. No. They're chocolate. Even better!" },
  { id: 'sprout', k: 2.4, name: 'Enormous sprout', mass: 0.2, icon: '🥬', title: 'A SPROUT!', line: 'He buried that one on purpose' },
  { id: 'wellies', name: 'Welly boots', mass: 1.0, icon: '🥾', title: 'A pair of wellies!', line: 'Somebody got VERY stuck' },
  { id: 'ps5-pad', name: 'Game controller', mass: 0.3, icon: '🎮', title: "Jimmy's lost controller!", line: 'It still works. Just about' },
  { id: 'xm-screwdriver', k: 1.25, flat: true, name: 'Screwdriver', mass: 0.2, icon: '🪛', title: "Paul's best screwdriver!", line: "He'd only gone and bought another one. In the sale, mind" },
  { id: 'football', name: 'Football', mass: 0.4, icon: '⚽', title: "Next door's football!", line: "It's been missing since the summer" },
  { id: 'present-2', name: 'Present', mass: 0.6, icon: '🎁', title: 'A present!', line: 'Somebody hid that one a bit TOO well' },
  { id: 'kitchen-timer', k: 1.3, name: 'Egg timer', mass: 0.2, icon: '⏲️', title: 'An egg timer!', line: 'Those eggs will be well done by now' },
  { id: 'phone-silver', flat: true, name: 'Old phone', mass: 0.2, icon: '📱', title: "Somebody's old phone!", line: '47 missed calls. All from Lisa' },
  { id: 'toaster', name: 'Toaster', mass: 1.2, icon: '🍞', title: 'A TOASTER?', line: 'How did THAT get down there?' },
  { id: 'xd-squeaky-pud', k: 1.5, name: 'Squeaky pudding', mass: 0.1, icon: '🐾', title: 'His squeaky pudding!', line: "So THAT'S where it went" },
  { id: 'lipstick', k: 1.3, name: 'Lipstick', mass: 0.1, icon: '💄', title: "Sophie's lost lipstick!", line: "It's just her colour, under the mud" },
  { id: 'gnome', name: 'Garden gnome', mass: 1.6, icon: '🧙', title: 'A GNOME!', line: 'He must have been tunnelling out' },
  { id: 'jar-nails', k: 1.2, name: 'Jar of nails', mass: 0.4, icon: '🔩', title: 'A jar of nails!', line: "You never know when you'll need one, says Paul" },
];

export default class Dig {
  constructor(E) { this.E = E; this.g = E.g; this.st = null; this.wait = rnd(50, 80); this.T = 0; this.H = new V3(); this.nose = new V3(); this.found = []; this.left = []; this.hole = null; this.holeT = 0; this.k = 0; this.live = false; this.last = null; }
  get td() { return this.g.teddy; }
  async load() {
    const g = this.g, room = g.room; if (g.modeId !== 'roam' || !g.teddy || !this.E.o.loose || !room.nav) return;
    if ((room.placeId || 'sandybay') === 'tewkes') { const { STRIP } = await import('../../levels/tewkes_plan.js'); const k = room.scale || 1; this.area = { x0: STRIP.x0 * k, x1: STRIP.x1 * k, z0: STRIP.z0 * k, z1: STRIP.z1 * k }; } else      // (the garden's plan is a tenth smaller than the garden: tewkes.js, SC)
      this.area = room.lawn; if (!this.area) return;
    const h = this.hole = new THREE.Mesh(holeGeo((room.placeId || 'sandybay') === 'tewkes' ? 0x4c7430 : 0x74a82c), vcLambert); h.name = "Teddy's hole"; h.receiveShadow = true; h.visible = false; h.matrixAutoUpdate = false; g.scene.add(h); await this.E.ready(h); this.ready(); for (const m of [bone, chest]) { const o = this.model(FINDS.find(f => f.make === m)); await this.E.ready(o); } this.live = true;
  }
  floor(x, z) { const r = this.g.room; return r.floorUnder ? r.floorUnder(x, z) : r.floorAt ? r.floorAt(x, z) || 0 : 0; }
  // (the next thing to find, picked and made ahead of time)
  ready() { if (!this.left.length) { this.left = FINDS.filter(f => f.make || things.has(f.id)); for (let i = this.left.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0, t = this.left[i]; this.left[i] = this.left[j]; this.left[j] = t; } if (this.left[this.left.length - 1] === this.last && this.left.length > 1) this.left.unshift(this.left.pop()); } }
  model(f) { if (f.make) { const o = new THREE.Mesh(f.geo || (f.geo = f.make()), vcPhong); o.castShadow = o.receiveShadow = true; return o; } const o = things.build(f.id, f.k ? { k: f.k } : null); o.traverse(m => { m.castShadow = m.receiveShadow = true; }); return o; }

  // ---------------------------------------------------------------- where: a clear bit of grass he can get to
  spot() {
    const A = this.area, nv = this.g.room.nav, td = this.td, P = this.g.player.head; let b = null, bs = 1e9; const free = (x, z) => { const k = nv.idx(x, z); return k >= 0 && !!nv.free[k]; };
    for (let i = 0; i < 40; i++) { const x = rnd(A.x0 + 0.75, A.x1 - 0.75), z = rnd(A.z0 + 0.75, A.z1 - 0.75);      // (its earth's all on the grass, not over the edging)
      if (!free(x, z) || !free(x + 0.4, z) || !free(x - 0.4, z) || !free(x, z + 0.4) || !free(x, z - 0.4) || Math.abs(this.floor(x, z) - this.floor(x + 0.25, z + 0.25)) > 0.02) continue; const d = Math.hypot(x - P.x, z - P.z), t = td.distTo(x, z), s = d + t * 0.3 + (d < 2.5 ? 8 : 0) + (t < 5 ? (5 - t) * 3 : 0) + Math.random() * 3; if (s < bs) { bs = s; b = { x, z }; } }
    return b && Math.hypot(b.x - P.x, b.z - P.z) < 28 ? b : null;
  }

  update(dt) {
    if (!this.live) return; if (this.k > 0 && this.st !== 'dig') this.fillIn(dt); const td = this.td; if (!td) return;
    if (!this.st) { if ((this.wait -= dt) > 0) return; this.wait = 2; const P = this.g.player.head, F = td.play;
      if (this.E.calm || td.mode !== 'follow' || !F.free || F.F.on || td.claimed || td.carriedBy || td.distTo(P.x, P.z) > 8 || Math.abs(this.floor(P.x, P.z) - this.floor(td.x, td.z)) > 0.6 || (this.g.player.flatHolder && this.g.player.flatHolder.held)) return; const s = this.spot(); if (!s) { this.wait = 15; return; } this.off0(); this.start(s); return; }
    if (td.mode !== 'dig' || this.E.calm) { this.quit(20); return; } this.T += dt; const P = this.g.player.head, dP = td.distTo(P.x, P.z), H = this.H, dH = td.distTo(H.x, H.z), ahead = Math.hypot(P.x - H.x, P.z - H.z) < 4.5;      // (ahead: you're there already, or near enough: nothing to wait for)
    switch (this.st) {
      case 'go': {      // (nose down, weaving a bit, a stop now and then for a proper sniff)
        td.face = null; this.snT -= dt; const stop = this.snT < 0.9 && dH > 1.2; if (this.snT < 0) this.snT = rnd(2.6, 4.2); if (stop) { td.stop(); td.idle = 'sniff'; td.nose = null; } else { td.goTo(H.x, H.z, dH > 6 ? 1.5 : 1.1, 0.26); const a = td.yaw + Math.sin(this.T * 3.1) * 0.55; this.nose.set(td.x + Math.sin(a) * 0.5, td.body.root.position.y, td.z + Math.cos(a) * 0.5); td.nose = this.nose; }
        if (dP > 5.5 && dH > 1.5 && !ahead) { this.st = 'look'; this.T = 0; this.barkT = 0.4; this.late = (this.late || 0) + 1; } else if (dH < 0.42 || (dH < 0.8 && this.T > 40)) { this.st = 'sniff'; this.T = 0; } else if (this.T > 60) this.quit(40); break; }
      case 'look': {      // (are you coming, or what?)
        td.stop(); td.nose = null; td.idle = 'stand'; td.face = td.faceV.set(P.x, P.z); td.happyT = 0.5; if ((this.barkT -= dt) < 0) { this.barkT = rnd(2.4, 4); this.g.sfx('bark', td.pos, 0.5); } if (dP < 3.6 || ahead) { this.st = 'go'; this.T = 0; this.snT = rnd(2, 3); } else if (this.T > 28 || dP > 25) this.quit(45); break; }
      case 'sniff': { td.stop(); td.nose = null; td.idle = 'sniff'; td.face = td.faceV.set(H.x, H.z); if (this.T > 1.3 && td.speed < 0.05) { this.st = 'dig'; this.T = 0; this.puffT = 0.25; td.body.act('dig', { dur: DIGS }); this.g.sfx('bark', td.pos, 0.4); this.place(); } break; }
      case 'dig': { td.stop(); td.idle = 'sniff'; td.face = td.faceV.set(H.x, H.z); td.happyT = 0.6; this.k = Math.min(1, this.T / (DIGS - 0.5)); this.size();
        if ((this.puffT -= dt) < 0) { this.puffT = 0.15; const s = Math.sin(td.yaw), c = Math.cos(td.yaw); _a.set(td.x + s * 0.1, H.y + 0.06, td.z + c * 0.1); this.g.crumbs && this.g.crumbs.burst(_a, SOIL, 4, 0.75, _d.set(-s * 1.1, 1.0, -c * 1.1)); if ((this.sc = !this.sc)) this.g.sfx('broom', _a, 0.5); }
        if (this.T > DIGS - 0.25) this.up(); break; }
      case 'joy': td.stop(); td.idle = 'stand'; td.face = td.faceV.set(P.x, P.z); if (this.T > 2.6) { this.st = null; this.wait = rnd(110, 180); td.setMode('follow'); } break;
    }
  }
  start(s) {
    const td = this.td; this.H.set(s.x, this.floor(s.x, s.z), s.z); td.setMode('dig'); this.st = 'go'; this.T = 0; this.snT = 0.9; td.idle = 'sniff'; this.ready();
    td.voice && td.voice.say('barks', 0.9); this.E.tell('🐾', "Teddy's onto something!", 'Follow his nose...', 4.5);
  }
  // (called away, or you never came: another time)
  quit(wait) { const td = this.td; this.st = null; this.wait = wait; this.T = 0; if (td) { td.nose = null; td.body.stopAct('dig'); if (td.mode === 'dig') td.setMode('follow'); } }

  // ---------------------------------------------------------------- the hole
  place() { const td = this.td, h = this.hole; h.position.copy(this.H).add(_a.set(0, 0.003, 0)); h.rotation.set(0, Math.atan2(this.H.x - td.x, this.H.z - td.z), 0); this.k = 0.01; this.holeT = 0; this.size(); h.visible = true; }
  size() { const h = this.hole, w = 0.35 + 0.65 * ease(this.k), y = 0.12 + 0.88 * ease(this.k); h.scale.set(w, y, w); h.updateMatrix(); h.matrixWorldNeedsUpdate = true; }
  fillIn(dt) { if ((this.holeT += dt) < HOLE) return; this.k = Math.max(0, this.k - dt / 2.5); if (this.k <= 0) this.hole.visible = false; else this.size(); }

  // ---------------------------------------------------------------- and up it comes
  up() {
    const g = this.g, L = this.E.o.loose, td = this.td, f = this.last = this.left.pop(), o = this.model(f), P = g.player.head, H = this.H; o.position.set(H.x, H.y + 0.1, H.z); o.rotation.y = rnd(0, 6.28); g.scene.add(o); const e = { mesh: o, kind: 'object', name: f.name, mass: f.mass }; g.room.loose.push(e); L.refresh();
    e.hit = new Set(g.cast); e.restQ = new THREE.Quaternion().setFromAxisAngle(_b.set(1, 0, 0), f.flat ? -Math.PI / 2 : 0);      // (it never clouts anybody on its way up, and it lands the right way up)
    let dx = P.x - H.x, dz = P.z - H.z; const d = Math.hypot(dx, dz) || 1, go = Math.min(1.5, Math.max(0.55, d - 0.95)) / 0.72; dx /= d; dz /= d; { const tx = td.x - H.x, tz = td.z - H.z, tl = Math.hypot(tx, tz) || 1, q = (dx * tx + dz * tz) / tl; if (q > 0.35) { let px = dx - tx / tl * q, pz = dz - tz / tl * q; if (Math.hypot(px, pz) < 0.1) { px = -tz; pz = tx; } const l = Math.hypot(px, pz); dx = px / l; dz = pz / l; } }      // (round him, not through him)
    if (L.list.includes(e)) { e.vel = new V3(dx * go, 3.3, dz * go); e.spin = new V3(rnd(-3, 3), rnd(-4, 4), rnd(-3, 3)); L.flying.add(e); } this.found.push(e); this.k = 1; this.size(); this.holeT = 0;
    g.crumbs && g.crumbs.burst(_a.set(H.x, H.y + 0.15, H.z), SOIL, 12, 1.1, _d.set(0, 1.4, 0)); g.crumbs && g.crumbs.burst(_a, GOLD, 10, 1.3, _d.set(0, 1.6, 0)); g.sfx('popout', _a, 0.7); g.sfx('powerup', _a, 0.45);
    this.E.tell(f.icon, f.title, f.line, 5); this.st = 'joy'; this.T = 0; td.body.stopAct('dig'); td.happyT = 6; td.body.act('hop'); td.voice && td.voice.say('barks2', 1); if (Math.random() < 0.5) td.lisaSay("Teddy! Look at the STATE of your paws! ...Oh, clever boy.", 4);
  }
  // (what he found last time goes, unless you've got it in your hands, and never while you're looking at it)
  off0(all = false) { const P = this.g.player; for (let i = this.found.length - 1; i >= 0; i--) { const e = this.found[i], held = e.heldBy || this.E.o.loose.held === e; if (!all) { if (held || this.found.length < 2 && P.head.distanceTo(e.mesh.position) < 9) continue; e.mesh.getWorldPosition(_b).sub(P.head); if (_b.length() < 9 && _b.dot(P.fwd) > 0) continue; } this.gone(e); this.found.splice(i, 1); } }
  gone(e) { const L = this.E.o.loose, R = this.g.room.loose, F = this.td && this.td.play.F; if (F && (F.go.x === e || F.mouth.x === e || F.toy === e || F.w.x === e)) F.off(); if (e.heldBy) L.releaseVR(e.heldBy); if (L.held === e) L.drop(); L.flying.delete(e); L.unbatch(e); let i = L.list.indexOf(e); if (i >= 0) L.list.splice(i, 1); i = R.indexOf(e); if (i >= 0) R.splice(i, 1); L.n = R.length; if (e.mesh.parent) e.mesh.parent.remove(e.mesh); }

  off() { this.reset(); }
  reset() { if (!this.live) return; if (this.st) this.quit(60); this.wait = Math.max(this.wait, 40); this.off0(true); this.k = 0; this.hole.visible = false; }
  dispose() { if (this.td) this.td.nose = null; if (this.hole) { this.g.scene.remove(this.hole); this.hole.geometry.dispose(); this.hole = null; } for (const f of FINDS) if (f.geo) { f.geo.dispose(); f.geo = null; } this.found.length = 0; this.live = false; }
}

// ---------------------------------------------------------------- his hole: a dark middle, a rough ring of soil, and a heap of it out behind him
function holeGeo(turf = 0x74a82c) {
  const N = 56, R = [0, 0.045, 0.082, 0.112, 0.14, 0.17, 0.205, 0.245, 0.29, 0.325], p = [], c = [], ix = [], C = new THREE.Color(), A = new THREE.Color(0x1f1710), B = new THREE.Color(0xa58663), D = new THREE.Color(0x6f563b), T = new THREE.Color(turf); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, L = R.length - 1;
  const rag = []; for (let i = 0; i < N; i++) rag.push(1 + 0.07 * Math.sin(i * 0.56 + 1) + 0.05 * Math.sin(i * 1.24) + (r() - 0.5) * 0.09);      // (how far out its edge comes, all the way round: ragged)
  const at = (j, a, i) => { const back = Math.max(0, -Math.cos(a)); return R[j] * (1 + (j > 3 ? back * back * 0.75 * (j - 3) / 6 : 0)) * (j >= L - 1 ? rag[i % N] : 1 + (r() - 0.5) * 0.08); };
  for (let j = 0; j <= L; j++) for (let i = 0; i < N; i++) { const a = i / N * 6.2832, back = Math.max(0, -Math.cos(a)), out = at(j, a, i), hump = [0, 0, 0, 0.020, 0.048, 0.058, 0.050, 0.032, 0.010, -0.004][j], y = 0.002 + hump * (0.7 + back * 1.15) * (0.6 + r() * 0.8);
    p.push(Math.sin(a) * out, y, Math.cos(a) * out); if (j < 2) C.copy(A); else if (j === 2) C.copy(A).lerp(D, 0.55); else C.copy(D).lerp(B, r()); if (j >= L - 1) C.lerp(T, j === L ? 0.45 + r() * 0.4 : r() * 0.25); c.push(C.r, C.g, C.b); }
  for (let j = 0; j < L; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N, d = a + N, e = b + N; if (j) ix.push(a, d, b); ix.push(b, d, e); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); g = g.toNonIndexed(); const list = [g];
  // crumbs of it, most of them behind him, the odd one flung clear
  for (let i = 0; i < 230; i++) { const a = Math.PI + (r() - 0.5) * (i % 4 ? 3.0 : 6.2), back = Math.max(0, -Math.cos(a)), d = 0.125 + Math.pow(r(), 1.2) * (0.19 + back * 0.24), q = 0.004 + r() * r() * 0.021, h = d < 0.2 ? 0.046 : d < 0.25 ? 0.034 : d < 0.31 ? 0.014 : 0; list.push(part(new THREE.IcosahedronGeometry(q, 0), [0x7d6246, 0x9a7c5a, 0x634c34, 0xb0906a, 0x8a6e4f][i % 5], [Math.sin(a) * d, h * (0.75 + back * 0.9) + q * 0.3, Math.cos(a) * d], [r() * 3, r() * 3, 0], [1, 0.78, 1.15])); }
  // and the turf, torn all the way round: tufts of it bent back, and a few clods lying about, green side any way up
  const g0 = new THREE.Color(turf), tint = () => C.copy(g0).multiplyScalar(0.62 + r() * 0.6).getHex();
  for (let i = 0; i < 190; i++) { const a = r() * 6.2832, k = Math.floor(a / 6.2832 * N) % N, d = at(L, a, k) * (0.90 + r() * 0.16), h = 0.022 + r() * 0.034, tip = 0.35 + r() * 0.75; list.push(part(new THREE.ConeGeometry(0.0042, h, 3), tint(), [Math.sin(a) * d, h * 0.34, Math.cos(a) * d], [Math.cos(a) * tip, r() * 6, -Math.sin(a) * tip])); }
  for (let i = 0; i < 9; i++) { const a = Math.PI + (r() - 0.5) * 4.6, d = 0.27 + r() * 0.15, x = Math.sin(a) * d, z = Math.cos(a) * d, q = 0.014 + r() * 0.012, y = q * 0.45; list.push(part(new THREE.IcosahedronGeometry(q, 1), 0x7d6246, [x, y, z], [r() * 3, r() * 3, 0], [1.2, 0.6, 1])); for (let b = 0; b < 9; b++) list.push(part(new THREE.ConeGeometry(0.0036, 0.03 + r() * 0.015, 3), tint(), [x + (r() - 0.5) * q * 1.5, y + q * 0.75, z + (r() - 0.5) * q * 1.5], [(r() - 0.5) * 1.3, 0, (r() - 0.5) * 1.3])); }
  return merge(list.map(o => { for (const k in o.attributes) if (!['position', 'normal', 'color'].includes(k)) o.deleteAttribute(k); return o; }));
}
// a bone, the sort in cartoons, only seventy centimetres long
function bone() {
  const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24 * 2 - 1; pts.push(new THREE.Vector2(0.031 + 0.022 * Math.pow(Math.abs(u), 3.2) + 0.0015 * Math.sin(i * 2.1), u * 0.29)); }
  const I = 0xefe4c8, J = 0xe2d3ae, p = [part(new THREE.LatheGeometry(pts, 28), I, [0, 0.055, 0], [0, 0, Math.PI / 2])]; for (const s of [-1, 1]) { for (const t of [-1, 1]) p.push(part(sph(0.058, 26, 18), J, [s * 0.318, 0.058, t * 0.046], [0, s * t * 0.4, 0], [1.05, 0.96, 1])); p.push(part(sph(0.05, 22, 14), J, [s * 0.292, 0.056, 0], [0, 0, 0], [1.1, 0.9, 1.25])); }
  for (const [x, z, l, a] of [[-0.12, 0.028, 0.09, 0.2], [0.07, 0.030, 0.07, -0.3], [0.15, -0.012, 0.06, 0.1]]) p.push(part(new THREE.CapsuleGeometry(0.0016, l, 3, 6), 0xa28f68, [x, 0.055 + Math.sqrt(Math.max(0, 0.0335 * 0.0335 - z * z)), z], [0, a, Math.PI / 2]));      // (cracks: it's old)
  return merge(p);
}
// a little pirate's chest, its lid back, full to the top with chocolate coins
function chest() {
  const W = 0.27, H = 0.115, D = 0.17, T = 0.012, w1 = 0x7a4a24, w2 = 0x6a3e1c, g = 0xd9a62e, g2 = 0xb8871f, p = []; let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 3; i++) { const h = H / 3; for (const z of [-1, 1]) p.push(part(box(W, h - 0.0016, T), i % 2 ? w1 : w2, [0, h * (i + 0.5), z * (D / 2 - T / 2)])); for (const x of [-1, 1]) p.push(part(box(T, h - 0.0016, D - T * 2), i % 2 ? w2 : w1, [x * (W / 2 - T / 2), h * (i + 0.5), 0])); } p.push(part(box(W - 0.004, 0.008, D - 0.004), 0x4a2c14, [0, 0.004, 0]), part(box(W - T * 2, 0.004, D - T * 2), 0x3a2210, [0, H * 0.55, 0]));
  for (const x of [-1, 1]) { p.push(part(box(0.024, H + 0.003, D + 0.006), g, [x * W * 0.32, H / 2, 0]), part(box(0.02, 0.02, D + 0.009), g2, [x * (W / 2 - 0.009), 0.011, 0])); for (const z of [-1, 1]) for (const y of [0.25, 0.75]) p.push(part(sph(0.0042, 10, 6), g2, [x * W * 0.32, H * y, z * (D / 2 + 0.003)], [0, 0, 0], [1, 1, 0.6])); }
  // the lid: slats round half a barrel, hinged back
  const L = [], RR = D / 2, n = 7; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI; L.push([box(W, RR * Math.PI / n * 0.99, T), i % 2 ? w1 : w2, [0, Math.sin(a) * (RR - T / 2) * 0.62, Math.cos(a) * (RR - T / 2)], [-(Math.atan2(Math.sin(a) * 1.0, Math.cos(a) * 0.62)), 0, 0]]); } for (const x of [-1, 1]) for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI; L.push([box(0.024, RR * Math.PI / 12 * 1.04, T), g, [x * W * 0.32, Math.sin(a) * (RR + 0.0005) * 0.63, Math.cos(a) * (RR + 0.0005)], [-(Math.atan2(Math.sin(a), Math.cos(a) * 0.62)), 0, 0]]); }
  const lid = merge(L.map(([q, c, at, ro]) => part(q, c, at, ro))); lid.translate(0, 0, D / 2); lid.rotateX(-1.85); lid.translate(0, H + 0.002, -D / 2); p.push(lid); p.push(part(box(0.034, 0.04, 0.008), g, [0, H - 0.018, D / 2 + 0.004]), part(cyl(0.0052, 0.0052, 0.01, 12), 0x2a1a0c, [0, H - 0.016, D / 2 + 0.007], [Math.PI / 2, 0, 0]));
  p.push(part(sph(0.1, 20, 10), 0xc8921c, [0, H * 0.66, 0], [0, 0, 0], [1.2, 0.42, 0.72]));
  for (let i = 0; i < 96; i++) { const x = (r() - 0.5) * (W - 0.055), z = (r() - 0.5) * (D - 0.055), up = (1 - (x / W * 2) ** 2) * (1 - (z / D * 2) ** 2); p.push(part(cyl(0.018, 0.018, 0.0042, 16), i % 4 ? 0xf2c23c : 0xe0a828, [x, H * 0.86 + up * 0.036 + r() * 0.008, z], [(r() - 0.5) * 0.9, r() * 3, (r() - 0.5) * 0.9])); }
  return merge(p);
}
