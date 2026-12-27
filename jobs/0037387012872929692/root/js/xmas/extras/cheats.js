// JIMMY'S CHEAT CODES: his game controller's lying about in the living room (Free Roam). Pick it up and up comes a card with three big buttons on it:
//   BIG HEADS   MOON GRAVITY   EVERYBODY BOUNCY      a minute each, any of them at once; press it again and it's off
//   phone / computer: press them (or 1, 2, 3)    headset: the card's over the controller in your hand: point at it with your other hand and pull the trigger, or just poke it
// Everything's as it was afterwards: how big heads are, how things fall, how things bounce, how high you jump.
import * as THREE from 'three';
import { Held } from './held.js';
import { Panel, Pointer, V } from '../vrparts.js';
import * as things from '../../things.js';
import { TUNING } from '../../config.js';
import { fingerTip } from '../../player.js';
import { fxBus } from '../../audio.js';
import { picture } from '../../pace.js';

// (how far your fist leans back, as with the scanner; and so how far up the controller stands in it: one of its two handles is in your fist, and its face is towards you)
const LEAN = 26, TILT = (90 - LEAN) * Math.PI / 180;
const LONG = 60, BIG = 1.8, MOON = 1.62, EARTH = 9.81, FONT = '"Arial Rounded MT Bold", "Trebuchet MS", Arial, sans-serif', clamp = THREE.MathUtils.clamp, ease = (k) => k * k * (3 - 2 * k), _p = new THREE.Vector3(), _a = new THREE.Vector3();
const ball = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, line = (g, w, c, ...P) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const face = (g, x, y, r) => { ball(g, x, y, r, '#ffcf9e'); g.fillStyle = '#5a3218'; g.beginPath(); g.arc(x, y - r * 0.12, r * 0.98, Math.PI * 1.08, Math.PI * 1.92); g.quadraticCurveTo(x, y - r * 0.55, x - r * 0.93, y - r * 0.34); g.fill(); for (const s of [-1, 1]) { ball(g, x + s * r * 0.34, y + r * 0.02, r * 0.11, '#2a1a12'); ball(g, x + s * r * 0.58, y + r * 0.3, r * 0.15, 'rgba(255,120,100,0.45)'); } g.strokeStyle = '#7a2a1a'; g.lineWidth = r * 0.1; g.lineCap = 'round'; g.beginPath(); g.arc(x, y + r * 0.2, r * 0.4, 0.25, Math.PI - 0.25); g.stroke(); };
const pen = (f) => (g, S) => { g.save(); g.scale(S / 100, S / 100); f(g); g.restore(); };
const LIST = [
  { id: 'big', name: 'BIG HEADS', code: 'UUDD', col: ['#ff7a5a', '#d3222c'], line: 'Everybody! Even you, probably.', over: 'Heads going down...', icon: pen((g) => { line(g, 11, '#2f6fe0', [50, 70], [50, 82]); line(g, 5, '#ffcf9e', [44, 72], [32, 80]); line(g, 5, '#ffcf9e', [56, 72], [68, 80]); line(g, 6, '#26304a', [47, 86], [44, 95]); line(g, 6, '#26304a', [53, 86], [56, 95]); face(g, 50, 40, 31); }) },
  { id: 'moon', name: 'MOON GRAVITY', code: 'LRLR', col: ['#6a7cf0', '#2a2f9a'], line: 'Have a jump. And throw something!', over: 'Coming back down to earth...', icon: pen((g) => { ball(g, 48, 50, 33, '#fff3c4'); ball(g, 38, 40, 7, '#e8d391'); ball(g, 60, 58, 9, '#e8d391'); ball(g, 42, 66, 5, '#e8d391'); ball(g, 60, 34, 4, '#e8d391'); g.fillStyle = '#fff'; for (const [x, y, r] of [[86, 20, 7], [90, 70, 5], [12, 84, 5]]) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, q = i % 2 ? r * 0.35 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } }) },
  { id: 'bounce', name: 'EVERYBODY BOUNCY', code: 'UDUD', col: ['#5cd07a', '#12813f'], line: 'Boing! Boing! Boing!', over: 'Running out of bounce...', icon: pen((g) => { line(g, 6, '#f4f4fa', [30, 92], [70, 88], [30, 82], [70, 76], [30, 70], [70, 65]); line(g, 6, '#26304a', [46, 50], [40, 61]); line(g, 6, '#26304a', [54, 50], [60, 61]); line(g, 11, '#e0a020', [50, 38], [50, 49]); line(g, 5, '#ffcf9e', [44, 40], [28, 26]); line(g, 5, '#ffcf9e', [56, 40], [72, 26]); face(g, 50, 21, 14); }) },
];
// the code, in arrows (for show: it's one press)
const arrows = (g, code, x, y, r, c) => { [...code].forEach((k, i) => { g.save(); g.translate(x + i * r * 2.5, y); g.rotate({ U: 0, R: Math.PI / 2, D: Math.PI, L: -Math.PI / 2 }[k]); g.fillStyle = c; g.beginPath(); g.moveTo(0, -r); g.lineTo(r * 0.95, r * 0.75); g.lineTo(-r * 0.95, r * 0.75); g.closePath(); g.fill(); g.restore(); }); };
// a button's face, w by h: its picture, its name, its code, and whether it's on
function button(g, w, h, c, on) {
  const r = h * 0.24, rr = (x, y, a, b, q) => { g.beginPath(); g.roundRect(x, y, a, b, q); }; const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, c.col[0]); f.addColorStop(1, c.col[1]); rr(1.5, 1.5, w - 3, h - 3, r); g.fillStyle = f; g.fill(); rr(4, 4, w - 8, h * 0.42, r * 0.8); g.fillStyle = 'rgba(255,255,255,0.16)'; g.fill(); rr(2.5, 2.5, w - 5, h - 5, r); g.strokeStyle = on ? '#ffe680' : 'rgba(255,255,255,0.75)'; g.lineWidth = on ? h * 0.055 : h * 0.03; g.stroke();
  g.save(); g.translate(h * 0.13, h * 0.1); ball(g, h * 0.4, h * 0.4, h * 0.4, 'rgba(10,16,50,0.28)'); g.translate(h * 0.07, h * 0.07); c.icon(g, h * 0.66); g.restore(); const x = h * 1.08, pw = h * 0.68, m = w - x - pw - h * 0.28; let px = h * 0.31; g.font = `900 ${px}px ${FONT}`; const tw = g.measureText(c.name).width; if (tw > m) { px *= m / tw; g.font = `900 ${px}px ${FONT}`; }
  g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillText(c.name, x, h * 0.41); g.fillStyle = '#fff'; g.fillText(c.name, x, h * 0.385); arrows(g, c.code, x + h * 0.075, h * 0.71, h * 0.075, 'rgba(255,255,255,0.8)');
  rr(w - pw - h * 0.16, h * 0.28, pw, h * 0.44, h * 0.22); g.fillStyle = on ? '#ffe680' : 'rgba(0,0,0,0.3)'; g.fill(); g.fillStyle = on ? '#3a2400' : '#fff'; g.textAlign = 'center'; g.font = `900 ${h * 0.25}px ${FONT}`; g.fillText(on ? 'ON' : 'OFF', w - pw / 2 - h * 0.16, h * 0.51); }

