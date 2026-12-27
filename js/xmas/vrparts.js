// WHAT THE HEADSET'S MENUS ARE MADE OF (vrmenu.js and vrhouse.js put them together): the lettering and pictures, the pointer
// (a gold beam from your finger), flat cards with buttons on, and the little pictures that show how to play.
import * as THREE from 'three';
import * as V from './vrcards.js';
import { FAMILY, FAMILY_IDS } from './family.js';
import { controllerOf, fingerTip } from '../player.js';

// ---------------- the lettering and the pictures: fetched once, on a headset only ----------------
export const IMG = {}; let artP = null;
const getImg = (k, u) => new Promise(r => { const i = new Image(); i.onload = () => { IMG[k] = i; (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(r); }; i.onerror = () => r(); i.src = u; });
export function art() {
  return artP || (artP = (async () => {
    getImg('bits', './assets/menu/bits.webp').then(() => V.bits(IMG.bits));      // (the fir, the holly and the wood: nobody waits for it)
    V.fetchReal();      // (nor for the real cards: they take over from the painted ones when they've come)
    const face = async (n, f, w) => { try { const F = new FontFace(n, `url(./assets/fonts/${f}.woff2)`, { weight: w }); await F.load(); document.fonts.add(F); } catch (e) { console.warn('lettering', e); } };
    await Promise.all([face('Mountains of Christmas', 'mountains', '700'), face('Fredoka', 'fredoka500', '500'), face('Fredoka', 'fredoka600', '600'),
      ...FAMILY_IDS.map(id => getImg(id, `./assets/faces/${id}.png`)), ...['sandybay', 'tewkes', 'hangry', 'fling', 'roam'].map(k => getImg(k, `./assets/menu/${k}.jpg`))]);
  })());
}
// a picture that's only wanted now and then (a mince pie on a sign): fetched when it's asked for, then `then` is told
const asked = new Map();
export function picture(k, url, then) { if (IMG[k] || asked.get(k) === 'none') return IMG[k] || null; if (!asked.has(k)) asked.set(k, getImg(k, url).then(() => { if (!IMG[k]) asked.set(k, 'none'); })); const p = asked.get(k); if (then && p.then) p.then(then); return null; }

export const nameOf = (id) => (id === 'joan' ? 'Nan' : id === 'teddy' ? 'Teddy' : (FAMILY[id] || {}).name || id);
// (the headset's cards are printed: no little coloured pictures in the middle of the writing)
export const plain = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F1E6}-\u{1F1FF}]/gu, '').replace(/\s+/g, ' ').trim();

// ---------------- flat cards, for inside a house ----------------
// (their own light, so they read the same in a dark room or a bright garden; drawn over whatever's behind, so a wall or somebody
//  walking past never covers a button)
export function sheet(tex, w, h, { r = 0.012, order = 9000, over = true, clear = true } = {}) {
  const g = new THREE.ShapeGeometry(V.roundRectShape(w, h, r), 6), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, transparent: clear, depthTest: !over, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = order; quiet(m); return m;
}
export const quiet = (o) => { o.userData.live = true; o.castShadow = o.receiveShadow = false; o.matrixAutoUpdate = true; return o; };
// gold, round whatever's pointed at: as thick all the way round, whatever shape it is (the corners are kept, the sides stretched)
let GL = null;
export function glow(order = 9001, over = true) {
  if (!GL) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (const [b, l, a] of [[15, 26, 0.9], [5, 12, 1]]) { g.filter = `blur(${b}px)`; g.strokeStyle = `rgba(255,186,48,${a * 0.85})`; g.lineWidth = l; g.strokeRect(40, 40, 176, 176); } GL = new THREE.CanvasTexture(c); GL.colorSpace = THREE.SRGBColorSpace; }
  const G = new THREE.PlaneGeometry(1, 1, 3, 3), uv = G.attributes.uv, U = [0, 0.35, 0.65, 1]; for (let i = 0; i < 16; i++) uv.setXY(i, U[i & 3], 1 - U[i >> 2]);
  const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ map: GL, transparent: true, depthTest: !over, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = order; m.visible = false; m.frustumCulled = false; return quiet(m);
}
// (round a w x h card. e: how far it shines past the edge)
export function fitGlow(m, w, h, z = 0.002, e = 0.032) { const k = w + ' ' + h + ' ' + e; m.position.set(0, 0, z); if (m.userData.k === k) return; m.userData.k = k; const p = m.geometry.attributes.position, c = e * 2.24, X = [-w / 2 - e, -w / 2 - e + c, w / 2 + e - c, w / 2 + e], Y = [h / 2 + e, h / 2 + e - c, -h / 2 - e + c, -h / 2 - e]; for (let i = 0; i < 16; i++) p.setXYZ(i, X[i & 3], Y[i >> 2], 0); p.needsUpdate = true; }

