// THE TURBO LEVER, in all the family's cars: a sports-car gear shift stood up between the seats, over the ordinary one. 1x is how the car's always gone; pull it
// back to 2x and it goes twice as fast, right back to 3x and it's three times as fast. It picks up, stops and holds the road that much harder too, so it can
// still be driven. It goes back to 1x when you get out.
//
//   IN A HEADSET    reach down beside you, squeeze (or pull the trigger) with your hand by it, and pull it towards you. It clicks into each and you feel it.
//                   Or, stopped, point at it and pull the trigger: the next one up
//   ON A PHONE      the same lever, stood on the dash the other side of the wheel where the phone can see it (dashkit.js): pull it down, or tap 1x, 2x or 3x
//   ON A COMPUTER   T: the next one up (or click it)
//
// Driving (drive.js) owns it: into(car), out(); hands(dt, lock) before the wheel's read, update(dt, lock) once the car's moved. n is what it's in (1, 2 or 3)
import * as THREE from 'three';
import * as V from './vrcards.js';
import { quiet } from './vrparts.js';
import { fxBus } from '../audio.js';
import { fist, HOLD, padOf, val } from './wheel.js';
import { phone, Seat, Again } from './dashkit.js';

// where the pod stands in each car (its own frame): the middle of its top, over the gear knob that's there (carsin.py)
export const AT = { captur: [0, 0.872, 0.214], ecosport: [-0.004, 0.902, 0.232], juke: [0, 0.89, 0.214], bmw: [0, 0.868, 0.274] }, FOOT = 0.19;      // (FOOT: how far down it goes, into the middle of the car)
const W = 0.112, L = 0.206, ROUND = 0.018, LEAN = 0.24, TIP = -0.3;      // its top; how far that's leant over to the driver, and tipped back
const DEEP = 0.085, SWING = 0.4, GRIP = 0.121, TALL = 0.172, NEAR = 0.105, FAR = 0.3;      // the lever: how far under the top it turns, how far it goes either way (radians), the middle of the grip and the top of it over the plate; how near a hand has to be, and when it's gone
const COL = ['#35d06a', '#ffb224', '#ff3b30'], clamp = THREE.MathUtils.clamp, angleOf = (n) => (2 - n) * SWING;
const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion(), _g = new THREE.Quaternion(), _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _inv = new THREE.Matrix4(), _ray = new THREE.Ray(), ONE = new THREE.Quaternion();

export class Turbo {
  constructor(D) { this.D = D; this.n = 1; this.car = null; this.t = 0; this.a = this.was = angleOf(1); this.arms = { left: { side: 'left' }, right: { side: 'right' } }; for (const A of Object.values(this.arms)) { A.pos = new THREE.Vector3(); A.quat = new THREE.Quaternion(); A.k = 0; } this.saidT = 0; }
  arm(h) { return this.arms[h.handedness] || null; }
  holds(h) { const A = this.arm(h); return !!(A && A.hold); }
  by(h) { const A = this.arm(h); return A && A.hold ? A.how : ''; }      // ('grip' or 'trigger': what took hold of it)

  into(car) { this.out(); this.car = car; if (!this.G) this.make(); const s = car.C.turbo || AT[car.id] || AT.captur; this.G.position.set(...s); this.G.rotation.set(TIP, 0, LEAN, 'ZXY'); this.G.scale.setScalar(1); car.body.add(this.G); this.n = 1; this.a = this.was = angleOf(1); this.lever.rotation.x = this.a; this.paint(); this.driven = 0; const p = this.D.g.player; this.again = phone(p) ? new Again() : null; if (this.again) { this.stand(); this.listen(true); } else if (p.flatMode) this.strip(); }
  out() { if (!this.car) return; for (const h of this.D.g.player.hands) { const A = this.arm(h); if (A) A.root = h.ctrlHand && h.ctrlHand.root; } this.letGo(true); this.listen(false); this.drag = null; this.again = null; this.car = null; this.n = 1; this.G.removeFromParent(); if (this.dom) { this.dom.remove(); this.dom = null; } }
  dispose() { this.out(); if (!this.G) return; this.G.traverse(q => { if (q.isMesh) { q.geometry.dispose(); if (q.material.map) q.material.map.dispose(); q.material.dispose(); } }); this.G = null; }
  letGo(now) { for (const A of Object.values(this.arms)) { this.drop(A); if (now && A.k) { A.k = 0; this.home(A); } } }
  drop(A) { if (!A.hold) return; A.hold = false; const P = this.D.g.player.handPose; if (P && P[A.side] === HOLD) P[A.side] = null; }
  home(A) { if (A.root) { A.root.position.set(0, 0, 0); A.root.quaternion.identity(); } }

