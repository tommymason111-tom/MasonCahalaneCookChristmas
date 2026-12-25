// HOW TO GET AT YOUR GUNS, said as you get out of a car that wasn't yours: a small card near the top of what you can see, out of the way of where you're going, for a few seconds. Every time you get out till you've had the weapon
// wheel open once (USED, guns_wheel.js): then you know, and it's never said again.
//   a headset   it floats well above your eyes and goes where you go (follow.js), like the stars do in a car
//   a screen    it's the last of what's along the top (#hud-top: what you're up to, and the stars), so messages keep clear of it by themselves. On a phone the GUNS button swells as well
import * as V from '../vrcards.js';
import { sheet } from '../vrparts.js';
import { Follow } from '../follow.js';
import { USED } from './guns_wheel.js';

const W = 0.40, H = 0.078, LONG = 6.5, UP = 0.315, CSS = `#gun-tip { display: none; align-items: center; gap: 7px; padding: 8px 15px; border-radius: 999px; font: 800 14.5px/1.2 var(--fh); color: #fff; border-color: rgba(255,210,122,0.75); text-shadow: 0 1px 2px rgba(0,0,0,0.5); box-shadow: 0 10px 26px rgba(0,0,0,0.4); }
#gun-tip.on { display: inline-flex; animation: guntip .42s cubic-bezier(.2,1.5,.4,1); } @keyframes guntip { from { opacity: 0; transform: translateY(-12px) scale(0.92); } } #gun-tip kbd { font: 900 13px/1 var(--fh); color: #2a1a06; background: linear-gradient(180deg, #ffe39a, #f3b73c); border-radius: 8px; padding: 5px 9px; text-shadow: none; box-shadow: 0 2px 0 rgba(0,0,0,0.35); }
body.gun-tip.ui-guns:not(.ui-gun) #btn-away { --bc: rgba(240,170,0,0.92); animation: guntipb 1s ease-in-out infinite; } @keyframes guntipb { 50% { transform: scale(1.12); } }
@media (max-height: 500px) { #gun-tip { font-size: 13px; padding: 5px 12px; } }`;

export class Tip {
  constructor(G) { this.G = G; this.t = 0; this.e = null; this.m = null; this.hang = null; this.word = ''; }
  // (the headset's, made while the guns are: nothing's made as you get out)
  make() { if (this.m) return this.m; const m = this.m = sheet(this.tex = V.paint(W, H, (g, w, h) => this.card(g, w, h), 1600), W, H, { r: 0.012, order: 8102 }); m.name = 'how to get at your guns'; m.visible = false; m.frustumCulled = false; m.raycast = () => {}; this.hang = new Follow(); return m; }
  card(g, w, h) { const hand = this.word === 'hand'; V.paper(g, w, h, { r: 12, inset: 4 }); g.fillStyle = V.INK; if (hand) { V.fit(g, 'Pinch with your left hand to change guns', w / 2, h * 0.52, w - 40, 26, V.TEXT, 600); return; }
    const y = h * 0.52, z = 32; g.font = `600 ${z}px ${V.TEXT}`; g.textBaseline = 'middle'; g.textAlign = 'left'; const a = 'Press', b = 'for your guns', wa = g.measureText(a).width, wb = g.measureText(b).width, r = 23, gap = 12, x = (w - wa - wb - r * 2 - gap * 2) / 2; g.fillText(a, x, y); g.fillText(b, x + wa + r * 2 + gap * 2, y);
    g.fillStyle = V.RED; g.beginPath(); g.arc(x + wa + gap + r, h / 2, r, 0, 7); g.fill(); g.fillStyle = '#fff6e2'; g.textAlign = 'center'; g.font = `700 32px ${V.TEXT}`; g.fillText('B', x + wa + gap + r, h * 0.53); }
  up() { if (USED.wheel) return; this.t = LONG; this.shown = false; }
  get on() { return this.t > 0 && this.shown; }
  // ok: you're on foot, the picture's going and they're not put by. (Till it is, it waits)
  update(dt, ok) {
    if (this.t <= 0) return; const G = this.G, xr = G.xr; if (USED.wheel || G.wheel.open) { this.shut(); return; } if (!ok) { if (this.shown) this.hide(); if ((this.late = (this.late || 0) + dt) > 20) this.shut(); return; } this.late = 0;
    if (!this.shown || this.xr !== xr) { this.hide(); this.shown = true; this.xr = xr; if (xr) { const h = G.hand('right'), w = h && h.isHand ? 'hand' : 'b'; this.make(); if (w !== this.word) { this.word = w; const c = this.tex.image, g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.scale(1.6, 1.6); this.card(g, W * 1000, H * 1000); this.tex.needsUpdate = true; } this.hang.fresh(); this.k = 0; G.d.g.scene.add(this.m); this.m.visible = true; } else this.page(true); }
    this.t -= dt; if (xr) { this.k = Math.min(1, this.k + dt * 5); this.m.material.opacity = Math.min(this.k, Math.max(0, this.t) * 3); this.hang.step(this.m, G.d.o.camera, G.p.rig, dt, 1.3, UP); } if (this.t <= 0) this.shut(); }
  page(on) { let e = this.e; if (on && !e) { const top = document.getElementById('hud-top') || document.body; if (!document.getElementById('gun-tip-css')) { const s = document.createElement('style'); s.id = 'gun-tip-css'; s.textContent = CSS; document.head.appendChild(s); } e = this.e = document.createElement('div'); e.id = 'gun-tip'; e.className = 'chip'; e.setAttribute('role', 'status'); top.appendChild(e); }
    if (e) { if (on) e.innerHTML = this.G.keys.desk ? '🔫 Hold <kbd>Q</kbd> for your guns' : '🔫 Hold <kbd>GUNS</kbd> to choose one'; e.classList.toggle('on', on); } document.body.classList.toggle('gun-tip', on); if (on && this.G.d.o.hud && this.G.d.o.hud.placeToast) this.G.d.o.hud.placeToast(); }
  hide() { if (this.m) { this.m.visible = false; this.m.removeFromParent(); } if (this.e) this.page(false); this.shown = false; }
  shut() { this.t = this.late = 0; this.hide(); }
  dispose() { this.shut(); if (this.m) { this.m.geometry.dispose(); this.m.material.dispose(); this.tex.dispose(); this.m = null; } if (this.e) { this.e.remove(); this.e = null; } }
}
