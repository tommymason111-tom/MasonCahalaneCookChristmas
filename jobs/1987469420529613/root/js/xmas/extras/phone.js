// THE PHONE. Left on a little pink stand in the lounge (SPOT). Pick it up and it's a camera: its screen shows what it's pointed at, and one press takes one picture, which shrinks into the corner of the
// screen. Touch that to look at them, big, one at a time. They're kept in the phone till the page is refreshed (phone_roll.js).
//   in the headset: the trigger takes it. The other hand's finger works the screen: the little picture, the arrows, the camera (back to taking them), the button that turns the camera round to face you
//   anywhere else: it's held up in front of you, with one round button (or Space, or E, or a click); tap the screen itself for the rest. PUT DOWN puts it down
// (Its shape and its screen: phone_look.js. Seeing the house from it, a bit at a time: lens.js. It's one of the house's loose things: held.js)
import * as THREE from 'three';
import { sfx } from '../../audio.js';
import { fingerTip } from '../../player.js';
import { KEYS } from '../hud.js';
import { Held } from './held.js';
import { Lens, film } from './lens.js';
import * as Roll from './phone_roll.js';
import { body, Screen, camera, W, H, UP, FRONT, THUMB, FLIP, SNAP, BACK } from './phone_look.js';

export const SPOT = { sandybay: [6.46, 1.1, -1.31, Math.PI], tewkes: [-3.13, 0.435, -3.38, 0.5] };      // (x, y, z, the way its screen faces: on the coffee table in the lounge, both houses)
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _c = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _e = new THREE.Euler(), Y180 = new THREE.Quaternion(0, 1, 0, 0), ID = new THREE.Quaternion(), clamp = THREE.MathUtils.clamp, ease = (k) => k * k * (3 - 2 * k);
// SEE: how much it takes in, top to bottom (degrees), out of the back and out of the front. MORE: how much more than that's drawn for the live picture, so there's something there when you turn. LW, LH: its size
const SEE = [45, 54], MORE = 1.15, SLACK = 0.07, LW = 512, LH = 288;
// how much of the house is drawn for it in one of the game's own pictures, and how often it starts a new one, at most: a headset, a phone, a computer
const PACE = [[42, 1 / 12], [80, 1 / 15], [420, 1 / 24]];

// the picture on the pop-up: a phone with a camera on it
const ICON = (g, S) => { g.save(); g.beginPath(); g.arc(S / 2, S / 2, S * 0.5, 0, 7); g.clip(); const k = g.createLinearGradient(0, 0, 0, S); k.addColorStop(0, '#ff9ac0'); k.addColorStop(1, '#d6467f'); g.fillStyle = k; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2); g.rotate(-0.1); const w = S * 0.74, h = S * 0.46; g.fillStyle = '#fff'; g.fillRect(-S * 0.03, h / 2, S * 0.06, S * 0.4); g.fillStyle = '#23242c'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, S * 0.06); g.fill(); g.fillStyle = '#8fd6f2'; g.beginPath(); g.roundRect(-w / 2 + S * 0.035, -h / 2 + S * 0.035, w - S * 0.07, h - S * 0.07, S * 0.03); g.fill(); camera(g, 0, 0, S * 0.0062, '#fff', '#d6467f'); g.restore(); };
const CSS = `#btn-eat[data-l="PHOTO"],#btn-eat[data-l="CAMERA"]{width:104px;height:104px;background:radial-gradient(circle,#fff 0 52%,rgba(20,22,34,.55) 54% 64%,#fff 66%);border-color:#fff;color:#c2356f;text-shadow:none;font-size:13px;animation:none}#btn-eat[data-l="PHOTO"]::before,#btn-eat[data-l="CAMERA"]::before{content:"📷";font-size:25px;margin:0;text-shadow:none}#btn-eat[data-l="PHOTO"]{--key:'Space'}
body.ui-phone #btn-jump,body.ui-phone #btn-sit,body.ui-phone #btn-zoom,body.ui-phone #btn-sprint{display:none!important}#btn-grab[data-l="PUT DOWN"]{--bc:rgba(40,60,110,.85)}#btn-grab[data-l="PUT DOWN"]::before{content:"✋"}`;