  // into 1, 2 or 3: a clunk, a click in the hand, and (up) the turbo winding up
  set(n, hand) { n = clamp(n, 1, 3); if (n === this.n) return; const up = n > this.n; this.n = n; this.used = true; this.paint(); this.clunk(up); if (hand && hand.pulse) hand.pulse(0.9, 55); if (this.D.g.player.flatMode) this.D.say(n > 1 ? `🔥 TURBO ${n}x` : '1x: back to normal'); }
  next(hand) { if (this.car) this.set(this.n % 3 + 1, hand); }

  // ---------------------------------------------------------------- a headset: whose hand's on it, and where they've pulled it to
  reach(h) { fist(h, _v); _v.applyMatrix4(_inv.copy(this.lever.matrixWorld).invert()); const y = clamp(_v.y, GRIP - 0.03, TALL); return Math.hypot(_v.x, _v.y - y, _v.z); }      // (how far the middle of a fist is off the grip)
  hands(dt, lock) {
    if (!this.car) return; const p = this.D.g.player; if (lock) { this.letGo(); return; } this.G.updateWorldMatrix(true, true);
    for (const h of p.hands) { const A = this.arm(h), b = padOf(h); if (!A) continue; A.root = h.ctrlHand && h.ctrlHand.root; const g = b && h.tracked ? val(b, 1) : 0, t = b && h.tracked ? val(b, 0) : 0, pull = t > 0.55 && !A.trig; A.trig = t > (A.trig ? 0.3 : 0.55);
      if (A.hold) { if ((A.how === 'grip' ? g : t) < 0.3) { this.drop(A); continue; } fist(h, _v).applyMatrix4(_inv.copy(this.G.matrixWorld).invert()); if (Math.hypot(_v.x, _v.y - GRIP) > FAR) { this.drop(A); continue; }
        const a = Math.asin(clamp((_v.z - A.off) / (GRIP + DEEP), -0.95, 0.95)); this.pull = clamp(a, -SWING - 0.03, SWING + 0.03); let n = this.n; for (const m of [1, 2, 3]) if (Math.abs(this.pull - angleOf(m)) < SWING * 0.42) n = m; this.set(n, h); continue; }
      if (this.D.wheel.arms[A.side].hold || Object.values(this.arms).some(q => q.hold)) continue; const d = this.reach(h), near = d < NEAR; if (near && !A.near) h.pulse && h.pulse(0.18, 18); A.near = near; if (!near) continue;
      // (squeezed first and then brought to it does as well)
      if (g > 0.55 || pull) { A.hold = true; A.how = g > 0.55 ? 'grip' : 'trigger'; fist(h, _v).applyMatrix4(_inv.copy(this.G.matrixWorld).invert()); A.off = _v.z - Math.sin(this.a) * (GRIP + DEEP); this.pull = this.a; h.pulse && h.pulse(0.45, 30); } }
  }
  // pointed at (stopped, or as good as: so honking at somebody never does it)
  point(h) { const c = this.car; if (!c || !h.ctrl || h.isHand || Math.abs(c.v) > 1.5) return false; h.ctrl.updateWorldMatrix(true, false); const e = h.ctrl.matrixWorld.elements; _ray.origin.set(e[12], e[13], e[14]); _ray.direction.set(-e[8], -e[9], -e[10]).normalize(); return this.hit(_ray); }
  hit(ray) { _ray.copy(ray).applyMatrix4(_m.copy(this.G.matrixWorld).invert()); for (const B of BOXES) { const at = _ray.intersectBox(B, _v); if (at) return true; } return false; }
  // (drive.js, a trigger that'd be the horn's: true if it's the lever's)
  takes(h) { if (!this.car) return false; if (this.holds(h)) return true; const A = this.arm(h); if (A && A.near) return true; if (!this.point(h)) return false; this.next(h); return true; }
  tap(ray) { if (!this.car || !this.hit(ray)) return false; this.next(); return true; }

