// NAN'S TELLY, AND THE REMOTE: pick up a remote in the living room and it changes channel, and every channel's got the family on it (telly_shows.js). Paul's bargain channel, Karen's
// cleaning show, Michael and the weather... and after the last one, the Christmas film again (still paused: Nan's gone to find the chocolates).
//   headset: hold the remote and pull the trigger    phone: the big button, or tap the telly    computer: click on it, or E
// The picture's one small one, drawn about ten times a second, and only while it's on, you're in the room and it's in front of you. The telly's own screen is left as it was, behind it.
// It turns itself back to the film when you've gone, and whenever a game starts again.
import * as THREE from 'three';
import { SHOWS, W, H, fuzz, badge } from './telly_shows.js';
import { fxBus } from '../../audio.js';

const FAR = 9, RATE = 0.095, _v = new THREE.Vector3(), _d = new THREE.Vector3();

export default class Telly {
  constructor(E) { this.E = E; this.g = E.g; this.tv = E.g.room.quiz && E.g.room.quiz.tv; this.n = -1; this.t = 0; this.wait = 0; this.snow = 0; this.k = 0; this.off0 = 0; this.F = {}; this.hooks = []; this.told = false; this.seen = new Set(); this.sayT = 0; this.tellT = 0; }
  async load() {
    const T = this.tv; if (!T) return; const nx = Math.sin(T.ry || 0), nz = Math.cos(T.ry || 0); this.at = new THREE.Vector3(T.x + nx * 0.003, T.y, T.z + nz * 0.003); this.out = new THREE.Vector3(nx, 0, nz);
    const c = this.c = document.createElement('canvas'); c.width = W; c.height = H; this.q = c.getContext('2d'); this.b = document.createElement('canvas'); this.b.width = W; this.b.height = H; const t = this.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; this.q.fillRect(0, 0, W, H);
    const m = this.m = new THREE.Mesh(new THREE.PlaneGeometry(T.w, T.h), new THREE.MeshBasicMaterial({ map: t, color: 0xdedede })); m.position.copy(this.at); m.rotation.y = T.ry || 0; m.userData.live = true; this.g.scene.add(m); const p = this.E.ready(m); m.visible = false; await p; if (this.gone) return; this.hook(); }

  // ---- the remotes: whatever's called one and lives in this room can do it (loose.js; `use` and `keep` are what main.js and player.js ask about a thing in your hand: held.js)
  hook() {
    const me = this; this.L = this.E.o.loose; if (!this.L) return; for (const e of this.g.room.loose || []) { if (e.use || !/remote$/i.test(e.name || '')) continue; const R = { e, sq: false, was: false, h: null }; e.use = { get word() { return me.can(false) ? 'CHANNEL' : ''; }, go: (ray) => { if (ray && !me.for(ray)) return false; me.next(); return true; } }; e.keep = (h) => !h.isHand && !R.sq; this.hooks.push(R); }
    if (!Telly.styled) { Telly.styled = true; const s = document.createElement('style'); s.textContent = '#btn-eat[data-l="CHANNEL"] { --bc: rgba(30,96,214,0.9); --glow: #5ab0ff; font-size: 12.5px; } #btn-eat[data-l="CHANNEL"]::before { content: "📺"; }'; document.head.appendChild(s); } }
  // (a tap has to be at the telly, more or less: one on a door with the remote in your hand is for the door. The big button always works)
  for(ray) { return ray.distanceSqToPoint(this.at) < 0.81 && _v.subVectors(this.at, ray.origin).dot(ray.direction) > 0; }
  // near enough, and in the same room?
  can(tell = true) { if (this.E.calm || this.g.player.menuLock || this.g.player.handsOff) return false; const h = this.g.player.head, Z = this.g.room.zones && this.g.room.zones.lounge, near = Math.hypot(h.x - this.at.x, h.z - this.at.z) < FAR && (h.x - this.at.x) * this.out.x + (h.z - this.at.z) * this.out.z > 0 && (!Z || (h.x > Z.x0 - 0.6 && h.x < Z.x1 + 0.6 && h.z > Z.z0 - 0.6 && h.z < Z.z1 + 0.6)); if (!near && tell) this.E.tell('📺', 'Nothing happened', 'Try it a bit nearer the telly.', 2.4); return near; }

