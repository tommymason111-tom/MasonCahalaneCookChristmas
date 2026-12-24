// BACK OF THE WARDROBE. Wherever coats (or Nan's dresses) hang in either house, there's a draught coming from behind them, and now and then a flake of snow. Push through and you're in a snowy
// wood by a lamp post, and somebody's coming to see who left the door open (wood_look.js: the wood; wood_folk.js: who lives there, and what happens). Home is back through the wardrobe.
//   in the headset: a hand pushed in through the coats, or walk into them (the stick)      anywhere else: walk into them, or tap them
// Free Roam only (Nan's dinner won't wait). It's shut while anybody's in a car, or the secret mode's on (E.calm)
import * as THREE from 'three';
import { sfx } from '../../audio.js';
import { snd } from '../details_sound.js';
import { FAMILY } from '../family.js';
import { Away } from './away.js';
import { FLAKE, squares, plain } from './snowfall.js';
import { Wood, breath, ground, EDGE, LAMP, DOOR, LODGE } from './wood_look.js';
import { Folks } from './wood_folk.js';

const V = () => new THREE.Vector3(), _v = V(), _w = V(), _o = V(), _d = V(), ray2 = new THREE.Ray(), box = new THREE.Box3(), still = () => {}, NEAR = 2.3, BLOWN = 34;
// the draught: flakes blowing out between the coats, drifting down and gone (uN: the way out from them, uBox: how wide, how tall, the floor)
const BLOW = `attribute vec4 iS; uniform vec3 uAt, uBox; uniform vec2 uN; uniform float uT, uK; varying vec2 vU; varying vec3 vK;
  void main() { float life = 2.0 + 1.8 * iS.y, t = fract( uT / life + iS.w ), s = t * life; vec3 p = uAt; p.xz += vec2( uN.y, - uN.x ) * ( ( iS.x - 0.5 ) * uBox.x * ( 0.75 + 0.8 * t ) + 0.05 * sin( s * 3.0 + iS.w * 40.0 ) ) + uN * ( 0.95 * ( 1.0 - exp( - s * 1.1 ) ) * ( 0.45 + 0.9 * iS.y ) - 0.05 );
    p.y = max( p.y + ( iS.z - 0.42 ) * uBox.y + 0.12 * s - ( 0.10 + 0.07 * iS.x ) * s * s + 0.03 * cos( s * 2.6 + iS.x * 30.0 ), uBox.z + 0.012 ); vec4 m = viewMatrix * vec4( p, 1.0 ); float d = - m.z, on = smoothstep( 0.0, 0.10, t ) * ( 1.0 - smoothstep( 0.72, 1.0, t ) ) * smoothstep( iS.w * 0.8, iS.w * 0.8 + 0.2, uK ) * smoothstep( 0.16, 0.34, d ), z = mix( 0.012, 0.024, iS.y * iS.y ) * on, r = s * ( iS.x - 0.5 ) * 3.0 + iS.w * 6.0;
    float was = z; z = max( z, d * 0.0055 * on ); m.xy += mat2( cos( r ), sin( r ), - sin( r ), cos( r ) ) * position.xy * z; vU = position.xy * 2.0; vK = vec3( 1.0 - smoothstep( 0.8, 1.8, d ), clamp( was / max( z, 1e-5 ), 0.0, 1.0 ), iS.x ); gl_Position = projectionMatrix * m; if ( on < 0.01 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`;
