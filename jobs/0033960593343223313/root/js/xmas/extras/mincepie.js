// THE TINY MINCE PIE. One on a plate on the coffee table, beside a little note: DON'T EAT! Eat it (one bite) and you're the size of a toy soldier, for as long as you like: you can walk about under
// the sofa, where a few things have been lost over the years, and take hold of people by the shoe (mincepie_hands.js). Two ways back: the massive mince pie (an ordinary one, left on the floor by the tree for
// Father Christmas: any ordinary mince pie does it), or GO BACK TO NORMAL SIZE in the menu, which is only there while you're small. Another tiny one's put out a minute after you've grown.
// Free Roam (Nan's Hangry: nobody eats but Nan. Fling: you'd never see where they went)
//
// Being small's no trick of the picture: it's the whole of you that's scaled (player.js setScale: your eyes, your hands, how far apart your eyes are), so everything's really that big. Three things have to be
// seen to for that. The light: everything's measured from the camera, and a camera that's shrunk measures wrong (the fog and the lamps), so what it hands three.js is turned back to a full-size one
// stood in the same place (rigid()). Your way about: the usual one goes round furniture, so while you're small it's feelers on the real shapes of the house (solid.js), and you go anywhere there's room.
// And coming back: always where a full-size person last had room to stand, so never inside the sofa
import * as THREE from 'three';
import { rush, sfx } from '../../audio.js';
import { stand } from '../feednan.js';
import { plate, note, dust, edge, LOST, sacking, PLATE, DUST } from './mincepie_shapes.js';
import { picture } from '../../pace.js';
import { early } from '../../early.js';
import { Hands } from './mincepie_hands.js';

const EYE = 0.052, ROUND = 0.012, AGAIN = 60, NEAR = 0.004, RING = 0.02, DOWN = 1.5, UP = 1.5, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (L) => L[Math.floor(Math.random() * L.length)];
//    (how high your eyes are: the sofas are 7 and 8 cm off the floor. How far you keep from things. How long till there's another pie. RING: how far people are kept from you, down there: main.js. DOWN, UP: how long it takes)
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _r = new THREE.Ray();
const SAY = {
  tommy: ['Er... where\'s everybody gone? Oh! Hello down there!', 'You look like something out of a cracker!'], charli: ['Oh my god, you\'re TINY! That\'s adorable!', 'Travel-sized! I love it!'],
  karen: ['Nobody hoover! There\'s somebody down there!', 'While you\'re down there, is it dusty?'], paul: ['You\'d only need one roastie. What a saving!', 'If you find any change under there, it\'s mine!'],
  lisa: ['Aww, I could pop you in my handbag!', 'You\'d fit on the shelf next to the teddies!'], michael: ['I could post you through a letterbox!', 'I\'ve delivered parcels bigger than you!'],
  sophie: ['Nobody move your feet!', 'You\'d look so cute on a keyring!'], jimmy: ['Hello down there! The weather\'s lovely up here!', 'You\'ve gone to level one!'],
  joan: ['Oh, my darling, you\'ve eaten the mince pie! I did leave a note!', 'Mind Teddy, sweetheart, he only wants to play!'],
};
const CLUE = ['Get yourself a proper mince pie, that\'ll sort you out! There\'s one by the tree.', 'Father Christmas won\'t mind if you have his mince pie. It\'s on the floor by the tree!', 'You want a normal mince pie. It\'ll look massive to you!'];      // (now and then, if you've been down there a while)
const OI = ['Oi! Who\'s got my shoe?', 'Something\'s got hold of my leg!', 'Whoa! Mind my laces!', 'Is that you down there? Let go, you!', 'How are you that strong?!'];
const HOME = ['There you are! I nearly trod on you!', 'That\'s better. Read the note next time!', 'Welcome back! How was it down there?'];

// what three.js looks through, the right size again. Your own camera (and what hangs from it: your hands) stays small
const whole = (m) => { m.decompose(_v, _q, _s); return m.compose(_v, _q, _s.setScalar(1)); };
function rigid(camera, xr) {
  const C = THREE.PerspectiveCamera.prototype, fit = () => camera.matrixWorldInverse.copy(whole(_m.copy(camera.matrixWorld))).invert(), real = xr.updateCamera;
  camera.updateMatrixWorld = function (f) { C.updateMatrixWorld.call(this, f); fit(); }; camera.updateWorldMatrix = function (a, b) { C.updateWorldMatrix.call(this, a, b); fit(); };
  xr.updateCamera = function (c) { real.call(xr, c); if (!xr.isPresenting) return; const X = xr.getCamera(); for (let i = -1; i < X.cameras.length; i++) { const e = i < 0 ? X : X.cameras[i]; whole(e.matrixWorld); e.matrixWorldInverse.copy(e.matrixWorld).invert(); } };
  return () => { delete camera.updateMatrixWorld; delete camera.updateWorldMatrix; xr.updateCamera = real; camera.updateMatrixWorld(true); }; }

