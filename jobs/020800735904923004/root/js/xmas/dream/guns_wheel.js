// THE WEAPON WHEEL (dream/guns.js): all six guns round a wheel, and PUT AWAY at the bottom of it. Everything goes on as it was while it's open.
//
//   a headset   B on the right controller, with a gun in that hand (or empty, if you've any): it opens by the hand, each gun really there and turning. Tilt your hand towards one, or push the
//               stick: a click in your hand each time that changes. The trigger or B takes it; B with nothing chosen shuts it again. Or keep B held down, and let go of it on the one you want
//   a phone     hold SWAP (GUNS, with nothing in your hand): slide your finger towards one and let go, or let go first and then tap one. (A tap on SWAP is the next one, as ever)
//   a computer  hold Q: move the mouse towards one and let go, or click it. (A tap of Q is the next one)
//
// IT NEVER STAYS UP BY ITSELF. What opened it is watched (held(): the button, the finger, the key), and it's shut when that's let go of; and left up on purpose, to be tapped, it only waits so long (IDLE) with nothing
// happening on it. It's shut at once by pausing, a menu, the page being put away, getting in or out of a car, being knocked down, the guns being put by, and the whole thing ending: with nothing to fade it, it's just gone (shut(true)).
//
// Made once, as the guns are got ready: opening it makes nothing. In the headset it's drawn in front of whatever's there (a wall, a dashboard), so it can always be read.
import * as THREE from 'three';
import * as LOOK from './guns_look.js';
import * as C from '../vrcards.js';
import { quiet } from '../vrparts.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, TAU = Math.PI * 2;
// (wheel: you've had it open. So you know how, and guns_tip.js needn't say)
export const USED = { wheel: false };
export const ORDER = ['pistol', 'ak', 'shotgun', 'rpg', 'minigun', 'raygun'];      // (clockwise, from the bottom left)
const L = [...ORDER, 'away'], N = L.length, STEP = TAU / N, at = (i) => -Math.PI / 2 - (i + 1) * STEP;      // (where the middle of each is, anticlockwise from the right)
const R0 = 0.058, R1 = 0.172, MID = 0.119, TILT = 0.30, FROM = 0.40;      // (metres; how far a hand's tilted to be at the edge of it, in radians; and how far out counts as choosing one)
const IDLE = { hand: 8, held: 12, left: 5 };      // (seconds with nothing chosen or changed: up by your hand; a button or a key that's still down, as far as we know; and let go of, waiting for a tap)
const SHORT = { pistol: 'PISTOL', ak: 'AK-47', shotgun: 'SHOTGUN', rpg: 'ROCKET', minigun: 'MINIGUN', raygun: 'RAY GUN', away: 'PUT AWAY' }, WIDE = { pistol: 0.058, ak: 0.098, shotgun: 0.096, rpg: 0.098, minigun: 0.092, raygun: 0.066 };
const which = (x, y) => { if (Math.hypot(x, y) < FROM) return -1; let a = (-Math.PI / 2 - Math.atan2(y, x)) / STEP - 1; a = ((Math.round(a) % N) + N) % N; return a; };