// the picture on the pop-up: the lamp post in the snow
const ICON = (g, S) => { g.save(); g.beginPath(); g.arc(S / 2, S / 2, S * 0.5, 0, 7); g.clip(); const k = g.createLinearGradient(0, 0, 0, S); k.addColorStop(0, '#0d1c46'); k.addColorStop(0.7, '#4a6fa8'); g.fillStyle = k; g.fillRect(0, 0, S, S); g.fillStyle = '#16315a'; for (const [x, h] of [[0.12, 0.42], [0.3, 0.3], [0.78, 0.34], [0.93, 0.48]]) { g.beginPath(); g.moveTo(S * x, S * (0.80 - h)); g.lineTo(S * (x + 0.13), S * 0.84); g.lineTo(S * (x - 0.13), S * 0.84); g.fill(); } g.fillStyle = '#eef5ff'; g.beginPath(); g.ellipse(S * 0.5, S * 1.02, S * 0.8, S * 0.24, 0, 0, 7); g.fill();
  const l = g.createRadialGradient(S * 0.52, S * 0.32, 0, S * 0.52, S * 0.32, S * 0.34); l.addColorStop(0, 'rgba(255,220,130,0.95)'); l.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = l; g.fillRect(0, 0, S, S); g.fillStyle = '#10181c'; g.fillRect(S * 0.500, S * 0.42, S * 0.04, S * 0.44); g.beginPath(); g.moveTo(S * 0.43, S * 0.22); g.lineTo(S * 0.61, S * 0.22); g.lineTo(S * 0.57, S * 0.43); g.lineTo(S * 0.47, S * 0.43); g.fill(); g.fillStyle = '#ffe08a'; g.beginPath(); g.moveTo(S * 0.455, S * 0.245); g.lineTo(S * 0.585, S * 0.245); g.lineTo(S * 0.555, S * 0.41); g.lineTo(S * 0.485, S * 0.41); g.fill(); g.fillStyle = '#10181c'; g.beginPath(); g.moveTo(S * 0.52, S * 0.12); g.lineTo(S * 0.63, S * 0.225); g.lineTo(S * 0.41, S * 0.225); g.fill();
  g.fillStyle = '#fff'; for (const [x, y, r] of [[0.2, 0.2, 0.02], [0.33, 0.5, 0.017], [0.7, 0.13, 0.017], [0.82, 0.42, 0.022], [0.68, 0.6, 0.018], [0.14, 0.62, 0.02], [0.36, 0.1, 0.014]]) { g.beginPath(); g.arc(S * x, S * y, S * r, 0, 7); g.fill(); } g.restore(); };

