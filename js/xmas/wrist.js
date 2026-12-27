// YOUR LEFT WRIST (the headset only): WHAT TO DO NOW. There's a little watch on it. Turn your wrist, or bring it up and look at it, and it opens up into a card that's big enough to read, over your
// wrist and turned to you; look away and it's only a watch again. So nothing you're told is ever floating in front of what you're doing. When what to do changes there's a tiny buzz on that hand and
// the watch glows softly till you've looked.
//
//   game.wrist (null when you're not in the headset: a phone and a computer have their own small cards)
//   wrist.show(id, { title, line, small, step, of, pic })   what to do now. line: one short thing, in big letters. title: what it's for; small: a second line, if it needs one; step, of: "3 of 7";
//                                                           pic: a canvas or an image, if there is one. The same id again: it's changed. It's there until
//                                                           secs: it goes by itself after that long, or once you've read it. keep: it's changed, but it doesn't come back on top of a newer one;
//                                                           quiet: no buzz, no glow; face: it's how Nan is that's on the watch; hue: the bar's red when it's low
//   wrist.hide(id)                                          (several at once: the last one asked for is the one you see)
//   wrist.how(id, k)                                        how far along it is, 0 to 1: a bar along the bottom (null: no bar). As often as you like: nothing's drawn again
//   wrist.on                                                true while something's shown
//   base: it stays underneath whatever else is asked for. paint(g, w, h): it draws itself, in a box w by h (thousandths of a metre), and says how tall it came out; mark: a canvas for the watch's own face; wrist.again(id): draw it again. tap(u, v): you've touched it
//   there with a finger of your other hand (or pointed that finger at it and pulled the trigger); over(u, v): your finger's just off it there, or pointing there (null: it isn't): true if there's something there to press    (hero/card.js)
//   While there's something on it to press, your other hand points: a beam from the end of that finger, and a dot of light on the card where it lands. A little off the edge still counts, and it stops at the edge
//   wrist.finger                                            true while your other hand's at the card, or pointing at it (aiming: the beam's showing, so nothing behind the card's lit up: reach.js)
//   wrist.big                                               { key, draw(g, w, h), tuck }: a few big figures over your wrist the moment you look at it, whatever that hand's doing (the time left: hero/round.js). Drawn again when its key's
//                                                           changed. When the card opens they sit on the top of it (tuck: over its own heading, not above it). null: none
//
// It's part of the headset's own cards (vrhouse.js), which have what's on it the rest of the time: what you're playing and which button does what, or the dream's own lines
import * as THREE from 'three';
import * as V from './vrcards.js';
import { sheet, quiet, plain, Pointer, POSE } from './vrparts.js';
import { controllerOf, handsReady, fingerTip, fingerWay } from '../player.js';

const W = 0.196, H = 0.157, GW = 0.084, GH = 0.052, PX = 3600, READ = 0.45, SOFT = '#6d4d3e', clamp = THREE.MathUtils.clamp, SEEN = 'xm_wrist', NUDGE = 'Look at your left wrist';      // (metres, dots to the metre; READ: how far off it's made to be read from)
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _n = new THREE.Vector3(), _f = new THREE.Vector3(), _o = new THREE.Vector3(), _w = new THREE.Vector3(), UPY = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _m = new THREE.Matrix4();
const say = (s) => plain(s).replace(/\bJoan\b/g, 'Nan');

// words as big as they'll go in a box, over as many lines as it takes (most: no more than that). y: the top of the box. Gives back how tall they came out
export function words(g, s, x, y, w, h, z, { most = 2, weight = 600, font = V.TEXT, align = 'center', mid = false } = {}) {
  let L; for (; ; z *= 0.95) { g.font = `${weight} ${z}px ${font}`; L = ['']; for (const q of s.split(' ')) { const t = L[L.length - 1], n = t ? t + ' ' + q : q; if (t && g.measureText(n).width > w) L.push(q); else L[L.length - 1] = n; } if (z < 5 || L.length <= most && L.length * z * 1.12 <= h && L.every(l => g.measureText(l).width <= w)) break; }
  const tall = L.length * z * 1.12, y0 = mid ? y + (h - tall) / 2 : y; g.textAlign = align; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, x, y0 + (i + 0.54) * z * 1.12)); return tall; }

