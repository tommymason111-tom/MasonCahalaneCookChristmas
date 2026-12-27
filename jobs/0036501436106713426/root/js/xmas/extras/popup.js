// THE POP-UP: how a surprise says what it is (extras.js: E.tell and E.run). A real card, one for everybody: a big picture, its name, a line under it. When it's had its time the
// card goes, and if the thing's still going on only its picture's left, small and out of the way, with a gold ring round it running down (one for each thing that's on).
//   on a screen       it's on the page, under whatever else is written along the top; the little ones go under the pause button
//   in the headset    it goes where you go (vrhouse.js late), low in front, where the other words come; the little ones to the left of them. Kept still: it fades, it doesn't fly about
// The picture's an emoji, or your own: an image, a canvas, or a drawing (g, S) => {} in a square S across
import * as THREE from 'three';
import * as V from '../vrcards.js';
import { sheet, quiet, plain } from '../vrparts.js';
import { mine } from '../hud.js';
import { sfx } from '../../audio.js';

// (the cards' own lettering: the headset has it already, a screen fetches it the first time)
let LT = null; const letters = () => LT || (LT = Promise.all([['Mountains of Christmas', 'mountains', '700'], ['Fredoka', 'fredoka500', '500'], ['Fredoka', 'fredoka600', '600']].map(async ([n, f, w]) => { if ([...document.fonts].some(q => q.family.replace(/["']/g, '') === n && q.weight === w)) return; const F = new FontFace(n, `url(./assets/fonts/${f}.woff2)`, { weight: w }); document.fonts.add(F); await F.load(); })).catch(() => {}));

const CARD = { w: 0.66, h: 0.2, px: 1200, pic: 0.156 }, DIAL = 0.086, REST = -0.375, MANY = 3, LONG = 600, ease = (k) => k * k * (3 - 2 * k), clamp = THREE.MathUtils.clamp;      // (metres, dots to the metre; LONG: seconds. Anything longer has no clock)
// the picture, in a round of night sky with a lamp behind it
const FL = [[-0.62, -0.42, 0.11], [0.60, -0.50, 0.09], [0.74, 0.16, 0.12], [-0.72, 0.30, 0.10], [-0.30, -0.78, 0.08], [0.28, 0.80, 0.09]];
export function round(g, S, icon, small = false) {
  const r = S / 2; g.save(); g.clearRect(0, 0, S, S); g.translate(r, r); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); const f = g.createRadialGradient(0, 0, r * 0.05, 0, 0, r); f.addColorStop(0, '#fff3cf'); f.addColorStop(0.42, '#f0b95c'); f.addColorStop(0.8, '#b3263a'); f.addColorStop(1, '#7d1226'); g.fillStyle = f; g.fillRect(-r, -r, S, S);
  if (!small) for (const [x, y, q] of FL) V.flake(g, x * r, y * r, q * r, 'rgba(255,255,255,0.75)');
  if (typeof icon === 'function') { g.translate(-r, -r); icon(g, S); } else if (icon && icon.width) { const k = S * (small ? 0.92 : 0.8) / Math.max(icon.width, icon.height); g.drawImage(icon, -icon.width * k / 2, -icon.height * k / 2, icon.width * k, icon.height * k); }
  else { g.font = `${Math.round(S * (small ? 0.66 : 0.58))}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#3b1a16'; const m = g.measureText(icon || '✨'), w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; g.shadowColor = 'rgba(70,20,10,0.45)'; g.shadowBlur = S * 0.03; g.shadowOffsetY = S * 0.012; g.fillText(icon || '✨', m.actualBoundingBoxLeft - w / 2, m.actualBoundingBoxAscent - h / 2); }
  g.restore();
}
const CSS = `#xpop{position:absolute;left:50%;top:max(74px,calc(env(safe-area-inset-top) + 58px));width:max-content;min-width:min(300px,calc(100% - 24px));max-width:min(470px,calc(100% - 24px - env(safe-area-inset-left) - env(safe-area-inset-right)));box-sizing:border-box;display:flex;align-items:center;gap:14px;padding:12px 20px 12px 12px;border-radius:20px;color:#3b1a16;
 background:radial-gradient(120% 140% at 12% 0%,#fffdf6,#fbf1de 55%,#f2dfc0);box-shadow:inset 0 0 0 4px #fbf1de,inset 0 0 0 5.5px #c9973a,0 16px 38px rgba(0,0,0,.5),0 0 26px rgba(255,205,110,.35);opacity:0;visibility:hidden;transform:translate3d(-50%,-26px,0) scale(.86);transition:opacity .22s,transform .5s cubic-bezier(.2,1.6,.4,1),visibility 0s .3s;z-index:8}
#xpop.on{opacity:1;visibility:visible;transform:translate3d(-50%,0,0) scale(1);transition:opacity .16s,transform .5s cubic-bezier(.2,1.6,.4,1),visibility 0s}
.xd{--k:1;position:relative;flex:none;width:92px;height:92px;border-radius:50%;background:conic-gradient(#ffd76e calc(var(--k)*360deg),rgba(70,28,14,.30) 0);box-shadow:0 3px 9px rgba(60,20,10,.45),inset 0 0 0 1px rgba(110,64,10,.55)}
.xd canvas{position:absolute;inset:7px;width:calc(100% - 14px);height:calc(100% - 14px);border-radius:50%;box-shadow:0 0 0 1px rgba(110,64,10,.55)}
#xpop .xd{animation:xpk 1.5s ease-in-out .35s 2}@keyframes xpk{50%{transform:scale(1.07) rotate(-3deg)}}
#xpop b{display:block;font:700 30px/1.02 "Mountains of Christmas",Georgia,serif;color:#a8182a;text-wrap:balance}#xpop span{display:block;margin-top:5px;font:500 16px/1.25 Fredoka,var(--fh);color:#5a3a2c;text-wrap:balance}#xpop span:empty{display:none}
#xds{position:absolute;right:max(10px,env(safe-area-inset-right));top:calc(max(10px,env(safe-area-inset-top)) + 58px);display:flex;flex-direction:column;gap:8px;z-index:7;transition:opacity .25s}
#xds .xd{width:56px;height:56px;animation:xdi .45s cubic-bezier(.2,1.6,.4,1)}#xds .xd canvas{inset:5px;width:calc(100% - 10px);height:calc(100% - 10px)}#xds .xd.end{animation:xde .7s ease-in-out infinite}@keyframes xdi{from{transform:scale(0)}}@keyframes xde{50%{transform:scale(1.14);box-shadow:0 0 16px 3px rgba(255,200,90,.9)}}
@media (max-width:700px){#hud:has(#xpop.on) #xds{opacity:0}}
@media (max-width:480px){#xpop{gap:12px;padding:10px 16px 10px 10px}#xpop .xd{width:78px;height:78px}#xpop b{font-size:26px}#xpop span{font-size:15px}}
@media (max-height:500px){#xpop{padding:7px 16px 7px 8px}#xpop .xd{width:62px;height:62px}#xpop b{font-size:23px}#xpop span{font-size:14px;margin-top:2px}#xds{flex-direction:row-reverse;right:calc(max(12px,env(safe-area-inset-right)) + 58px);top:max(10px,env(safe-area-inset-top))}#xds .xd{width:46px;height:46px}}
@media (max-height:500px) and (max-width:760px){body:not(.ui-drive):not(.ui-fling) #xpop{left:calc(50% - 30px)}}`;      // (the last one: a small phone on its side has SIT just to the right of it)
const el = (tag, cls, up) => { const e = document.createElement(tag); if (cls) e.className = cls; if (up) up.appendChild(e); return e; };

const vert = 'varying vec2 vP; void main() { vP = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
// (the picture inside, and round it a gold ring that runs down, clockwise from the top)
const frag = `uniform sampler2D map; uniform float uK; uniform float uA; varying vec2 vP;
void main() { float r = length(vP), e = fwidth(r) * 1.2; float a = fract(atan(vP.x, vP.y) / 6.2831853 + 1.0), on = smoothstep(uK + 0.004, uK - 0.004, a), rim = smoothstep(0.84 - e, 0.84, r), edge = max(smoothstep(0.045, 0.0, abs(r - 0.86)), smoothstep(0.05, 0.0, abs(r - 0.985)));
  vec4 t = texture2D(map, vP / 0.85 * 0.5 + 0.5); vec3 gold = mix(vec3(0.62, 0.32, 0.05), vec3(1.0, 0.74, 0.26), 0.55 + 0.45 * sin(a * 12.566 + 0.8)), ring = mix(vec3(0.10, 0.035, 0.02), gold, on); ring = mix(ring, vec3(0.30, 0.13, 0.02), edge * 0.8);
  gl_FragColor = vec4(mix(t.rgb, ring, rim), uA * (1.0 - smoothstep(1.0 - e, 1.0, r)));
  #include <colorspace_fragment>
}`;
let PAPER = null; const paper = () => { if (!PAPER) { const c = PAPER = document.createElement('canvas'), k = CARD.px / 1000; c.width = Math.round(CARD.w * CARD.px); c.height = Math.round(CARD.h * CARD.px); const g = c.getContext('2d'); g.scale(k, k); V.paper(g, CARD.w * 1000, CARD.h * 1000, { r: 26, inset: 6 }); V.holly(g, CARD.w * 1000 - 34, 34, 0.95, 0.5); } return PAPER; };
function words(g, s, x, y, w, size, font, weight, most = 2) { let L; for (; ; size *= 0.94) { g.font = `${weight} ${size}px ${font}`; L = ['']; for (const q of s.split(' ')) { const t = L[L.length - 1], n = t ? t + ' ' + q : q; if (t && g.measureText(n).width > w) L.push(q); else L[L.length - 1] = n; } if (size < 14 || (L.length <= most && L.every(l => g.measureText(l).width <= w))) break; } const gap = size * 1.16; if (y != null) L.forEach((l, i) => g.fillText(l, x, y + (i + 0.5) * gap)); return L.length * gap; }

export class Popup {
  constructor(E) { this.E = E; this.vr = null; this.now = null; this.next = []; this.t = 0; this.last = performance.now(); this.dials = []; this.shut = 0; this.n = 0; this.k = 0; letters(); }
  // ---------------- what's asked for ----------------
  // (one at a time: a new one waits for the one that's up to have been read, but not for long)
  tell(icon, title, line = '', secs = 4, who = null, snd = 'notify') {
    title = String(title); line = String(line || ''); const N = this.now; if (N && N.title === title && N.line === line) { this.t = 0; N.secs = Math.max(N.secs, secs); N.who = who || N.who; return; }
    const T = { icon, title, line, secs: clamp(secs, 2, 8), who, snd }; if (N && this.t < 1.4) { this.next.push(T); if (this.next.length > 2) this.next.shift(); return; } this.show(T); }
  show(T) { this.now = T; this.t = 0; const vr = this.E.o.hud.vr; sfx(T.snd, null, 0.6); this.job = vr ? this.print(T) : this.page(T); }      // (a bit each picture: update(). Drawn all at once, the picture you ate your third sweet in was half as long again)
  gone() { const N = this.now; this.now = this.job = null; if (this.box) this.box.classList.remove('on'); const T = this.next.shift(); if (T) this.show(T); return N; }
  // (it's been stopped short: what it said about itself isn't so any more)
  drop(it) { if (this.next.length) this.next = this.next.filter(T => T.who !== it); if (this.now && this.now.who === it) this.gone(); }
  clear() { this.next.length = 0; this.now = this.job = null; if (this.box) this.box.classList.remove('on'); for (const d of this.dials.splice(0)) this.off(d); if (this.G) { this.G.visible = false; for (const m of this.G.children) m.visible = false; } this.k = 0; }
  dispose() { this.clear(); const vr = this.vr; if (vr && vr.pop === this) vr.pop = null; this.vr = null; for (const e of [this.box, this.row, this.css]) if (e) e.remove(); this.box = this.row = null; if (this.G) { this.G.removeFromParent(); for (const m of this.G.children) { m.geometry.dispose(); const t = m.material.uniforms ? m.material.uniforms.map.value : m.material.map; t.dispose(); m.material.dispose(); } this.G = null; } }

  // ---------------- each picture ----------------
  // on: what's going on (extras.js E.on)
  update(on) {
    const n = performance.now(), dt = Math.min(0.1, (n - this.last) / 1000); this.last = n; const vr = this.E.o.hud.vr || null; if (vr !== this.vr) { this.clear(); if (this.vr && this.vr.pop === this) this.vr.pop = null; this.vr = vr; if (vr) { vr.pop = this; this.make(); } }
    if (this.job && this.job.next().done) this.job = null;
    if (this.now && ((this.t += dt) > this.now.secs || (this.next.length && this.t > 1.4))) this.gone();
    // (a clock for each thing that's on, but not for the one whose card's still up: that's on the card)
    if (on.size || this.dials.length) { const up = this.now && this.now.who; for (let i = this.dials.length; i--;) if (!on.has(this.dials[i].who) || this.dials[i].who === up) { this.off(this.dials[i]); this.dials.splice(i, 1); }
      for (const [it, s] of on) { if (it === up || s.all > LONG || !s.icon) continue; let d = null; for (const q of this.dials) if (q.who === it) d = q; if (!d) { if (this.dials.length >= MANY) continue; d = { who: it, icon: s.icon, k: -1 }; this.dials.push(d); this.mark(d, vr); } this.dial(d, s, vr); } }
    if (this.now && !vr && this.ring) { const s = on.get(this.now.who); this.turn(this.ring, s && s.all < LONG ? s.t / s.all : 1); if (++this.n % 12 === 0) this.E.o.hud.clearSoon(this.box); }
    if (vr) this.fade(dt, on); }
  turn(e, k) { k = Math.round(k * 200) / 200; if (e._k !== k) { e._k = k; e.style.setProperty('--k', k); } }

  // ---------------- on the page ----------------
  * page(T) {
    const R = this.E.o.hud.root; if (!this.box) { this.css = el('style', '', R); this.css.textContent = CSS; this.box = el('div', '', R); this.box.id = 'xpop'; this.ring = el('div', 'xd', this.box); this.cv = el('canvas', '', this.ring); this.cv.width = this.cv.height = 240; const w = el('div', '', this.box); this.ti = el('b', '', w); this.li = el('span', '', w); yield; }
    round(this.cv.getContext('2d'), 240, T.icon); yield; this.ti.textContent = T.title; this.li.textContent = mine(T.line); this.box.classList.remove('on'); void this.box.offsetWidth; this.box.classList.add('on'); this.E.o.hud.clearSoon(this.box); }
  mark(d, vr) { if (vr) { d.m = this.G && this.G.children.slice(1).find(m => !m.userData.d); if (d.m) { d.m.userData.d = d; this.pic(d.m, d.icon, true); d.x = null; } return; }
    if (!this.row) { if (!this.box) { this.css = this.css || el('style', '', this.E.o.hud.root); this.css.textContent = CSS; } this.row = el('div', '', this.E.o.hud.root); this.row.id = 'xds'; } d.e = el('div', 'xd', this.row); const c = el('canvas', '', d.e); c.width = c.height = 128; round(c.getContext('2d'), 128, d.icon, true); }
  off(d) { if (d.e) { d.e.remove(); d.e = null; } if (d.m) { d.m.userData.d = null; d.m.visible = false; d.m = null; } }
  dial(d, s, vr) { d.k = s.t / s.all; if (d.e) { this.turn(d.e, d.k); d.e.classList.toggle('end', s.t < s.fade); } d.end = s.t < s.fade; }

  // ---------------- in the headset ----------------
  // (made before it's ever wanted: extras.js open; the paper once, and only the words and the picture for each new one)
  make() { if (this.G) return this.G; const G = this.G = new THREE.Group(); G.name = 'extras pop-up'; G.visible = false; const t = V.paint(CARD.w, CARD.h, () => {}, CARD.px), c = this.card = sheet(t, CARD.w, CARD.h, { r: 0.026, order: 8991 }); c.position.y = 0.055; c.frustumCulled = false; G.add(c);
    for (let i = 0; i < MANY + 1; i++) { const q = document.createElement('canvas'); q.width = q.height = 200; const x = new THREE.CanvasTexture(q); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; x.userData.redrawn = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { map: { value: x }, uK: { value: 1 }, uA: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); m.renderOrder = 8992; m.frustumCulled = false; m.scale.setScalar(DIAL); m.visible = false; m.name = 'extras clock'; G.add(m); }
    this.big = G.children[1]; this.big.userData.d = this; this.big.position.set(-CARD.w / 2 + 0.102, c.position.y, 0.002); this.big.scale.setScalar(CARD.pic); G.traverse(quiet); this.E.g.scene.add(G); return G; }
  pic(m, icon, small) { const t = m.material.uniforms.map.value; round(t.image.getContext('2d'), 200, icon, small); t.needsUpdate = true; }
  * print(T) { this.make(); paper(); yield; const t = this.card.material.map, g = t.image.getContext('2d'), k = CARD.px / 1000, W = CARD.w * 1000, H = CARD.h * 1000, x = 200, w = W - x - 34; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, t.image.width, t.image.height); g.drawImage(paper(), 0, 0); g.scale(k, k); g.textAlign = 'left'; g.textBaseline = 'middle';
    const ti = plain(T.title), li = plain(T.line), a = words(g, ti, x, null, w - 24, 66, V.TITLE, 700, li ? 1 : 2), b = li ? words(g, li, x, null, w, 31, V.TEXT, 500) + 8 : 0, y = (H - a - b) / 2 + 2; g.fillStyle = V.RED; words(g, ti, x, y, w - 24, 66, V.TITLE, 700, li ? 1 : 2); if (li) { g.fillStyle = '#5a3a2c'; words(g, li, x, y + a + 8, w, 31, V.TEXT, 500); } yield; this.pic(this.big, T.icon); t.needsUpdate = true; }
  get up() { return !!(this.now && this.vr); }      // (the other words wait for it: vrhouse.js)
  get here() { return !!(this.G && this.vr && (this.k > 0 || this.dials.length)); }
  fade(dt, on) { const G = this.G; if (!G) return; if (!this.job) this.k = clamp(this.k + (this.now ? dt / 0.25 : -dt / 0.3), 0, 1); const k = ease(this.k), s = this.now && on.get(this.now.who); this.card.visible = this.big.visible = this.k > 0; this.card.material.opacity = k; const U = this.big.material.uniforms; U.uA.value = k; if (this.now) U.uK.value = s && s.all < LONG ? s.t / s.all : 1; const z = 0.96 + 0.04 * k; this.card.scale.setScalar(z);
    let i = 0; for (const d of this.dials) { const m = d.m; if (!m) continue; const x = REST - i++ * (DIAL + 0.014); d.x = d.x == null ? x : d.x + (x - d.x) * Math.min(1, dt * 8); d.a = Math.min(1, (d.a || 0) + dt / 0.3); m.position.set(d.x, 0, 0); m.visible = true; m.material.uniforms.uK.value = d.k; m.material.uniforms.uA.value = ease(d.a); m.scale.setScalar(DIAL * (d.end ? 1 + 0.07 * (0.5 - 0.5 * Math.cos(this.last * 0.009)) : 1)); } }
  // the last thing before the picture (vrhouse.js late): where the words go, m, and how big things look from there, s
  at(m, s, open) { if (open !== this.menu) { this.menu = open; if (open) this.E.card(); } const G = this.G; if (!G) return; G.visible = this.here && !open; if (!G.visible) return; G.position.copy(m.position); G.quaternion.copy(m.quaternion); G.scale.setScalar(s); }
}