export default class MincePie {
  constructor(E) { this.E = E; this.t = 0; this.phase = null; this.pie = null; this.gone = 99; this.said = null; this.sayT = 0; this.tail = 0; this.glow = 0; this.rim = null; this.scan = null; this.doors = []; this.boxes = []; this.nb = 0; this.big = null; this.hands = new Hands(this); }
  async load() {
    const g = this.E.g, at = g.room.anchors && g.room.anchors.pie; if (!at) return; this.at = { x: at.cx, y: at.y, z: at.cz };
    try { await Promise.all([document.fonts.load('700 60px "Mountains of Christmas"', "DON'T EAT!"), document.fonts.load('500 40px Fredoka', 'yes')]); } catch (e) {}
    const G = this.group = new THREE.Group(); G.name = 'the tiny mince pie'; const P = this.plate = plate(); await picture(); P.position.set(at.cx, at.y, at.cz); const N = this.sign = note(); N.position.set(at.nx, at.y, at.nz); N.rotation.y = at.ry; G.add(P, N); await picture();
    const D = dust(); this.dust = D.p; this.glint = D.glint; this.glint.position.set(at.cx, at.y + 0.055, at.cz); this.lost = new THREE.Group(); this.lost.name = 'lost under the sofa'; this.lost.visible = false; G.add(this.dust, this.glint, this.lost); G.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
    this.dish = P.clone(); this.dish.visible = false; G.add(this.dish); const U = this.E.o.app && this.E.o.app.ui; this.rim = U ? edge() : null; if (this.rim) G.add(this.rim);      // (dish: the plate under the massive one. rim: a headset's, round the edge of what you see while you change)
    await this.E.ready(G); if (this.E.dead) return; g.scene.add(G); if (this.rim) this.E.o.camera.add(this.rim); G.updateMatrixWorld(true); this.scan = this.look();
    if (U && U.made) { if (!U.more) { const c = U.strip('Go back to normal size', 'again', '#7a2a5a', () => U.wee && U.wee.normal(), () => U.wee && U.wee.phase === 'small'); U.warm(); await this.E.ready(U.pause.root); } if (!this.E.dead) U.wee = this; } }
  // what's been lost under there: made when you first come near (or you've eaten it), one to a picture, and what they're drawn with straight after
  async find() {
    const each = this.each = [], on = () => !this.E.dead && !!this.group; for (const f of LOST) { await picture(); if (!on()) return; const q = f(); if (!q) continue; q[0].visible = false; q[0].traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } }); this.lost.add(q[0]); each.push(q); }
    await early(this.lost, [], on); if (on()) this.all = true; }
  get P() { return this.E.g.player; }
  get xr() { return this.E.o.renderer.xr.isPresenting; }
  floor(x, z) { const R = this.E.g.room, S = this.big && this.spot, d = S ? Math.hypot(x - S.x, z - S.z) : 9; return d < PLATE.r ? S.y + 0.0135 * clamp((PLATE.r - d) / 0.022, 0, 1) - (d < PLATE.r - 0.028 ? 0.004 : 0) : (R.floorTop ? R.floorTop(x, z) : R.floorAt ? R.floorAt(x, z) : 0) || 0; }

  // ---------------- the pie ----------------
  put() {
    const I = this.E.g.items, A = this.at; let it = null; I.__nhNoGuard = true; try { it = I.spawn('mincepie', _a.set(A.x, A.y + PLATE.top + 0.03, A.z)); } finally { I.__nhNoGuard = false; } if (!it) return; it.temp = false; it.tiny = true; it.bitesLeft = 1; stand(it, { x: A.x, z: A.z, top: A.y + PLATE.top }); this.pie = it; this.gone = 0; }
  // THE MASSIVE ONE: only there while you're small. (tiny: it isn't tidied away off the floor, and no other's put out in its place: feednan.js, main.js bite)
  putBig() {
    if (this.big && !this.big.dead) return; const Q = this.E.o.loose, lie = Q ? Q.list : [], S = this.spot = (this.spots || []).find(s => !lie.some(e => e.mesh && Math.abs(e.mesh.position.y - s.y) < 0.5 && Math.hypot(e.mesh.position.x - s.x, e.mesh.position.z - s.z) < 0.3 + (e.size || 0) / 2)) || (this.spots || [])[0] || this.anywhere(), I = this.E.g.items; let it = null; I.__nhNoGuard = true; try { it = I.spawn('mincepie', _a.set(S.x, S.y + 0.03, S.z)); } finally { I.__nhNoGuard = false; } if (!it) return; it.temp = false; it.tiny = true; it.bitesLeft = 1; stand(it, { x: S.x, z: S.z, top: S.y + PLATE.top }); this.big = it; this.dish.position.set(S.x, S.y, S.z); this.dish.updateMatrixWorld(true); this.dish.visible = true; }
  noBig() { const it = this.big; this.big = null; if (this.dish) this.dish.visible = false; if (this.glint && this.at) { this.glint.visible = false; this.glint.position.set(this.at.x, this.at.y + 0.055, this.at.z); } if (it && !it.dead) { if (it.heldBy) it.heldBy.held = null; this.E.g.items.remove(it); } }
  // (you've eaten it before there's been time to find the best place: a couple of steps from you)
  anywhere() { const N = this.E.g.room.nav, s = this.safe, home = this.same(); let b = null, bd = 9; for (let k = 0; N && k < N.free.length; k++) if (N.free[k]) { const c = N.center(k), d = Math.abs(Math.hypot(c.x - s.x, c.y - s.z) - 0.5); if (d < bd && home(c.x, c.y)) { bd = d; b = c; } } const x = b ? b.x : s.x, z = b ? b.y : s.z; return this.spot = { x, z, y: this.floor(x, z) }; }
  // (it's gone if it's been eaten, or left somewhere: a minute later there's a new one, put out while you're not stood over it)
  mind(dt) {
    const it = this.pie, A = this.at, dead = !it || it.dead, held = !dead && it.heldBy, home = !dead && !held && Math.hypot(it.pos.x - A.x, it.pos.z - A.z) < 0.12 && Math.abs(it.pos.y - A.y) < 0.12; this.home = home; if (home) { this.gone = 0; return; } if (held) return;
    this.gone += dt; if (this.gone < AGAIN || this.phase) return; if (this.gone < 200 && this.t > 5 && this.E.near(A.x, A.z, 1.6)) return; if (!dead) this.E.g.items.remove(it); this.put(); }
  ate(def, it) { if (!this.at || this.E.g.modeId !== 'roam') return; if (this.phase === 'small') { if (it.type === 'mincepie') { this.normal(); } return; } if (!it.tiny || this.E.calm) return; this.pie = null; this.gone = 0; this.go(); }
  // back to normal, please: the menu's asked, or you've had the massive one
  normal() {
    if (this.phase === 'wait' || this.phase === 'going') return this.E.stop(this); if (this.phase !== 'small') return; const P = this.P, xr = this.was, s = this.safe, S = this.E.g.solid, f = this.fy, far = Math.hypot(s.x - this.x, s.z - this.z);
    this.hands.back(); P.noGrab = true; this.phase = 'up'; this.v0 = this.v; this.st = 0; this.ceil = 0; this.from = { x: this.x, z: this.z, y: f }; this.shift = { x: 0, z: 0 }; P.stride = 0; P.jumpY = P.jumpV = P.hopY = 0; this.glow = 1;
    // (under the sofa, or somewhere a full-size person couldn't stand: out to the nearest place they could, first. In a headset that's a soft blink)
    _a.set(this.x, f + 0.03, this.z); _b.set(this.x, f + 3, this.z); let shut = far > 0.7 || S.hits(_a, _b, 1.9); if (!shut && far > 0.02) { _b.set(s.x, f + 0.03, s.z); shut = S.hits(_a, _b, far); } this.out = false;
    if (shut) { const go = () => { if (this.phase === 'up' && !this.out) { this.out = true; this.move(s.x - this.x, s.z - this.z); this.from = { x: s.x, z: s.z, y: this.fy = this.floor(s.x, s.z) }; this.size(this.v); } }; if (xr) { this.st = -0.32; this.go2 = go; this.E.o.app.comfort.blink(go, { out: 0.14, hold: 0.08, back: 0.3 }); } else go(); }
    sfx('magic_up', null, 0.6); for (const h of P.hands || []) if (h.pulse && h.tracked) h.pulse(0.4, 200); }
  move(dx, dz) { const r = this.P.rig; r.position.x += dx; r.position.z += dz; this.x += dx; this.z += dz; r.updateMatrixWorld(true); }

  // ---------------- down you go ----------------
  go() {
    const E = this.E, g = E.g, P = this.P; if (this.phase) return; E.run(this, Infinity, { icon: '🥧', title: 'You\'ve gone tiny!', line: 'To grow back, find a massive mince pie (or use the menu)', secs: 6, kind: 'size', sfx: 'magic_down' });
    this.phase = 'wait'; this.said = null; this.sayT = 2.2; this.words = 0; if (P.seated) P.standUp();
    const L = E.o.loose, C = g.carrier; if (L && L.held) L.drop(); if (P.flatDrop) P.flatDrop(); for (const h of P.hands || []) if (h.held || h.heldPart || h.extra) P.release(h, true); if (C && C.who && C.drop) C.drop(); }
  shrink() {
    const E = this.E, P = this.P, cam = E.o.camera, R = E.g.room, xr = this.xr; if (this.phase !== 'going' || !E.on.has(this)) { this.phase = null; return; } this.phase = 'small'; this.st = 0; this.was = xr;
    P.rig.updateMatrixWorld(true); cam.getWorldPosition(_a); this.x = _a.x; this.z = _a.z; this.safe = { x: _a.x, z: _a.z }; this.fy = this.fy0 = this.floor(this.x, this.z); this.lift = xr ? E.o.app.comfort.lift : 0;
    this.keep = { near: cam.near, camLift: P.camLift || 0, noGrab: P.noGrab }; P.noGrab = true; this.back = rigid(cam, E.o.renderer.xr);
    this.small = EYE / clamp(xr ? cam.position.y + this.lift : P.eyeH ?? 1.6, 0.9, 2.2); P.jumpY = P.jumpV = P.hopY = 0; P.clampHead = () => this.walk(); this.doorT = 0; this.ringT = 0;
    if (this.lost) this.lost.visible = true; this.pound = this.coin; this.ceil = 0; this.glow = 1; this.size(1); this.about(); this.putBig(); for (const h of P.hands || []) if (h.pulse && h.tracked) h.pulse(0.4, 200); }
  // (v: how big you are. The dust, the dark and the edge of what you can see come in with you)
  size(v) {
    const P = this.P, cam = this.E.o.camera; this.v = v; P.setScale(v); rush.giant = 1 - 0.28 * clamp(Math.log(v) / Math.log(this.small), 0, 1); P.rig.position.y = this.fy + this.lift * v + (this.was ? P.hopY || 0 : 0); if (this.phase === 'small') P.stride = v * (1 + (this.was ? 1.2 : 1.8) * (1 - v)); const n = Math.max(NEAR, this.keep.near * Math.pow(2, Math.ceil(Math.log2(v) - 1e-6)) * (v < 1 ? 0.5 : 1)); if (cam.near !== n) { cam.near = n; cam.updateProjectionMatrix(); }
    if (!this.was && this.ceil) { const m = (this.ceil - 0.006) / v; if (cam.position.y > m) { P.camLift = Math.min(P.camLift || 0, m - (P.eyeH ?? 1.6)); cam.position.y = m; } } P.rig.updateMatrixWorld(true); }      // (never up through the bottom of the sofa)
  ui() { const U = this.E.o.app && this.E.o.app.ui; if (U && U.hang) U.hang.fresh(); }

  // ---------------- and back ----------------
  // (soft: you've just grown, a bit at a time, and you're stood where you ought to be already)
  grow(soft) {
    const E = this.E, P = this.P, cam = E.o.camera, R = E.g.room, lift = (E.o.app && E.o.app.comfort && E.o.app.comfort.lift) || 0, v = this.v; this.hands.back(); this.noBig(); P.noGrab = this.keep.noGrab; this.ringT = 1; P.ring = P.ring ?? RING; delete P.clampHead; P.stride = 1; P.camLift = this.keep.camLift; P.jumpY = P.jumpV = P.hopY = 0; rush.giant = 1; if (this.lost) this.lost.visible = false;
    this.back(); this.back = null; cam.near = this.keep.near; cam.updateProjectionMatrix(); P.setScale(1); P.rig.updateMatrixWorld(true); cam.getWorldPosition(_a); const s = this.safe, f = (R.floorAt ? R.floorAt(s.x, s.z) : 0) || 0; if (!soft) { P.rig.position.x += s.x - _a.x; P.rig.position.z += s.z - _a.z; } P.rig.position.y = f + lift; P.floorY = f; P.rig.updateMatrixWorld(true); P.resetHandHistory(); this.ui(); }
  off() {
    const was = this.phase === 'small' || this.phase === 'up', soft = this.phase === 'up' && this.st >= UP, E = this.E; this.phase = null; this.go2 = null; this.hem(0); this.glow = 0; if (this.dust) this.dust.visible = false; if (!was) return; this.grow(soft); if (E.dead || E.calm) return;
    this.homeT = 1.4; if (soft) { this.tail = 0.6; return; } if (this.xr) E.o.app.comfort.cut({ hold: 0.1, back: 0.4 }); sfx('magic_up', null, 0.6); }
  reset() { this.gone = 99; this.noBig(); if (this.ringT) { this.ringT = 0; delete this.P.ring; } this.t = 0; this.tail = 0; this.homeT = 0; if (this.dust) this.dust.visible = false; }
  dispose() { this.off(); this.reset(); const G = this.group, U = this.E.o.app && this.E.o.app.ui; if (U && U.wee === this) U.wee = null; if (this.rim) { this.rim.removeFromParent(); this.rim.geometry.dispose(); this.rim.material.dispose(); this.rim = null; } if (G) { G.removeFromParent(); for (const o of [this.sign, this.dust]) if (o) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } this.glint.material.dispose(); } this.group = this.pie = this.scan = null; this.at = null; this.doors = []; this.boxes = []; this.nb = 0; }

  // ---------------- getting about down there ----------------
  // is there anything within `far` of (x, y, z), that way? (the house's own shapes, and whichever doors are shut)
  bump(x, y, z, ux, uy, uz, far) {
    const S = this.E.g.solid; _a.set(x, y, z); _b.set(x + ux, y + uy, z + uz); if (S && S.hits(_a, _b, far)) return true; if (uy) return false; _r.origin.copy(_a); _r.direction.set(ux, 0, uz); for (const d of this.doors) if (d.rayHit(_r) < far) return true; for (let i = 0; i < this.nb; i++) { const q = this.boxes[i]; if (!q.containsPoint(_a) && _r.intersectBox(q, _b) && _b.distanceTo(_a) < far) return true; } return false; }
  // (what isn't part of the house: the doors near you, and the small things stood about on the floor)
  about() {
    const R = this.E.g.room, f = this.fy; this.doors = (R.doors || []).filter(d => { const o = d.group || d.pivot; if (!o || !d.rayHit) return false; _a.setFromMatrixPosition(o.matrixWorld); return Math.hypot(_a.x - this.x, _a.z - this.z) < 1.6; }); this.nb = 0;
    for (const e of R.loose || []) { const m = e.mesh; if (!m || !m.parent || e.held) continue; m.getWorldPosition(_a); if (Math.hypot(_a.x - this.x, _a.z - this.z) > 1.3 || _a.y > f + 0.5) continue; const q = this.boxes[this.nb] || (this.boxes[this.nb] = new THREE.Box3()); q.setFromObject(m); if (q.min.y < f + 0.03 && q.max.y - q.min.y < 0.45 && q.max.x - q.min.x < 0.7 && q.max.z - q.min.z < 0.7) this.nb++; } }
  // could you take this step? (feelers: ahead at your shins and your eyes, a shorter one either side; and is there room for your head)
  room(x, z, sx, sz) {
    // (somebody's shoe, or whoever's lying there: no nearer than you are to them already)
    if (this.hands.near.length) { const T = this.hands, y = this.fy + 0.02, d1 = T.away(_c.set(x + sx, y, z + sz)); if (d1 < ROUND && d1 < T.away(_c.set(x, y, z))) return false; }
    const l = Math.hypot(sx, sz), ux = sx / l, uz = sz / l, f = this.fy, hi = Math.max(f + 0.012, this.eye), lo = f + (hi - f) * 0.4, c = 0.64, s = 0.77, far = l + ROUND; if (this.bump(x, hi, z, ux, 0, uz, far) || this.bump(x, lo, z, ux, 0, uz, far) || this.bump(x, hi, z, ux * c - uz * s, 0, uz * c + ux * s, ROUND * 0.8) || this.bump(x, hi, z, ux * c + uz * s, 0, uz * c - ux * s, ROUND * 0.8)) return false;
    return !this.bump(x + sx, lo, z + sz, 0, 1, 0, (this.was ? this.eye - lo : (EYE * 0.55 + f - lo)) + 0.007); }
  walk() {
    const P = this.P, R = this.E.g.room, rig = P.rig, B = R.outer || R.bounds; if (this.phase !== 'small') return; rig.updateMatrixWorld(true); this.E.o.camera.getWorldPosition(_v); this.eye = _v.y;
    const wx = _v.x, wz = _v.z, tx = clamp(wx, B.x0 + 0.1, B.x1 - 0.1), tz = clamp(wz, B.z0 + 0.1, B.z1 - 0.1), dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz); let x = this.x, z = this.z;
    if (d > 0.6) { x = tx; z = tz; } else if (d > 1e-6) { const n = clamp(Math.ceil(d / 0.014), 1, 12), sx = dx / n, sz = dz / n; for (let i = 0; i < n; i++) { if (this.room(x, z, sx, sz)) { x += sx; z += sz; } else if (Math.abs(sx) > 1e-6 && this.room(x, z, sx, 0)) x += sx; else if (Math.abs(sz) > 1e-6 && this.room(x, z, 0, sz)) z += sz; else break; } }      // (hopped there, or walked: then a bit at a time, sliding along whatever's in the way)
    rig.position.x += x - wx; rig.position.z += z - wz; this.x = x; this.z = z; const f = this.floor(x, z), f1 = Math.abs(f - this.fy) < 0.0004 || Math.abs(f - this.fy) > 0.3 ? f : this.fy + (f - this.fy) * 0.22; this.fy = f1; if (this.was) { this.lift = this.E.o.app.comfort.lift; rig.position.y = f1 + this.lift * this.v + (P.hopY || 0); } else rig.position.y += f1 - this.fy0; this.fy0 = f1; P.floorY = (R.floorAt ? R.floorAt(x, z) : 0) || 0;
    const N = R.nav, k = N ? N.idx(x, z) : -1; if (k >= 0 && N.free[k]) { this.safe.x = x; this.safe.z = z; }
    if (!this.was) { const S = this.E.g.solid, up = EYE * 3; let c = up; if (S) for (let i = 1; i < DUCK.length; i++) { _a.set(x, f1 + 0.01, z); _b.set(x, f1 + 1, z); if (S.hits(_a, _b, DUCK[i] - 0.01)) { c = DUCK[i - 1]; break; } } this.ceil = c >= up ? 0 : c; const v = this.v, want = c >= up ? 0 : Math.min(0, (c - 0.006) / v - (P.eyeH ?? 1.6) - (P.jumpY || 0)); P.camLift = (P.camLift || 0) + (want - (P.camLift || 0)) * (want < (P.camLift || 0) ? 0.5 : 0.2); }      // (on a screen you duck: under the sofa, and more as you start to grow)
  }

  // ---------------- each picture ----------------
  update(dt) {
    this.t += dt; const E = this.E, g = E.g, P = this.P; if (!this.at) return; const roam = g.modeId === 'roam'; this.plate.visible = this.sign.visible = roam; if (roam) this.mind(dt);
    // (a glint over it now and then, if you're near enough to see)
    { const k = roam && this.home && !this.phase && E.near(this.at.x, this.at.z, 4.5) ? Math.max(0, Math.sin((this.t % 2.6) / 0.7 * Math.PI)) * (this.t % 2.6 < 0.7 ? 1 : 0) : 0; this.glint.visible = k > 0.01; if (k) { this.glint.material.opacity = k; this.glint.material.rotation = this.t * 0.8; this.glint.scale.setScalar(0.03 + 0.05 * k); } }
    if (!this.each && roam && (this.phase || this.E.near(this.at.x, this.at.z, 5))) this.find().catch(e => console.warn('lost', e));
    if (this.scan && (!this.phase || this.phase === 'small') && this.feel()) { this.scan = null; early(this.lost, [], () => !E.dead).catch(() => {}); }
    if (this.homeT > 0 && (this.homeT -= dt) <= 0) this.chat(HOME);
    if (this.ringT > 0 && !this.phase) { this.ringT -= dt; if (this.ringT <= 0) delete P.ring; else P.ring = RING + (0.45 - RING) * (1 - this.ringT); }      // (whoever's stood where you've come back up steps aside: they aren't shoved)
    if (!this.phase) { if (this.tail > 0) { this.tail -= dt; this.sprinkle(dt, Math.max(0, this.tail / 0.6), 0); } else if (this.dust.visible) this.dust.visible = false; return; }
    if (this.phase === 'wait') { if (P.seat || P.seatAnim) return; this.phase = 'going'; this.shrink(); return; }
    if (this.phase === 'going') return; if (this.xr !== this.was) { E.stop(this); return; }      // (the headset's just gone on, or come off)
    const xr = this.was; this.st += dt; if (this.phase === 'up') { this.rise(dt); return; }
    const u = Math.min(1, this.st / DOWN), going = u < 1 || this.v !== this.small; if (going) { this.size(u < 1 ? Math.exp(Math.log(this.small) * u * u * (3 - 2 * u)) : this.small); this.hem(u); this.sprinkle(dt, Math.min(1, u * 5, (1 - u) * 4 + 0.25), -1); if (u >= 1) { P.ring = RING; P.noGrab = this.keep.noGrab; P.resetHandHistory(); this.hands.start(); this.tail = 0.6; this.ui(); } else return; }
    if (this.tail > 0) { this.tail -= dt; this.sprinkle(dt, Math.max(0, this.tail / 0.6) * 0.25, -1); } else if (this.dust.visible) this.dust.visible = false;
    this.hands.update(dt); for (const c of this.hands.near) { c.closeT = 0; if (c.nextMove < 2) c.nextMove = 2; }      // (they don't get fed up of you being stood by them, or wander off just as you've got to their shoe: at your size you'd never catch them up)
    if ((this.doorT -= dt) <= 0) { this.doorT = 0.4; this.about(); }
    if (this.big && !this.big.dead && !this.big.heldBy) { const p = this.big.pos, k = Math.max(0, Math.sin((this.t % 1.9) / 0.9 * Math.PI)) * (this.t % 1.9 < 0.9 ? 1 : 0), d = p.distanceTo(P.head); this.glint.visible = k > 0.01 && d > 0.25; if (this.glint.visible) { this.glint.position.set(p.x, p.y + 0.045, p.z); this.glint.material.opacity = k; this.glint.material.rotation = this.t * 0.8; this.glint.scale.setScalar(clamp(d * 0.06, 0.03, 0.16) * (0.6 + 0.4 * k)); } }      // (the massive one catches the light, so you can see it from the other side of the room)
    if ((this.sayT -= dt) < 0) { const n = ++this.words; this.sayT = n < 3 ? 6 + Math.random() * 2 : 16 + Math.random() * 10; this.chat(n > 2 && n % 2 ? CLUE : null); }
    if (this.pound && Math.hypot(this.pound.x - this.x, this.pound.z - this.z) < 0.045) { this.pound = null; sfx('coin', null, 0.6); const p = g.who && g.who('paul'); E.o.touch && E.o.touch.hint && !xr ? E.o.touch.hint('You found a pound! It\'s bigger than your head') : E.tell('🪙', 'You found a pound!', 'It\'s bigger than your head', 2.5); if (p && p.rag && p.rag.mesh && p.pos.distanceTo(P.head) < 7) p.say('That\'s where that went!', 4); }
  }
  // back up you come: the same again backwards, over to where there's room for all of you as you go
  rise(dt) {
    const E = this.E, P = this.P, s = this.safe; if (this.st < 0) return; if (this.go2) { const g = this.go2; this.go2 = null; g(); } const u = Math.min(1, this.st / UP), v = Math.exp(Math.log(this.v0) * (1 - u * u * (3 - 2 * u))), k = (v - this.v0) / (1 - this.v0), x = (s.x - this.from.x) * k, z = (s.z - this.from.z) * k;
    this.move(x - this.shift.x, z - this.shift.z); this.shift.x = x; this.shift.z = z; const f1 = this.floor(s.x, s.z); this.fy = this.from.y + (f1 - this.from.y) * k; P.camLift = (P.camLift || 0) + (this.keep.camLift - (P.camLift || 0)) * Math.min(1, dt * 6); this.size(v); this.hem(u); this.sprinkle(dt, Math.min(1, u * 5, (1 - u) * 4 + 0.25), 1); if (u >= 1) E.stop(this); }
  // (a headset: the edge of what you can see goes softly dark while everything's growing round you, and comes back)
  hem(u) { const R = this.rim; if (!R) return; const k = this.was && this.phase ? Math.min(1, u * 4, (1 - u) * 4) : 0; R.visible = k > 0.01; R.material.opacity = k * 0.96; }
  // golden dust round and round you as you change: down with you, or up. k: how much of it there is. The last few go round your hands
  sprinkle(dt, k, way) {
    const P = this.P, D = this.dust; if (k <= 0.01) { D.visible = false; return; } D.visible = true; const v = P.scale, h = P.head, a = D.geometry.attributes.position, tall = Math.max(0.03, h.y - ((this.phase ? this.fy : P.floorY) || 0)) * 1.25; this.ph = (this.ph || 0) + dt * 3.2; const t = this.ph; D.material.size = 0.05 * v * (this.xr ? 1.7 : 1); D.material.opacity = k;
    const H = this.xr ? (P.hands || []).filter(q => q.tracked) : [], n = H.length ? DUST - 16 : DUST; for (let i = 0; i < DUST; i++) { const s = (i * 0.618034) % 1; if (i >= n) { const q = H[i % H.length].pos, w = i * 1.7 + t * (2.2 + (i % 3)); a.setXYZ(i, q.x + Math.cos(w) * 0.11 * v, q.y + Math.sin(w * 1.3 + i) * 0.09 * v, q.z + Math.sin(w) * 0.11 * v); continue; }
      const up = (((s + way * t * (0.16 + 0.05 * (i % 3))) % 1) + 1) % 1, g = i * 2.39996 + t * (1 + 0.25 * (i % 4)), r = (0.62 + 0.25 * Math.sin(i * 1.7 + t)) * v; a.setXYZ(i, h.x + Math.cos(g) * r, h.y - tall * 0.8 + up * tall, h.z + Math.sin(g) * r); } a.needsUpdate = true; }
  // (somebody's got you by the shoe. Nan's only ever nice about it)
  oi(c) { if ((this.oiT || 0) > this.t) return; this.oiT = this.t + 5; c.say(c.id === 'joan' ? 'Ooh! Is that you down there, darling?' : pick(OI), 5.5); }
  chat(of) { const g = this.E.g, h = this.P.head, L = g.cast.filter(c => c !== this.said && c.rag.mesh && !c.down && !(c.speakT > 0) && c.pos.distanceTo(h) < 7).sort((a, b) => a.pos.distanceToSquared(h) - b.pos.distanceToSquared(h)).slice(0, 3); if (!L.length) return; const c = pick(L), B = of || SAY[c.id]; if (B && c.say(pick(B), 3)) this.said = c; }

  // ---------------- what's under there: put wherever there's room under the lounge's seats and the coffee table, found a feeler or two a picture once you're in ----------------
  // (half a thousandth of a second of it a picture, and it can stop after any one feeler: by the tree a single one's a lot of looking, and twenty in one go was a caught picture. `yield true`: nothing more to be done till the next one)
  feel() { const end = performance.now() + 0.5; do { const r = this.scan.next(); if (r.done) return true; if (r.value) return false; } while (performance.now() < end); return false; }
  * look() {
    const g = this.E.g, R = g.room, S = g.solid, floor = (x, z) => this.floor(x, z); while (!S || !S.done) yield true; yield* this.place(); while (!this.all) yield true; const each = this.each.slice(), Q = R.quiz || {}, spots = [], c = R.anchors.coffeeTable, seats = [...(Q.host ? [Q.host] : []), ...(Q.seats || [])];
    const low = (x, z) => { const f = this.floor(x, z); _a.set(x, f + 0.004, z); _b.set(x, f + 1, z); return !S.hits(_a, _b, 0.045) && S.hits(_a, _b, 0.2); }, clear = function* (x, z, r) { const f = floor(x, z); for (let i = 0; i < 6; i++) { yield; _a.set(x, f + 0.006, z); _b.set(x + Math.cos(i * 1.047), f + 0.006, z + Math.sin(i * 1.047)); if (S.hits(_a, _b, r + 0.012)) return false; } return true; };
    for (const s of seats) for (const [u, w] of [[-0.18, -0.12], [0.14, 0.02], [-0.02, -0.3]]) spots.push([s.x + Math.cos(s.yaw) * u + Math.sin(s.yaw) * w, s.z - Math.sin(s.yaw) * u + Math.cos(s.yaw) * w]); for (const [u, w] of [[-0.3, 0.1], [0.28, -0.08], [0, 0.02]]) spots.push([c.cx + u, c.cz + w]);
    const near = (q) => Math.hypot(q[0] - c.cx, q[1] - c.cz); spots.sort((a, b) => near(a) - near(b)); const rnd = (i) => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); }; each.push(...each.filter(([o]) => o.name !== 'pound').map(([o, r]) => { const n = o.clone(); this.lost.add(n); return [n, r]; }));
    const good = []; for (const [x, z] of spots) { yield; if (low(x, z)) good.push([x, z]); } let n = 0; const under = good.filter(q => Math.abs(q[0] - c.cx) > 0.56 || Math.abs(q[1] - c.cz) > 0.32), L = [...under, ...good.filter(q => !under.includes(q))];
    for (const [o, r] of each) { if (!L.length) break; const q = o.name === 'pound' ? L.shift() : L.splice(Math.floor(rnd(n + 3) * Math.min(5, L.length)), 1)[0]; if (!(yield* clear(q[0], q[1], r))) continue; o.position.set(q[0], this.floor(...q) + 0.0004, q[1]); o.rotation.y = rnd(n) * TAU; o.visible = true; if (o.name === 'pound') { this.coin = { x: q[0], z: q[1] }; if (this.phase) this.pound = this.coin; } o.updateMatrixWorld(true); n++; }
    // (and the bottom of each sofa: felt for from the middle of a seat, out to either end and front and back. One each, however many it seats)
    const top = function* (x, z) { const f = floor(x, z), at = () => { _a.set(x, f + 0.004, z); _b.set(x, f + 1, z); }; at(); if (!S.hits(_a, _b, 0.16)) return 0; let lo = 0, hi = 0.16; for (let i = 0; i < 9; i++) { yield; at(); const m = (lo + hi) / 2; if (S.hits(_a, _b, m)) hi = m; else lo = m; } return hi < 0.04 ? 0 : f + 0.004 + lo; }; this.sofas = [];
    for (const s of seats) {
      const ux = Math.cos(s.yaw), uz = -Math.sin(s.yaw), vx = -uz, vz = ux; if (this.sofas.some(q => { const x = s.x - q.x, z = s.z - q.z; return Math.abs(x * q.ux + z * q.uz) < q.w / 2 && Math.abs(z * q.ux - x * q.uz) < q.d / 2; })) continue;
      yield; const h = yield* top(s.x, s.z); if (!h) continue; let low = h; const out = function* (dx, dz, far) { let d = 0; for (const k of [0.03, 0.005]) for (; d < far; d += k) { yield; const y = yield* top(s.x + dx * (d + k), s.z + dz * (d + k)); if (!y || Math.abs(y - h) > 0.02) break; low = Math.min(low, y); } return d; }, a = yield* out(ux, uz, 2.4), b = yield* out(-ux, -uz, 2.4), e = yield* out(vx, vz, 0.8), f = yield* out(-vx, -vz, 0.8); if (a + b < 0.3 || e + f < 0.3) continue;
      const m = sacking(a + b, e + f), x = s.x + ux * (a - b) / 2 + vx * (e - f) / 2, z = s.z + uz * (a - b) / 2 + vz * (e - f) / 2; m.position.set(x, low - 0.002, z); m.rotation.y = s.yaw; this.lost.add(m); this.sofas.push({ x, z, ux, uz, w: a + b, d: e + f, y: low }); }
    this.lost.updateMatrixWorld(true); this.found = n; }
  // (indoors, if the little one is. The tree's by the window at Tewkes Road, and the nearest clear bit of floor to it is out in the front garden)
  same() { const R = this.E.g.room, A = this.at; if (!R.indoors) return () => true; const h = !!R.indoors(A.x, A.z); return (x, z) => !!R.indoors(x, z) === h; }
  // where the massive one can go: on the floor by the tree, somewhere you can walk to, with room all round it, and not right by where you ate the other one. (Half a dozen, best first: whatever's been left lying about by then isn't to be in the way)
  * place() {
    const g = this.E.g, R = g.room, N = R.nav, S = g.solid, T = R.tree || this.at, A = this.at; this.spots = []; if (!N) return; const L = [], home = this.same();
    const c = new THREE.Vector2(); for (let k = 0; k < N.free.length; k++) { if (k % 500 === 499) yield; if (!N.free[k]) continue; N.center(k, c); const d = Math.hypot(c.x - T.x, c.y - T.z), a = Math.hypot(c.x - A.x, c.y - A.z); if (d < 3.2 && d > 0.3 && home(c.x, c.y)) L.push([d + Math.max(0, 1.3 - a) * 4 + Math.max(0, a - 3) * 0.6, c.x, c.y]); } L.sort((a, b) => a[0] - b[0]); yield;
    const floor = (x, z) => this.floor(x, z), wide = function* (x, z) { const f = floor(x, z); for (let i = 0; i < 10; i++) { const c = Math.cos(i * 0.6283), s = Math.sin(i * 0.6283); for (const y of [0.012, 0.05]) { yield; _a.set(x, f + y, z); _b.set(x + c, f + y, z + s); if (S.hits(_a, _b, 0.15)) return false; } if (Math.abs(floor(x + c * 0.11, z + s * 0.11) - f) > 0.004) return false; } return !(R.loose || []).some(e => { const p = e.mesh && e.mesh.position; return p && Math.hypot(p.x - x, p.z - z) < (e.size || 0.2) * 0.6 + 0.12 && p.y < f + 0.6; }); };
    const far = (p, x, z) => { let m = 0, u = A.x, v = A.z; for (const q of p) { m += Math.hypot(q.x - u, q.y - v); u = q.x; v = q.y; } return m + Math.hypot(x - u, z - v); };      // (the walk there, not as the crow flies: at your size five metres is a fair old way)
    for (const [, x, z] of L.slice(0, 160)) { yield; if (!(yield* wide(x, z))) continue; const p = N.path(A.x, A.z, x, z); yield; if (!p || !p.length || far(p, x, z) > 5.5 || this.spots.some(s => Math.hypot(s.x - x, s.z - z) < 0.35)) continue; this.spots.push({ x, z, y: this.floor(x, z) }); if (this.spots.length > 5) return; } }
}
const DUCK = [0.025, 0.035, 0.045, 0.055, 0.065, 0.075, 0.09, 0.11, 0.13];