export default class Phone {
  constructor(E) { this.E = E; this.g = E.g; this.raise = 0; this.mode = 'cam'; this.front = false; this.i = 0; this.k = 1; this.slide = 0; this.dir = 1; this.white = 0; this.wait = 0; this.since = 9; this.gap = 0.016; this.rests = 0; this.on = 0; this.told = 0; this.seen = 0; this.poke = false; this.seeQ = new THREE.Quaternion(); this.tan = [1, 1]; }
  get roam() { return this.g.modeId === 'roam'; }
  get vr() { return this.g.renderer.xr.isPresenting; }
  // (the same house can go from one game to another without loading: begun in Nan's Hangry, it's made when you get to Free Roam)
  async late() { if (this.made || !this.roam) return; this.made = true; try { await this.load(); } catch (e) { console.warn('extras ' + this.id, e); } if (this.E.dead) this.dispose(); }
  // (and it's put away again if you go on to another game: and that's the end of its pictures)
  put(on) { const e = this.held.e, l = this.g.room.loose, L = this.held.L; this.gone = !on; if (on) l.push(e); else { this.held.home(); Roll.clear(); this.count(); for (const a of [l, L.list]) { const i = a.indexOf(e); if (i >= 0) a.splice(i, 1); } } L.refresh(); this.mesh.visible = on; }
  async load() {
    const g = this.g, s = SPOT[g.room.placeId]; Roll.start(g.room.placeId + ' ' + g.modeId); if (!s || !this.roam || !this.E.o.loose) return; this.made = true; try { await Promise.race([document.fonts.load('600 30px Fredoka'), new Promise(r => setTimeout(r, 1500))]); } catch (e) {} if (this.E.dead) return;
    const m = this.mesh = body(); m.castShadow = true; const S = this.screen = new Screen(); m.add(S.mesh); this.u = S.u; const e = new THREE.Euler(0, s[3], 0), at = [s[0], s[1] + 0.0925, s[2]];
    this.held = new Held(this.E, { name: 'Phone', mesh: m, mass: 0.25, at, quat: new THREE.Quaternion().setFromEuler(e), lean: 8, curl: { thumb: 0.62, index: 0.86, middle: 0.86, ring: 0.88, pinky: 0.9 }, word: () => (this.mode === 'cam' ? 'PHOTO' : 'CAMERA'), go: (ray) => this.go(ray), took: () => this.took(), left: () => this.left() }); this.held.e.putDown = this.held.e.shoot = true;      // (main.js: the button says PUT DOWN, and Space takes a picture)
    if (!document.getElementById('xs-css')) { const st = document.createElement('style'); st.id = 'xs-css'; st.textContent = CSS; document.head.appendChild(st); }
    this.lens = new Lens(g.renderer, g.scene); this.count(); S.mesh.visible = false; await this.E.ready(m); if (this.E.dead) return; await this.E.ready(Roll.maker()); S.mesh.visible = true; this.done0 = true;      // (its screen's not drawn till its shader's made)
  }
  // the little picture in the corner is the last one there is
  count() { const L = Roll.roll, U = this.u; if (!U) return; U.uHave.value = L.length ? 1 : 0; if (this.mode === 'cam') U.tA.value = L.length ? L[L.length - 1].texture : this.screen.blank; }

