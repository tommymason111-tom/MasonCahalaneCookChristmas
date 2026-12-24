// THE TINY MINCE PIE. One on a plate on the coffee table, beside a little note: DON'T EAT! Eat it (one bite) and you're the size of a toy soldier for twenty seconds: you can walk about under
// the sofa, where a few things have been lost over the years. For the last five you're growing back: on a screen in hiccups; in a headset the view never moves, it's golden dust going round
// you quicker and quicker, a tick in your hands and then a soft blink. Another pie's put out a minute later. Free Roam (Nan's Hangry: nobody eats but Nan. Fling: you'd never see where they went)
//
// Being small's no trick of the picture: it's the whole of you that's scaled (player.js setScale: your eyes, your hands, how far apart your eyes are), so everything's really that big. Three things have to be
// seen to for that. The light: everything's measured from the camera, and a camera that's shrunk measures wrong (the fog and the lamps), so what it hands three.js is turned back to a full-size one
// stood in the same place (rigid()). Your way about: the usual one goes round furniture, so while you're small it's feelers on the real shapes of the house (solid.js), and you go anywhere there's room.
// And coming back: always where a full-size person last had room to stand, so never inside the sofa
import * as THREE from 'three';
import { rush, sfx } from './audio.mjs';
import { stand } from './feednan.mjs';
import { plate, note, dust, lost, sacking, PLATE, DUST } from './shapes.mjs';

const SECS = 20, LAST = 5, EYE = 0.052, ROUND = 0.012, AGAIN = 60, NEAR = 0.004, TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (L) => L[Math.floor(Math.random() * L.length)];
//    (how high your eyes are: the sofas are 7 and 8 cm off the floor. How far you keep from things. How long till there's another pie)
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _r = new THREE.Ray();
const SAY = {
  tommy: ['Er... where\'s everybody gone? Oh! Hello down there!', 'You look like something out of a cracker!'], charli: ['Oh my god, you\'re TINY! That\'s adorable!', 'Travel-sized! I love it!'],
  karen: ['Nobody hoover! There\'s somebody down there!', 'While you\'re down there, is it dusty?'], paul: ['You\'d only need one roastie. What a saving!', 'If you find any change under there, it\'s mine!'],
  lisa: ['Aww, I could pop you in my handbag!', 'You\'d fit on the shelf next to the teddies!'], michael: ['I could post you through a letterbox!', 'I\'ve delivered parcels bigger than you!'],
  sophie: ['Nobody move your feet!', 'You\'d look so cute on a keyring!'], jimmy: ['Hello down there! The weather\'s lovely up here!', 'You\'ve gone to level one!'],
  joan: ['Oh, my darling, you\'ve eaten the mince pie! I did leave a note!', 'Mind Teddy, sweetheart, he only wants to play!'],
};
const HOME = ['There you are! I nearly trod on you!', 'That\'s better. Read the note next time!', 'Welcome back! How was it down there?'];

// what three.js looks through, the right size again. Your own camera (and what hangs from it: your hands) stays small
const whole = (m) => { m.decompose(_v, _q, _s); return m.compose(_v, _q, _s.setScalar(1)); };
function rigid(camera, xr) {
  const C = THREE.PerspectiveCamera.prototype, fit = () => camera.matrixWorldInverse.copy(whole(_m.copy(camera.matrixWorld))).invert(), real = xr.updateCamera;
  camera.updateMatrixWorld = function (f) { C.updateMatrixWorld.call(this, f); fit(); }; camera.updateWorldMatrix = function (a, b) { C.updateWorldMatrix.call(this, a, b); fit(); };
  xr.updateCamera = function (c) { real.call(xr, c); if (!xr.isPresenting) return; const X = xr.getCamera(); for (let i = -1; i < X.cameras.length; i++) { const e = i < 0 ? X : X.cameras[i]; whole(e.matrixWorld); e.matrixWorldInverse.copy(e.matrixWorld).invert(); } };
  return () => { delete camera.updateMatrixWorld; delete camera.updateWorldMatrix; xr.updateCamera = real; camera.updateMatrixWorld(true); }; }