// A CARD WITH BUTTONS ON. draw(g, W, H): what's printed on the card itself (in millimetres). buttons: [{ x, y, w, h (mm from its top
// left), it: { name, icon, color, sub }, fn, isOn?, paint?(g, W, H, on) }]: with isOn it's one of a few to choose from, and shows whether it's the one
export class Panel {
  // hangs: a real card in the hallway (thick, gilt, lit like the rest), not a flat one drawn over a house
  // slow: its buttons aren't painted till fill(rest) is called, one at a time with a rest before each
  constructor({ w, h, draw, buttons, order = 9000, px = V.PX, hangs = false, slow = false }) {
    this.root = new THREE.Group(); this.w = w; this.h = h; this.draw = draw; this.px = px; this.order = order; this.root.visible = false; this.hot = -1; this.hangs = hangs;
    this.tex = (hangs ? V.print : V.paint)(w, h, (g, W, H) => this.print(g, W, H), px); this.card = hangs ? V.cardMesh(this.tex, w, h, { shape: V.roundRectShape(w, h, 0.012) }) : sheet(this.tex, w, h, { order }); if (hangs) this.card.position.z = -0.0034; this.root.add(this.card);
    this.glow = glow(order + 1); this.root.add(this.glow);
    this.todo = slow ? buttons.slice() : []; this.things = slow ? [] : buttons.map((b) => this.button(b)); this.root.traverse(quiet); this.marks();
  }
  async fill(rest) { while (this.todo.length) { await rest(); this.things.push(this.button(this.todo.shift())); } this.root.traverse(quiet); this.marks(); return this; }
  button(b) { const w = this.w, h = this.h, px = this.px, order = this.order, bw = b.w / 1000, bh = b.h / 1000, o = new THREE.Group(); o.position.set((b.x + b.w / 2) / 1000 - w / 2, h / 2 - (b.y + b.h / 2) / 1000, 0.004);
      const face = (on) => { const m = sheet(V.paint(bw, bh, (g, W, H) => (b.paint ? b.paint(g, W, H, on) : b.isOn ? choice(g, W, H, b.it, on) : V.BOX.button(g, 0, 0, W, H, b.it, false)), px), bw, bh, { order: order + 2, r: Math.min(bh * 0.22, 0.012) }); o.add(m); return m; };
      const no = face(false), yes = b.isOn ? face(true) : null; this.root.add(o); return { o, w: bw, h: bh, fn: b.fn, isOn: b.isOn, no, yes, pop: 0 };
  }
  // (one that isn't kept for good: its pictures and shapes let go of. The gold glow's picture is everybody's)
  dispose() { this.root.removeFromParent(); this.root.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { if (m.shared) continue; if (m.map && m.map !== GL) m.map.dispose(); m.dispose(); } }); this.things = []; }
  print(g, W, H) { V.paper(g, W, H, { r: 12, inset: 10 }); this.draw(g, W, H); }
  repaint() { if (this.hangs) return V.solid(() => this.again()); this.again(); }
  again() { const c = this.tex.image, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.scale(this.px / 1000, this.px / 1000); this.print(g, this.w * 1000, this.h * 1000); this.tex.needsUpdate = true; }
  marks() { for (const t of this.things) if (t.isOn) { const y = !!t.isOn(); t.yes.visible = y; t.no.visible = !y; } }
  point(i, dt) { this.hot = i; this.things.forEach((t, k) => { t.pop += ((k === i ? 1 : 0) - t.pop) * Math.min(1, dt * 16); t.o.scale.setScalar(1 + t.pop * 0.03); });
    const t = this.things[i]; this.glow.visible = !!t; if (t) { fitGlow(this.glow, t.w, t.h, 0.003); this.glow.position.x = t.o.position.x; this.glow.position.y = t.o.position.y; } }
}
// one of a few to choose from: green with a tick in the corner if it's the one
function choice(g, W, H, it, on) {
  V.rr(g, 1.5, 1.5, W - 3, H - 3, Math.min(H * 0.22, 12)); g.fillStyle = on ? '#1f6a4a' : '#f3e6cd'; g.fill(); V.foil(g, () => V.rr(g, 3.5, 3.5, W - 7, H - 7, Math.min(H * 0.2, 10)), W, H, on ? 2.2 : 1.2);
  g.fillStyle = on ? '#fff6e2' : V.INK; V.fit(g, it.name, W / 2, H * 0.55, W - 34, H * 0.44, V.TEXT, 600);
  if (on) { g.strokeStyle = '#ffd86a'; g.lineWidth = H * 0.06; g.lineCap = g.lineJoin = 'round'; const x = W - H * 0.36, y = H * 0.22; g.beginPath(); g.moveTo(x, y); g.lineTo(x + H * 0.07, y + H * 0.08); g.lineTo(x + H * 0.21, y - H * 0.10); g.stroke(); }
}