// the card it's all on: cream slices with a gold edge, the names on them, and what to do in the middle. u: how many dots a millimetre is
function card(g, u) {
  g.scale(u, u); const c = 176, arc = (i, a, b, gap) => { const m = -at(i), h = STEP / 2; g.beginPath(); g.arc(0, 0, b, m - h + gap / b, m + h - gap / b); g.arc(0, 0, a, m + h - gap / a, m - h + gap / a, true); g.closePath(); }; g.translate(c, c); const K = 1000;
  for (let i = 0; i < N; i++) { const q = g.createRadialGradient(0, 0, R0 * K, 0, 0, R1 * K); const far = L[i] === 'away'; q.addColorStop(0, far ? '#e8d6c4' : '#efe3cc'); q.addColorStop(0.55, far ? '#f3e4d6' : '#fdf8ec'); q.addColorStop(1, far ? '#e6d0bf' : '#eddfc4'); arc(i, R0 * K, R1 * K, 1.3); g.fillStyle = q; g.fill(); g.lineWidth = 1.1; g.strokeStyle = '#b98f3c'; g.stroke(); arc(i, R0 * K + 2, R1 * K - 2, 3.2); g.lineWidth = 0.35; g.strokeStyle = 'rgba(168,24,42,.45)'; g.stroke();
    const x = Math.cos(at(i)) * MID * K, y = -Math.sin(at(i)) * MID * K; g.fillStyle = C.RED; if (far) { C.fit(g, 'PUT AWAY', x, y + 1, 76, 13, C.TEXT, 700); } else C.fit(g, SHORT[L[i]], x, y + 27, 72, 11.5, C.TEXT, 700); }
  g.beginPath(); g.arc(0, 0, R0 * K - 3, 0, TAU); g.fillStyle = 'rgba(250,243,228,.97)'; g.fill(); g.lineWidth = 1.1; g.strokeStyle = '#b98f3c'; g.stroke(); g.fillStyle = C.INK;
  C.fit(g, 'Tilt your hand', 0, -22, 84, 10.5, C.TEXT, 600); C.fit(g, 'or push the stick', 0, -9, 92, 10.5, C.TEXT, 600); g.fillStyle = C.RED; C.fit(g, 'TRIGGER takes it', 0, 9, 92, 10.5, C.TEXT, 700); C.fit(g, 'B shuts it', 0, 23, 80, 10.5, C.TEXT, 700);
}
const slice = (a, b, n = 18) => { const P = [], I = []; for (let i = 0; i <= n; i++) { const t = -STEP / 2 + STEP * i / n; for (const r of [a, b]) P.push(Math.cos(t) * r, Math.sin(t) * r, 0); if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
// (drawn last of the solid things, over whatever's there, and leaving its own distance behind it: so the guns on it hide themselves properly, and glass behind it stays behind)
const over = (o) => Object.assign(new THREE.MeshBasicMaterial({ toneMapped: false, fog: false, side: THREE.DoubleSide, depthFunc: THREE.AlwaysDepth, ...o }), {});
const _a = V(), _b = V(), _e = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), _eu = new THREE.Euler();

export class Wheel {
  constructor(G) { this.G = G; this.open = false; this.hot = -1; this.k = 0; this.t = 0; this.x = this.y = 0; this.bx = this.by = 0; this.yaw = this.pit = 0; this.g = null; this.page = null; this.flat = false; this.still = 0; this.car = false; this.downB = false; }
  // (on show at all: open, or on its way out)
  get out() { return this.open || !!(this.g && this.g.visible); }
  // ---------------------------------------------------------------- made once
  make() {
    if (this.g) return this.g; const g = this.g = quiet(new THREE.Group()); g.name = 'weapon wheel'; const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; { const q = c.getContext('2d'); card(q, 1024 / 352); }
    const t = this.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const add = (geo, mat, order) => { const m = quiet(new THREE.Mesh(geo, mat)); m.renderOrder = order; m.frustumCulled = false; m.raycast = () => {}; g.add(m); return m; };
    const disc = new THREE.CircleGeometry(0.176, 64); this.base = add(disc, over({ map: t, alphaTest: 0.5 }), 9000); this.base.position.z = -0.045;
    this.lit = add(slice(R0, R1), over({ color: 0xffc93a, depthWrite: false, blending: THREE.MultiplyBlending }), 9001); this.lit.position.z = -0.0445; this.off = add(slice(R0, R1), over({ color: 0x8b8f98, depthWrite: false, blending: THREE.MultiplyBlending }), 9001); this.off.position.z = -0.0445; this.off.rotation.z = at(ORDER.indexOf('minigun'));
    const s = document.createElement('canvas'); s.width = 384; s.height = 96; { const q = s.getContext('2d'); q.fillStyle = C.RED; q.beginPath(); q.roundRect(2, 2, 380, 92, 26); q.fill(); q.fillStyle = '#fff6e2'; C.fit(q, 'WHEN YOU GET OUT', 192, 50, 340, 46, C.TEXT, 700); } const st = this.tagT = new THREE.CanvasTexture(s); st.colorSpace = THREE.SRGBColorSpace; st.anisotropy = 8; this.tag = add(new THREE.PlaneGeometry(0.088, 0.022), over({ map: st, alphaTest: 0.5, depthWrite: false }), 9004); { const i = ORDER.indexOf('minigun'); this.tag.position.set(Math.cos(at(i)) * MID, Math.sin(at(i)) * MID + 0.004, 0.03); }
    this.dot = add(new THREE.CircleGeometry(0.0052, 24), over({ color: 0xa8182a, depthWrite: false }), 9005); this.rim = add(new THREE.RingGeometry(0.0052, 0.0074, 24), over({ color: 0xffffff, depthWrite: false }), 9005);
    // (last of all: as good as touching your eye, as far as anything drawn after is concerned. So a windscreen, or smoke, doesn't go over it)
    this.seal = add(disc, new THREE.ShaderMaterial({ colorWrite: false, depthFunc: THREE.AlwaysDepth, side: THREE.DoubleSide, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); gl_Position.z = - 0.99 * gl_Position.w; }', fragmentShader: 'void main() { gl_FragColor = vec4( 0.0 ); }' }), 9010);
    // each gun: the very same shape as the ones lying about, close to; sized to fit its slice, turning about its own middle
    this.guns = ORDER.map((id, i) => { const F = LOOK.far(id, 0), m = add(F[0], F[1], 9002), B = F[0].boundingBox || (F[0].computeBoundingBox(), F[0].boundingBox), mid = B.getCenter(V()), k = WIDE[id] / (B.max.z - B.min.z); return { id, i, m, mid, k, p: V(Math.cos(at(i)) * MID, Math.sin(at(i)) * MID + 0.007, 0), big: 1 }; }); return g; }

  // ---------------------------------------------------------------- the headset's
  aim(h) { h.ctrl.updateWorldMatrix(true, false); const e = h.ctrl.matrixWorld.elements; _a.set(-e[8], -e[9], -e[10]).normalize().applyQuaternion(_q.copy(this.G.p.rig.quaternion).invert()); this.hy = Math.atan2(-_a.x, -_a.z); this.hp = Math.asin(clamp(_a.y, -1, 1)); }
  show(h) {
    const G = this.G, p = G.p; if (!this.g && ORDER.some(id => !LOOK.far(id, 0))) return; this.make(); const g = this.g, c = p.camera;      // (they've only just come, and there's one to hold already: the rest are a moment behind it)
    this.open = USED.wheel = true; this.flat = false; this.hot = -1; this.k = 0; this.t = this.still = 0; this.car = !!G.driving; this.downB = true; this.x = this.y = this.bx = this.by = 0; this.aim(h); this.yaw = this.hy; this.pit = this.hp; p.noTurn = true;
    // just above and beyond the hand; but never off to one side of what you can see, nor too close, nor too far away to read
    c.updateWorldMatrix(true, false); _e.setFromMatrixPosition(c.matrixWorld); _b.set(0, 0, -1).transformDirection(c.matrixWorld); const vy = Math.atan2(-_b.x, -_b.z), vp = clamp(Math.asin(clamp(_b.y, -1, 1)), -0.6, 0.5); _a.setFromMatrixPosition(h.ctrl.matrixWorld); { const e = h.ctrl.matrixWorld.elements; _b.set(-e[8], 0, -e[10]).normalize(); } _a.addScaledVector(_b, 0.20); _a.y += 0.17; _a.sub(_e); const d = clamp(_a.length(), 0.46, 0.62); _a.normalize();
    let y = Math.atan2(-_a.x, -_a.z) - vy; y = Math.atan2(Math.sin(y), Math.cos(y)); y = vy + clamp(y, -0.36, 0.36); const q = vp + clamp(Math.asin(clamp(_a.y, -1, 1)) - vp, -0.34, 0.06); _a.set(-Math.sin(y) * Math.cos(q), Math.sin(q), -Math.cos(y) * Math.cos(q)).multiplyScalar(d).add(_e);
    if (g.parent !== p.rig) p.rig.add(g); p.rig.updateWorldMatrix(true, false); g.position.copy(p.rig.worldToLocal(_b.copy(_a))); _m.lookAt(_e, _a, UP); _q.setFromRotationMatrix(_m); g.quaternion.copy(_q2.copy(p.rig.quaternion).invert().multiply(_q)); g.scale.setScalar(0.01); g.visible = true; if (h.pulse) h.pulse(0.4, 35); G.sfx.play('click', null, 0.5); }
  // the right hand's buttons while it's open: v the trigger, five B, sx/sy the stick. was: B was down already
  pad(h, v, five, sx, sy, was) {
    this.aim(h); let dy = this.hy - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const l = Math.hypot(sx, sy);
    if (l > 0.45) { this.bx = sx / l * 0.72; this.by = -sy / l * 0.72; this.yaw = this.hy; this.pit = this.hp; dy = 0; } let x = this.bx - dy / TILT, y = this.by + (this.hp - this.pit) / TILT; const r = Math.hypot(x, y); if (r > 1) { x /= r; y /= r; } this.x += (x - this.x) * 0.55; this.y += (y - this.y) * 0.55;
    const i = which(this.x, this.y); if (i !== this.hot) { this.hot = i; this.still = 0; if (i >= 0) { if (h.pulse) h.pulse(0.45, 18); this.G.sfx.play('click', null, 0.35); } }
    if (this.wait) { if (v < 0.3) this.wait = false; } else if (v > 0.45) { this.wait = true; this.take(h); return; }
    // (B held down since it opened, and let go of now: that one, if one's chosen, and either way it's shut. A quick press of B leaves it up)
    if (this.downB) { if (!five) { this.downB = false; if (this.t > 0.45) { if (this.hot >= 0) this.take(h); this.shut(); } } return; } if (five && !was) this.take(h); }
  take(h) { const i = this.hot, G = this.G; if (i < 0) { this.shut(); if (!G.holding && h) G.next(0); return; } const id = L[i]; if (id !== 'away' && !G.can(id)) { G.say('two', "That one needs both hands: when you're out of the car", 3); if (h && h.pulse) h.pulse(0.2, 120); return; } this.shut(); if (h && h.pulse) h.pulse(0.7, 45); G.choose(id); }
  // now: gone this instant, not faded (there may be no more pictures of ours to fade it in: we're paused, or it's all over)
  shut(now = false) { if (now && this.g && this.g.visible) { this.g.visible = false; this.g.removeFromParent(); this.k = 0; } if (!this.open) return; this.open = false; this.wait = true; this.downB = false; this.G.p.noTurn = false; if (this.page) this.page.classList.remove('on'); if (!this.flat && !now) this.G.sfx.play('click', null, 0.25); if (this.flat && this.G.keys) this.G.keys.held = false; this.flat = false; }      // (still down, whatever it is? its coming up won't be for anything, then)
  // is there anything keeping it up? (every picture, whichever way it was opened)
  kept(dt) { const G = this.G, p = G.p; if (!!G.driving !== this.car || p.knock || p.stunned) return false; this.still += dt; if (!this.flat) return this.still < IDLE.hand; const K = G.keys; return this.still < (K && K.held ? IDLE.held : IDLE.left); }

  // ---------------------------------------------------------------- each picture
  update(dt, ok) {
    if (this.open && (!ok || !this.kept(dt))) this.shut(); const g = this.g; if (!g || this.flat) return; if (!this.open) { if (g.visible) { this.k -= dt / 0.09; if (this.k <= 0) { g.visible = false; g.removeFromParent(); } else g.scale.setScalar(Math.max(0.01, this.k)); } return; }
    this.t += dt; this.k = Math.min(1, this.k + dt / 0.13); g.scale.setScalar(1 - Math.pow(1 - this.k, 3) + 0.0001); const car = !!this.G.driving; this.off.visible = this.tag.visible = car; this.lit.visible = this.hot >= 0; if (this.hot >= 0) this.lit.rotation.z = at(this.hot); this.dot.position.set(this.x * R1 * 0.92, this.y * R1 * 0.92, 0.035); this.rim.position.copy(this.dot.position);
    // (side on, swinging slowly round one way and then the other: so you can always tell which it is)
    for (const q of this.guns) { const hot = this.hot === q.i; q.big += ((hot ? 1.22 : 1) - q.big) * Math.min(1, dt * 14); const k = q.k * q.big; _q.setFromEuler(_eu.set(0.10, -Math.PI / 2 + Math.sin(this.t * 0.9 + q.i * 0.7) * 0.75, 0, 'XYZ')); q.m.quaternion.copy(_q); q.m.scale.setScalar(k); q.m.position.copy(q.p).sub(_a.copy(q.mid).multiplyScalar(k).applyQuaternion(_q)); } }

  // ---------------------------------------------------------------- a screen's: the same wheel, on the page
  paper() {
    if (this.page) return this.page; const P = this.page = document.createElement('div'); P.id = 'gun-wheel'; P.setAttribute('role', 'menu'); P.setAttribute('aria-label', 'Weapon wheel'); if (!document.getElementById('gun-wheel-css')) { const s = document.createElement('style'); s.id = 'gun-wheel-css'; s.textContent = CSS; document.head.appendChild(s); }
    const S = 200, pt = (r, a) => `${(S + Math.cos(a) * r).toFixed(1)} ${(S - Math.sin(a) * r).toFixed(1)}`; let h = '<svg viewBox="0 0 400 400" aria-hidden="true">'; for (let i = 0; i < N; i++) { const a = at(i) + STEP / 2 - 0.011, b = at(i) - STEP / 2 + 0.011; h += `<path data-i="${i}" d="M${pt(195, a)}A195 195 0 0 1 ${pt(195, b)}L${pt(68, b + 0.02 * -1)}A68 68 0 0 0 ${pt(68, a + 0.02)}Z"/>`; } h += '<circle cx="200" cy="200" r="61"/></svg>';
    for (let i = 0; i < N; i++) { const x = 50 + Math.cos(at(i)) * 33.5, y = 50 - Math.sin(at(i)) * 33.5; h += `<button type="button" role="menuitem" data-i="${i}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%">${L[i] === 'away' ? '' : `<i style="background-position:${(i % 2) * 100}% ${(i >> 1) * 50}%"></i>`}<b>${SHORT[L[i]]}</b><u>when you get out</u></button>`; } h += '<p></p>'; P.innerHTML = h; this.bits = [...P.querySelectorAll('[data-i]')]; this.word = P.querySelector('p'); (document.getElementById('touch') || document.body).ownerDocument.body.appendChild(P);
    // (a tap on it: that one; on the middle, or off it altogether: shut)
    P.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!this.open) return; const r = P.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = 1 - (e.clientY - r.top) / r.height * 2; this.point(x, y); this.take(null); }); P.addEventListener('contextmenu', (e) => e.preventDefault()); return P; }
  unroll(word) { if (this.open) return; this.paper(); this.open = this.flat = USED.wheel = true; this.hot = -1; this.x = this.y = this.still = 0; this.car = !!this.G.driving; this.word.textContent = word; this.page.classList.toggle('car', !!this.G.driving); this.mark(); this.page.classList.add('on'); this.G.sfx.play('click', null, 0.4); }
  point(x, y) { const i = which(x, y); if (i !== this.hot) { this.hot = i; this.still = 0; this.mark(); if (i >= 0) { this.G.sfx.play('click', null, 0.25); this.G.buzz(8); } } }
  // (moved by so much: a mouse that's hidden, or a finger that's on the button; k: how many dots it is to the edge)
  slide(dx, dy, k) { this.x += dx / k; this.y -= dy / k; const r = Math.hypot(this.x, this.y); if (r > 1) { this.x /= r; this.y /= r; } this.point(this.x, this.y); }
  mark() { for (const b of this.bits) b.classList.toggle('hot', +b.dataset.i === this.hot); }
  dispose() { this.shut(); if (this.g) { this.g.removeFromParent(); for (const m of [this.base, this.lit, this.off, this.tag, this.dot, this.rim, this.seal]) { m.geometry.dispose(); m.material.dispose(); } this.tex.dispose(); this.tagT.dispose(); this.g = this.guns = null; } if (this.page) { this.page.remove(); this.page = null; } }
}
const UP = V(0, 1, 0), CSS = `
#gun-wheel { position: fixed; left: 50%; top: 50%; width: min(92vw, 62vh, 440px); aspect-ratio: 1; transform: translate(-50%, -50%) scale(.86); opacity: 0; visibility: hidden; transition: opacity .12s, transform .12s, visibility 0s .12s; z-index: 30; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; border-radius: 50%; }
#gun-wheel.on { opacity: 1; visibility: visible; transform: translate(-50%, -50%); transition: opacity .12s, transform .12s; }
#gun-wheel svg { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(0 6px 18px rgba(0,0,0,.45)); } #gun-wheel path, #gun-wheel circle { fill: rgba(253,247,234,.95); stroke: #b98f3c; stroke-width: 2.4; transition: fill .08s; } #gun-wheel path.hot { fill: #ffcf4d; }
#gun-wheel button { position: absolute; width: 31%; transform: translate(-50%, -50%); background: none; border: 0; padding: 0; margin: 0; pointer-events: none; display: flex; flex-direction: column; align-items: center; color: #a8182a; font: 700 clamp(10px, 2.9vmin, 14px)/1.1 var(--fb, sans-serif); letter-spacing: .02em; }
#gun-wheel button i { display: block; width: 100%; aspect-ratio: 8 / 5; background: url(assets/things/guns_wheel.webp) 0 0 / 200% 300% no-repeat; transition: transform .1s; } #gun-wheel button.hot i { transform: scale(1.16); } #gun-wheel button u { display: none; text-decoration: none; font-weight: 600; font-size: .82em; color: #4b4038; } #gun-wheel button b { white-space: nowrap; }
#gun-wheel.car path[data-i="4"] { fill: rgba(196,192,186,.95); } #gun-wheel.car button[data-i="4"] i { opacity: .45; } #gun-wheel.car button[data-i="4"] u { display: block; }
#gun-wheel p { position: absolute; left: 50%; top: 50%; width: 26%; margin: 0; transform: translate(-50%, -50%); text-align: center; pointer-events: none; color: #3b1a16; font: 600 clamp(10px, 2.7vmin, 13px)/1.2 var(--fb, sans-serif); }`;