  took() {
    const r = this.g.renderer; this.mode = 'cam'; this.front = false; this.k = 1; this.white = 0; this.on = 0; this.since = 9; this.shooting = false; this.seen = 0; this.u.uRoll.value = 0; this.film = this.film || film(r, LW, LH); this.u.tLive.value = this.film.texture; this.count(); this.poke = true; if (this.held.flat) document.body.classList.add('ui-phone');
    if (!this.told) { this.told = 1; this.E.tell(ICON, 'A PHONE!', this.vr ? 'Pull the trigger to take a picture' : KEYS ? 'Press Space, or click, to take a picture' : 'The round button takes a picture', 3.5); } this.say(); }
  left() { this.raise = 0; document.body.classList.remove('ui-phone'); this.lens.stop(); this.shooting = false; this.mode = 'cam'; this.u.uRoll.value = 0; this.u.uOn.value = this.u.uWhite.value = 0; this.u.tLive.value = this.u.tB.value = this.screen.blank; this.u.uHave.value = 0; this.screen.draw('lock'); for (const k of ['film', 'big']) if (this[k]) { this[k].dispose(); this[k] = null; } if (this.me) this.me.visible = false; }
  // what its screen says
  say() { const n = Roll.roll.length; if (this.mode === 'roll') { this.screen.draw('roll', '', this.i + 1, n); return; } const h = this.looked || this.seen > 9 ? '' : !n ? '' : this.vr ? 'Touch the little picture to see it' : KEYS ? 'Click the little picture to see it' : 'Tap the little picture to see it'; this.screen.draw('cam', h, 0, n); }

