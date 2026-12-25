// TOMMY'S HEADSET. His own Quest's been left on a chair (SPOT) in both houses, with his name on it on a bit of tape. Now and then there's the faintest light in its lenses. Pick it up and put it on, and
// you're in the house again, in a game somebody made of it in about 1996 (../incept/). And in there, on the same chair...
//   in the headset: bring it up to your face (or the trigger)      anywhere else: tap or click it, then PUT IT ON
// Nothing in ../incept/ is fetched till somebody picks it up. While you're in there the real house is fast asleep: main.js's frame() hands the whole picture over to `E.inside`, and that's all that runs or is
// drawn. So when it comes off, everybody's exactly where they were, and so are you. (It's one of the house's loose things: held.js)
import * as THREE from 'three';
import { Held } from './held.js';
import { noise } from './noises.js';
import { visor, controllers, sheet, EYE, LENS, LENSZ } from './headset_shapes.js';

// [x, the top it's on, z, the way it looks]. The chair by the lounge door at Sandy Bay; the wicker one by the tree at Tewkes Road. (Nobody sits on it while it's there: its place in life.js's seats is taken)
export const SPOT = { sandybay: [5.2, 1.165, 1.77, 2.25], tewkes: [-4.6, 0.555, -2.3, 2.33] };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _a = V(), _b = V(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = new THREE.Sphere(), _b3 = new THREE.Box3(), UP = V(0, 1, 0), ease = (k) => k * k * (3 - 2 * k), LOW = 0.0475, TAKEN = 'headset';
// how you hold it: by the side of it, so it's in front of the hand, the way you'd lift one to your eyes
class Visor extends Held {
  place(h) { super.place(h); const m = this.e.mesh, s = h.handedness === 'left' ? 1 : -1, k = ease(this.k), z = m.scale.x; if (h.isHand) return; m.updateMatrixWorld(true); m.position.add(_a.set(s * 0.098 * k * z, 0.012 * k * z, -0.010 * k * z).applyQuaternion(m.quaternion)); m.updateMatrixWorld(true); }
}

export default class Headset {
  constructor(E) { this.E = E; this.g = E.g; this.state = 'off'; this.t = 0; this.glowT = 4 + Math.random() * 5; this.near = 0; this.up = 0; }
  get roam() { return this.g.modeId === 'roam'; }
  // (the same house can go from one game to another without loading: begun in Nan's Hangry, it's made when you get to Free Roam)
  async late() { if (this.made || !this.roam) return; this.made = true; try { await this.load(); } catch (e) { console.warn('extras ' + this.id, e); } if (this.E.dead) this.dispose(); }
  put(on) { const e = this.held.e, l = this.g.room.loose, L = this.held.L; this.gone = !on; if (on) l.push(e); else { this.stop(); this.held.home(); for (const a of [l, L.list]) { const i = a.indexOf(e); if (i >= 0) a.splice(i, 1); } this.seat(false); } L.refresh(); this.mesh.visible = this.pair.visible = on; }
  async load() {
    const g = this.g, s = SPOT[g.room.placeId]; if (!s || !this.roam || !this.E.o.loose) return; this.made = true;
    const T = this.tex = new THREE.CanvasTexture(sheet()); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; const mat = this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: T, roughness: 0.46, metalness: 0.02 });
    const m = this.mesh = new THREE.Mesh(await visor(), mat); m.castShadow = m.receiveShadow = true;
    // the light in its lenses: a disc behind each, brighter in the middle, and only there while it's lit
    { const P = [], C = [], I = [], n = 20; for (const x of [-EYE, EYE]) { const o = P.length / 3; P.push(x, 0.003, LENSZ + 0.0022); C.push(0.36, 0.60, 1.0); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; P.push(x + Math.cos(a) * LENS, 0.003 + Math.sin(a) * LENS, LENSZ + 0.0008); C.push(0.02, 0.06, 0.16); } for (let i = 0; i < n; i++) I.push(o, o + 1 + i, o + 1 + (i + 1) % n); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); b.setIndex(I);
      const w = this.glow = new THREE.Mesh(b, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); w.renderOrder = 5; w.name = 'headset light'; m.add(w); }
    // its controllers, left beside it
    { const [r, l] = await controllers(), f = this.pair = new THREE.Group(); f.name = 'headset controllers'; const mk = (geo, x, z, ry) => { const c = new THREE.Mesh(geo, mat); c.position.set(x, 0, z); c.rotation.y = ry; c.castShadow = c.receiveShadow = true; f.add(c); }; mk(r, 0.150, 0.030, -0.35); mk(l, -0.152, 0.052, 0.55); f.position.set(s[0], s[1], s[2]); f.rotation.y = s[3]; f.userData.live = true; g.scene.add(f); }
    // (sat on its bottom edge, tipped back a bit onto its strap, the front of it to the room: -Z is the way it looks, and s[3] is which way +Z would)
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s[3] + Math.PI, 0)).multiply(_q.setFromAxisAngle(V(1, 0, 0), 0.10)), at = _a.set(0, LOW + 0.0045, 0.035).applyAxisAngle(UP, s[3]).add(_b.set(s[0], s[1], s[2])).toArray();
    this.held = new Visor(this.E, { name: 'Tommy\'s headset', mesh: m, mass: 0.5, at, quat: q, lean: 0, curl: { thumb: 0.42, index: 0.52, middle: 0.55, ring: 0.58, pinky: 0.62 }, word: () => (this.state === 'off' ? 'PUT IT ON' : ''), go: () => this.wear(), took: (h) => this.took(h), left: () => this.left() });
    if (!document.getElementById('xh-css')) { const st = document.createElement('style'); st.id = 'xh-css'; st.textContent = '#btn-eat[data-l="PUT IT ON"] { --bc: rgba(70,110,220,0.92); --glow: #9ac0ff; font-size: 13px; } #btn-eat[data-l="PUT IT ON"]::before { content: "🥽"; }'; document.head.appendChild(st); }
    this.glow.material.opacity = 0.01; await this.E.ready(m); this.glow.visible = false; this.done = true; this.seat(true);
  }
  // nobody's to sit on it: whoever's there gets up first
  seat(on) { const l = this.g.life, s = SPOT[this.g.room.placeId], o = l && l.seats && l.seats.find(o => Math.hypot(o.x - s[0], o.z - s[2]) < 0.25); if (!o) return; if (!on) { if (o.who === TAKEN) o.who = null; return; } if (!o.who) o.who = TAKEN; else if (o.who !== TAKEN && o.who.life) o.who.life.until = 0; }
  // (a tap right on it: before anything else gets asked. The door it's next to thinks it's a bit wider than it is)
  tap(ray) { const H = this.held, p = this.g.player; if (!this.done || this.gone || !H || H.h || this.state !== 'off' || H.L.held || !p.flatMode || p.menuLock || p.handsOff) return false; const m = this.mesh; _s.center.copy(m.position); _s.radius = 0.17; if (!ray.intersectSphere(_s, _a) || _a.distanceTo(ray.origin) > 2.6 || !p.canGrabNow(p.head, m.position, _b3.setFromObject(m))) return false; H.L.grab(H.e); return true; }
  // the chair it's on is one you can pick up: then it's on the floor, and so are they
  chair() { const s = SPOT[this.g.room.placeId], L = this.held.L; if (this.under === undefined) { this.under = null; let bd = 0.4; for (const e of L.list) if (e !== this.held.e && e.size > 0.6 && e.home) { const d = Math.hypot(e.home.x - s[0], e.home.z - s[2]); if (d < bd) { bd = d; this.under = e; } } } const c = this.under; return !c || !(c.heldBy || L.held === c || c.vel || L.centreOf(c, _a).distanceToSquared(c.home) > 0.004); }
  fall(all) { const L = this.held.L, e = this.held.e, s = SPOT[this.g.room.placeId], l = this.g.life, o = l && l.seats && l.seats.find(o => o.who === TAKEN); if (o) o.who = this.under && (this.under.heldBy || L.held === this.under || this.under.vel) ? 'gone' : null; if (this.down && !all) return; if (all) { L.take(e); e.vel = V(0, 0.3, 0); e.spin = V(0.4, 0.6, 0.2); L.flying.add(e); } if (this.down) return; const R = this.g.room, at = R.floorTop || R.floorAt, w = V(); this.drops = this.pair.children.map(c => { c.getWorldPosition(w); return { c, y: ((at ? at.call(R, w.x, w.z) : 0) || 0) + 0.004 - s[1], v: 0.3 }; }); this.down = true; }
  took(h) { this.up = 0; this.near = -0.4; this.fetch(); if (!this.told) { this.told = true; const p = this.g.player; this.E.tell('🥽', this.g.me === 'tommy' ? 'YOUR HEADSET!' : "TOMMY'S HEADSET!", p.flatMode ? 'It\'s still switched on...' : 'It\'s still switched on... Bring it up to your eyes.', 4); } }
  left() { this.up = 0; }
  // (what's inside it, fetched while it's in your hand)
  fetch() { return this.code || (this.code = import('../incept/inside.js').catch(e => { this.code = null; throw e; })); }

  // ---------------------------------------------------------------- on it goes
  wear() { if (this.state !== 'off' || !this.held || !this.held.ready || this.E.calm) return false; this.state = 'on'; this.t = 0; noise(null, (t, p) => { p(0, 0.16, 700, 0.8, 0.25); p(0.12, 0.10, 380, 1, 0.3); }); this.fetch().catch(() => {}); this.lens(true); return true; }
  // the two lenses coming up to your eyes, and the dark round them (a screen: a picture with two holes in it that close; the headset: it goes dark, as for anything that moves you)
  lens(on) {
    if (this.g.player.flatMode) { let d = this.mask; if (on && !d) { d = this.mask = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;opacity:0;transition:opacity .22s'; d.innerHTML = '<svg width="100%" height="100%" viewBox="-50 -50 100 100" preserveAspectRatio="xMidYMid slice"><defs><mask id="xh-m"><rect x="-200" y="-200" width="400" height="400" fill="#fff"/><g style="transition:transform .5s cubic-bezier(.5,0,.8,.4);transform:scale(2.6)"><circle cx="-19" cy="0" r="17" fill="#000"/><circle cx="19" cy="0" r="17" fill="#000"/></g></mask></defs><rect x="-200" y="-200" width="400" height="400" fill="#050507" mask="url(#xh-m)"/></svg>'; document.body.appendChild(d); }
      if (!d) return; const G = d.querySelector('g'); if (on) { G.style.transform = 'scale(2.6)'; d.getBoundingClientRect(); d.style.opacity = '1'; G.style.transform = 'scale(0)'; } else { G.style.transform = 'scale(2.6)'; d.style.opacity = '0'; setTimeout(() => { if (this.mask === d && this.state === 'off') { d.remove(); this.mask = null; } }, 700); } }
    else if (on) this.E.o.app.comfort.blink(null, { out: 0.32, hold: 6, back: 0.4 }); }
  async enter() {
    let M = null; try { M = await this.fetch(); } catch (e) { console.warn('headset', e); } if (this.state !== 'in' || this.E.dead) return;
    if (!M) { this.state = 'off'; this.lens(false); this.g.player.flatMode || this.E.o.app.comfort.cut(); this.E.tell('🪫', 'FLAT BATTERY', "Tommy's had it all night. Try again in a bit.", 3.5); return; }
    this.E.pop.clear(); this.E.found(this.id); this.held.home(); if (this.down || !this.chair()) this.fall(true); const I = new M.Inside(this); this.E.inside = I; I.start(); this.lens(false); }
  // (inside.js: it's off again, and you're back. The very same place, the very same moment)
  out() { this.E.inside = null; this.state = 'off'; this.t = 0; if (this.g.player.flatMode) this.lens(false); this.topped(); }
  // straight out of it, whatever's going on: a new game, out of the headset, the house closing
  stop() { const I = this.E.inside; if (I) { I.stop(); this.E.inside = null; } if (this.state !== 'off') { this.state = 'off'; const c = this.E.o.app.comfort; if (!this.g.player.flatMode && c && c.on) c.cut(); } if (this.mask) { this.mask.remove(); this.mask = null; } }
  off() { this.stop(); }
  reset() { this.stop(); if (this.spin) this.unspin(); if (this.held && !this.gone) { this.held.home(); this.near = 0; } if (this.pair) for (const c of this.pair.children) c.position.y = 0; this.drops = null; this.down = false; }

  // a little top, stood spinning on the chair where the headset is. It goes on a bit longer than it should, and then it isn't there
  topped() { const M = this.E.dead ? null : this.code; if (M) M.then(m => { if (this.E.dead || this.state !== 'off' || this.gone || this.down || !m.top) return; if (this.spin) this.unspin(); const s = SPOT[this.g.room.placeId], t = this.spin = m.top(); t.mesh.position.set(-0.03, 0, 0.165).applyAxisAngle(UP, s[3]).add(_a.set(s[0], s[1] + 0.001, s[2])); t.mesh.scale.setScalar(0.034); this.g.scene.add(t.mesh); this.spinT = 0; }).catch(() => {}); }
  unspin() { const t = this.spin; this.spin = null; if (t) { t.mesh.removeFromParent(); t.dispose(); } }

  update(dt) {
    if (!this.done) { if (!this.made && this.roam) this.late(); return; } if (this.roam === !!this.gone) this.put(this.roam); if (this.gone) return; const p = this.g.player, H = this.held, m = this.mesh; if (this.state === 'off') H.update(dt); const h = H.h, home = !h && m.position.distanceToSquared(H.at0) < 0.01; if (!this.down && !this.chair()) this.fall(home); if (!this.down) this.seat(home);
    if (this.drops) { let n = 0; for (const d of this.drops) { d.v -= 9.8 * dt; d.c.position.y = Math.max(d.y, d.c.position.y + d.v * dt); if (d.c.position.y > d.y) n++; } if (!n) this.drops = null; }
    if (this.spin) { this.spinT += dt; this.spin.update(dt, this.spinT); if (this.spinT > 9) this.unspin(); }
    // the light in it: every so often, and only if you're about
    this.glowT -= dt; if (this.glowT < -2.6) this.glowT = 8 + Math.random() * 9; const near = _a.copy(m.position).distanceToSquared(p.head) < 81, k = h ? 0.62 + 0.08 * Math.sin(this.t * 5) : this.glowT < 0 && near ? Math.sin(-this.glowT / 2.6 * Math.PI) ** 2 * 0.45 : 0, w = this.glow; this.t += dt; if ((w.visible = k > 0.01)) w.material.opacity = k;
    if (this.state === 'off') { if (!h) return; if (!H.ready) return;
      if (H.flat) { return; }
      // up to your eyes with it (it has to have been down first: picked up off a high shelf, it's by your face already)
      const c = p.camera; c.getWorldPosition(_a); const d = m.position.distanceTo(_a) / (p.scale || 1); if (this.near < 0) this.near = d > 0.30 ? 0 : Math.min(-0.01, this.near + dt * 0.2); else if (d < 0.175) { if ((this.near += dt) > 0.14) { H.buzz(0.6, 60); this.wear(); } } else this.near = 0; return; }
    if (this.state === 'on') { // it's on its way: a screen brings it up to your eyes for you
      if (p.flatMode && H.h) { this.up = Math.min(1, this.up + dt / 0.42); H.k = 1; H.place(H.h); const c = p.camera, k = ease(this.up); c.updateWorldMatrix(true, false); c.getWorldQuaternion(_q2); _b.set(0, -0.012, -0.085 - 0.05 * (1 - k)).applyMatrix4(c.matrixWorld); m.position.lerp(_b, k); m.quaternion.slerp(_q2, k); m.updateMatrixWorld(true); }
      if (this.t > (p.flatMode ? 0.62 : 0.36)) { this.state = 'in'; this.enter(); } }
  }
  dispose() { this.stop(); if (this.spin) this.unspin(); if (this.held) this.held.dispose(); if (this.pair) { for (const c of this.pair.children) c.geometry.dispose(); this.pair.removeFromParent(); } if (this.glow) { this.glow.geometry.dispose(); this.glow.material.dispose(); } if (this.mat) this.mat.dispose(); if (this.tex) this.tex.dispose(); this.code = null; }
}