export default class MincePie {
  constructor(E) { this.E = E; this.t = 0; this.phase = null; this.pie = null; this.gone = 99; this.said = null; this.sayT = 0; this.grew = null; this.puff = 0; this.scan = null; this.doors = []; this.boxes = []; this.nb = 0; }
  async load() {
    const g = this.E.g, at = g.room.anchors && g.room.anchors.pie; if (!at) return; this.at = { x: at.cx, y: at.y, z: at.cz };
    try { await Promise.all([document.fonts.load('700 60px "Mountains of Christmas"', "DON'T EAT!"), document.fonts.load('500 40px Fredoka', 'yes')]); } catch (e) {}
    const G = this.group = new THREE.Group(); G.name = 'the tiny mince pie'; const P = this.plate = plate(); P.position.set(at.cx, at.y, at.cz); const N = this.sign = note(); N.position.set(at.nx, at.y, at.nz); N.rotation.y = at.ry; G.add(P, N);
    const D = dust(); this.dust = D.p; this.glint = D.glint; this.glint.position.set(at.cx, at.y + 0.055, at.cz); this.lost = lost(); G.add(this.dust, this.glint, this.lost); G.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
    await this.E.ready(G); g.scene.add(G); G.updateMatrixWorld(true); this.scan = this.look(); }
  get P() { return this.E.g.player; }
  get xr() { return this.E.o.renderer.xr.isPresenting; }
  floor(x, z) { const R = this.E.g.room; return (R.floorTop ? R.floorTop(x, z) : R.floorAt ? R.floorAt(x, z) : 0) || 0; }

  // ---------------- the pie ----------------
  put() {
    const I = this.E.g.items, A = this.at; let it = null; I.__nhNoGuard = true; try { it = I.spawn('mincepie', _a.set(A.x, A.y + PLATE.top + 0.03, A.z)); } finally { I.__nhNoGuard = false; } if (!it) return; it.temp = false; it.tiny = true; it.bitesLeft = 1; stand(it, { x: A.x, z: A.z, top: A.y + PLATE.top }); this.pie = it; this.gone = 0; }
  // (it's gone if it's been eaten, or left somewhere: a minute later there's a new one, put out while you're not stood over it)
  mind(dt) {
    const it = this.pie, A = this.at, dead = !it || it.dead, held = !dead && it.heldBy, home = !dead && !held && Math.hypot(it.pos.x - A.x, it.pos.z - A.z) < 0.12 && Math.abs(it.pos.y - A.y) < 0.12; this.home = home; if (home) { this.gone = 0; return; } if (held) return;
    this.gone += dt; if (this.gone < AGAIN || this.phase) return; if (this.gone < 200 && this.t > 5 && this.E.near(A.x, A.z, 1.6)) return; if (!dead) this.E.g.items.remove(it); this.put(); }
  ate(def, it) { if (!it.tiny || !this.at || this.E.g.modeId !== 'roam' || this.E.calm) return; this.pie = null; this.gone = 0; this.go(); }

  // ---------------- down you go ----------------
  go() {
    const E = this.E, g = E.g, P = this.P; E.run(this, SECS, { icon: '🥧', title: 'You\'ve gone tiny!', line: 'Well, the note did say. Quick: have a look under the sofa!', over: 'You\'re growing back...', fade: LAST, kind: 'size', sfx: 'magic_down' }); if (this.phase) return;
    this.phase = 'wait'; this.said = null; this.sayT = 2.2; this.grew = null; if (P.seated) P.standUp();
    const L = E.o.loose, C = g.carrier; if (L && L.held) L.drop(); if (P.flatDrop) P.flatDrop(); for (const h of P.hands || []) if (h.held || h.heldPart || h.extra) P.release(h, true); if (C && C.who && C.drop) C.drop(); }
  shrink() {
    const E = this.E, P = this.P, cam = E.o.camera, R = E.g.room, xr = this.xr; if (this.phase !== 'going' || !E.on.has(this)) { this.phase = null; return; } this.phase = 'small'; this.st = 0; this.was = xr;
    P.rig.updateMatrixWorld(true); cam.getWorldPosition(_a); this.x = _a.x; this.z = _a.z; this.safe = { x: _a.x, z: _a.z }; this.fy = this.floor(this.x, this.z); this.lift = xr ? E.o.app.comfort.lift : 0;
    this.keep = { near: cam.near, noGrab: P.noGrab, camLift: P.camLift || 0 }; this.back = rigid(cam, E.o.renderer.xr);
    this.small = EYE / clamp(xr ? cam.position.y + this.lift : P.eyeH ?? 1.6, 0.9, 2.2); P.jumpY = P.jumpV = P.hopY = 0; P.noGrab = true; P.clampHead = () => this.walk(); rush.giant = 0.72; this.doorT = 0;
    if (this.lost) this.lost.visible = true; this.pound = this.coin; this.ceil = 0; this.size(xr ? this.small : 1); this.puff = 1.1; this.ui(); }
  // (v: how big you are. The dust, the dark and the edge of what you can see come in with you)
  size(v) {
    const P = this.P, cam = this.E.o.camera; this.v = v; P.setScale(v); P.rig.position.y = this.fy + this.lift * v + (this.was ? P.hopY || 0 : 0); P.stride = v * (1 + (this.was ? 1.2 : 1.8) * (1 - v)); const n = Math.max(NEAR, this.keep.near * v); if (cam.near !== n) { cam.near = n; cam.updateProjectionMatrix(); }
    if (!this.was && this.ceil) { const m = (this.ceil - 0.006) / v; if (cam.position.y > m) { P.camLift = Math.min(P.camLift || 0, m - (P.eyeH ?? 1.6)); cam.position.y = m; } } P.rig.updateMatrixWorld(true); }      // (never up through the bottom of the sofa)
  ui() { const U = this.E.o.app && this.E.o.app.ui; if (U && U.hang) U.hang.fresh(); }