// ---------------- the pointer ----------------
// A beam from the pointing hand's fingertip to whatever the controller's pointed at, and a dot of light where it lands. Either hand:
// whichever pulled its trigger last (the right to begin with). things: [{ o, w, h, fn }], o facing you, its middle at 0, 0
const _m = new THREE.Matrix4(), _o = new THREE.Vector3(), _d = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
export const POSE = { rest: { thumb: 0.32, index: 0.28, middle: 0.38, ring: 0.42, pinky: 0.45 }, point: { thumb: 0.62, index: 0.03, middle: 0.86, ring: 0.9, pinky: 0.92 } };
export const buzz = (X, k = 0.5, ms = 40) => { try { const a = X.data.gamepad.hapticActuators[0]; a && a.pulse(k, ms); } catch (e) {} };
export class Pointer {
  constructor() {
    const R = this.root = new THREE.Group(); R.name = 'pointer';
    const line = V.paint(0.01, 0.2, (q, W, H) => { const f = q.createLinearGradient(0, H, 0, 0); f.addColorStop(0, 'rgba(255,255,255,0.05)'); f.addColorStop(0.12, 'rgba(255,255,255,0.95)'); f.addColorStop(1, 'rgba(255,255,255,0.35)'); q.clearRect(0, 0, W, H); q.fillStyle = f; q.fillRect(0, 0, W, H); }, 1000);
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0030, 1, 10, 1, true), new THREE.MeshBasicMaterial({ map: line, color: 0xffd98a, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false, side: THREE.DoubleSide })); this.beam.renderOrder = 9010;
    const dot = V.paint(0.1, 0.1, (q, W) => { q.clearRect(0, 0, W, W); const r = q.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.20, 'rgba(255,240,200,1)'); r.addColorStop(0.28, 'rgba(255,190,70,0.85)'); r.addColorStop(0.55, 'rgba(255,170,50,0.28)'); r.addColorStop(1, 'rgba(255,170,50,0)'); q.fillStyle = r; q.fillRect(0, 0, W, W); }, 1280);
    this.dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, fog: false })); this.dot.renderOrder = 9011;
    R.add(this.beam, this.dot); R.traverse(o => { quiet(o); o.frustumCulled = false; }); R.visible = false; this.side = 'right'; this.k = 1; this.down = { left: true, right: true }; this.poses = {}; this.was = null; this.at = new THREE.Vector3();
  }
  hide() { this.root.visible = false; this.was = null; this.down.left = this.down.right = true; this.poses = {}; }      // (a trigger that's already pulled when it comes back doesn't count)
  // what's that hand pointing at? (in: where it lands)
  ray(X, things, out) {
    let best = -1, bd = 99; for (let i = 0; i < things.length; i++) { const t = things[i]; if (t.off || !t.o.visible) continue; _m.copy(t.o.matrixWorld).invert(); _o.setFromMatrixPosition(X.ctrl.matrixWorld).applyMatrix4(_m); _d.set(0, 0, -1).transformDirection(X.ctrl.matrixWorld); _b.setFromMatrixPosition(X.ctrl.matrixWorld).add(_d).applyMatrix4(_m); _d.subVectors(_b, _o);
      if (Math.abs(_d.z) < 1e-4) continue; const k = -_o.z / _d.z; if (k < 0.02 || k > 6) continue; const x = _o.x + _d.x * k, y = _o.y + _d.y * k, slack = (i === this.last ? 0.022 : 0.010) * Math.max(1, k * 0.9),      // (a bit to spare round each: nobody's hand is that steady, and it matters more the further off it is)
      over = Math.max(Math.abs(x) - t.w / 2, Math.abs(y) - t.h / 2, 0), s = k + over * 6 - (i === this.last ? 0.04 : 0); if (over > slack || s > bd) continue; bd = s; best = i; out.set(THREE.MathUtils.clamp(x, -t.w / 2, t.w / 2), THREE.MathUtils.clamp(y, -t.h / 2, t.h / 2), 0.004).applyMatrix4(t.o.matrixWorld); }
    return best;
  }
  // each picture: which one's pointed at (-1: none), and it's pressed if a trigger's just been pulled
  update(things) {
    const X = { left: controllerOf('left'), right: controllerOf('right') }; let pressed = false;
    for (const s of ['left', 'right']) { const c = X[s], gp = c && !c.data.hand && c.data.gamepad; if (!gp) { X[s] = null; this.down[s] = true; continue; } const b = gp.buttons, dn = !!((b[0] && b[0].pressed) || (b[4] && b[4].pressed)); if (dn && !this.down[s]) { this.side = s; pressed = true; } this.down[s] = dn; }
    if (!X[this.side]) this.side = this.side === 'right' ? 'left' : 'right'; const me = X[this.side]; this.poses = me ? { [this.side]: POSE.point, [this.side === 'right' ? 'left' : 'right']: POSE.rest } : {};
    if (!me || !me.grip.visible) { this.root.visible = false; this.last = -1; return { hot: -1, pressed: null }; }
    const i = this.ray(me, things, this.at), from = fingerTip(this.side, _a) || _a.setFromMatrixPosition(me.ctrl.matrixWorld), to = i >= 0 ? _c.copy(this.at) : _c.setFromMatrixPosition(me.ctrl.matrixWorld).add(_d.set(0, 0, -1).transformDirection(me.ctrl.matrixWorld).multiplyScalar(this.reach || 1.3));
    _b.subVectors(to, from); const L = _b.length(), S = this.k; this.root.visible = L > 0.01 * S; if (L > 0.01 * S) { this.beam.position.copy(from).addScaledVector(_b, 0.5); this.beam.quaternion.setFromUnitVectors(UP, _b.multiplyScalar(1 / L)); this.beam.scale.set(S, L, S); this.beam.material.opacity = i >= 0 ? 1 : 0.55; }
    this.dot.visible = i >= 0; if (i >= 0) { this.dot.position.copy(this.at); this.dot.scale.setScalar(THREE.MathUtils.clamp(0.036 * L, 0.024 * S, 0.07 * S)); }
    const now = i >= 0 ? things[i] : null; if (now && now !== this.was) buzz(me, 0.25, 18); this.was = now; this.last = i;
    if (pressed && now) buzz(me, 0.7, 45); return { hot: i, pressed: pressed && now ? now : null };
  }
}

