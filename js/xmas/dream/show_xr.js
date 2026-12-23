// THE DREAM IN A HEADSET: the stars and how you're doing on a little strip that floats low in front of you (bright when something's changed, faint the rest of the time) and on your
// left wrist with what the buttons do; red all over when you're hurt, strongest on the side it came from; and the last card, one of the game's own (vrhouse.js).
// Three things drawn at most: the strip, the red all over, the red from the side. They're made of what the cards are made of, so there's nothing new for the headset to build as you're shot at.
import * as THREE from 'three';
import * as V from '../vrcards.js';
import { Panel, sheet, quiet, buzz } from '../vrparts.js';
import { controllerOf } from '../../player.js';

const _e = new THREE.Vector3(), _w = new THREE.Vector3(), _f = new THREE.Vector3(), _q = new THREE.Quaternion(), _d = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), clamp = THREE.MathUtils.clamp;
const W = 0.36, H = 0.079, PX = 1700;
function starAt(g, x, y, r, lit) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * 0.46 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = r * 0.34; g.strokeStyle = 'rgba(30,14,6,0.85)'; g.stroke(); if (lit) { const f = g.createLinearGradient(0, y - r, 0, y + r); f.addColorStop(0, '#ffeaa0'); f.addColorStop(0.5, '#ffc233'); f.addColorStop(1, '#e08a10'); g.fillStyle = f; } else g.fillStyle = 'rgba(255,246,226,0.30)'; g.fill(); }
const heartAt = (g, x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.7, y - s * 0.25, x - s * 0.8, y - s * 1.25, x, y - s * 0.45); g.bezierCurveTo(x + s * 0.8, y - s * 1.25, x + s * 1.7, y - s * 0.25, x, y + s * 0.9); g.closePath(); };
// the stars and the heart (it drains), in a w x h strip
function strip(g, w, h, S) { const r = h * 0.36, gap = (w - h * 1.35) / 5; for (let i = 0; i < 5; i++) starAt(g, gap * (i + 0.5) + 2, h * 0.5, r, i < S.stars); const x = w - h * 0.62, y = h * 0.52, s = h * 0.36; heartAt(g, x, y, s); g.lineWidth = h * 0.12; g.lineJoin = 'round'; g.strokeStyle = 'rgba(30,14,6,0.85)'; g.stroke(); g.fillStyle = 'rgba(255,246,226,0.30)'; g.fill(); g.save(); heartAt(g, x, y, s); g.clip(); const top = y + s - 2 * s * clamp(S.health, 0, 1); g.fillStyle = '#e8283c'; g.fillRect(x - s * 2, top, s * 4, s * 3); g.restore(); }
// a ball round your head seen from inside, wound that way round (so it's the same drawing as a card's): alphas, from the bottom of it to the top
function ball(alphas, order) { const a = new Uint8Array(alphas.length * 4); alphas.forEach((v, i) => a.set([206, 10, 16, Math.round(v * 255)], i * 4)); const t = new THREE.DataTexture(a, 1, alphas.length); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  const g = new THREE.SphereGeometry(0.6, 20, 14); g.scale(-1, 1, 1); const m = quiet(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, fog: false }))); m.renderOrder = order; m.frustumCulled = false; m.visible = false; m.raycast = () => {}; return m; }