  // ---------------- and back ----------------
  grow() {
    const E = this.E, P = this.P, cam = E.o.camera, R = E.g.room, lift = (E.o.app && E.o.app.comfort && E.o.app.comfort.lift) || 0, v = this.v; delete P.clampHead; P.noGrab = this.keep.noGrab; P.stride = 1; P.camLift = this.keep.camLift; P.jumpY = P.jumpV = P.hopY = 0; rush.giant = 1; if (this.lost) this.lost.visible = false;
    this.back(); this.back = null; cam.near = this.keep.near; cam.updateProjectionMatrix(); P.setScale(1); P.rig.updateMatrixWorld(true); cam.getWorldPosition(_a); const s = this.safe, f = (R.floorAt ? R.floorAt(s.x, s.z) : 0) || 0; P.rig.position.x += s.x - _a.x; P.rig.position.z += s.z - _a.z; P.rig.position.y = f + lift; P.floorY = f; P.rig.updateMatrixWorld(true); P.resetHandHistory(); this.ui(); return v; }
  off() {
    const was = this.phase === 'small', E = this.E; this.phase = null; if (this.dust) this.dust.visible = false; this.puff = 0; if (!was) return; const v = this.grow(); if (E.dead || E.calm) return;
    if (this.xr) E.o.app.comfort.cut({ hold: 0.1, back: 0.4 }); else { const P = this.P, H = P.eyeH ?? 1.6; this.grew = { t: 0, from: H * (v - 1) }; P.camLift = H * (v - 1); E.o.camera.position.y = H * v; } sfx('magic_up', null, 0.6); this.puff = 1.1; this.homeT = 1.4; }
  card() { if (!this.phase) return; const U = this.E.o.app && this.E.o.app.ui; this.E.stop(this); if (U && U.open) U.again = 0.05; }      // (Y: the menu's for a full-size person, so that's what you are again, and it comes up to meet you)
  reset() { this.gone = 99; this.t = 0; this.puff = 0; this.homeT = 0; if (this.grew) { this.grew = null; this.P.camLift = 0; } if (this.dust) this.dust.visible = false; }
  dispose() { this.off(); this.reset(); const G = this.group; if (G) { G.removeFromParent(); for (const o of [this.sign, this.dust]) if (o) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } this.glint.material.dispose(); } this.group = this.pie = this.scan = null; this.at = null; this.doors = []; this.boxes = []; this.nb = 0; }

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
    const l = Math.hypot(sx, sz), ux = sx / l, uz = sz / l, f = this.fy, hi = Math.max(f + 0.012, this.eye), lo = f + (hi - f) * 0.4, c = 0.64, s = 0.77, far = l + ROUND; if (this.bump(x, hi, z, ux, 0, uz, far) || this.bump(x, lo, z, ux, 0, uz, far) || this.bump(x, hi, z, ux * c - uz * s, 0, uz * c + ux * s, ROUND * 0.8) || this.bump(x, hi, z, ux * c + uz * s, 0, uz * c - ux * s, ROUND * 0.8)) return false;
    return !this.bump(x + sx, lo, z + sz, 0, 1, 0, (this.was ? this.eye - lo : (EYE * 0.55 + f - lo)) + 0.007); }
  walk() {
    const P = this.P, R = this.E.g.room, rig = P.rig, B = R.outer || R.bounds; if (this.phase !== 'small') return; rig.updateMatrixWorld(true); this.E.o.camera.getWorldPosition(_v); this.eye = _v.y;
    const wx = _v.x, wz = _v.z, tx = clamp(wx, B.x0 + 0.1, B.x1 - 0.1), tz = clamp(wz, B.z0 + 0.1, B.z1 - 0.1), dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz); let x = this.x, z = this.z;
    if (d > 0.6) { x = tx; z = tz; } else if (d > 1e-6) { const n = clamp(Math.ceil(d / 0.014), 1, 12), sx = dx / n, sz = dz / n; for (let i = 0; i < n; i++) { if (this.room(x, z, sx, sz)) { x += sx; z += sz; } else if (Math.abs(sx) > 1e-6 && this.room(x, z, sx, 0)) x += sx; else if (Math.abs(sz) > 1e-6 && this.room(x, z, 0, sz)) z += sz; else break; } }      // (hopped there, or walked: then a bit at a time, sliding along whatever's in the way)
    rig.position.x += x - wx; rig.position.z += z - wz; this.x = x; this.z = z; const f = this.floor(x, z), f1 = Math.abs(f - this.fy) < 0.0004 || Math.abs(f - this.fy) > 0.3 ? f : this.fy + (f - this.fy) * 0.22; rig.position.y += f1 - this.fy; this.fy = f1; P.floorY = (R.floorAt ? R.floorAt(x, z) : 0) || 0;
    const N = R.nav, k = N ? N.idx(x, z) : -1; if (k >= 0 && N.free[k]) { this.safe.x = x; this.safe.z = z; }
    if (!this.was) { const S = this.E.g.solid, up = EYE * 3; let c = up; if (S) for (let i = 1; i < DUCK.length; i++) { _a.set(x, f1 + 0.01, z); _b.set(x, f1 + 1, z); if (S.hits(_a, _b, DUCK[i] - 0.01)) { c = DUCK[i - 1]; break; } } this.ceil = c >= up ? 0 : c; const v = this.v, want = c >= up ? 0 : Math.min(0, (c - 0.006) / v - (P.eyeH ?? 1.6) - (P.jumpY || 0)); P.camLift = (P.camLift || 0) + (want - (P.camLift || 0)) * (want < (P.camLift || 0) ? 0.5 : 0.2); }      // (on a screen you duck: under the sofa, and more as you start to grow)
  }

  // ---------------- each picture ----------------
  update(dt) {
    this.t += dt; const E = this.E, g = E.g, P = this.P; if (!this.at) return; const roam = g.modeId === 'roam'; this.plate.visible = this.sign.visible = roam; if (roam) this.mind(dt);
    // (a glint over it now and then, if you're near enough to see)
    { const k = roam && this.home && !this.phase && E.near(this.at.x, this.at.z, 4.5) ? Math.max(0, Math.sin((this.t % 2.6) / 0.7 * Math.PI)) * (this.t % 2.6 < 0.7 ? 1 : 0) : 0; this.glint.visible = k > 0.01; if (k) { this.glint.material.opacity = k; this.glint.material.rotation = this.t * 0.8; this.glint.scale.setScalar(0.03 + 0.05 * k); } }
    if (this.scan && !this.phase && this.scan.next().done) this.scan = null;
    if (this.homeT > 0 && (this.homeT -= dt) <= 0) this.chat(HOME);
    if (this.grew) { const G = this.grew; G.t += dt; const u = Math.min(1, G.t / 0.75), e = 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); P.camLift = u < 1 ? G.from * (1 - e) : 0; if (u >= 1) this.grew = null; }      // (up like a jack-in-the-box: a little past, and back)
    if (this.puff > 0 || this.phase === 'small') this.sprinkle(dt); else if (this.dust.visible) this.dust.visible = false;
    if (!this.phase) return;
    if (this.phase === 'wait') { if (P.seat || P.seatAnim) return; this.phase = 'going'; if (this.xr) E.o.app.comfort.blink(() => this.shrink(), { out: 0.16, hold: 0.12, back: 0.4 }); else this.shrink(); return; }
    if (this.phase !== 'small') return; if (this.xr !== this.was) { E.stop(this); return; }      // (the headset's just gone on, or come off)
    this.st += dt; const left = E.left(this), xr = this.was; if ((this.doorT -= dt) <= 0) { this.doorT = 0.4; this.about(); }
    if (!xr) { const u = Math.min(1, this.st / 0.9), e = u * u * (3 - 2 * u); let v = Math.exp(Math.log(this.small) * e); for (let i = 0; i < HICS.length; i++) { const q = (HICS[i] - left) / 0.55; if (q > 0 && q < 1) { v *= 1 + (0.35 + i * 0.16) * Math.sin(Math.PI * q) * (1 - 0.35 * q); if (this.hic !== i) { this.hic = i; sfx('boing', null, 0.3 + i * 0.06); } } } if (left > LAST) this.hic = -1; if (v !== this.v) this.size(v); }
    else { if (left < LAST) { const beat = Math.floor(Math.pow((LAST - left) / LAST, 1.7) * 13); if (beat !== this.beat) { this.beat = beat; sfx('tick', null, 0.25 + beat * 0.03); for (const h of P.hands) h.pulse && h.pulse(0.15 + beat * 0.05, 35); } if (left < 0.17 && !this.dim) { this.dim = true; E.o.app.comfort.blink(null, { out: 0.15, hold: 0.2, back: 0.4 }); } } else { this.beat = -1; this.dim = false; } }
    if ((this.sayT -= dt) < 0 && left > 3) { this.sayT = 5.5 + Math.random() * 2; this.chat(); }
    if (this.pound && Math.hypot(this.pound.x - this.x, this.pound.z - this.z) < 0.045) { this.pound = null; sfx('coin', null, 0.6); const p = g.who && g.who('paul'); E.o.touch && E.o.touch.hint && !xr ? E.o.touch.hint('You found a pound! It\'s bigger than your head') : E.tell('🪙', 'You found a pound!', 'It\'s bigger than your head', 2.5); if (p && p.rag && p.rag.mesh && p.pos.distanceTo(P.head) < 7) p.say('That\'s where that went!', 4); }
  }
  // golden dust: a puff of it as you change, and for the last few seconds round and round you, quicker and quicker
  sprinkle(dt) {
    const E = this.E, P = this.P, left = this.phase === 'small' ? E.left(this) : 99, w = left < LAST ? 1 - left / LAST : 0, D = this.dust; this.puff = Math.max(0, this.puff - dt); const k = this.puff > 0 ? Math.sin(Math.min(1, this.puff / 1.1) * Math.PI) : 0; if (!w && !k) { D.visible = false; return; } D.visible = true;
    const v = P.scale, h = P.head, a = D.geometry.attributes.position, tall = Math.max(0.03, h.y - ((this.phase ? this.fy : P.floorY) || 0)) * 1.25; this.ph = (this.ph || 0) + dt * (0.9 + 5.2 * w * w); D.material.size = (0.035 + 0.02 * w) * v * (this.xr ? 1.7 : 1); D.material.opacity = Math.max(k, Math.min(1, w * 3));
    for (let i = 0; i < DUST; i++) { const s = (i * 0.618034) % 1, up = (s + this.ph * (0.16 + 0.05 * (i % 3))) % 1, ang = i * 2.39996 + this.ph * (1 + 0.25 * (i % 4)), r = (0.62 + 0.25 * Math.sin(i * 1.7 + this.ph) + (1 - Math.min(1, w + 0.3)) * 0.25) * v; a.setXYZ(i, h.x + Math.cos(ang) * r, h.y - tall * 0.8 + up * tall, h.z + Math.sin(ang) * r); } a.needsUpdate = true; }
  chat(of) { const g = this.E.g, h = this.P.head, L = g.cast.filter(c => c !== this.said && c.rag.mesh && !c.down && !(c.speakT > 0) && c.pos.distanceTo(h) < 7).sort((a, b) => a.pos.distanceToSquared(h) - b.pos.distanceToSquared(h)).slice(0, 3); if (!L.length) return; const c = pick(L), B = of || SAY[c.id]; if (B && c.say(pick(B), 3)) this.said = c; }

  // ---------------- what's under there: put wherever there's room under the lounge's seats and the coffee table, found a feeler or two a picture once you're in ----------------
  * look() {
    const g = this.E.g, R = g.room, S = g.solid; while (!S || !S.done) yield; const each = this.lost.userData.each.slice(), Q = R.quiz || {}, spots = [], c = R.anchors.coffeeTable, seats = [...(Q.host ? [Q.host] : []), ...(Q.seats || [])];
    const low = (x, z) => { const f = this.floor(x, z); _a.set(x, f + 0.004, z); _b.set(x, f + 1, z); return !S.hits(_a, _b, 0.045) && S.hits(_a, _b, 0.2); }, clear = (x, z, r) => { const f = this.floor(x, z); for (let i = 0; i < 6; i++) { _a.set(x, f + 0.006, z); _b.set(x + Math.cos(i * 1.047), f + 0.006, z + Math.sin(i * 1.047)); if (S.hits(_a, _b, r + 0.012)) return false; } return true; };
    for (const s of seats) for (const [u, w] of [[-0.18, -0.12], [0.14, 0.02], [-0.02, -0.3]]) spots.push([s.x + Math.cos(s.yaw) * u + Math.sin(s.yaw) * w, s.z - Math.sin(s.yaw) * u + Math.cos(s.yaw) * w]); for (const [u, w] of [[-0.3, 0.1], [0.28, -0.08], [0, 0.02]]) spots.push([c.cx + u, c.cz + w]);
    const near = (q) => Math.hypot(q[0] - c.cx, q[1] - c.cz); spots.sort((a, b) => near(a) - near(b)); const rnd = (i) => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); }; each.push(...each.filter(([o]) => o.name !== 'pound').map(([o, r]) => { const n = o.clone(); this.lost.add(n); return [n, r]; }));
    const good = []; for (const [x, z] of spots) { yield; if (low(x, z)) good.push([x, z]); } let n = 0; const under = good.filter(q => Math.abs(q[0] - c.cx) > 0.56 || Math.abs(q[1] - c.cz) > 0.32), L = [...under, ...good.filter(q => !under.includes(q))];
    for (const [o, r] of each) { if (!L.length) break; const q = o.name === 'pound' ? L.shift() : L.splice(Math.floor(rnd(n + 3) * Math.min(5, L.length)), 1)[0]; yield; if (!clear(q[0], q[1], r)) continue; o.position.set(q[0], this.floor(...q) + 0.0004, q[1]); o.rotation.y = rnd(n) * TAU; o.visible = true; if (o.name === 'pound') this.coin = { x: q[0], z: q[1] }; n++; }
    // (and the bottom of each sofa: felt for from the middle of a seat, out to either end and front and back. One each, however many it seats)
    const top = (x, z) => { const f = this.floor(x, z); _a.set(x, f + 0.004, z); _b.set(x, f + 1, z); if (!S.hits(_a, _b, 0.16)) return 0; let lo = 0, hi = 0.16; for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (S.hits(_a, _b, m)) hi = m; else lo = m; } return hi < 0.04 ? 0 : f + 0.004 + lo; }; this.sofas = [];
    for (const s of seats) {
      const ux = Math.cos(s.yaw), uz = -Math.sin(s.yaw), vx = -uz, vz = ux; if (this.sofas.some(q => { const x = s.x - q.x, z = s.z - q.z; return Math.abs(x * q.ux + z * q.uz) < q.w / 2 && Math.abs(z * q.ux - x * q.uz) < q.d / 2; })) continue;
      yield; const h = top(s.x, s.z); if (!h) continue; let low = h; const out = (x, z, dx, dz, far) => { let d = 0; for (; d < far; d += 0.03) { const y = top(x + dx * (d + 0.03), z + dz * (d + 0.03)); if (!y || Math.abs(y - h) > 0.02) break; low = Math.min(low, y); } return d; }, a = out(s.x, s.z, ux, uz, 2.4); yield; const b = out(s.x, s.z, -ux, -uz, 2.4); yield; const e = out(s.x, s.z, vx, vz, 0.8); yield; const f = out(s.x, s.z, -vx, -vz, 0.8); if (a + b < 0.3 || e + f < 0.3) continue;
      const m = sacking(a + b, e + f), x = s.x + ux * (a - b) / 2 + vx * (e - f) / 2, z = s.z + uz * (a - b) / 2 + vz * (e - f) / 2; m.position.set(x, low - 0.002, z); m.rotation.y = s.yaw; this.lost.add(m); this.sofas.push({ x, z, ux, uz, w: a + b, d: e + f, y: low }); }
    this.lost.updateMatrixWorld(true); this.found = n; }
}
const DUCK = [0.025, 0.035, 0.045, 0.055, 0.065, 0.075, 0.09, 0.11, 0.13], HICS = [4.7, 3.8, 2.95, 2.15, 1.4, 0.7];