// ---------------- how to play, in pictures ----------------
// one controller, seen from above. side: which hand's; lit: 'stick' | 'grip' | 'y' | 'trigger'
export function pad(g, x, y, s, side, lit) {
  const f = side === 'left' ? 1 : -1; g.save(); g.translate(x, y); g.scale(s * f, s); const on = (k) => lit === k, hot = '#f2a71b';
  const body = (path, c1, c2) => { const q = g.createLinearGradient(-60, -60, 60, 120); q.addColorStop(0, c1); q.addColorStop(1, c2); g.fillStyle = q; path(); g.fill(); g.strokeStyle = 'rgba(70,50,40,0.45)'; g.lineWidth = 1.6; g.stroke(); };
  const halo = (path) => { g.save(); g.shadowColor = 'rgba(255,170,20,1)'; g.shadowBlur = 40; g.fillStyle = hot; path(); g.fill(); g.fill(); g.restore(); g.strokeStyle = '#8f5a0c'; g.lineWidth = 2; path(); g.stroke(); };
  // the trigger peeping out in front, the handle, and the grip button on its side
  const trig = () => { g.beginPath(); g.ellipse(6, -50, 26, 20, 0, 0, 7); }; if (on('trigger')) halo(trig); else body(trig, '#7d7a78', '#4a4746');
  body(() => { g.beginPath(); g.moveTo(-34, 26); g.bezierCurveTo(-40, 74, -34, 118, -18, 138); g.bezierCurveTo(-4, 150, 22, 146, 28, 130); g.bezierCurveTo(38, 100, 42, 62, 40, 24); g.closePath(); }, '#ffffff', '#cfcac6');
  const grip = () => { g.beginPath(); g.roundRect(30, 46, 21, 50, 9); }; if (on('grip')) halo(grip); else body(grip, '#8a8684', '#55514f');
  body(() => { g.beginPath(); g.ellipse(0, 0, 58, 50, 0, 0, 7); }, '#ffffff', '#d9d4d0');
  // stick, and the two buttons
  const st = () => { g.beginPath(); g.arc(-18, 2, 19, 0, 7); }; if (on('stick')) halo(st); else body(st, '#6a6664', '#3a3736'); g.fillStyle = on('stick') ? '#ffd57a' : '#8a8583'; g.beginPath(); g.arc(-18, 2, 11, 0, 7); g.fill();
  const bt = (bx, by, k, name) => { const p = () => { g.beginPath(); g.arc(bx, by, 11, 0, 7); }; if (on(k)) halo(p); else body(p, '#5a5654', '#3a3736'); g.save(); g.translate(bx, by); g.scale(f, 1); g.fillStyle = on(k) ? '#4a2a06' : '#e8e2de'; g.font = `600 13px ${V.TEXT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 0, 1); g.restore(); };
  bt(26, 12, 'x', side === 'left' ? 'X' : 'A'); bt(20, -17, 'y', side === 'left' ? 'Y' : 'B'); g.restore();
}
export function arrows(g, x, y, r, list, c = V.RED, k = 1.6) { g.fillStyle = c; r /= k * 0.8; for (const a of list) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k * 0.8, k * 0.8); g.beginPath(); g.moveTo(0, -r - 22); g.lineTo(17, -r); g.lineTo(7, -r); g.lineTo(7, -r + 13); g.lineTo(-7, -r + 13); g.lineTo(-7, -r); g.lineTo(-17, -r); g.closePath(); g.fill(); g.restore(); } }
function pie(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#b9742e'; g.beginPath(); g.moveTo(-36, 0); g.lineTo(-26, 26); g.lineTo(26, 26); g.lineTo(36, 0); g.closePath(); g.fill(); g.strokeStyle = 'rgba(90,50,16,0.5)'; g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 13, 3); g.lineTo(i * 10, 25); g.stroke(); }
  const f = g.createLinearGradient(0, -16, 0, 8); f.addColorStop(0, '#f6d398'); f.addColorStop(1, '#d99a4c'); g.fillStyle = f; g.beginPath(); g.ellipse(0, -2, 39, 13, 0, 0, 7); g.fill(); g.strokeStyle = '#b9742e'; g.stroke(); g.fillStyle = '#c98a3c'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - 1.57, q = i % 2 ? 7 : 16; g.lineTo(Math.cos(a) * q, -3 + Math.sin(a) * q * 0.42); } g.closePath(); g.fill(); g.restore(); }
function head(g, x, y, r, img, col) { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); g.clip(); if (img) g.drawImage(img, x - r, y - r * 0.92, r * 2, r * 2); g.restore(); V.foil(g, () => { g.beginPath(); g.arc(x, y, r, 0, 7); }, r * 2, r * 2, 3); }
export const HOWTO = [
  { t: 'Walk', s: 'Push the left stick the way you want to go', draw: (g, x, y, k) => { pad(g, x, y, k, 'left', 'stick'); arrows(g, x, y + 2 * k, 78 * k, [0, Math.PI, -Math.PI / 2, Math.PI / 2], V.RED, k); }, did: (l) => Math.hypot(l.axes[2] || 0, l.axes[3] || 0) > 0.6 },
  { t: 'Turn', s: 'Flick the right stick, or just turn yourself round', draw: (g, x, y, k) => { pad(g, x, y, k, 'right', 'stick'); arrows(g, x, y + 2 * k, 78 * k, [-Math.PI / 2, Math.PI / 2], V.RED, k); }, did: (l, r) => Math.abs(r.axes[2] || 0) > 0.6 },
  { t: 'Pick things up', s: 'Reach out and squeeze the side button. Let go to throw', draw: (g, x, y, k) => { pad(g, x - 46 * k, y, k, 'right', 'grip'); pie(g, x + 84 * k, y + 40 * k, k * 1.25); arrows(g, x + 26 * k, y + 40 * k, 0, [Math.PI / 2]); }, did: (l, r) => [l, r].some(p => p.buttons[1] && p.buttons[1].value > 0.6) },
  { t: 'Feed Nan', s: "Hold food to Nan's mouth, or to yours to eat it", draw: (g, x, y, k) => { head(g, x + 66 * k, y + 20 * k, 76 * k, IMG.joan, '#f6c453'); pie(g, x - 92 * k, y + 36 * k, k * 1.35); arrows(g, x - 30 * k, y + 34 * k, 0, [Math.PI / 2]); }, did: null },
  { t: 'Stuck?', s: 'Press Y on the left one for the menu', draw: (g, x, y, k) => { pad(g, x, y, k, 'left', 'y'); arrows(g, x + 20 * k, y - 17 * k, 30 * k, [Math.PI / 2.6]); }, did: (l) => !!(l.buttons[5] && l.buttons[5].pressed) },
];
// one of them on a card. small: beside the lights while a house is got ready
export function howCard(g, W, H, i, { done = false, dots = true } = {}) {
  const S = HOWTO[i]; V.paper(g, W, H, { r: 12, inset: 9 }); g.fillStyle = V.RED; V.fit(g, S.t, W / 2, H * 0.115, W - 120, H * 0.15, V.TITLE, 700); S.draw(g, W / 2, H * 0.405, H / 412);
  g.fillStyle = V.INK; const sz = H * 0.066; g.font = `600 ${sz}px ${V.TEXT}`; if (g.measureText(S.s).width > W - 90) { const m = S.s.indexOf('. ') > 0 ? S.s.indexOf('. ') + 1 : [...S.s].reduce((b, c, i) => (c === ' ' && Math.abs(i - S.s.length / 2) < Math.abs(b - S.s.length / 2) ? i : b), 0); V.fit(g, S.s.slice(0, m), W / 2, H * 0.805, W - 90, sz, V.TEXT, 600); V.fit(g, S.s.slice(m + 1), W / 2, H * 0.885, W - 90, sz, V.TEXT, 600); } else V.fit(g, S.s, W / 2, H * 0.845, W - 90, sz, V.TEXT, 600);
  if (dots) HOWTO.forEach((_, k) => { g.beginPath(); g.arc(W / 2 + (k - 2) * H * 0.05, H * 0.955, H * 0.0125, 0, 7); g.fillStyle = k === i ? V.RED : 'rgba(120,80,40,0.3)'; g.fill(); });
  if (done) { const r = H * 0.085, x = W - r * 1.9, y = r * 1.9; g.fillStyle = '#1f6a4a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#fff6e2'; g.lineWidth = r * 0.24; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - r * 0.42, y + r * 0.04); g.lineTo(x - r * 0.1, y + r * 0.36); g.lineTo(x + r * 0.46, y - r * 0.32); g.stroke(); }
}

// ---------------- comfort: how you walk, turn and sit, and the music ----------------
// (the same card in the hallway and in a house. A: { comfort, music(on?), done(), height() })
export function comfortPanel(A, order = 9000, hangs = false, slow = false) {
  const C = A.comfort, W = 860, rows = [
    ['Moving', [['Walk', () => !C.hop, () => C.setHop(false)], ['Hop', () => C.hop, () => C.setHop(true)]]],
    ['Speed', [['Gentle', () => C.feel === 'gentle', () => C.setFeel('gentle')], ['Middle', () => C.feel === 'middle', () => C.setFeel('middle')], ['Quick', () => C.feel === 'quick', () => C.setFeel('quick')]]],
    ['Turning', [['Small', () => C.turn === 30, () => C.setTurn(30)], ['Big', () => C.turn === 45, () => C.setTurn(45)]]],
    ['Backflips turn your view', [['On', () => C.flip !== false, () => C.setFlip(true)], ['Off', () => C.flip === false, () => C.setFlip(false)]]],
    ["You're", [['Standing', () => !C.sat, () => { C.sit = false; A.height(); }], ['Sitting', () => C.sat, () => { C.sit = true; A.height(); }]]],
    ['Carols', [['On', () => A.music(), () => A.music(true)], ['Off', () => !A.music(), () => A.music(false)]]]];
  const y0 = 176, rh = 134, bh = 112, x0 = 256, x1 = W - 44, bs = []; let P = null;
  rows.forEach(([, list], r) => { const n = list.length, bw = (x1 - x0 - (n - 1) * 14) / n; list.forEach(([name, isOn, fn], i) => bs.push({ x: x0 + i * (bw + 14), y: y0 + r * rh, w: bw, h: bh, it: { name }, isOn, fn: () => { fn(); P.marks(); } })); });
  const H = y0 + rows.length * rh + 150; bs.push({ x: 44, y: H - 154, w: W - 88, h: 112, it: { name: 'Done', icon: 'back', color: V.RED }, fn: () => A.done() });
  P = new Panel({ w: W / 1000, h: H / 1000, order, hangs, slow, buttons: bs, draw: (g) => { V.holly(g, 150, 98, 1.9, -0.4); V.holly(g, W - 150, 98, 1.9, 0.4); g.fillStyle = V.RED; V.fit(g, 'Comfort', W / 2, 92, 420, 104, V.TITLE, 700); g.fillStyle = V.INK; rows.forEach(([t], r) => { const y = y0 + r * rh + bh / 2 + 3, i = t.length > 12 ? t.indexOf(' ') : -1; if (i < 0) V.fit(g, t, 48, y, x0 - 66, 46, V.TEXT, 600, 'left'); else { V.fit(g, t.slice(0, i), 48, y - 21, x0 - 66, 38, V.TEXT, 600, 'left'); V.fit(g, t.slice(i + 1), 48, y + 22, x0 - 66, 38, V.TEXT, 600, 'left'); } }); } });
  return P;
}
export { V };