export default class Wardrobe {
  constructor(E) { this.E = E; this.g = E.g; this.ways = []; this.k = 0; this.push = 0; this.told = -1e9; this.t = 0; this.puff = 0; this.armed = true; this.in = [0, 0]; }
  async load() {
    const g = this.g, R = g.room, E = this.E; if (g.modeId !== 'roam') return; this.find(); if (!this.ways.length) return; await this.shine();
    const ua = navigator.userAgent, phone = /iPhone|iPad|Android(?!.*(Quest|Oculus))/i.test(ua) && !/Quest|OculusBrowser/i.test(ua), small = phone || /Quest|OculusBrowser/i.test(ua), W = this.W = new Wood(small); await W.build(); if (E.dead) return; const F = this.F = new Folks(W, { name: (FAMILY[g.me] || {}).name || 'friend', small: phone, get narrow() { return !g.renderer.xr.isPresenting && innerWidth < innerHeight; }, merry: () => E.tell('🦁', 'MERRY CHRISTMAS FROM THE WOOD!', 'Have a chat with them. Home is back through the wardrobe', 5) }); await F.build(breath);
    const l = LODGE, solid = [...W.blocks, { x0: LAMP[0] - 0.26, x1: LAMP[0] + 0.26, z0: LAMP[1] - 0.26, z1: LAMP[1] + 0.26, y1: 4.3 }, { x0: l[0] - 1.9, x1: l[0] + 1.35, z0: l[1] - 1.7, z1: l[1] + 1.2, y1: 3 }];
    this.P = { root: W.root, ground, bounds: EDGE, blocks: solid, flats: [[-30, 30, -34, 12, 1]], start: { x: 0, z: 2.45, yaw: 0 }, light: { sun: [1.05, 1.1, 1.4], dir: [-0.36, 0.7, -0.84], sky: [1.2, 1.32, 1.75], under: [0.85, 0.85, 1.05], haze: 0x2f4678 }, update: (dt) => this.there(dt), tap: (ray) => this.tap(ray), here: () => this.here(), left: () => this.left() };
    this.A = Away.of(E); await this.A.prepare(this.P); if (E.dead) return; { const B = this.P.room.outer; this.P.room.bounds = { ...B, x0: B.x0 - 60, x1: B.x1 + 60, z0: B.z0 - 60, z1: B.z1 + 60 }; }      // (the family can be stood further off than you can walk: alone())
    // a tap on the coats, when you're stood at them
    const base = this.base = R.doorTap; this.tapped = (ray, reach = 3) => { if (this.can() && this.at && this.d < 1.5) { const c = this.at, h = this.hits(c, ray); if (h < Math.min(reach, 2.2)) { let shut = false; for (const q of R.doors || []) if (q !== c.door && q.rayHit && q.group) { const t = q.rayHit(ray); if (t < h - 0.05 && box.setFromObject(q.group).expandByScalar(0.02).containsPoint(ray.at(t, _w))) shut = true; }      // (only if the hit's really on that door: some answer for one across the house)
      if (!shut) { this.go(); return true; } } } return base ? base.call(R, ray, reach) : false; }; R.doorTap = this.tapped;
  }
  // where there are coats: those the house says hang in the open (room.coats), and what's behind any wardrobe door, once it's open
  find() {
    const R = this.g.room, nav = R.nav, L = this.ways; for (const c of R.coats || []) L.push({ ...c, f: R.floorAt ? R.floorAt(c.x + c.nx * 0.5, c.z + c.nz * 0.5) || 0 : 0 });
    for (const d of R.doors || []) { if (!/^(Nan's|the) wardrobe$/.test(d.name || '') || !d.group) continue; d.group.updateWorldMatrix(true, false); box.makeEmpty(); if (d.box) box.copy(d.box).applyMatrix4(d.group.matrixWorld); else { box.min.set(0, 0, -0.02); box.max.set(d.w, d.h, 0.02); box.applyMatrix4(d.group.matrixWorld); } const x = (box.min.x + box.max.x) / 2, z = (box.min.z + box.max.z) / 2, along = box.max.x - box.min.x > box.max.z - box.min.z; let nx = 0, nz = 0, best = 0;
      for (const s of [1, -1]) { const bx = x + (along ? 0 : s * 0.25), bz = z + (along ? s * 0.25 : 0); if ((R.blockers || []).some(b => (b.y1 || 0) > 1.9 && bx > b.x0 && bx < b.x1 && bz > b.z0 && bz < b.z1)) continue; if (!best) { best = 0.1; nx = along ? 0 : s; nz = along ? s : 0; }      // (that side's the wardrobe itself: you come at it from the other, even with a chest of drawers stood in the way)
      for (const r of [0.45, 0.6, 0.8]) { const X = x + (along ? 0 : s * r), Z = z + (along ? s * r : 0), i = nav && nav.idx ? nav.idx(X, Z) : -1; if (i >= 0 && nav.free[i] && 1 / r > best) { best = 1 / r; nx = along ? 0 : s; nz = along ? s : 0; } } } if (!best) continue; const f = R.floorAt ? R.floorAt(x + nx * 0.5, z + nz * 0.5) || 0 : 0; L.push({ x, z, nx, nz, w: along ? box.max.x - box.min.x : box.max.z - box.min.z, d: 0.5, y0: 0.5, y1: 1.72, f, door: d }); }
  }
  // a cold light coming between the coats
  async shine() { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), l = q.createRadialGradient(32, 32, 0, 32, 32, 32); l.addColorStop(0, 'rgba(190,220,255,1)'); l.addColorStop(0.5, 'rgba(120,170,255,0.45)'); l.addColorStop(1, 'rgba(80,130,255,0)'); q.fillStyle = l; q.fillRect(0, 0, 64, 64); const t = this.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = this.glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide })); m.name = 'a draught'; m.userData.live = true; m.raycast = () => {}; m.visible = false; const iS = new Float32Array(BLOWN * 4); for (let i = 0; i < iS.length; i++) iS[i] = Math.random(); this.B = { uAt: { value: V() }, uBox: { value: V() }, uN: { value: new THREE.Vector2(1, 0) }, uT: { value: 0 }, uK: { value: 0 } }; this.blow = plain(new THREE.Mesh(squares([['iS', iS]], BLOWN), new THREE.ShaderMaterial({ name: 'draught', uniforms: this.B, vertexShader: BLOW, fragmentShader: FLAKE, transparent: true, depthWrite: false, toneMapped: false })), 4); m.add(this.blow); this.g.scene.add(m); await this.E.ready(m); }
  can() { const A = this.A; return !!A && !!this.P && this.P.ready && !A.on && !A.busy && !this.E.calm && !this.g.G.over; }
  // how far along a ray it meets the coats
  hits(c, ray) { const a = Math.abs(c.nx) > 0.5; box.min.set(c.x - (a ? c.d : c.w) / 2 - (a ? c.nx * c.d / 2 : 0), c.f + c.y0, c.z - (a ? c.w : c.d) / 2 - (a ? 0 : c.nz * c.d / 2)); box.max.set(c.x + (a ? c.d : c.w) / 2 - (a ? c.nx * c.d / 2 : 0), c.f + c.y1 + 0.05, c.z + (a ? c.w : c.d) / 2 - (a ? 0 : c.nz * c.d / 2)); const p = ray.intersectBox(box, _v); return p ? p.distanceTo(ray.origin) : Infinity; }

  update(dt) {
    if (!this.P) return; this.t += dt; const p = this.g.player, h = p.head, A = this.A; if (A.on || A.busy) { if (this.glow.visible) this.glow.visible = false; return; }
    // the nearest you're stood in front of
    let at = null, bd = NEAR; for (const c of this.ways) { const dx = h.x - c.x, dz = h.z - c.z; if (dx * dx + dz * dz > 9) continue; const n = dx * c.nx + dz * c.nz, s = Math.abs(dx * c.nz - dz * c.nx); if (n < -0.3 || s > c.w / 2 + 0.7 || Math.abs(h.y - c.f - 1.4) > 1) continue; if (c.door && !c.door.isOpen) continue; const d = Math.hypot(Math.max(0, n), Math.max(0, s - c.w / 2)); if (d < bd) { bd = d; at = c; } }
    this.at = at; this.d = bd; if (!at) { this.armed = true; this.push = 0; if (this.k > 0) { this.k = Math.max(0, this.k - dt * 1.5); this.glow.material.opacity = this.k * 0.7; if (!this.k) this.glow.visible = false; } return; }
    if (bd > 1.1) this.armed = true; const G = this.glow, can = this.can(), want = can ? 1 - 0.55 * bd / NEAR : 0; this.k += (want - this.k) * Math.min(1, dt * 2); G.visible = this.k > 0.01; G.position.set(at.x - at.nx * 0.24, at.f + (at.y0 + at.y1) / 2, at.z - at.nz * 0.24); G.rotation.y = Math.atan2(at.nx, at.nz); G.scale.set(at.w * 1.25, (at.y1 - at.y0) * 1.35, 1); G.material.opacity = this.k * (0.55 + 0.15 * Math.sin(this.t * 1.7)); { const B = this.B; B.uAt.value.set(at.x, (at.y0 + at.y1) / 2 + at.f, at.z); B.uBox.value.set(at.w * 0.9, (at.y1 - at.y0) * 0.75, at.f); B.uN.value.set(at.nx, at.nz); B.uT.value = this.t; B.uK.value = this.k; } if (!can) return;
    // the draught: a flake or two blows out, and if you stop there you're told
    if ((this.puff -= dt) < 0) { this.puff = 1.6 + Math.random() * 2.4; sfx('gust', _v.set(at.x, at.f + 1.3, at.z), 0.10); }
    const face = -(p.fwd.x * at.nx + p.fwd.z * at.nz); if (bd < 1.8 && face > 0.6) { this.look = (this.look || 0) + dt; if (this.look > 1.1 && this.t - this.told > 90) { this.told = this.t; this.E.tell('❄️', 'BRRR! THERE\'S A DRAUGHT...', at.door ? 'It\'s coming from the back of the wardrobe. Push through!' : 'It\'s coming from behind the coats. Push through them!', 4.5); snd('windchime', _v.set(at.x, at.f + 1.4, at.z), 0.35); } } else this.look = 0;
    if (!this.armed) return; let go = false; const xr = this.g.renderer.xr.isPresenting; let fwd = 0; if (xr) { for (const q of p.hands) { const s = q.source && q.source.gamepad; if (s && q.source.handedness === 'left') fwd = -(s.axes.length >= 4 ? s.axes[3] : s.axes[1] || 0); } } else if (p.flatMove) fwd = -p.flatMove.z;
    if (bd < 0.85 && face > 0.55 && fwd > 0.3) { this.push += dt; if (this.push > (xr ? 0.55 : 0.45)) go = true; } else this.push = Math.max(0, this.push - dt * 2);
    // a hand in through them
    if (xr) for (let i = 0; i < 2; i++) { const q = p.hands[i]; let k = 0; if (q && q.pos && q.source && !q.held && !q.extra && !q.heldPart && !q.door) { const dx = q.pos.x - at.x, dz = q.pos.z - at.z, n = dx * at.nx + dz * at.nz, s = Math.abs(dx * at.nz - dz * at.nx), y = q.pos.y - at.f; if (n < -0.10 && n > -0.9 && s < at.w / 2 + 0.05 && y > at.y0 - 0.1 && y < at.y1 + 0.1) k = 1; } if (k) { if (!this.in[i]) { sfx('rustle', q.pos, 0.5); q.pulse && q.pulse(0.5, 40); } this.in[i] += dt; if (this.in[i] > 0.38) go = true; } else this.in[i] = 0; }
    if (go) this.go();
  }

  // ---------------------------------------------------------------- through you go
  go() { const c = this.at; if (!c || !this.can()) return; if (!this.A.go(this.P)) return; this.armed = false; this.push = this.in[0] = this.in[1] = 0; _v.set(c.x, c.f + 1.3, c.z); sfx('rustle', _v, 0.8); snd('rustle', _v, 1); for (const q of this.g.player.hands) q.pulse && q.pulse(0.6, 90); }
  here() { const A = this.A; this.alone(); this.W.arrive(A.x, A.z); this.F.arrive(); this.gust = 2; this.back = 0; this.told = 1e9;      // (you know about the draught now)
    this.E.tell(ICON, 'BACK OF THE WARDROBE!', 'You pushed through the coats, and there\'s a WOOD. Home is back through the wardrobe behind you.', 7); snd('windchime', null, 0.5); sfx('gust', null, 0.3); }
  // you've come through on your own: the family (and Teddy) are stood well past the trees, not drawn, not thinking, and put back where they were when you're home
  alone() {
    const A = this.A, g = this.g, S = g.scene, tops = (L) => { const O = new Set(), add = (v, deep) => { if (!v || typeof v !== 'object') return; if (v.isObject3D) { while (v.parent && v.parent !== S) v = v.parent; if (v.parent === S) O.add(v); } else if (deep && (Array.isArray(v) || v instanceof Map || v instanceof Set)) for (const q of v.values()) add(q, 0); }; for (const x of L) if (x) for (const v of Object.values(x)) add(v, 1); return O; };
    const p = g.player, theirs = tops([...g.cast.flatMap(c => [c, c.rag, c.stick, c.props, c.motion]), g.teddy, g.teddy && g.teddy.body, g.teddy && g.teddy.play, g.words]), yours = tops([p, p.reach, g.hud, g.crumbs, g.tint, this.E.pop, this.E.o.app && this.E.o.app.ui, this.E.o.zoom]); yours.add(p.rig); for (const o of theirs) if (!yours.has(o) && !o.isLight && !o.isCamera) A.keep.delete(o); A.sort();
    A.folk.forEach((f, i) => { A.stand(f.c, (i - A.folk.length / 2) * 1.4, 46); A.put(f.c, 'update', still); }); if (g.life) A.put(g.life, 'update', still); if (g.teddy) A.put(g.teddy, 'update', still);
  }
  left() { this.F.leave(); this.armed = false; }
  home() { if (!this.A.on || this.A.on !== this.P || this.A.busy) return; sfx('rustle', null, 0.7); this.A.home({ done: () => { this.armed = false; this.E.tell('🧥', 'HOME AGAIN!', 'You\'ve still got snow on your shoes', 3); snd('creak', null, 0.4); } }); }
  // while you're in the wood
  there(dt) {
    const p = this.g.player, A = this.A, h = _o.set(p.head.x - A.x, p.head.y, p.head.z - A.z); this.F.update(dt, h, p.fwd); this.W.update(dt, h); if ((this.gust -= dt) < 0) { this.gust = 7 + Math.random() * 9; const a = Math.random() * 6.28; sfx('gust', _v.set(p.head.x + Math.sin(a) * 8, 3, p.head.z + Math.cos(a) * 8), 0.22); }
    if (A.busy) return; const xr = this.g.renderer.xr.isPresenting;
    // home: walk into the wardrobe, or put a hand in through the coats
    const face = p.fwd.z, by = h.z > 2.78 && Math.abs(h.x - DOOR[0]) < 1.0; if (by && face > 0.55) { if ((this.back += dt) > 0.5) { this.back = 0; this.home(); return; } } else this.back = 0;
    if (xr) for (let i = 0; i < 2; i++) { const q = p.hands[i]; if (!q || !q.pos || !q.source) { this.in[i] = 0; continue; } const x = q.pos.x - A.x, y = q.pos.y, z = q.pos.z - A.z, f = ground(0, 2.5); if (z > DOOR[1] - 0.22 && Math.abs(x - DOOR[0]) < 0.8 && y > f + 0.3 && y < f + 2.1) { if ((this.in[i] += dt) > 0.3) { this.in[i] = 0; this.home(); return; } } else this.in[i] = 0;
      // (a hand on one of them: they know, and you feel it)
      const w = this.F.at(_d.set(x, y, z), 0.08); if (w) { if (q._pet !== w) { q._pet = w; q._petT = 0; } q._petT += dt; if (w.name === 'The Lion' && (this.pur = (this.pur || 0) - dt) < 0) { this.pur = 0.12; q.pulse && q.pulse(0.35, 60); } if (q._petT > 0.25 && !q._petted) { q._petted = true; q.pulse && q.pulse(0.6, 50); this.F.touch(w); } } else { q._pet = null; q._petted = false; } }
  }
  tap(ray) { const A = this.A; if (!A || !A.on || A.busy) return false; ray2.origin.set(ray.origin.x - A.x, ray.origin.y, ray.origin.z - A.z); ray2.direction.copy(ray.direction); const w = this.F.hit(ray2.origin, ray2.direction, 9), f = ground(0, 3); box.min.set(DOOR[0] - 0.95, f, DOOR[1] - 0.35); box.max.set(DOOR[0] + 0.95, f + 2.4, DOOR[1] + 0.35); const q = ray2.intersectBox(box, _v), d = q ? q.distanceTo(ray2.origin) : Infinity; if (w) return this.F.touch(w) || true; if (d < 4.5) { this.home(); return true; } return false; }
  // the trigger on one of them, in the headset
  press(h, k) { const A = this.A; if (!A || A.on !== this.P || A.busy || !h.pos) return false; const w = this.F.at(_d.set(h.pos.x - A.x, h.pos.y, h.pos.z - A.z), 0.22); if (!w) return false; h.pulse && h.pulse(0.5, 40); this.F.touch(w); return true; }

  off() { this.reset(); }
  reset() { if (this.A && this.P && this.A.on === this.P) this.A.home({ now: true }); this.push = this.in[0] = this.in[1] = 0; this.armed = false; this.k = 0; if (this.glow) { this.glow.visible = false; this.glow.material.opacity = 0; } }
  dispose() { this.reset(); const R = this.g.room; if (this.tapped && R.doorTap === this.tapped) R.doorTap = this.base; if (this.F) this.F.dispose(); if (this.W) this.W.dispose(); if (this.glow) { this.glow.removeFromParent(); this.glow.geometry.dispose(); this.blow.geometry.dispose(); this.blow.material.dispose(); this.glow.material.dispose(); this.tex.dispose(); } this.P = this.F = this.W = null; this.ways.length = 0; }
}