export class Worn {
  constructor(show) { this.show_ = show; this.d = show.d; this.card = null; this.made = false; this.key = ''; this.bright = 0; this.k = 0; this.fresh = true; this.tag = null; }
  get ui() { const u = this.d.o.app.ui; return u && u.made ? u : null; }
  // (made a piece at a time, a picture between each: and sent to the chip now, not in the middle of it all)
  async ready() { if (this.made || !this.d.o.xr()) return; const R = this.d.o.renderer, rest = () => new Promise(r => { const s = R.xr.getSession && R.xr.getSession(); if (s) s.requestAnimationFrame(r); setTimeout(r, 60); }), gone = () => this.d.dead || !this.made;
    this.tex = V.paint(W, H, () => {}, PX); this.strip = sheet(this.tex, W, H, { r: 0.004, order: 8100 }); this.strip.visible = false; this.strip.frustumCulled = false; this.d.g.scene.add(this.strip); this.wash = ball([1, 1], 8000); this.side = ball(Array.from({ length: 48 }, (_, i) => { const k = clamp((i / 47 - 0.34) / 0.66, 0, 1); return 0.10 + 0.90 * k * k * (3 - 2 * k); }), 8001); this.d.o.camera.add(this.wash, this.side); this.made = true;
    await rest(); if (gone()) return; this.panel(); await rest(); if (gone()) return; const L = [this.tex, this.wash.material.map, this.side.material.map]; this.card.root.traverse(o => { if (o.material && o.material.map && o !== this.card.glow) L.push(o.material.map); }); for (const t of L) { R.initTexture(t); await rest(); if (gone()) return; } }
  panel() { if (this.card) return; this.card = new Panel({ w: 0.92, h: 0.80, buttons: [{ x: 60, y: 572, w: 800, h: 144, it: { name: "GO BACK TO NAN'S", icon: 'home', color: V.RED }, fn: () => this.show_.wake() }], draw: (g, w) => { V.holly(g, 118, 96, 1.9, -0.4); V.holly(g, w - 118, 96, 1.9, 0.4); moon(g, w / 2, 128, 74); g.fillStyle = V.RED; V.fit(g, 'WHAT A', w / 2, 268, w - 160, 112, V.TITLE, 700); V.fit(g, 'WEIRD DREAM', w / 2, 388, w - 130, 132, V.TITLE, 700); g.fillStyle = '#6d4d3e'; V.fit(g, "That's the last time you have cheese before bed.", w / 2, 498, w - 130, 36, V.TEXT, 500); } }); this.card.stay = true; }

  start() { this.key = ''; this.bright = 4; this.k = 0; this.fresh = true; this.asked = this.made; }
  // the stars on your wrist too, and what the buttons do while there's a gun in your hand
  wrist(S) { const u = this.ui; if (!u) return; const T = this.tag || (this.tag = { key: '', top: (g, w) => { strip(g, w, 26, this.show_.S); return 28; }, keys: null }), G = this.d.guns || {}; u.mine = T; const n = G.have ? G.have.length : 0, h = Math.round(S.health * 10), car = !!(this.d.o.driving && this.d.o.driving.driving); if (T.s === S.stars && T.h === h && T.g === G.holding && T.n === n && T.car === car) return; T.car = car; T.s = S.stars; T.h = h; T.g = G.holding; T.n = n; T.key = `${S.stars} ${h} ${G.holding || ''} ${n} `;
    T.keys = G.holding ? [['Right trigger', 'fire'], ...(n > 1 ? [['Right stick up', 'swap guns']] : []), ['B', 'put it away'], ['Left stick', car ? 'drive' : 'walk'], ...(car ? [['A or X', 'get out']] : []), ['Y', 'menu']] : null; }
  update(dt, S) { if (!this.made) { if (!this.asked) { this.asked = true; this.ready(); } return; }      // (it began on a screen, and the headset's gone on since)
    // red
    const w = this.wash.material, s = this.side.material; w.opacity = S.red; this.wash.visible = S.red > 0.004; s.opacity = Math.min(0.85, S.side * 0.8); this.side.visible = S.side > 0.01; if (this.side.visible) { this.d.o.camera.getWorldQuaternion(_q).invert(); this.side.quaternion.setFromUnitVectors(UP, _d.copy(S.from).applyQuaternion(_q)); }
    // the strip
    const h = Math.round(S.health * 12), key = S.stars * 100 + h; if (key !== this.key) { if (this.key) this.bright = Math.max(this.bright, 3.2); this.key = key; const c = this.tex.image, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.scale(PX / 1000, PX / 1000); strip(g, W * 1000, H * 1000, S); this.tex.needsUpdate = true; } this.wrist(S);
    this.bright -= dt; const m = this.strip, u = this.ui, k = this.d.phase === 'over' || (u && u.open) ? 0 : this.bright > 0 ? 1 : S.lost ? 0.35 : 0.5; this.k += (k - this.k) * Math.min(1, dt * 5); m.material.opacity = this.k; m.visible = this.k > 0.02; if (!m.visible) return;
    // (in a car it's along the top of the windscreen, over the road and over the card that says how to drive; on foot low down, clear of your hands)
    const cam = this.d.o.camera, car = this.d.o.driving && this.d.o.driving.driving; cam.getWorldPosition(_e); cam.getWorldQuaternion(_q); _f.set(0, 0, -1).applyQuaternion(_q); if (Math.hypot(_f.x, _f.z) > 0.25) { _f.y = 0; _f.normalize(); (this.f || (this.f = _f.clone())).copy(_f); } else if (this.f) _f.copy(this.f);
    const D = 1.35; _w.set(_e.x + _f.x * D, _e.y + (car ? 0.305 : -0.465) * D, _e.z + _f.z * D); if (this.fresh || m.position.distanceTo(_w) > 1.2) { this.fresh = false; m.position.copy(_w); } else m.position.lerp(_w, Math.min(1, dt * (car ? 14 : 5))); m.up.copy(UP); m.lookAt(_e); m.scale.setScalar(1 + S.pop * 0.35); }
  jolt(n) { for (const h of ['left', 'right']) { const X = controllerOf(h); if (X) buzz(X, clamp(0.35 + n * 2, 0, 1), 90); } }
  hide() { if (!this.made) return; this.strip.visible = this.wash.visible = this.side.visible = false; const u = this.d.o.app.ui; if (u && this.tag && u.mine === this.tag) u.mine = null; }

