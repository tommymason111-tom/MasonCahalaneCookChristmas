// NAN'S TELLY, AND THE REMOTE: pick up a remote in the living room and it changes channel: the family's own programmes, and a lot of other people's (telly_shows.js). Leave it on and when a programme's over
// the next one follows, a few of them, and then it's the Christmas film again (still paused: Nan's gone to find the chocolates). It's that after the last channel too. The next press carries on from where you were.
//   headset: hold the remote and pull the trigger    phone: the big button, or tap the telly    computer: click on it, or E
// The picture's one small one (telly_air.js), drawn about fifteen times a second and handed over in the picture after, and only while it's on, you're in the room and it's in front of you. The telly's own
// screen is left as it was, behind it. It turns itself back to the film when you've gone, and whenever a game starts again.
import * as THREE from 'three';
import { Air, Tunes, cues, song, secs, pic, shows } from './telly_air.js';

const FAR = 9, RATE = 0.066, SNOW = 0.28, GOES = 8, _v = new THREE.Vector3(), _d = new THREE.Vector3();

const COMING = ['Budge up! It\'s my programme!', 'Nobody turn over! I\'m coming!', 'Is that what I think it is? Budge up!', 'YES! I love this one!'];
export default class Telly {
  constructor(E) { this.E = E; this.g = E.g; this.tv = E.g.room.quiz && E.g.room.quiz.tv; this.n = -1; this.goes = 0; this.T = new Tunes(); this.t = 0; this.wait = 0; this.k = 0; this.off0 = 0; this.F = {}; this.hooks = []; this.told = false; this.seen = new Set(); this.sayT = 0; this.tellT = 0; }
  async load() {
    const T = this.tv; if (!T) return; const nx = Math.sin(T.ry || 0), nz = Math.cos(T.ry || 0); this.at = new THREE.Vector3(T.x + nx * 0.003, T.y, T.z + nz * 0.003); this.out = new THREE.Vector3(nx, 0, nz);
    this.A = new Air(); const t = this.tex = new THREE.CanvasTexture(this.A.c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    const m = this.m = new THREE.Mesh(new THREE.PlaneGeometry(T.w, T.h), new THREE.MeshBasicMaterial({ map: t, color: 0xdedede })); m.position.copy(this.at); m.rotation.y = T.ry || 0; m.userData.live = true; this.g.scene.add(m); const p = this.E.ready(m); m.visible = false; await p; if (this.gone) return; this.hook(); }

  // ---- the remotes: whatever's called one and lives in this room can do it (loose.js; `use` and `keep` are what main.js and player.js ask about a thing in your hand: held.js)
  hook() {
    const me = this; this.L = this.E.o.loose; if (!this.L) return; for (const e of this.g.room.loose || []) { if (e.use || !/remote$/i.test(e.name || '')) continue; const R = { e, sq: false, was: false, h: null }; e.use = { get word() { return me.can(false) ? 'CHANNEL' : ''; }, go: (ray) => { if (ray && !me.for(ray)) return false; me.next(); return true; } }; e.keep = (h) => !h.isHand && !R.sq; this.hooks.push(R); }
    if (!Telly.styled) { Telly.styled = true; const s = document.createElement('style'); s.textContent = '#btn-eat[data-l="CHANNEL"] { --bc: rgba(30,96,214,0.9); --glow: #5ab0ff; font-size: 12.5px; } #btn-eat[data-l="CHANNEL"]::before { content: "📺"; }'; document.head.appendChild(s); } }
  // (a tap has to be at the telly, more or less: one on a door with the remote in your hand is for the door. The big button always works)
  for(ray) { return ray.distanceSqToPoint(this.at) < 0.81 && _v.subVectors(this.at, ray.origin).dot(ray.direction) > 0; }
  // near enough, and in the same room?
  can(tell = true) { if (this.E.calm || this.g.player.menuLock || this.g.player.handsOff) return false; const h = this.g.player.head, Z = this.g.room.zones && this.g.room.zones.lounge, near = Math.hypot(h.x - this.at.x, h.z - this.at.z) < FAR && (h.x - this.at.x) * this.out.x + (h.z - this.at.z) * this.out.z > 0 && (!Z || (h.x > Z.x0 - 0.6 && h.x < Z.x1 + 0.6 && h.z > Z.z0 - 0.6 && h.z < Z.z1 + 0.6)); if (!near && tell) this.E.tell('📺', 'Nothing happened', 'Try it a bit nearer the telly.', 2.4); return near; }

  // (what's on is fetched when a remote's first picked up. A press before it's here waits for it)
  fetch() { if (!this.asked) { this.asked = true; shows().then(m => { this.SH = m; if (this.want && !this.gone) { this.want = false; this.next(); } }, e => { this.asked = this.want = false; console.warn('telly', e); }); } }
  // auto: nobody's pressed anything, the last programme's over
  next(auto = false) {
    if (!this.SH) { if (this.can()) this.want = true; this.fetch(); return; } const { SHOWS } = this.SH;
    if (!auto) { if (!this.can()) { this.g.sfx('click', null, 0.4); return; } if (this.k > 0) return; this.k = 0.28; this.goes = 0; } this.D = this.g.details && this.g.details.D; const D = this.D; if (D && D.tvOn === false) { const t = D.taps && D.taps.list.find(q => q.pos && q.reach === 6 && q.pos.distanceTo && q.pos.distanceTo(this.at) < 0.1); if (t) t.onTap(); }      // (it's been switched off at the set: on it comes)
    if (!auto) this.g.sfx('click', this.at, 0.7); this.n++; if (this.n >= SHOWS.length) { this.n = -1; this.dark(); if (!auto) this.E.tell('🎬', 'The Christmas film', "Still paused. Nan's still looking for the chocolates.", 3); return; }
    const s = this.s = SHOWS[this.n], q = SHOWS[(this.n + 1) % SHOWS.length], F = this.F; this.t = 0; this.wait = 0; this.f = 0; this.away = 0; this.says = 0; this.up = false; for (const id in F) if (!s.who.includes(id) && !q.who.includes(id)) delete F[id]; for (const id of s.who) pic(F, id); for (const id of q.who) pic(F, id); this.A.on(s);      // (only the faces for this one and the next are kept)
    this.tellT = auto || (this.told && s.cuts) ? 0 : this.told ? 0.9 : 0.05; this.T.play(s.jingle, SNOW, this.at, this.g.player.head, auto ? 0.05 : 0.075); this.sayT = s.cuts ? 6.5 : 2.2; if (s.join) this.fan(s); }      // (flicking through: only the one you stop at gets a pop-up. And after the first, only the ones that don't start with their own name in big letters)
  tell() { const s = this.s; this.E.found('telly'); this.E.tell(s.who.length === 1 && this.F[s.who[0]].width ? this.F[s.who[0]] : '📺', s.name, this.told ? s.line : s.line + ' Press again for the next channel.', 3.4); this.told = true; }
  // is it switched on at the set? (off, and the black glass is in front of it)
  get lit() { return !(this.D && this.D.tvOn === false); }
  // somebody says something about it: whoever's on, if they're in the room to see it, or whoever's sat there
  spot() { const s = this.s; for (const id in s.say) { const c = this.g.cast.find(q => q.id === id); if (!c || c.down || c.rag.mode !== 'anim' || !c.rag.mesh || this.seen.has(s.id + id)) continue; const p = c.rag.root; if (Math.hypot(p.x - this.at.x, p.z - this.at.z) > 6.5 || (p.x - this.at.x) * this.out.x + (p.z - this.at.z) * this.out.z < 0.3) continue; this.seen.add(s.id + id); c.lookAt = (c.tvLk || (c.tvLk = new THREE.Vector3())).copy(this.at); c.lookUntil = (this.g.life ? this.g.life.t : 0) + 3; c.lookPri = 3; c.say(s.say[id], 2); return; } }
  // a programme somebody knows off by heart (join, telly_heroes.js): they come and sit down for it if they're about, and join in with the best bits. If it's you, so do you
  fan(s) { const L = this.g.life, id = s.join[0][1], c = L && this.g.who(id); if (!c || this.g.modeId !== 'roam' || !L.ready(c) || this.seen.has('sat ' + s.id)) return; const p = c.rag.root; if (Math.hypot(p.x - this.at.x, p.z - this.at.z) > 14 || (this.g.room.indoors && !this.g.room.indoors(p.x, p.z))) return;
    let best = null, bd = 6; const H = this.g.room.quiz && this.g.room.quiz.host; for (const q of L.seats) { if (q.who || (H && Math.hypot(q.x - H.x, q.z - H.z) < 0.2) || this.g.cast.some(o => o !== c && Math.hypot(o.rag.root.x - q.x, o.rag.root.z - q.z) < 0.45)) continue; const x = q.x - this.at.x, z = q.z - this.at.z, d = Math.hypot(x, z); if (d < bd && x * this.out.x + z * this.out.z > d * 0.45) { bd = d; best = q; } }
    if (!best) return; this.seen.add('sat ' + s.id); L.release(c); best.who = c; c.life = { k: 'sit', seat: best, go: 0, sat: false, until: L.t + 48 }; c.nextMove = 6; c.say(COMING[Math.floor(Math.random() * COMING.length)], 3); }
  join(s, a, b) { for (const [t, id, line] of s.join) { if (t <= a || t > b) continue; if (id === this.g.me) { if (this.g.hud) this.g.hud.toast('“' + line + '”', 2.4); continue; } const c = this.g.who(id); if (!c || c.down || c.rag.mode !== 'anim' || !c.rag.mesh) continue; const p = c.rag.root; if (Math.hypot(p.x - this.at.x, p.z - this.at.z) > 6.5 || (p.x - this.at.x) * this.out.x + (p.z - this.at.z) * this.out.z < 0.3) continue; c.lookAt = (c.tvLk || (c.tvLk = new THREE.Vector3())).copy(this.at); c.lookUntil = (this.g.life ? this.g.life.t : 0) + 3; c.lookPri = 3; c.say(line, 3); } }
  dark() { this.s = null; this.F = {}; this.T.hush(); if (this.A) this.A.off(); if (this.m) this.m.visible = false; }

  update(dt) {
    if (!this.m) return; if (this.k > 0) this.k -= dt;
    // the remote in a headset hand: the trigger changes channel (and it's the grip that lets go of it)
    for (const R of this.hooks) { const h = R.e.heldBy || (this.L.held === R.e ? 1 : null); if (h !== R.h) { R.h = h; if (h) { this.fetch(); R.was = h !== 1 && !!h.sel; if (!this.hinted && this.can(false)) { this.hinted = true; this.E.tell('📺', 'The remote!', h === 1 ? 'Press CHANNEL and see what\'s on.' : 'Pull the trigger and see what\'s on.', 3.5); } } } if (!h || h === 1) continue; R.sq = !!h.sq; const d = !!h.sel; if (d && !R.was && !h.isHand) { this.next(); if (h.pulse) h.pulse(0.4, 30); } R.was = d; }
    if (!this.s) return; if (this.E.calm) { this.dark(); return; } if (!this.lit) { this.T.hush(); return; } this.T.step(); const P = this.g.player, h = P.head, d = Math.hypot(h.x - this.at.x, h.z - this.at.z), s = this.s, Z = this.g.room.zones && this.g.room.zones.lounge;
    if (this.tellT > 0 && (this.tellT -= dt) <= 0) this.tell(); if (this.sayT > 0 && (this.sayT -= dt) <= 0) { this.spot(); if (++this.says < 2) this.sayT = 9; }
    const a = this.t - SNOW; this.t += dt; const b = this.t - SNOW; if (d > FAR + 4) { this.T.hush(); if ((this.away += dt) > 25) this.dark(); return; } this.away = 0; if (d < FAR) { cues(s, a, b, this.at, this.goes ? 0.6 : 1); if (s.join) this.join(s, a, b); const q = song(s, a, b); if (q) this.T.play(q, 0.03, this.at, h, 0.06); }
    // (that's the end of that one. The family's own go round and round, so half a minute of those)
    if (b > (s.cuts ? secs(s) : 34)) { if (++this.goes > GOES) this.dark(); else this.next(true); return; }
    // the last one painted goes to the graphics chip in a picture of its own
    this.wait -= dt; if (this.up) { this.up = false; this.tex.needsUpdate = this.m.visible = true; return; }
    // in front of you? (and from the next room, through the door, a third as often does)
    _d.subVectors(this.at, h); if (_d.dot(this.out) > 0 || _d.normalize().dot(P.fwd) < 0.25) return;
    if (this.wait > 0) { this.A.ahead(0.5); return; } this.wait = Math.max(0, this.wait + RATE); if (Z && (h.x < Z.x0 - 0.6 || h.x > Z.x1 + 0.6 || h.z < Z.z0 - 0.6 || h.z > Z.z1 + 0.6)) this.wait += RATE * 2; this.paint(); }
  paint() { const A = this.A, t = this.t - SNOW; if (t < 0) this.SH.fuzz(A.g, this.f++); else { A.paint(t, this.F); if (this.t < 2.6) this.SH.badge(A.g, this.n + 1, this.s); } this.up = true; }

  reset() { this.dark(); this.seen.clear(); this.hinted = this.told = this.want = false; }
  dispose() { this.gone = true; for (const R of this.hooks) { delete R.e.use; delete R.e.keep; } this.hooks = []; this.dark(); if (this.m) { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); this.tex.dispose(); this.A.dispose(); } }
}