// his controller: held by one of its two handles, whichever hand it's in. (Held puts the middle of a thing in your fist: here it's the handle that has to be there, so the
// controller's moved over by that much, and the drawn hand is put round the handle, turned to go down it: they splay out)
class Pad extends Held {
  constructor(E, o) { super(E, o); this.H0 = { left: this.H.left.clone(), right: this.H.right.clone() }; this.off = { left: new THREE.Vector3(), right: new THREE.Vector3() }; this.grip(o.handle); }
  // out from its middle, down its face, how far behind its face, how far the handle splays (degrees)
  grip({ out, down, back, splay }) { for (const s of ['left', 'right']) { const k = s === 'left' ? -1 : 1, n = _a.set(0, Math.cos(TILT), Math.sin(TILT)), o = this.off[s].set(k * out, -down * Math.sin(TILT), down * Math.cos(TILT)).addScaledVector(n, -back); this.H[s].makeRotationAxis(n, k * splay * Math.PI / 180).setPosition(o).multiply(this.H0[s]); } }
  wrap(M, side) { const m = this.e.mesh; m.position.sub(_a.copy(this.off[side]).applyQuaternion(m.quaternion)); m.updateMatrixWorld(true); super.wrap(M, side); } }

export default class Cheats {
  constructor(E) {
    this.E = E; this.g = E.g; this.p = E.g.player; this.ok = E.g.modeId === 'roam'; this.h = null; this.up = false; this.hideT = 0; this.t = 0; this.folk = new Map(); this.boing = 0; this.C = {};
    for (const c of LIST) { const me = this; this.C[c.id] = { c, on: false, k: 0, get id() { return 'cheat ' + c.id; }, off() { me.turn(c.id, false); } }; }
    this.moon = { g: MOON, up: (p) => { const r = this.g.room, inn = !r.indoors || r.indoors(p.head.x, p.head.z); return Math.sqrt(2 * MOON * (p.flatMode ? (inn ? 0.85 : 1.7) : inn ? 0.62 : 0.9)); } }; }