  canShow() { return !!(this.ui && this.ui.W); }
  show() { const u = this.ui; this.panel(); if (this.card.root.parent !== u.root) { u.root.add(this.card.root); u.warm(); } if (u.open !== this.card) { u.shut(); u.show(this.card); } }
  shut() { const u = this.d.o.app.ui; if (u && this.card && u.open === this.card) u.shut(); }
  stop() { this.shut(); this.hide(); this.asked = false; if (this.card) this.card.root.removeFromParent(); }
  dispose() { this.stop(); if (!this.made) return; this.made = false; if (this.card) this.card.dispose(); this.card = null; for (const m of [this.strip, this.wash, this.side]) { m.removeFromParent(); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } }
}
// the moon with its nightcap on
function moon(g, x, y, r) { g.save(); g.translate(x, y); g.rotate(-0.12); const f = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); f.addColorStop(0, '#fff6cf'); f.addColorStop(1, '#eec35c'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = '#8a5a1a'; g.lineWidth = r * 0.05; g.lineCap = 'round'; g.stroke();
  g.strokeStyle = '#5a3414'; g.lineWidth = r * 0.075; for (const q of [-1, 1]) { g.beginPath(); g.arc(q * r * 0.36, r * 0.06, r * 0.17, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); } g.beginPath(); g.arc(0, r * 0.38, r * 0.2, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke(); g.fillStyle = 'rgba(232,96,70,0.35)'; for (const q of [-1, 1]) { g.beginPath(); g.arc(q * r * 0.6, r * 0.36, r * 0.15, 0, 7); g.fill(); }
  g.fillStyle = V.RED; g.beginPath(); g.moveTo(-r * 0.92, -r * 0.42); g.quadraticCurveTo(-r * 0.2, -r * 1.75, r * 1.5, -r * 0.62); g.quadraticCurveTo(r * 0.9, -r * 0.86, r * 0.84, -r * 0.5); g.closePath(); g.fill(); g.strokeStyle = '#fffaf0'; g.lineWidth = r * 0.24; g.beginPath(); g.moveTo(-r * 0.92, -r * 0.40); g.quadraticCurveTo(0, -r * 0.82, r * 0.88, -r * 0.44); g.stroke(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(r * 1.52, -r * 0.56, r * 0.19, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#7a5a9a'; for (const [dx, dy, s] of [[1.75, 0.2, 0.42], [2.25, -0.25, 0.56], [2.9, -0.7, 0.72]]) { g.font = `700 ${r * s}px ${V.TITLE}`; g.textAlign = 'center'; g.fillText('z', x + dx * r, y + dy * r); } }