  // ---------------------------------------------------------------- a press
  // (ray: a tap or a click. On its screen, it's for whatever's there; a door's still a door; a click anywhere else takes a picture, but not a stray finger)
  go(ray) { if (!ray) { this.mode === 'roll' ? this.back() : this.take(); return true; } if (this.tap(ray)) return true; const R = this.g.room; if (R.doorTap && R.doorTap(ray, 3)) return true; if (KEYS) this.mode === 'roll' ? this.back() : this.take(); return true; }
  tap(ray) { if (!this.held || !this.held.flat || !this.held.ready) return false; _m.copy(this.mesh.matrixWorld).invert(); _a.copy(ray.origin).applyMatrix4(_m); _b.copy(ray.direction).transformDirection(_m); if (_b.z > -0.01) return false; const t = (FRONT - _a.z) / _b.z, [x, y] = Screen.at(_a.x + _b.x * t, _a.y + _b.y * t); if (x < -0.05 || x > 1.05 || y < -0.08 || y > 1.08) return false; this.touch(x, y); return true; }
  // a finger (or a tap) on its screen, at x, y: 0 to 1 from the bottom left
  touch(x, y) {
    const near = (p, r) => Math.hypot((x - p[0]) * W, (y - p[1]) * H) < r; if (this.mode === 'roll') { if (near(BACK, 0.019)) this.back(); else if (x > 0.62) this.turn(1); else if (x < 0.38) this.turn(-1); return; }
    if (Roll.roll.length && x < THUMB[0] + THUMB[2] + 0.04 && y < THUMB[1] + THUMB[3] + 0.06) { this.open(); return; } if (near(FLIP, 0.018)) { this.flip(); return; } if (near(SNAP, 0.018) || (KEYS && !this.vr)) this.take(); }
  open() { const L = Roll.roll; if (!L.length || this.shooting) return; this.mode = 'roll'; this.looked = true; this.i = L.length - 1; this.slide = 0; this.k = 1; this.u.tA.value = L[this.i].texture; this.u.uRoll.value = 1; this.u.uSlide.value = 0; this.lens.stop(); this.say(); sfx('toggle', this.mesh.position, 0.5); }
  back() { this.mode = 'cam'; this.u.uRoll.value = 0; this.u.tB.value = this.screen.blank; this.count(); this.on = 0; this.since = 9; this.say(); sfx('toggle', this.mesh.position, 0.5); }
  turn(d) { const L = Roll.roll, j = this.i + d; if (j < 0 || j >= L.length) { sfx('toggle', this.mesh.position, 0.2); return; } this.u.tB.value = L[this.i].texture; this.i = j; this.u.tA.value = L[j].texture; this.dir = d; this.slide = 1; this.u.uSlide.value = d; this.say(); sfx('swipe', this.mesh.position, 0.4); }
  async flip() { if (this.shooting) return; if (!this.me) await this.meOn(); if (!this.held || !this.held.h || this.mode !== 'cam') return; this.front = !this.front; this.lens.stop(); this.since = 9; this.on = 0; sfx('toggle', this.mesh.position, 0.5); }
  // you, for the camera that faces you: nobody's drawn where you are, so it's the picture of you from the menus, stood where your head is, and the bottom of it carried on down
  async meOn() {
    if (this.me || this.making) return; this.making = true; try { const T = await new THREE.TextureLoader().loadAsync(`./assets/faces/${this.g.me}.png`); if (this.E.dead) { T.dispose(); return; } T.colorSpace = THREE.SRGBColorSpace; T.generateMipmaps = false; T.minFilter = THREE.LinearFilter; const G = new THREE.BufferGeometry(), w = 0.21; G.setAttribute('position', new THREE.Float32BufferAttribute([-w, -0.244, 0, w, -0.244, 0, w, 0.176, 0, -w, 0.176, 0, -w, -0.7, 0.05, w, -0.7, 0.05], 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0.006, 1, 0.006, 1, 1, 0, 1, 0, 0.006, 1, 0.006], 2)); G.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 1, 4, 1, 0]);
      const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ map: T, color: 0xe4ddd6, alphaTest: 0.5, toneMapped: false, side: THREE.DoubleSide })); m.name = 'you, for the phone'; m.visible = false; m.frustumCulled = false; m.userData.live = true; m.raycast = () => {}; await this.E.ready(m); if (this.E.dead) { T.dispose(); return; } this.g.scene.add(m); this.me = m; } catch (e) { console.warn('phone: you', e); } finally { this.making = false; } }

  // ---------------------------------------------------------------- the camera
  // where it is and which way it's pointing: q, and where it's seen from
  aim(q, at) { this.mesh.getWorldQuaternion(q); if (this.front) q.multiply(Y180); if (!at) return; at.set(0, UP, 0).applyMatrix4(this.mesh.matrixWorld); if (this.front) { const h = this.g.player.head, d = at.distanceTo(h); if (d < 0.52) { _c.set(0, 0, 1).applyQuaternion(q); at.addScaledVector(_c, 0.52 - d); } } }      // (held right up to you, on a screen: as far off as your arm would have it)
  // start a picture of what it's looking at. more: how much more than it shows (the live one)
  look(to, more) {
    const c = this.lens.cam, p = this.g.player; this.aim(c.quaternion, c.position); c.far = p.camera.far; const t = Math.tan(SEE[this.front ? 1 : 0] * Math.PI / 360) * more; c.fov = 2 * Math.atan(t) * 180 / Math.PI; c.aspect = W / H; c.updateProjectionMatrix();
    // (a picture you're keeping is a straight one, if it was only held a bit crooked)
    if (more === 1) { _e.setFromQuaternion(c.quaternion, 'YXZ'); if (Math.abs(_e.z) < 0.24 && Math.abs(_e.x) < 1.2) { _e.z = 0; c.quaternion.setFromEuler(_e); } }
    if (this.me) { this.me.visible = this.front; if (this.front) { this.me.position.copy(p.head); _a.copy(c.position); _a.y = p.head.y + (c.position.y - p.head.y) * 0.4; this.me.lookAt(_a); this.me.updateMatrixWorld(true); } }
    const rig = p.rig, sc = this.g.scene; this.lens.start(to, (o) => o === this.mesh || o.isSprite || (o.parent === rig && !o.isLight) || o.name === 'headset cards' || o.name === 'nan markers' || (o.name === 'extras pop-up')); if (this.me) this.me.visible = false; }
  bit(n) { if (this.me && this.front) this.me.visible = true; const done = this.lens.step(n); if (this.me) this.me.visible = false; return done; }
  take() {
    if (this.shooting || this.wait > 0 || !this.done0 || !this.held.h) return false; const r = this.g.renderer; if (!this.big) this.big = film(r, Roll.PW, Roll.PH); this.shooting = true; this.wait = 0.45; this.white = 1; this.u.uWhite.value = 1; sfx('shutter', this.mesh.position, 1); this.held.buzz(0.9, 60); this.look(this.big, 1); return true; }
  kept() { Roll.add(this.g.renderer, this.big.texture); this.shooting = false; this.k = 0; this.since = 0; this.count(); this.say(); this.E.found('selfie'); }

  update(dt) {
    if (!this.made) this.late(); const K = this.held; if (!K || !this.done0) return; if (this.roam === !!this.gone) this.put(this.roam); if (this.gone) return; K.update(dt); if (!K.h) return; const p = this.g.player, U = this.u, now = performance.now(), gap = Math.min(0.2, (now - (this.last || now)) / 1000); this.last = now; if (this.vr) this.lens.ready(0.3); else this.lens.ready(0.5);
    if (K.flat) { this.raise = clamp(this.raise + dt / 0.4, 0, 1); this.lift(p, ease(this.raise)); } else this.fingers(p);
    this.wait -= dt; this.since += dt; this.seen += dt; if (this.told === 1 && this.seen > 9 && !this.looked) { this.told = 2; this.say(); }
    // (the last picture took longer than they have been: whatever that was, it can have this one to itself as well)
    this.gap += (gap - this.gap) * (gap < this.gap ? 0.2 : 0.02); const late = gap > this.gap * 1.45 && this.rests < 2; this.rests = late ? this.rests + 1 : 0; const [n, every] = PACE[this.vr ? 0 : KEYS ? 2 : 1];
    if (this.shooting) { if (!late && this.bit(n * 1.5)) this.kept(); } else if (this.mode === 'cam' && !late) {
      if (this.lens.on) { if (this.bit(n)) { this.seeQ.copy(this.lens.cam.quaternion); this.tan[0] = Math.tan(this.lens.cam.fov * Math.PI / 360); this.live = true; if (!this.on) this.on = 0.01; } }
      else if (this.since > every && this.inView(p)) { this.since = 0; this.look(this.film, MORE); this.smile(); } }
    if (this.mode === 'cam') { if (this.on > 0 && this.on < 1) this.on = Math.min(1, this.on + dt / 0.2); U.uOn.value = this.on; this.steady(); }
    if (!this.shooting && this.white > 0) { this.white = Math.max(0, this.white - dt / 0.22); U.uWhite.value = this.white * this.white; }
    if (this.k < 1 && !this.shooting) this.k = Math.min(1, this.k + dt / 0.75); U.uShrink.value = this.shooting ? 1 : ease(clamp((this.k - 0.4) / 0.6, 0, 1));
    if (this.slide > 0) { this.slide = Math.max(0, this.slide - dt / 0.24); U.uSlide.value = this.dir * ease(this.slide); if (!this.slide) U.tB.value = this.screen.blank; } }
  // can you see its screen at all?
  inView(p) { if (this.held.flat) return true; const e = p.camera.matrixWorld.elements; _a.set(0, UP, 0).applyMatrix4(this.mesh.matrixWorld).sub(_b.set(e[12], e[13], e[14])); const d = _a.length(); if (d > 2) return false; _a.divideScalar(d || 1); _c.set(0, 0, 1).transformDirection(this.mesh.matrixWorld); return -(_a.x * e[8] + _a.y * e[9] + _a.z * e[10]) > 0.55 && _c.dot(_a) < -0.12; }
  // what it shows was seen a moment ago, from the way it was pointing then: turned to the way it's pointing now (as far as there's any more of it to show)
  steady() {
    this.aim(_q); _q2.copy(this.seeQ).invert().multiply(_q); if (_q2.w < 0) _q2.set(-_q2.x, -_q2.y, -_q2.z, -_q2.w); const a = 2 * Math.acos(Math.min(1, _q2.w)); if (a > SLACK) _q2.slerpQuaternions(ID, _q2.clone(), SLACK / a);
    const t = Math.tan(SEE[this.front ? 1 : 0] * Math.PI / 360), T = this.tan[0], A = W / H, e = _m.makeRotationFromQuaternion(_q2).elements, s = this.front ? -1 : 1, tx = t * A * s, ty = t, X = T * A;      // (the one that faces you shows you the way round a mirror does)
    this.u.uTurn.value.set(e[0] * tx / X, e[4] * ty / X, -e[8] / X, e[1] * tx / T, e[5] * ty / T, -e[9] / T, -e[2] * tx, -e[6] * ty, e[10]); }
  // on a screen it's held up in front of you, as big as there's room for
  lift(p, k) { const c = p.camera, m = this.mesh, t = Math.tan(c.fov * Math.PI / 360), tall = c.aspect < 1, big = this.mode === 'roll', d = Math.max(0.1, (H + 0.012) / (2 * t * (big ? 0.72 : 0.5)), (W + 0.026) / (2 * t * c.aspect * (tall ? 0.97 : 0.8))); this.far += ((this.far > 0 ? d : (this.far = d)) - this.far) * 0.25; c.updateMatrixWorld(true); c.getWorldQuaternion(_q2); _a.set(0, -UP + (tall ? 0.02 : 0.1) * t * this.far, -this.far).applyMatrix4(c.matrixWorld); m.position.lerp(_a, k); m.quaternion.slerp(_q2, k); m.updateMatrixWorld(true); this.held.wrap(p.flatHandModel, 'right'); }
  far = 0;
  // the other hand's finger on its screen
  fingers(p) { const h = this.held.h, side = h.handedness === 'left' ? 'right' : 'left'; if (!fingerTip(side, _a)) { this.poke = true; return; } this.mesh.worldToLocal(_a); const [x, y] = Screen.at(_a.x, _a.y), z = _a.z - FRONT; if (x < -0.06 || x > 1.06 || y < -0.1 || y > 1.1 || z > 0.022) { this.poke = false; return; } if (z > 0.009 || z < -0.035 || this.poke) return; this.poke = true; for (const o of p.hands) if (o.handedness === side && o.pulse) o.pulse(0.5, 30); if (this.held.ready) this.touch(x, y); }
  // (or that hand's trigger, with its finger near enough)
  press(h, k) { const K = this.held; if (k !== 'sel' || !K || !K.h || K.flat || h === K.h || !K.ready || !fingerTip(h.handedness, _a)) return false; this.mesh.worldToLocal(_a); const [x, y] = Screen.at(_a.x, _a.y); if (x < -0.05 || x > 1.05 || y < -0.08 || y > 1.08 || Math.abs(_a.z) > 0.09) return false; this.touch(x, y); return true; }
  // anybody it's pointed at, near enough and not busy, looks at it and smiles
  smile() { const c = this.lens.cam, t = this.g.life && this.g.life.t; if (t == null || this.front) return; _c.set(0, 0, -1).applyQuaternion(c.quaternion); for (const o of this.g.cast) { if (o.down || !o.rag.mesh || o.rag.mode !== 'anim' || (o.lookPri >= 3 && o.lookUntil > t && o.lookAt !== o.camLk)) continue; o.headPos(_a); _b.copy(_a).sub(c.position); const d = _b.length(); if (d > 4 || d < 0.3 || _b.dot(_c) / d < 0.86) continue; o.lookAt = (o.camLk || (o.camLk = V())).copy(c.position); o.lookUntil = t + 0.7; o.lookPri = 2; if (o.motion) o.motion.happyT = Math.max(o.motion.happyT, 0.9); } }
  // (a new game in the same house: it's back on its stand, with its pictures still in it)
  reset() { if (this.held) this.held.home(); }
  dispose() { if (!this.held) return; this.reset(); this.held.dispose(); this.lens.stop(); this.screen.dispose(); this.mesh.material.dispose(); if (this.me) { this.me.removeFromParent(); this.me.geometry.dispose(); this.me.material.map.dispose(); this.me.material.dispose(); } this.held = null; }
}