  next() {
    if (!this.can()) { this.g.sfx('click', null, 0.4); return; } if (this.k > 0) return; this.k = 0.28; this.D = this.g.details && this.g.details.D; const D = this.D; if (D && D.tvOn === false) { const t = D.taps && D.taps.list.find(q => q.pos && q.reach === 6 && q.pos.distanceTo && q.pos.distanceTo(this.at) < 0.1); if (t) t.onTap(); }      // (it's been switched off at the set: on it comes)
    this.g.sfx('click', this.at, 0.7); this.n++; if (this.n >= SHOWS.length) { this.dark(); this.E.tell('🎬', 'The Christmas film', "Still paused. Nan's still looking for the chocolates.", 3); return; }
    const s = this.s = SHOWS[this.n]; this.t = 0; this.wait = 0; this.snow = 0.28; this.f = 0; this.away = 0; this.bg = false; this.m.visible = true; for (const id of s.who) this.pic(id); { const q = SHOWS[(this.n + 1) % SHOWS.length]; for (const id of q.who) this.pic(id); }
    this.tellT = this.told ? 0.9 : 0.05; this.tune(s.jingle); this.sayT = 2.2; }      // (flicking through: only the one you stop at gets a pop-up)
  tell() { const s = this.s; this.E.found('telly'); this.E.tell(s.who.length === 1 && this.F[s.who[0]].width ? this.F[s.who[0]] : '📺', s.name, this.told ? s.line : s.line + ' Press again for the next channel.', 3.4); this.told = true; }
  pic(id) { if (!this.F[id]) { const i = this.F[id] = new Image(); i.decoding = 'async'; i.src = `./assets/faces/${id}.png`; } return this.F[id]; }
  // its few notes, out of the set
  tune(N) { const b = fxBus(); if (!b || b.ctx.state !== 'running') return; const c = b.ctx, h = this.g.player.head, v = 0.075 / (1 + Math.max(0, h.distanceTo(this.at) - 1.5) * 0.35), o = c.createGain(); o.gain.value = v; o.connect(b.out); let t = c.currentTime + 0.3; for (const [m, d] of N) { if (m) for (const [k, a, ty] of [[1, 1, 'triangle'], [2, 0.3, 'sine']]) { const s = c.createOscillator(), g = c.createGain(); s.type = ty; s.frequency.value = 440 * Math.pow(2, (m - 69) / 12) * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.008); g.gain.setTargetAtTime(0, t + d * 0.7, 0.05); s.connect(g).connect(o); s.start(t); s.stop(t + d + 0.35); } t += d; } setTimeout(() => o.disconnect(), 3000); }
  // whoever's on, if they're in the room to see it
  spot() { const s = this.s; for (const id in s.say) { const c = this.g.cast.find(q => q.id === id); if (!c || c.down || c.rag.mode !== 'anim' || !c.rag.mesh || this.seen.has(s.id + id)) continue; const p = c.rag.root; if (Math.hypot(p.x - this.at.x, p.z - this.at.z) > 6.5 || (p.x - this.at.x) * this.out.x + (p.z - this.at.z) * this.out.z < 0.3) continue; this.seen.add(s.id + id); c.lookAt = (c.tvLk || (c.tvLk = new THREE.Vector3())).copy(this.at); c.lookUntil = (this.g.life ? this.g.life.t : 0) + 3; c.lookPri = 3; c.say(s.say[id], 2); return; } }
  dark() { this.n = -1; this.s = null; if (this.m) this.m.visible = false; }

  update(dt) {
    if (!this.m) return; if (this.k > 0) this.k -= dt;
    // the remote in a headset hand: the trigger changes channel (and it's the grip that lets go of it)
    for (const R of this.hooks) { const h = R.e.heldBy || (this.L.held === R.e ? 1 : null); if (h !== R.h) { R.h = h; if (h) { R.was = h !== 1 && !!h.sel; if (!this.hinted && this.can(false)) { this.hinted = true; this.E.tell('📺', 'The remote!', h === 1 ? 'Press CHANNEL and see what\'s on.' : 'Pull the trigger and see what\'s on.', 3.5); } } } if (!h || h === 1) continue; R.sq = !!h.sq; const d = !!h.sel; if (d && !R.was && !h.isHand) { this.next(); if (h.pulse) h.pulse(0.4, 30); } R.was = d; }
    if (!this.s) return; if (this.E.calm) { this.dark(); return; } const P = this.g.player, h = P.head, d = Math.hypot(h.x - this.at.x, h.z - this.at.z); if (this.tellT > 0 && (this.tellT -= dt) <= 0) this.tell(); if (this.sayT > 0 && (this.sayT -= dt) <= 0) this.spot();
    this.t += dt; if (d > FAR + 4) { if ((this.away += dt) > 25) this.dark(); return; } this.away = 0; if ((this.wait -= dt) > 0) return; this.wait = RATE; if (this.D && this.D.tvOn === false) return;      // (switched off at the set: the black glass is in front of it)
    // in front of you?
    _d.subVectors(this.at, h); if (_d.dot(this.out) > 0 || _d.normalize().dot(P.fwd) < 0.25) return; this.paint(); }
  paint() { const g = this.q, s = this.s; g.globalAlpha = 1; if (this.t < this.snow) fuzz(g, this.f++); else { if (!this.bg) { const b = this.b.getContext('2d'); b.clearRect(0, 0, W, H); s.back(b); this.bg = true; } g.drawImage(this.b, 0, 0); s.draw(g, this.t - this.snow, this.F); if (this.t < 2.6) badge(g, this.n + 1); } this.tex.needsUpdate = true; }

  reset() { this.dark(); this.seen.clear(); this.hinted = this.told = false; }
  dispose() { this.gone = true; for (const R of this.hooks) { delete R.e.use; delete R.e.keep; } this.hooks = []; this.dark(); if (this.m) { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); this.tex.dispose(); this.c.width = this.b.width = 1; } }
}