  // ---------------------------------------------------------------- a phone: on the dash, turned to you, and a thumb pulls it
  stand() {
    const p = this.D.g.player, V = new Seat(p, this.car), R = V.wheel(), FAR = 0.44, m = V.size(FAR); let w, h, x, y;
    // (on the dash the other side of the wheel from the sat nav: as low as it'll go without touching the wheel or a button. TALL: the lever sticks up past the top of its plate)
    if (V.up) { w = clamp(V.W * 0.21, 70, 92); h = w * 1.84; x = V.W - 6 - w / 2; y = V.H * 0.95 - h / 2; } else { w = clamp(V.H * 0.2, 70, 90); h = w * 1.84; x = Math.min(V.W * 0.86, R.right + 12 + w / 2); y = V.H * 0.5 + h * 0.42; }
    for (let i = 0; i < 160 && !V.clear(x, y, w, h); i++) y -= 4;
    const G = this.G, k = w * m / W; G.scale.setScalar(k); const X = x, Y = y;
    for (let i = 0; i < 3; i++) { V.at(x, y, FAR, G.position);
    // (its plate faces you, tipped back just enough to see it's a lever; and 1x is up the screen, 3x is down it)
    _a.copy(V.eye).sub(G.position).normalize(); _a.y += 0.16; _a.normalize(); _b.set(0, 1, 0).addScaledVector(_a, -_a.y).normalize(); _p.crossVectors(_a, _b); G.quaternion.setFromRotationMatrix(_m.makeBasis(_p, _a, _b)); const [l, t, r, b] = V.round(G, PLATE); x += X - (l + r) / 2; y += Y - (t + b) / 2; }      // (stood so that it's the middle of what you see that's there)
    G.updateMatrixWorld(true);
  }
  // where each notch's number is on the screen, and whether a finger's on the lever itself
  notch(n) { const c = this.D.g.player.camera; _v.set(0, 0.01, (2 - n) * 0.045 - 0.008).applyMatrix4(this.G.matrixWorld).project(c); return (1 - _v.y) / 2 * innerHeight; }
  ray(e) { const c = this.D.g.player.camera; _ray.origin.setFromMatrixPosition(c.matrixWorld); _ray.direction.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2, 0.5).unproject(c).sub(_ray.origin).normalize(); return _ray; }
  listen(on) {
    if (!on) { if (this.ears) { for (const [k, f] of this.ears) document.removeEventListener(k, f, true); this.ears = null; } return; } if (this.ears) return;
    const mine = (e) => this.drag && this.drag.id === e.pointerId, down = (e) => {
      if (this.drag || !this.car || this.D.g.player.menuLock || !e.target || e.target.tagName !== 'CANVAS') return; this.G.updateWorldMatrix(true, true); const r = this.ray(e).clone(); if (!this.hit(r)) return; e.preventDefault(); e.stopPropagation(); const q = r.clone().applyMatrix4(_m.copy(this.lever.matrixWorld).invert()), knob = !!q.intersectBox(KNOB, _v), f = r.clone().applyMatrix4(_m.copy(this.G.matrixWorld).invert()), t = -f.origin.y / (f.direction.y || 1e-6), fx = f.origin.x + f.direction.x * t, fz = f.origin.z + f.direction.z * t, num = t > 0 && Math.abs(fx) > 0.017 && Math.abs(fx) < W / 2 + 0.008 && Math.abs(fz + 0.008) < 0.07;      // (num: on one of the numbers, whatever the lever's in front of)
     
      this.drag = { id: e.pointerId, y: e.clientY, off: knob ? this.notch(this.n) - e.clientY : 0, knob, num, moved: false }; this.pull = this.a; }, move = (e) => {
      if (!mine(e)) return; e.preventDefault(); e.stopPropagation(); const d = this.drag; if (Math.abs(e.clientY - d.y) > 7) d.moved = true; if (d.moved) this.to(e.clientY + d.off); }, up = (e) => {
      if (!mine(e)) return; e.preventDefault(); e.stopPropagation(); const d = this.drag; this.drag = null; if (e.type === 'pointercancel' || d.moved) return; if (d.knob && !d.num) this.next(); else { let b = 1; for (const n of [2, 3]) if (Math.abs(this.notch(n) - e.clientY) < Math.abs(this.notch(b) - e.clientY)) b = n; this.set(b); } };
    this.ears = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]]; for (const [k, f] of this.ears) document.addEventListener(k, f, true);
  }
  // a finger's pulled it to there, down the screen
  to(y) { const a = this.notch(1), b = this.notch(3), t = clamp((y - a) / ((b - a) || 1), 0, 1); this.pull = SWING * (1 - 2 * t); let n = this.n; for (const m of [1, 2, 3]) if (Math.abs(this.pull - angleOf(m)) < SWING * 0.42) n = m; this.set(n); }

  update(dt, lock) {
    if (!this.car) return; this.t += dt; const p = this.D.g.player, held = Object.values(this.arms).find(A => A.hold) || (this.drag && this.drag.moved), xr = !p.flatMode, rest = angleOf(this.n);
    // where it's drawn: with the hand, tugged into each notch as it gets there; let go of, it drops into the one it's in
    let to = rest; if (held) { const d = this.pull - rest; to = Math.abs(d) < SWING * 0.42 ? rest + d * Math.min(1, Math.abs(d) / (SWING * 0.3)) * 0.8 : this.pull; } this.a += (to - this.a) * Math.min(1, dt * (held ? 26 : 15)); if (Math.abs(this.a - this.was) > 1e-4) { this.lever.rotation.x = this.was = this.a; }
    if (this.again && this.again.due(dt, p.camera)) this.stand();
    if (this.dom) { const y = (1 - this.a / SWING) / 2; if (Math.abs(y - (this.y ?? -1)) > 0.002) { this.y = y; this.knob.style.transform = `translateY(${(y * 100).toFixed(1)}%)`; } }
    if (this.flash > 0) this.flash -= dt;
    if (!xr) { if (Math.abs(this.car.v) > 4) this.driven += dt; if (!this.used && !this.told && this.driven > 5 && !lock) { this.told = true; this.D.say(matchMedia('(pointer: coarse)').matches ? 'Want to go faster? Pull TURBO down to 2x or 3x' : 'Want to go faster? Press T for TURBO'); } return; }
    if (Math.abs(this.car.v) > 4) this.driven += dt; if (!this.used && !this.told && this.driven > 14 && !lock) { this.told = true; this.D.say('Want to go faster? Grab the TURBO lever beside you and pull it back'); }
    this.G.updateWorldMatrix(true, true); const P = (this.D.nav.car ? this.D.nav.poses : p.handPose) || null;
    for (const h of p.hands) { const A = this.arm(h); if (!A) continue; A.root = h.ctrlHand && h.ctrlHand.root; if (A.hold && P) P[A.side] = HOLD; this.seat(h, A, dt); }
  }
  // the hand that's got hold of it, drawn round the grip and going with it. It eases on and off
  seat(h, A, dt) {
    if (!A.root) return; if (!A.hold) { if (A.k > 0) { A.k = Math.max(0, A.k - dt * 9); if (this.D.wheel.arms[A.side].hold) A.k = 0; else if (!A.k) this.home(A); else { A.root.position.copy(A.pos).multiplyScalar(A.k); A.root.quaternion.copy(ONE).slerp(A.quat, A.k); } } return; }
    h.grip.updateWorldMatrix(true, false); const F = fist(h, null); _a.copy(F.a).transformDirection(h.grip.matrixWorld); _b.set(0, _a.y > 0.5 ? 1 : -1, 0).transformDirection(this.lever.matrixWorld);      // (thumb up as a rule: first finger at the top of the grip)
    _q.setFromUnitVectors(_a, _b).multiply(h.grip.getWorldQuaternion(_g)); _p.set(0, GRIP, 0).applyMatrix4(this.lever.matrixWorld); _p.sub(_v.copy(F.at).applyQuaternion(_q)); _w.copy(h.grip.matrixWorld).invert().multiply(_m.compose(_p, _q, _s.set(1, 1, 1))).decompose(A.pos, A.quat, _s);
    A.k = Math.min(1, A.k + dt * 11); A.root.position.copy(A.pos).multiplyScalar(A.k); A.root.quaternion.copy(ONE).slerp(A.quat, A.k);
  }

  // ---------------------------------------------------------------- how it's made
  make() {
    const G = this.G = new THREE.Group(); G.name = 'turbo lever'; const S = V.roundRectShape(W, L, ROUND), paint = (g, c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
    const join = (L) => { const l = L.map(g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g.index ? g.toNonIndexed() : g; }), n = l.reduce((s, g) => s + g.attributes.position.count, 0), o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(n * 3); let i = 0; for (const g of l) { a.set(g.attributes[k].array, i); i += g.attributes[k].count * 3; } o.setAttribute(k, new THREE.BufferAttribute(a, 3)); } for (const g of [...L, ...l]) g.dispose(); return o; };
    // the pod: wider at the foot, its edge rolled over, a red line round under the top
    const pod = new THREE.ExtrudeGeometry(S, { depth: FOOT, steps: 6, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 4, curveSegments: 8 }); pod.rotateX(Math.PI / 2); pod.translate(0, -0.0055, 0); { const p = pod.attributes.position; for (let i = 0; i < p.count; i++) { const k = clamp(-p.getY(i) / FOOT, 0, 1), f = 1 + 0.16 * k * k; p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); } pod.computeVertexNormals(); }
    const line = new THREE.ExtrudeGeometry(V.roundRectShape(W + 0.013, L + 0.013, ROUND + 0.006), { depth: 0.0022, bevelEnabled: true, bevelSize: 0.0007, bevelThickness: 0.0007, bevelSegments: 1, curveSegments: 8 }); line.rotateX(Math.PI / 2); line.translate(0, -0.0125, 0);
    const box = new THREE.Mesh(join([paint(pod, 0x17191d), paint(line, 0xc4161c)]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.15 })); G.add(box);
    // the plate on top, with the gate it runs in and what it's in lit up
    const g = new THREE.ShapeGeometry(V.roundRectShape(W - 0.006, L - 0.006, ROUND - 0.003), 8); { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / L + 0.5); } g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); g.translate(0, 0.0004, 0); this.plate = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: V.paint(W, L, () => {}, 4600), toneMapped: false, fog: false })); G.add(this.plate);
    // the lever: a ribbed boot, a steel shaft, a black grip with finger grooves, a red top
    const lathe = (P, n = 28) => new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), n), boot = []; for (let i = 0; i <= 10; i++) { const k = i / 10; boot.push([0.021 - 0.0135 * k + (i % 2 ? 0.0016 : -0.0008), DEEP + 0.001 + 0.036 * k]); }
    const grip = [[0.0001, 0.074], [0.0125, 0.074], [0.0152, 0.077]]; for (let i = 0; i <= 24; i++) { const k = i / 24; grip.push([0.0158 + 0.0022 * k + 0.0011 * Math.cos(k * Math.PI * 8), 0.079 + 0.074 * k]); } grip.push([0.0165, 0.1555], [0.0001, 0.1555]); const up = (P) => P.map(([r, y]) => [r, y + DEEP]);
    const lev = [paint(lathe(boot, 24), 0x101113), paint(new THREE.CylinderGeometry(0.0055, 0.0055, 0.05, 16).translate(0, DEEP + 0.057, 0), 0xd5d9de), paint(lathe(up(grip)), 0x1c1e22), paint(lathe(up([[0.0001, 0.1545], [0.0185, 0.1545], [0.0205, 0.1575], [0.0208, 0.163], [0.019, 0.1695], [0.0145, 0.1738], [0.0075, 0.1758], [0.0001, 0.1762]]), 32), 0xd01a20), paint(lathe(up([[0.0186, 0.1535], [0.0196, 0.1545], [0.0186, 0.1558]]), 32), 0xe9ecef)];
    this.lever = new THREE.Group(); this.lever.position.y = -DEEP; const m = new THREE.Mesh(join(lev), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.2 })); m.geometry.translate(0, 0, 0); this.lever.add(m); G.add(this.lever); G.traverse(quiet);
  }
  paint() {
    const n = this.n; if (this.dom) { this.dom.dataset.n = n; this.dom.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i + 1 === n)); }
    const t = this.plate.material.map, c = t.image, g = c.getContext('2d'), k = c.width / (W * 1000), w = W * 1000, h = L * 1000; g.setTransform(k, 0, 0, k, 0, 0);
    const f = g.createLinearGradient(0, 0, w, h); f.addColorStop(0, '#2c3037'); f.addColorStop(0.5, '#1d2025'); f.addColorStop(1, '#14161a'); g.fillStyle = f; g.fillRect(0, 0, w, h); g.save(); g.globalAlpha = 0.07; g.strokeStyle = '#fff'; g.lineWidth = 0.5; for (let i = -h; i < w; i += 3) { g.beginPath(); g.moveTo(i, h); g.lineTo(i + h, 0); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); } g.restore();      // (brushed and woven, like the inside of a racing car)
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.transform(1, 0, -0.18, 1, 4, 0); g.fillStyle = n > 1 ? COL[n - 1] : '#ff4b3e'; V.fit(g, 'TURBO', w / 2, 20, w - 22, 27, V.TEXT, 800); g.restore();
    // (its three notches, as far along the slot as the lever comes through it at each)
    const mid = h / 2 + 8, out = Math.tan(SWING) * DEEP * 1000, x = w * 0.5; g.fillStyle = '#050607'; V.rr(g, x - 13, mid - out - 15, 26, out * 2 + 30, 13); g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#8b929c'; g.stroke();
    for (const m of [1, 2, 3]) { const on = m === n, y = mid + (m - 2) * 45; for (const s of [-1, 1]) { const X = s < 0 ? 5 : w - 38; g.fillStyle = on ? COL[m - 1] : '#2a2e35'; V.rr(g, X, y - 16, 33, 32, 7); g.fill(); g.lineWidth = 1.2; g.strokeStyle = on ? '#fff' : '#565d68'; g.stroke(); g.fillStyle = on ? '#0c0d0f' : '#c3c9d2'; V.fit(g, m + 'x', X + 16.5, y + 0.8, 29, 21, V.TEXT, 800); } }
    t.needsUpdate = true;
  }
  // ---------------------------------------------------------------- on a computer: the lever down the side
  strip() {
    const d = this.dom = document.createElement('div'); d.id = 'turbo'; d.innerHTML = `<style>#turbo{position:fixed;z-index:6;right:max(12px,env(safe-area-inset-right));top:max(168px,calc(env(safe-area-inset-top) + 156px));width:74px;padding:7px 6px 6px;border-radius:18px;background:linear-gradient(135deg,#2c3037,#14161a);border:2px solid #c4161c;box-shadow:0 6px 18px rgba(0,0,0,.45);color:#fff;font:900 15px/1 var(--fh);text-align:center;-webkit-user-select:none;user-select:none;touch-action:none;cursor:pointer}
#turbo b{display:block;font-style:italic;letter-spacing:.2px;margin:1px 0 7px;color:#ff5b4e}#turbo[data-n="2"] b{color:#ffb224}#turbo[data-n="3"] b{color:#ff5b4e;text-shadow:0 0 9px #ff3b30}#turbo .g{position:relative;display:flex;flex-direction:column;gap:5px}#turbo button{height:48px;border-radius:11px;border:1.5px solid #565d68;background:#2a2e35;color:#c3c9d2;font:900 19px/1 var(--fh);padding:0 0 0 26px;touch-action:none;pointer-events:none}
#turbo button.on{color:#0c0d0f;border-color:#fff}#turbo button.on:nth-of-type(1){background:#35d06a}#turbo button.on:nth-of-type(2){background:#ffb224}#turbo button.on:nth-of-type(3){background:#ff3b30;color:#fff}#turbo .s{position:absolute;left:5px;top:6px;bottom:6px;width:20px;border-radius:10px;background:#050607;box-shadow:inset 0 0 0 1.5px #8b929c;z-index:1}#turbo .r{position:absolute;left:0;top:24px;bottom:24px;width:30px;z-index:2;pointer-events:none}#turbo .k{position:absolute;inset:0}#turbo .k:after{content:'';position:absolute;left:0;top:-15px;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#ff9a92,#d01a20 45%,#7c0c10);box-shadow:0 3px 7px rgba(0,0,0,.6),0 0 0 2px #e9ecef inset}
#turbo small{display:block;font:700 11px/1 var(--fh);opacity:.8;margin-top:6px}@media (max-height:480px){#turbo{top:max(8px,env(safe-area-inset-top));right:calc(max(12px,env(safe-area-inset-right)) + 66px)}#turbo button{height:44px}#turbo .r{top:19px;bottom:19px}}</style><b>TURBO</b><div class="g"><i class="s"></i><i class="r"><i class="k"></i></i><button type="button" tabindex="-1">1x</button><button type="button" tabindex="-1">2x</button><button type="button" tabindex="-1">3x</button></div>${matchMedia('(pointer: coarse)').matches ? '' : '<small>press T</small>'}`;
    this.knob = d.querySelector('.k'); this.y = null; const L = d.querySelector('.g'), at = (e) => { if (this.D.g.player.menuLock) return; const r = L.getBoundingClientRect(); this.set(1 + clamp(Math.floor((e.clientY - r.top) / r.height * 3), 0, 2)); }; let on = null;
    d.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); on = e.pointerId; try { d.setPointerCapture(on); } catch (x) {} at(e); }); d.addEventListener('pointermove', (e) => { if (e.pointerId === on) at(e); }); for (const n of ['pointerup', 'pointercancel']) d.addEventListener(n, (e) => { if (e.pointerId === on) on = null; }); document.body.appendChild(d); this.paint();
  }

  // ---------------------------------------------------------------- its sounds: metal into the gate, and the turbo spinning up (or its puff as it lets go)
  clunk(up) { const B = fxBus(); if (!B) return; const { ctx, out, noise } = B, t = ctx.currentTime, hit = (f, v, at, d) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(f * 0.45, t + at + d); g.gain.setValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.001, t + at + d); o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + d + 0.02); }; hit(310, 0.3, 0, 0.07); hit(1450, 0.12, 0.004, 0.035); hit(190, 0.26, 0.05, 0.09);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = up ? 7 : 1.2; if (up) { f.frequency.setValueAtTime(700, t + 0.05); f.frequency.exponentialRampToValueAtTime(this.n === 3 ? 5200 : 3400, t + 0.6); g.gain.setValueAtTime(0.0001, t + 0.05); g.gain.exponentialRampToValueAtTime(0.16, t + 0.45); g.gain.exponentialRampToValueAtTime(0.001, t + 0.85); } else { f.frequency.setValueAtTime(3800, t + 0.05); f.frequency.exponentialRampToValueAtTime(900, t + 0.4); g.gain.setValueAtTime(0.13, t + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t + 0.42); } s.connect(f); f.connect(g); g.connect(out); s.start(t + 0.04); s.stop(t + 0.95); }
}
const BOXES = [new THREE.Box3(new THREE.Vector3(-W / 2, -0.05, -L / 2), new THREE.Vector3(W / 2, 0.012, L / 2)), new THREE.Box3(new THREE.Vector3(-0.03, 0, -0.1), new THREE.Vector3(0.03, TALL + 0.01, 0.1))];
const PLATE = [-1, 1].flatMap(a => [-1, 1].map(b => [a * W / 2, 0, b * L / 2])), KNOB = new THREE.Box3(new THREE.Vector3(-0.034, DEEP + 0.05, -0.034), new THREE.Vector3(0.034, DEEP + TALL + 0.012, 0.034));      // (the lever's grip, in its own frame)