  // (the controller's put where details_more1.js found room for it, once that's been worked out)
  async make() {
    this.asked = true; const s = this.g.padAt, src = things.one('ps5-pad'); if (!src) return; const G = src.geometry.clone(); G.computeBoundingBox(); const b = G.boundingBox, h = b.max.y - b.min.y, w = b.max.x - b.min.x; G.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -(b.min.z + b.max.z) / 2); G.rotateX(TILT); const m = new THREE.Mesh(G, src.material); m.position.set(s.x, s.y + h / 2, s.z); m.quaternion.setFromEuler(new THREE.Euler(-TILT, s.ry || 0, 0, 'YXZ')); await this.E.ready(m); if (this.gone) return;
    this.pad = new Pad(this.E, { name: "Jimmy's controller", mesh: m, mass: 0.28, at: m.position.toArray(), quat: m.quaternion.clone(), lean: LEAN, handle: { out: w * 0.39, down: w * 0.21, back: w * 0.05, splay: 18 }, word: () => (this.up || !this.pad || !this.pad.flat ? ' ' : 'CHEATS'), go: (ray, hand) => this.go(ray, hand), took: (hd) => this.took(hd), left: () => this.left() });
    const e = this.pad.e, use = e.use; e.use = { get word() { const q = use.word; return q === ' ' ? '' : q; }, go: (ray) => use.go(ray) }; const claim = this.p.claim; this.p.claim = (hd, k) => (!this.gone && this.hot >= 0 && hd !== this.h && !hd.isHand) || !!(claim && claim(hd, k)); if (this.p.flatMode) this.ahead().catch(e => console.warn('extras cheats', e)); }
  go(ray, hand) { if (ray) return false; if (hand) { if (this.hot >= 0) this.hit(LIST[this.hot].id, hand); return true; } this.show(true); return true; }
  took(h) { this.h = h; if (this.pad.flat) this.show(true); else this.sheet(); if (!this.told) { this.told = true; this.E.tell('🎮', "Jimmy's controller!", this.pad.flat ? 'Pick a cheat. Any cheat.' : 'Point at a cheat with your other hand, and pull the trigger.', 3.6); const j = this.g.who && this.g.who('jimmy'); if (j && !j.down && j.rag && j.rag.mesh && this.E.near(j.rag.root.x, j.rag.root.z, 7)) j.say('Oi, is that my controller? ...Go on then.', 2); } }
  left() { this.h = null; this.show(false); if (this.P) { this.P.root.visible = false; this.pt.hide(); } this.hot = -1; }

  // ---------------------------------------------------------------- the card: on the page
  show(on) { if (on === this.up) return; this.up = on; this.hideT = 0; if (on) this.page(); if (this.box) this.box.classList.toggle('on', on); }
  // (it's all made and drawn once the controller's there, a button a picture: the first time you picked it up, a phone stopped for as long as a whole picture takes)
  async ahead() { await picture(); if (this.gone) return; this.page(false); for (let i = 0; i < LIST.length; i++) { await picture(); if (this.gone) return; this.mark(i); } }
  page(now = true) {
    if (!this.box) { const R = this.E.o.hud.root, s = this.css = document.createElement('style'); s.textContent = `#xcheat{position:absolute;left:50%;top:47%;width:min(330px,calc(100% - 28px));box-sizing:border-box;padding:12px 14px 15px;border-radius:22px;background:radial-gradient(120% 140% at 12% 0%,#fffdf6,#fbf1de 55%,#f2dfc0);box-shadow:inset 0 0 0 4px #fbf1de,inset 0 0 0 5.5px #c9973a,0 16px 38px rgba(0,0,0,.5);pointer-events:auto;touch-action:none;opacity:0;visibility:hidden;transform:translate3d(-50%,-44%,0) scale(.9);transition:opacity .18s,transform .3s cubic-bezier(.2,1.5,.4,1),visibility 0s .2s;z-index:9}
#xcheat.on{opacity:1;visibility:visible;transform:translate3d(-50%,-50%,0) scale(1);transition:opacity .15s,transform .35s cubic-bezier(.2,1.5,.4,1),visibility 0s}body.paused #xcheat{visibility:hidden}
#xcheat b{display:block;font:700 29px/1.1 "Mountains of Christmas",Georgia,serif;color:#a8182a;text-align:center;margin:0 34px 8px}#xcheat canvas{display:block;width:100%;height:72px;margin-top:9px;cursor:pointer;touch-action:none;transition:transform .1s}#xcheat canvas:active,#xcheat canvas.hit{transform:scale(.96)}
#xcheat i{position:absolute;right:6px;top:6px;width:44px;height:44px;border-radius:50%;font:900 21px/44px var(--fb);font-style:normal;text-align:center;color:#8a4a2c;cursor:pointer}#btn-eat[data-l="CHEATS"]{--bc:rgba(80,60,200,.92);--glow:#a08aff}#btn-eat[data-l="CHEATS"]::before{content:"🎮"}
@media (min-height:501px) and (max-height:720px){#xcheat{top:40%}}@media (max-height:500px){#xcheat{top:max(111px,calc(env(safe-area-inset-top) + 111px));width:min(620px,calc(100% - 28px));display:grid;grid-template-columns:repeat(3,1fr);gap:0 9px;padding:9px 12px 12px}#xcheat b{grid-column:1/4;font-size:22px;margin-bottom:0}#xcheat canvas{height:auto;margin-top:6px}}`; R.appendChild(s);
      const B = this.box = document.createElement('div'); B.id = 'xcheat'; const t = document.createElement('b'); t.textContent = "Jimmy's cheats"; B.appendChild(t); this.cv = LIST.map((c, i) => { const v = document.createElement('canvas'); v.width = 604; v.height = 144; v.setAttribute('role', 'button'); v.setAttribute('aria-label', c.name); v.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!this.up) return; this.hit(c.id); v.classList.add('hit'); setTimeout(() => v.classList.remove('hit'), 140); }); B.appendChild(v); return v; });
      const x = document.createElement('i'); x.textContent = '✕'; x.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.show(false); }); B.appendChild(x); B.addEventListener('pointerdown', (e) => e.stopPropagation()); R.appendChild(B); this.keys = (e) => { if (!this.up || e.repeat || document.body.classList.contains('paused')) return; const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code); if (i >= 0) this.hit(LIST[i].id); }; addEventListener('keydown', this.keys); }
    if (now) this.marks(); }
  // (only what's changed since it was last drawn)
  mark(i) { const c = LIST[i], v = this.cv[i], on = !!this.C[c.id].on; if (v._on === on) return; v._on = on; const g = v.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 604, 144); g.scale(2, 2); button(g, 302, 72, c, on); }
  marks() { if (this.cv && this.up) LIST.forEach((c, i) => this.mark(i)); if (this.P) this.P.marks(); }

  // ---------------------------------------------------------------- the card: in the headset, over the controller
  sheet() {      // (not card(): extras.js calls that on everything here when Y's menu comes up)
    if (!this.P) { const f = (c, i) => ({ x: 20, y: 74 + i * 84, w: 320, h: 76, it: { name: c.name }, isOn: () => this.C[c.id].on, fn: () => this.hit(c.id, true), paint: (g, W, H, on) => button(g, W, H, c, on) }); this.P = new Panel({ w: 0.36, h: 0.342, buttons: LIST.map(f), draw: (g, W) => { g.fillStyle = V.RED; V.fit(g, "Jimmy's cheats", W / 2, 44, 300, 46, V.TITLE, 700); } }); this.pt = new Pointer(); this.g.scene.add(this.P.root, this.pt.root); this.in = [true, true, true]; }
    this.P.marks(); this.P.root.visible = true; this.pt.hide(); this.hot = -1; }
  inHand(dt) {
    const R = this.P.root, m = this.pad.e.mesh, h = this.p.head, other = this.h.handedness === 'left' ? 'right' : 'left'; _a.set(m.position.x - h.x, 0, m.position.z - h.z).normalize(); R.position.copy(m.position).addScaledVector(_a, 0.05); R.position.y += 0.29; R.lookAt(h); R.updateMatrixWorld(true);
    this.pt.side = other; this.pt.down[this.h.handedness] = true; const q = this.pt.update(this.P.things); if (this.pt.side !== other) { this.pt.root.visible = false; this.hot = -1; } else { this.hot = q.hot; if (q.pressed) q.pressed.fn(); } this.P.point(this.hot, dt);
    // a finger poked at it: it has to come from in front
    if (fingerTip(other, _p)) this.P.things.forEach((t, i) => { _a.copy(_p); t.o.worldToLocal(_a); const over = Math.abs(_a.x) < t.w / 2 && Math.abs(_a.y) < t.h / 2; if (!over || _a.z > 0.03) this.in[i] = false; else if (_a.z < 0.004 && _a.z > -0.05 && !this.in[i]) { this.in[i] = true; const hd = this.p.hands.find(x => x.handedness === other); if (hd && hd.pulse) hd.pulse(0.7, 45); t.fn(); } }); }

  // ---------------------------------------------------------------- the cheats
  hit(id) {
    if (this.E.calm || this.t - (this.last || -9) < 0.25) return; this.last = this.t; const X = this.C[id], c = X.c; if (X.on) { this.tune([79, 72, 67]); this.E.stop(X); this.marks(); return; } this.tune([72, 76, 79, 84, 88]); this.turn(id, true); this.E.run(X, LONG, { icon: c.icon, title: c.name[0] + c.name.slice(1).toLowerCase() + '!', line: c.line, over: c.over, fade: 1.5, secs: 2.8 }); this.E.found('cheats'); this.marks(); if (this.up) this.hideT = 1.1; }
  tune(N) { const b = fxBus(); if (!b || b.ctx.state !== 'running') return; const c = b.ctx, o = c.createGain(); o.gain.value = 0.05; o.connect(b.out); N.forEach((m, i) => { const s = c.createOscillator(), g = c.createGain(), t = c.currentTime + 0.02 + i * 0.065; s.type = 'square'; s.frequency.value = 440 * Math.pow(2, (m - 69) / 12); g.gain.setValueAtTime(1, t); g.gain.setTargetAtTime(0, t + 0.05, 0.02); s.connect(g).connect(o); s.start(t); s.stop(t + 0.2); }); setTimeout(() => o.disconnect(), 900); }
  // on or off. How things fall and bounce changes there and then; heads grow and people leave the floor bit by bit (update)
  turn(id, on) {
    const X = this.C[id]; if (X.on === on) return; X.on = on; const g = this.g, w = g.physics.world;
    if (id === 'moon') { if (on) { this.was = { t: TUNING.gravity, w: w.gravity.y }; TUNING.gravity = -MOON; w.gravity.y = -MOON; if (this.E.o.loose) this.E.o.loose.grav = MOON; this.p.moon = this.moon; } else { TUNING.gravity = this.was.t; w.gravity.y = this.was.w; if (this.E.o.loose) this.E.o.loose.grav = 0; this.p.moon = null; } }
    if (id === 'bounce') { const M = w.defaultContactMaterial; if (on) { this.rest = M.restitution; M.restitution = 0.82; } else { M.restitution = this.rest; for (const it of g.items.items) if (it.feel0) { it.feel = it.feel0; it.feel0 = null; } } }
    if (!on && this.E.calm) { X.k = 0; this.people(0); } if (this.up || (this.P && this.P.root.visible)) this.marks(); }

  // each person's own hooks: their head drawn bigger (before the fine bones of the face and neck are worked out from it: rig.js), and all of them lifted off the floor (feet too)
  hook(c) {
    const r = c.rag, F = r.rig, f = { c, r, F, big: 1, lift: 0, v: 0, y: 0, wait: Math.random() * 0.5 }; this.folk.set(c, f); r.computeFK = function (out) { const o = Object.getPrototypeOf(this).computeFK.call(this, out); if (f.lift > 0) for (const q of o) q.p.y += f.lift; return o; };
    if (F) { const up = F.update; f.up = up; f.own = Object.prototype.hasOwnProperty.call(F, 'update'); f.mine = F.update = function (dt) { if (f.big > 1.001) f.grow(); return up.call(this, dt); }; }
    const hi = r.list.indexOf(r.parts.head), d = r.parts.head.def, n = new THREE.Vector3().subVectors(d.a, d.center), o = new THREE.Vector3(); f.grow = () => { const b = r.bones && r.bones[hi], q = r.parts.head.body.position; if (!b || r.hideHead) return; b.scale.setScalar(f.big); b.position.set(q.x, q.y, q.z).add(o.copy(n).multiplyScalar(1 - f.big).applyQuaternion(b.quaternion)); }; return f; }
  unhook(f) { delete f.r.computeFK; const F = f.F; if (F && F.update === f.mine) { if (f.own) F.update = f.up; else delete F.update; } f.big = 1; f.lift = 0; this.folk.delete(f.c); }
  people(dt) {
    const B = this.C.big.k, M = this.C.moon.k, J = this.C.bounce.k, any = B > 0 || M > 0 || J > 0 || this.C.big.on || this.C.moon.on || this.C.bounce.on; if (!any) { if (this.folk.size) { for (const f of [...this.folk.values()]) this.unhook(f); } return; }
    const h = this.p.head, big = 1 + (BIG - 1) * ease(B), G = this.C.moon.on ? MOON : EARTH;
    for (const c of this.g.cast) { const r = c.rag; if (!r || !r.mesh || !r.bones || !r.list) continue; let f = this.folk.get(c); if (f && f.r !== r) { this.unhook(f); f = null; } if (!f) f = this.hook(c); f.big = big;
      // up, and down again under their own weight. (nobody who's been knocked over, or carried off, or has got their hands on something that's not moving)
      const free = r.mode === 'anim' && !c.down && !r.armLate && !(this.g.carrier && this.g.carrier.who === c); if (f.lift > 0 || f.v > 0) { f.v -= G * dt; f.lift = Math.max(0, f.lift + f.v * dt); if (!free) f.lift = Math.max(0, f.lift - dt * 3); if (!f.lift) { f.v = 0; f.wait = J > 0 ? 0.09 + Math.random() * 0.06 : c.state === 'walk' ? 0.12 : 2.5 + Math.random() * 5; if (c.motion && c.motion.kick) c.motion.kick(J > 0 ? 1.1 : 0.4); if (J > 0 && this.boing <= 0 && Math.hypot(r.root.x - h.x, r.root.z - h.z) < 6) { this.boing = 0.5 + Math.random() * 0.7; this.g.sfx('boing', r.parts.pelvis.body.position, 0.16); } } }
      else if (free && (this.C.bounce.on || this.C.moon.on) && (f.wait -= dt * (c.state === 'walk' && f.wait > 0.2 ? 6 : 1)) <= 0) { const up = (J > 0 ? 0.13 : 0) + (M > 0 ? (c.state === 'walk' ? 0.2 : 0.14) : 0), H = up * (c.seated ? 0.45 : 1) * (0.85 + Math.random() * 0.3) * Math.max(J, M); f.v = Math.sqrt(2 * G * H); f.lift = 1e-4; } } }

  update(dt) {
    if (!this.ok || this.gone) return; this.t += dt; if (!this.pad) { if (!this.asked && this.g.padAt) this.make().catch(e => console.warn('extras cheats', e)); return; } this.pad.update(dt);
    if (this.h && !this.pad.flat && this.P) this.inHand(dt); if (this.hideT > 0 && (this.hideT -= dt) <= 0) this.show(false); if (this.boing > 0) this.boing -= dt;
    let going = false; for (const id in this.C) { const X = this.C[id]; if (X.on && this.E.calm) { this.E.stop(X); X.k = 0; } if (X.on || X.k > 0) { going = true; X.k = clamp(X.k + (X.on ? dt : -dt) / 0.6, 0, 1); } }
    if (going || this.folk.size) this.people(dt);
    // (whatever's thrown about while it's bouncy: a lot springier than it was)
    if (this.C.bounce.on) for (const it of this.g.items.items) if (it.feel && !it.feel0 && !it.resting && !it.heldBy) { it.feel0 = it.feel; it.feel = { ...it.feel, bounce: 0.88, keep: 0.95 }; } }
  reset() { for (const id in this.C) { if (this.C[id].on) this.turn(id, false); this.C[id].k = 0; } this.people(0); if (this.pad) this.pad.home(); this.show(false); this.told = false; this.hot = -1; }
  dispose() { this.reset(); this.gone = true; if (this.pad) this.pad.dispose(); if (this.P) { this.P.dispose(); this.pt.root.removeFromParent(); this.pt.root.traverse(o => { if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); } if (this.keys) removeEventListener('keydown', this.keys); for (const e of [this.box, this.css]) if (e) e.remove(); this.p.moon = null; }
}