export class Wrist {
  constructor(ui) { this.ui = ui; this.watch = new THREE.Group(); this.watch.name = 'left wrist: the watch'; this.L = []; this.made = false; this.k = 0; this.open = false; this.t = 0; this.wait = 0; this.key = this.fkey = ''; this.dirty = this.news = false; this.newT = 9; this.at = new THREE.Vector3(); this.told = false; this.big = this.clock = null; this.gOn = false; this.gk = this.gT = 0; this.gkey = ''; this.gat = new THREE.Vector3();
    try { this.seen = +localStorage.getItem(SEEN) || 0; } catch (e) { this.seen = 0; } }
  get on() { return this.L.length > 0; }
  get now() { return this.L[this.L.length - 1] || null; }

  // ---------------------------------------------------------------- what's asked for
  show(id, o) {
    if (!o) return this.hide(id); const N = { id, title: say(o.title), line: say(o.line), small: say(o.small), step: o.step || 0, of: o.of || 0, pic: o.pic || null, face: o.face || '', hue: !!o.hue, k: null, left: o.secs || null, base: !!o.base, paint: o.paint || null, mark: o.mark || null, tap: o.tap || null, over: o.over || null }, i = this.L.findIndex(q => q.id === id), was = i >= 0 ? this.L[i] : null;
    if (was && was.title === N.title && was.line === N.line && was.small === N.small && was.step === N.step && was.of === N.of && was.pic === N.pic && was.face === N.face && was.paint === N.paint && was.mark === N.mark && (i === this.L.length - 1 || o.keep)) { was.left = N.left; return; }
    if (was) N.k = was.k; if (was && (o.keep || o.base)) this.L[i] = N; else if (N.base) this.L.unshift(N); else { if (was) this.L.splice(i, 1); this.L.push(N); } if (this.now !== N) return;      // (keep: it's changed, but it doesn't come back on top of a newer one)
    // (a number that's only counting isn't news)
    const n = (q) => q ? q.line.replace(/[\d.,:]+/g, '#') + q.step : ''; this.dirty = true; if (n(was) !== n(N) && !o.quiet) this.fresh();
  }
  // (up to the top of whatever's there)
  raise(id) { const i = this.L.findIndex(q => q.id === id); if (i < 0 || i === this.L.length - 1) return; this.L.push(this.L.splice(i, 1)[0]); this.dirty = true; this.news = false; }
  again(id) { const N = this.now; if (N && N.id === id) { this.dirty = true; } }
  hide(id) { const i = this.L.findIndex(q => q.id === id); if (i < 0) return; const top = i === this.L.length - 1; this.L.splice(i, 1); if (top) { this.dirty = true; if (!this.L.length) this.news = false; } }
  how(id, k) { const q = this.L.find(e => e.id === id); if (q) q.k = k == null ? null : clamp(k, 0, 1); }
  clear() { this.L = []; this.news = false; this.dirty = true; this.shut(); }
  shut() { this.open = false; this.finger = false; this.k = 0; this.wait = 0; if (this.made) this.card.visible = this.clock.visible = false; this.gOn = false; this.gk = 0; this.unpoint(); }
  // (that hand's its own again)
  unpoint() { if (this.pt) this.pt.root.visible = false; this.aiming = false; const p = this.ui.W && this.ui.W.player; if (p && p.handPose === this.poses) p.handPose = null; this.su = null; }
  // there's something new to look at: a tiny buzz, and it glows till you have
  fresh() { this.news = true; this.newT = 0; this.askT = 0; }
  buzz(a, ms) { const p = this.ui.W && this.ui.W.player, h = p && p.hands && p.hands.find(q => q.handedness === 'left'); if (h && h.pulse) h.pulse(a, ms); }

  // ---------------------------------------------------------------- made once, with the rest of the headset's cards
  make(R) {
    this.tex = V.paint(W, H, () => {}, PX); const m = this.card = sheet(this.tex, W, H, { r: 0.008, order: 20, over: false }); m.name = 'left wrist: the card'; m.visible = false; m.frustumCulled = false; R.add(m); this.pt = new Pointer(); this.pt.root.name = 'left wrist: the pointer'; R.add(this.pt.root); this.poses = { right: POSE.point };
    const bar = (c, z) => { const g = new THREE.PlaneGeometry(1, 1); g.translate(0.5, 0, 0); const q = quiet(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, toneMapped: false, fog: false }))); q.renderOrder = 21 + z; q.position.set(-W * 0.42, 0, 0.0008 + z * 0.0004); q.scale.set(W * 0.84, 0.0062, 1); q.visible = false; m.add(q); return q; }; this.back = bar(0xdccaa6, 0); this.fill = bar(0x1f9a52, 1);
    this.gtex = V.paint(GW, GH, () => {}, 5000); const c = this.clock = sheet(this.gtex, GW, GH, { r: 0.0095, order: 24 }); c.name = 'left wrist: the time'; c.visible = false; c.frustumCulled = false; R.add(c);      // (nothing's ever in front of it: no sleeve, no glove)
    // the watch: put on the arm the first time the hand's there (strap)
    this.ftex = V.paint(0.03, 0.034, () => {}, 7600); this.made = true; }
  // a red strap that fits this very arm, the case, and its little screen
  strap(h) {
    const arm = h.arm, B = h.bones && h.bones.wrist; if (!arm || !B || this.worn) return; const mesh = arm.children[0], P = mesh && mesh.geometry.attributes.position; if (!P) return; const N = 40, rows = P.count / N, ring = (t) => { const f = clamp(t, 0, 1) * (rows - 1), j = Math.min(rows - 2, Math.floor(f)), u = f - j, L = []; for (let k = 0; k < N; k++) { _a.fromBufferAttribute(P, j * N + k); _b.fromBufferAttribute(P, (j + 1) * N + k); L.push(_a.lerp(_b, u).applyMatrix4(arm.matrix).clone()); } return L; };
    // (the arm's in thirteen rings from the wrist back; in the wrist's own frame y is out of the back of the hand and z goes up the arm)
    const T0 = 0.05, T1 = 0.25, M = 5, pos = [], nor = [], idx = [], out = 0.0016, mid = ring((T0 + T1) / 2).reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(N);
    for (let i = 0; i <= M + 2; i++) { const e = clamp((i - 1) / M, 0, 1), L = ring(T0 + (T1 - T0) * e), c = L.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(N), o = i === 0 || i === M + 2 ? 0.0001 : out; for (const p of L) { _a.subVectors(p, c); _a.z = 0; _a.normalize(); pos.push(p.x + _a.x * o, p.y + _a.y * o, p.z); nor.push(_a.x, _a.y, i === 0 ? -1.2 : i === M + 2 ? 1.2 : 0); } }
    for (let i = 0; i < M + 2; i++) for (let k = 0; k < N; k++) { const a = i * N + k, b = i * N + (k + 1) % N; idx.push(a, b, a + N, b, b + N, a + N); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setIndex(idx); G.normalizeNormals(); const W0 = this.watch, S = new THREE.Mesh(G, new THREE.MeshStandardMaterial({ color: 0x9c1a2c, roughness: 0.62, metalness: 0, side: THREE.DoubleSide })); W0.add(S);
    // the case sits on the back of the wrist
    let top = -9; for (const p of ring((T0 + T1) / 2)) if (Math.abs(p.x - mid.x) < 0.012) top = Math.max(top, p.y); const F = this.case = new THREE.Group(); F.position.set(mid.x, top + 0.0005, mid.z); W0.add(F);
    const round = (w, d, r) => { const s = new THREE.Shape(), x = w / 2, y = d / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; };
    const C = new THREE.ExtrudeGeometry(round(0.0375, 0.0335, 0.0095), { depth: 0.0052, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelSegments: 3, curveSegments: 8 }); C.rotateX(-Math.PI / 2); F.add(new THREE.Mesh(C, new THREE.MeshStandardMaterial({ color: 0xe2b45a, roughness: 0.36, metalness: 0.35 })));
    const crown = new THREE.CylinderGeometry(0.0021, 0.0021, 0.0026, 14); crown.rotateX(Math.PI / 2); const cr = new THREE.Mesh(crown, F.children[0].material); cr.position.set(-0.005, 0.0034, -0.0186); F.add(cr);
    const face = this.face = sheet(this.ftex, 0.03, 0.034, { r: 0.0078, order: 0, over: false, clear: false }); face.material.depthWrite = true;      // (or the case, drawn after it, goes straight over the top)
    face.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0))); face.position.y = 0.0067; F.add(face);      // (it's read with your arm across you: your thumb's at the bottom of it, your fingers off to the right)
    const c = document.createElement('canvas'); c.width = c.height = 64; { const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 12, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,110,0.95)'); r.addColorStop(0.45, 'rgba(255,186,60,0.4)'); r.addColorStop(1, 'rgba(255,170,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
    const gl = this.glow = new THREE.Mesh(new THREE.PlaneGeometry(0.105, 0.112), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false, fog: false, blending: THREE.AdditiveBlending })); gl.rotation.x = -Math.PI / 2; gl.position.y = 0.0012; gl.visible = false; F.add(gl);
    W0.traverse(o => { quiet(o); o.raycast = () => {}; if (o.isMesh) o.frustumCulled = false; }); this.worn = h; B.add(W0); }

  // (put on behind the hallway, and seen once in the house's own light with your hands: main.js handsSeen. It only used to go on as you walked in, and what it's painted with was made in the very first picture you saw)
  ahead() { if (!this.made) return null; if (!this.worn) { const h = handsReady().find(q => q.side === 'left'); if (h) { this.strap(h); this.watch.visible = false; } } return this.worn ? this.watch : null; }      // (not to be seen till you're in: there's no watch in the hallway)

  // ---------------------------------------------------------------- the last thing before each picture (vrhouse.js late), when everything's moved
  late(dt) {
    if (!this.made) return; const ui = this.ui, w = ui.W, p = w && w.player, X = controllerOf('left'); if (!p) return this.shut();
    if (!this.worn) { const h = handsReady().find(q => q.side === 'left'); if (h) this.strap(h); } const C = this.watch, on = X && !X.data.hand && X.grip.visible && this.worn && this.worn.root.visible; C.visible = !!on; if (!on) { this.shut(); return; }
    // (not while that hand's got hold of a steering wheel, and not over a menu)
    const busy = !!(ui.open || this.full || p.drive && p.drive.wheel.arms.left.hold), K = p.scale || 1, cam = w.camera; this.t += dt; for (let i = this.L.length; i--;) { const q = this.L[i]; if (q.left != null && !(this.open && i === this.L.length - 1) && (q.left -= dt) <= 0) this.hide(q.id); }
    this.case.updateWorldMatrix(true, false); _a.setFromMatrixPosition(this.case.matrixWorld); cam.getWorldPosition(_c); cam.getWorldQuaternion(_q); _f.set(0, 0, -1).applyQuaternion(_q); _b.subVectors(_c, _a); const d = _b.length() / K; _b.normalize(); _n.set(0, 1, 0).transformDirection(this.case.matrixWorld); const turned = _n.dot(_b), see = -_f.dot(_b);
    // looked at: turned to you, not too far off, or brought right up. (At arm's length, doing something, it isn't.) It stays till you look away
    const was = this.open; let look; if (was) { _n.subVectors(this.card.position, _c).normalize(); look = d < 0.78 && d > 0.13 && (see > 0.9 || _f.dot(_n) > 0.965) && (turned > 0.05 || d < 0.56); } else look = see > 0.9 && d > 0.17 && (turned > 0.45 && d < 0.6 || turned > 0.0 && d < 0.46);
    // (something to press on it: a glance down's enough, as at a watch, you don't have to face it; and the inside of your wrist will do. Not in the middle of doing something with that hand. It stays while you're pointing at it)
    const N0 = this.now, L0 = p.handByHandedness('left'), idle = !!(N0 && N0.tap && L0 && !L0.held && !L0.sel); if (!look && idle) look = was ? d < 0.85 && (this.finger || see > 0.6 && (turned > 0.25 || turned < -0.35)) : !L0.sq && d > 0.15 && (see > 0.72 && turned > 0.6 && d < 0.62 || see > 0.86 && turned < -0.6 && d < 0.52);
    if (busy) { this.open = false; this.wait = 0; } else if (look !== was) { this.wait += dt; if (this.wait > (was ? 0.35 : idle ? 0.05 : 0.14)) { this.open = look; this.wait = 0; if (look) this.opened(); else if (this.now && this.now.left != null && this.readT > 0.9) this.hide(this.now.id); this.readT = 0; } } else this.wait = 0;
    if (this.open) this.readT = (this.readT || 0) + dt; this.k = clamp(this.k + (this.open ? dt / (idle ? 0.1 : 0.17) : -dt / 0.13), 0, 1); const M = this.card; M.visible = this.k > 0.01;
    if (M.visible) { this.print(); const e = this.k * this.k * (3 - 2 * this.k), s = clamp(d / READ, 0.62, 1.2) * K, tall = (this.tall || H) * s;
      // over the wrist as you see it, clear of your hand, and a little nearer to you than it is
      _n.set(0, 1, 0).addScaledVector(_f.set(0, 1, 0).applyQuaternion(_q), 0.5); _n.addScaledVector(_b, -_n.dot(_b)).normalize(); _a.addScaledVector(_n, 0.038 * K + tall / 2 * e).addScaledVector(_b, 0.035 * K); const r = p.rig; r.updateWorldMatrix(true, false); r.worldToLocal(_a); if (this.k < 0.3 && !this.wasUp) this.at.copy(_a); else this.at.lerp(_a, 1 - Math.exp(-dt * 22)); this.wasUp = true;      // (steadied against you, not the room: it doesn't shake with your hand, or trail as you walk)
      M.position.copy(this.at); r.localToWorld(M.position); _b.subVectors(_c, M.position).normalize(); _a.crossVectors(_n, _b).normalize(); _n.crossVectors(_b, _a); _m.makeBasis(_a, _n, _b); M.quaternion.setFromRotationMatrix(_m); M.scale.setScalar(s * (0.25 + 0.75 * e)); M.translateY(-(H - (this.tall || H)) / 2 * M.scale.x); M.material.opacity = e; this.touch(p, M, dt); const N = this.now, b = !!N && N.k != null; this.back.visible = this.fill.visible = b; if (b) { const c = !N.hue || N.k > 0.5 ? 0x1f9a52 : N.k > 0.25 ? 0xe08a1e : 0xc8202c; if (c !== this.fc) this.fill.material.color.setHex(this.fc = c); this.fill.scale.x = W * 0.84 * Math.max(0.001, N.k); this.back.material.opacity = this.fill.material.opacity = e; this.back.position.y = this.fill.position.y = H / 2 - (this.barY || 0); } } else if (this.wasUp !== false) { this.wasUp = false; this.finger = false; this.unpoint(); }
    this.glance(dt, p, cam, busy ? -1 : d, turned, see, K); this.small(); this.nag(dt); }
  // the time left: there the moment you look, over the wrist and the right way up. No waiting to be sure, as there is with the card: it's small, and it's gone when you look away.
  // (an arm held straight out in front, flying, isn't you looking at your wrist: you've got to look right at it. Turned to you, near enough will do)
  glance(dt, p, cam, d, turned, see, K) {
    const Q = this.big, G = this.clock, was = this.gOn, on = !!Q && d > 0.12 && (this.open || d < 0.9 && (was ? see > 0.8 && Math.abs(turned) > 0.05 : see > 0.95 && (turned > 0.15 || turned < -0.3) || see > 0.85 && turned > 0.5)); if (on || !was || !Q || d < 0) { this.gOn = on; this.gT = 0; } else if ((this.gT += dt) > 0.2) this.gOn = false;
    this.gk = clamp(this.gk + (this.gOn ? dt / 0.06 : -dt / 0.12), 0, 1); if (this.gk < 0.01) { G.visible = false; this.gup = false; return; } if (Q && Q.key !== this.gkey) { this.gkey = Q.key; const c = this.gtex.image, g = c.getContext('2d'); g.setTransform(5, 0, 0, 5, 0, 0); g.clearRect(0, 0, GW * 1000, GH * 1000); Q.draw(g, GW * 1000, GH * 1000); this.gtex.needsUpdate = true; }
    const M = this.card, r = p.rig, s = clamp(Math.abs(d) / READ, 0.75, 1.3) * K, e = this.gk * (2 - this.gk); cam.getWorldPosition(_c); cam.getWorldQuaternion(_q); _a.setFromMatrixPosition(this.case.matrixWorld); _b.subVectors(_c, _a).normalize(); _n.set(0, 1, 0).addScaledVector(_f.set(0, 1, 0).applyQuaternion(_q), 0.5); _n.addScaledVector(_b, -_n.dot(_b)).normalize(); _a.addScaledVector(_n, 0.034 * K + GH / 2 * s).addScaledVector(_b, 0.04 * K); r.updateWorldMatrix(true, false); r.worldToLocal(_a); if (this.gup) this.gat.lerp(_a, 1 - Math.exp(-dt * 28)); else this.gat.copy(_a); this.gup = true; r.localToWorld(G.position.copy(this.gat));
    // (the card's opening: up it goes with it, on its top edge)
    if (M.visible) { const k = this.k * this.k * (3 - 2 * this.k), m = M.scale.x, t = !!(Q && Q.tuck && this.now && this.now.paint); _w.set(t ? (0.033 - W / 2) * m + GW / 2 * s : 0, H / 2 * m + GH / 2 * s + (t ? -0.028 * m : 0.003), 0.003).applyQuaternion(M.quaternion).add(M.position); G.position.lerp(_w, k); }
    _b.subVectors(_c, G.position).normalize(); _w.crossVectors(_n, _b).normalize(); _n.crossVectors(_b, _w); _m.makeBasis(_w, _n, _b); G.quaternion.setFromRotationMatrix(_m); G.scale.setScalar(s * (0.6 + 0.4 * e)); G.material.opacity = e; G.visible = true; }
  // your other hand's finger on it, or that finger pointed at it and the trigger pulled: a press. (touched: once, till the finger's come away again)
  touch(p, M, dt) {
    const N = this.now, h = p.handByHandedness('right'), P = this.pt, can = !!(N && N.tap && this.k > 0.6 && h && h.tracked && !h.held && !h.heldPart && !h.door && !h.extra && !h.remoteGrab && !this.ui.open); let u = 0, v = 0, on = false, down = false, beam = false;
    if (can) { M.updateMatrixWorld(true); const s = M.scale.x, bot = H / 2 - (this.tall || H), tip = !h.isHand && fingerTip('right', _a) || h.isHand && _a.copy(h.pos); if (tip) { _o.copy(_a); M.worldToLocal(_a); const z = _a.z * s; if (z < 0.045 && z > -0.05) { u = _a.x; v = _a.y; on = true; if (z > 0.014) this.off = true; if (z < 0.007 && this.off !== false) { down = true; this.off = false; } } else this.off = true; if (Math.abs(u) > W / 2 + 0.01 || v > H / 2 + 0.01 || v < bot - 0.01) { on = down = false; this.off = true; } }
      // pointed at it: straight on from the end of that finger, wherever it's really pointing
      if (!on) { if (!(tip && !h.isHand && fingerWay('right', _w))) { h.ctrl.getWorldPosition(_o); h.ctrl.getWorldQuaternion(_q); _w.set(0, 0, -1).applyQuaternion(_q); } _a.copy(_o); _f.copy(_o).add(_w); M.worldToLocal(_a); M.worldToLocal(_f); _f.sub(_a).normalize(); const near = _a.z * s > 0.02 && _a.z * s < 0.95, way = -_f.z;
        // (it's turned that way at all: that hand points, and there's a beam to steer by)
        if (near && way > 0.12) { const t = _a.z / way, x = _a.x + _f.x * t, y = _a.y + _f.y * t, m = 0.04 / s, over = Math.max(Math.abs(x) - W / 2, y - H / 2, bot - y); beam = over < 0.26 / s; if (over < (this.su != null ? m * 1.4 : m)) { on = true; const k = this.su == null ? 1 : 1 - Math.exp(-dt * 26); this.su = this.su == null ? x : this.su + (x - this.su) * k; this.sv = k === 1 ? y : this.sv + (y - this.sv) * k; u = clamp(this.su, -W / 2 + 0.003, W / 2 - 0.003); v = clamp(this.sv, bot + 0.003, H / 2 - 0.003); } } if (!on) this.su = null; } else this.su = null;
      if (on && h.sel && !this.sq) down = true; this.sq = h.sel;
      if (p.handPose == null && !h.isHand) p.handPose = this.poses;
      // what you see of it: the beam from the end of your finger, and the dot where it lands (or under your finger, touching it)
      const K = p.scale || 1, far = this.su != null || beam && !on; P.root.visible = this.aiming = on || far; P.dot.visible = on; if (on) { P.dot.position.copy(M.localToWorld(_c.set(u, v, 0.0015))); P.dot.scale.setScalar(0.03 * K); } P.beam.visible = far; if (far) { if (!on) _c.copy(_o).addScaledVector(_w, 0.32 * K); _b.subVectors(_c, _o); const L = _b.length(); if (L > 0.004) { P.beam.position.copy(_o).addScaledVector(_b, 0.5); P.beam.quaternion.setFromUnitVectors(UPY, _b.divideScalar(L)); P.beam.scale.set(0.3 * K, L, 0.3 * K); P.beam.material.opacity = on ? 0.9 : 0.5; } else P.beam.visible = false; } } else this.unpoint();
    this.finger = on; if (!N || !N.tap) return; u = (u + W / 2) * 1000; v = (H / 2 - v) * 1000; const hot = N.over ? N.over(on ? u : null, v) : false; if (hot !== this.hot) { this.hot = hot; this.quick = true; if (hot !== false && h && h.pulse) h.pulse(0.18, 18); } if (down) { if (h.pulse) h.pulse(0.5, 40); this.quick = true; N.tap(u, v); } }
  opened() { this.news = false; this.newT = 9; this.ui.hush(NUDGE); if (this.on && this.seen < 3) { this.seen++; try { localStorage.setItem(SEEN, String(this.seen)); } catch (e) { /* fine */ } } }
  // the buzz, the glow, and (till you've found it for yourself) being told where to look
  nag(dt) {
    const G = this.glow, n = this.news && !this.open; if (n) { if (this.newT === 0) this.buzz(0.28, 45); const a = this.newT; this.newT += dt; if (a < 0.16 && this.newT >= 0.16) this.buzz(0.2, 35); this.askT = (this.askT || 0) + dt; if (!this.seen && this.askT > 0.9 && (!this.told || this.askT > 14) && !this.ui.open) { this.askT = 1; this.told = true; this.ui.say(NUDGE, 3.5); } }
    G.visible = n; if (n) { const e = 0.5 + 0.5 * Math.sin(this.newT * 4.4 - 1.5708); G.material.opacity = (this.newT < 6 ? 0.3 + 0.7 * e : 0.22 + 0.2 * e); G.scale.setScalar(0.9 + 0.16 * e); } }

  // ---------------------------------------------------------------- the drawing: only when it's changed, and only when you can see it
  print() {
    const N = this.now, key = N ? 'n' : 'u' + this.ui.usualKey(); if (key === this.key && !(N && this.dirty)) return; const c = performance.now(); if (N && this.key === 'n' && c - this.last < (this.quick ? 45 : 180)) return; this.quick = false; this.last = c; this.key = key; this.dirty = false;      // (a number that's racing up is drawn a few times a second)
    const cv = this.tex.image, g = cv.getContext('2d'), k = PX / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.scale(k, k);
    if (N && N.paint) this.tall = N.paint(g, W * 1000, H * 1000) / 1000; else if (N) this.tall = this.draw(g, W * 1000, H * 1000, N) / 1000; else { this.tall = H; const q = W * 1000 / 132; g.scale(q, q); this.ui.usual(g, 132, 106); } this.tex.needsUpdate = true; }
  // (it's as tall as what's on it)
  draw(g, w, h, N) {
    const P = N.pic && N.pic.width ? 46 : 0, x0 = P ? 12 + P + 5 : 11, tw = w - x0 - 11, cx = x0 + tw / 2, T = 21, S = N.small ? 27 : 0, D = N.of > 1 || N.k != null ? 13 : 5, tmp = document.createElement('canvas').getContext('2d'), ask = (s, z, most, hh) => words(tmp, s, 0, 0, tw, hh, z, { most }); const lh = N.line ? Math.max(P ? P - 4 : 0, ask(N.line, 21, 3, 62)) : 0, sh = N.small ? ask(N.small, 12.4, 2, S) : 0, tall = Math.min(h, 7 + T + 4 + lh + (sh ? sh + 4 : 0) + D + 6);
    V.paper(g, w, tall, { r: 8, inset: 3.2 }); g.fillStyle = V.RED; const q = N.of > 1 ? `${N.step} of ${N.of}` : ''; let qw = 0; if (q) { g.font = `600 13px ${V.TEXT}`; qw = g.measureText(q).width; V.rr(g, w - 11 - qw - 9, 8.5, qw + 9, 17, 8.5); g.fill(); g.fillStyle = '#fff8ea'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q, w - 11 - qw / 2 - 4.5, 17.6); g.fillStyle = V.RED; qw += 13; } V.fit(g, N.title || 'Merry Christmas', 12, 17.5, w - 24 - qw, 18, V.TITLE, 700, 'left');
    g.strokeStyle = 'rgba(150,100,50,0.35)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(11, 28.5); g.lineTo(w - 11, 28.5); g.stroke(); let y = 7 + T + 4; if (P) { const s = Math.min(P / N.pic.width, P / N.pic.height); g.drawImage(N.pic, 11 + (P - N.pic.width * s) / 2, y + (lh - N.pic.height * s) / 2, N.pic.width * s, N.pic.height * s); }
    g.fillStyle = V.INK; words(g, N.line, cx, y, tw, lh, 21, { most: 3, mid: true }); y += lh + 4; if (sh) { g.fillStyle = SOFT; words(g, N.small, cx, y, tw, S, 12.4, { weight: 500 }); y += sh + 4; }
    // the steps: gone (green), this one (red, bigger), to come
    this.barY = (y + 4) / 1000; if (N.of > 1 && N.k == null) { const n = Math.min(14, N.of), gap = Math.min(13, (w - 40) / n), X = w / 2 - gap * (n - 1) / 2; for (let i = 0; i < n; i++) { const me = i === N.step - 1; g.beginPath(); g.arc(X + i * gap, y + 4, me ? 3.9 : 2.7, 0, 7); g.fillStyle = i < N.step - 1 ? '#1f8a4c' : me ? V.RED : 'rgba(120,80,40,0.28)'; g.fill(); } }
    return tall; }
  // the watch's own little screen: which step you're on, or how Nan is, or a sprig of holly
  small() {
    const N = this.now, key = N ? (N.of > 1 ? `${N.step}/${N.of}` : 'i' + N.face + (N.mark ? N.mark.key || 'm' : '')) : 'u' + (this.ui.tiny ? this.ui.tiny() : ''); if (key === this.fkey) return; this.fkey = key; const cv = this.ftex.image, g = cv.getContext('2d'), w = 30, h = 34; g.setTransform(1, 0, 0, 1, 0, 0); g.scale(cv.width / w, cv.height / h); const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#1c2b22'); f.addColorStop(1, '#0d1611'); g.fillStyle = f; g.fillRect(0, 0, w, h);
    if (N && N.mark) g.drawImage(N.mark, 2.5, 4.5, 25, 25); else if (N && N.of > 1) { g.fillStyle = '#fff6df'; V.fit(g, String(N.step), w / 2, h * 0.40, w - 8, 19, V.TEXT, 600); g.fillStyle = '#ffd27a'; V.fit(g, 'of ' + N.of, w / 2, h * 0.77, w - 6, 8, V.TEXT, 600); } else if (N && N.face && this.ui.face(g, w, h)) { /* Nan's face */ } else if (N) { g.fillStyle = '#ffd27a'; V.rr(g, 7, 7, 16, 20, 2.4); g.fill(); g.fillStyle = '#6b1a26'; for (let i = 0; i < 4; i++) g.fillRect(9.6, 11 + i * 3.8, i === 3 ? 7 : 10.8, 1.5); } else if (!(this.ui.face && this.ui.face(g, w, h))) V.holly(g, w / 2, h * 0.62, 0.62);
    this.ftex.needsUpdate = true; }
}
