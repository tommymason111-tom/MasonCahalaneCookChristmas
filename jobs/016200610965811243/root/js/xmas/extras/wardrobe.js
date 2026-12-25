// BACK OF THE WARDROBE. Wherever coats (or Nan's dresses) hang in either house, there's a draught coming from behind them, and now and then a flake of snow. Push through and you're in a snowy
// wood by a lamp post, and somebody's coming to see who left the door open (wood_look.js: the wood; wood_folk.js: who lives there, and what happens). Home is back through the wardrobe.
// It's all said out loud (wood_sounds.js, wood_play.js), and there's something for you to do: warm the lamp, throw snowballs, stroke the lion.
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

const V = () => new THREE.Vector3(), _v = V(), _w = V(), _o = V(), _d = V(), ray2 = new THREE.Ray(), box = new THREE.Box3(), still = () => {}, NEAR = 2.3, SEEN = 7.5, BLOWN = 34, _q = new THREE.Quaternion(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));      // (NEAR: how close you're stood in front of them. SEEN: how far off the light can be seen from)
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
    const ua = navigator.userAgent, phone = /iPhone|iPad|Android(?!.*(Quest|Oculus))/i.test(ua) && !/Quest|OculusBrowser/i.test(ua), small = phone || /Quest|OculusBrowser/i.test(ua), W = this.W = new Wood(small); await W.build(); if (E.dead) return; const F = this.F = new Folks(W, { name: (FAMILY[g.me] || {}).name || 'friend', small: phone, get narrow() { return !g.renderer.xr.isPresenting && innerWidth < innerHeight; }, merry: () => E.tell('🦁', 'MERRY CHRISTMAS FROM THE WOOD!', 'Stay and chat, or throw some more snowballs. Home is back through the wardrobe', 6), ask: (what) => this.ask(what), buzz: (k, ms) => { if (g.renderer.xr.isPresenting) for (const q of g.player.hands) if (q.source && q.pulse) q.pulse(k, ms); } }); await F.build(breath);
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
  // a cold light coming between the coats: behind them, in streaks out through the gaps, and spilt on the floor in front, so there's something to see from across the hall (it's a tint as much as a light, or
  // it'd not show at all against a white cupboard by day). One mesh: fit() lays its three pieces out for whichever coats they are
  async shine() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const q = c.getContext('2d'), D = q.createImageData(256, 128), r = [0.13, 0.31, 0.44, 0.60, 0.73, 0.88], wide = [0.030, 0.045, 0.025, 0.050, 0.028, 0.040], much = [0.6, 0.9, 0.7, 1, 0.75, 0.6]; for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) { const u = (x % 128 + 0.5) / 128, v = (y + 0.5) / 128, d = Math.min(1, Math.hypot(u - 0.5, v - 0.5) * 2), soft = Math.pow(1 - d, 1.3) * (1 + 0.5 * d); let a = soft; if (x > 127) { a = 0; r.forEach((m, i) => { const w = wide[i], e = (u - m - (v - 0.5) * 0.05 * (i - 2.5)) / w; a += much[i] * Math.exp(-e * e); }); a = Math.min(1, a * 0.75 + 0.35) * Math.sin(Math.PI * v) * Math.pow(Math.sin(Math.PI * u), 0.6); } const o = (y * 256 + x) * 4; D.data[o] = D.data[o + 1] = D.data[o + 2] = 255; D.data[o + 3] = Math.round(255 * Math.min(1, a)); } q.putImageData(D, 0, 0);
    const t = this.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = new THREE.BufferGeometry(), uv = []; for (const x0 of [0, 0.5, 0]) uv.push(x0 + 0.004, 0, x0 + 0.496, 0, x0 + 0.496, 1, x0 + 0.004, 1); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const col = []; for (const [k, r, g, b] of [[1, 0.36, 0.78, 1.55], [0.50, 0.62, 1.05, 1.75], [0.72, 0.36, 0.78, 1.55]]) for (let i = 0; i < 4; i++) col.push(r, g, b, k); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex([0, 1, 2, 0, 2, 3, 8, 9, 10, 8, 10, 11, 4, 5, 6, 4, 6, 7]);
    const m = this.glow = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ name: 'the light behind the coats', map: t, vertexColors: true, transparent: true, opacity: 0, premultipliedAlpha: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide })); m.name = 'a draught'; m.userData.live = true; m.raycast = () => {}; m.visible = false; m.frustumCulled = false; const iS = new Float32Array(BLOWN * 4); for (let i = 0; i < iS.length; i++) iS[i] = Math.random(); this.B = { uAt: { value: V() }, uBox: { value: V() }, uN: { value: new THREE.Vector2(1, 0) }, uT: { value: 0 }, uK: { value: 0 } }; this.blow = plain(new THREE.Mesh(squares([['iS', iS]], BLOWN), new THREE.ShaderMaterial({ name: 'draught', uniforms: this.B, vertexShader: BLOW, fragmentShader: FLAKE, transparent: true, depthWrite: false, toneMapped: false })), 4); m.add(this.blow); this.g.scene.add(m); await this.E.ready(m);
  }
  // (x: along them, y: up from the floor, z: out from their front)
  fit(c) {
    if (this.fits === c) return; this.fits = c; const G = this.glow, P = G.geometry.attributes.position, w = c.w, m = (c.y0 + c.y1) / 2, h = (c.y1 - c.y0) / 2, back = -Math.min(0.24, (c.d || 0.42) - 0.03); G.position.set(c.x, c.f, c.z); G.rotation.y = Math.atan2(c.nx, c.nz); let i = 0; const four = (...L) => { for (const [x, y, z] of L) P.setXYZ(i++, x, y, z); };
    four([-w * 0.95, m - h * 1.65, back], [w * 0.95, m - h * 1.65, back], [w * 0.95, m + h * 1.6, back], [-w * 0.95, m + h * 1.6, back]); four([-w * 0.52, m - h * 1.15, 0.03], [w * 0.52, m - h * 1.15, 0.03], [w * 0.52, m + h * 1.12, 0.03], [-w * 0.52, m + h * 1.12, 0.03]); four([-w * 1.05, 0.014, 1.30], [w * 1.05, 0.014, 1.30], [w * 1.05, 0.014, -0.50], [-w * 1.05, 0.014, -0.50]); P.needsUpdate = true;
    const B = this.B; B.uAt.value.set(c.x, m + c.f, c.z); B.uBox.value.set(w * 0.9, h * 1.5, c.f); B.uN.value.set(c.nx, c.nz);
  }
  // the light, from as far off as you can see them (d: how far)
  light(dt, h, can) {
    let c = null, bd = SEEN; for (const q of this.ways) { const dx = h.x - q.x, dz = h.z - q.z, n = dx * q.nx + dz * q.nz, d = Math.hypot(dx, dz); if (d >= bd || n < -0.3 || Math.abs(h.y - q.f - 1.4) > 1.1 || (q.door && !q.door.isOpen)) continue; bd = d; c = q; } const G = this.glow; if (c && this.fits !== c && this.k > 0.02) c = null;      // (one goes out before the next comes on)
    const want = c && can ? (0.72 + 0.28 * clamp((4 - bd) / 2.5, 0, 1)) * clamp((SEEN - bd) / 1.5, 0, 1) : 0; if (c && want) this.fit(c); this.k += clamp(want - this.k, -dt * 1.5, dt * 0.9); if (this.k < 0.004) { if (G.visible) G.visible = false; return; }
    G.visible = true; G.material.opacity = this.k * (0.86 + 0.10 * Math.sin(this.t * 1.3) + 0.04 * Math.sin(this.t * 3.7)); this.B.uT.value = this.t; this.B.uK.value = this.k * clamp((6.2 - bd) / 2, 0, 1); this.blow.visible = this.B.uK.value > 0.01;
  }
  can() { const A = this.A; return !!A && !!this.P && this.P.ready && !A.on && !A.busy && !this.E.calm && !this.g.G.over; }
  // how far along a ray it meets the coats
  hits(c, ray) { const a = Math.abs(c.nx) > 0.5; box.min.set(c.x - (a ? c.d : c.w) / 2 - (a ? c.nx * c.d / 2 : 0), c.f + c.y0, c.z - (a ? c.w : c.d) / 2 - (a ? 0 : c.nz * c.d / 2)); box.max.set(c.x + (a ? c.d : c.w) / 2 - (a ? c.nx * c.d / 2 : 0), c.f + c.y1 + 0.05, c.z + (a ? c.w : c.d) / 2 - (a ? 0 : c.nz * c.d / 2)); const p = ray.intersectBox(box, _v); return p ? p.distanceTo(ray.origin) : Infinity; }

  update(dt) {
    if (!this.P) return; this.t += dt; const p = this.g.player, h = p.head, A = this.A; if (A.on || A.busy) { if (this.glow.visible) this.glow.visible = false; return; }
    // the nearest you're stood in front of
    const can = this.can(); this.light(dt, h, can); let at = null, bd = NEAR; for (const c of this.ways) { const dx = h.x - c.x, dz = h.z - c.z; if (dx * dx + dz * dz > 9) continue; const n = dx * c.nx + dz * c.nz, s = Math.abs(dx * c.nz - dz * c.nx); if (n < -0.3 || s > c.w / 2 + 0.7 || Math.abs(h.y - c.f - 1.4) > 1) continue; if (c.door && !c.door.isOpen) continue; const d = Math.hypot(Math.max(0, n), Math.max(0, s - c.w / 2)); if (d < bd) { bd = d; at = c; } }
    this.at = at; this.d = bd; if (!at) { this.armed = true; this.push = 0; return; }
    if (bd > 1.1) this.armed = true; if (!can) return;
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
  go() { const c = this.at; if (!c || !this.can()) return; if (!this.A.go(this.P)) return; this.F.snd.open(this.F.done); this.armed = false; this.push = this.in[0] = this.in[1] = 0; _v.set(c.x, c.f + 1.3, c.z); sfx('rustle', _v, 0.8); snd('rustle', _v, 1); for (const q of this.g.player.hands) q.pulse && q.pulse(0.6, 90); }
  here() { const A = this.A; this.alone(); this.W.arrive(A.x, A.z); this.F.arrive(); this.gust = 2; this.back = 0; this.kick = 0; this.told = 1e9;      // (you know about the draught now)
    this.E.tell(ICON, 'BACK OF THE WARDROBE!', 'You pushed through the coats, and there\'s a WOOD. Home is back through the wardrobe behind you.', 4); snd('windchime', null, 0.5); if (!this.F.snd.fx('through', null, 0.7)) sfx('gust', null, 0.3); }
  // what they'd like you to do, and how
  ask(what) { const xr = this.g.renderer.xr.isPresenting, tap = matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click', [i, t, l] = { lamp: ['🧊', 'WARM UP THE LAMP!', xr ? 'Walk up to the frozen lamp post, or point at it and pull the trigger' : `Walk up to the frozen lamp post, or ${tap.toLowerCase()} it`], snow: ['❄️', 'SNOWBALL FIGHT!', xr ? 'Point at the Snow Queen and pull the trigger' : `${tap} the Snow Queen to throw one at her`], lion: ['🦁', 'STROKE THE LION', xr ? 'Walk up and put your hand on his mane' : `${tap} his mane, or walk right up to him`] }[what]; this.E.tell(i, t, l, what === 'snow' ? 4.5 : 5.5); }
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
      if (this.F.feel(_d.set(x, y, z))) { q.pulse && q.pulse(0.8, 200); continue; }      // (a warm hand on the frozen lamp)
      // (a hand on one of them: they know, and you feel it)
      const w = this.F.at(_d.set(x, y, z), 0.08); if (w) { if (q._pet !== w) { q._pet = w; q._petT = 0; } q._petT += dt; if (w.name === 'The Lion' && (this.pur = (this.pur || 0) - dt) < 0) { this.pur = 0.12; q.pulse && q.pulse(0.35, 60); } if (q._petT > 0.25 && !q._petted) { q._petted = true; q.pulse && q.pulse(0.6, 50); this.F.touch(w); } } else { q._pet = null; q._petted = false; } }
  }
  // tapped, or clicked: the wardrobe takes you home, the lamp's warmed, one of them has a word with you, and anywhere else it's a snowball (in a fight, it's always a snowball)
  tap(ray) {
    const A = this.A, F = this.F; if (!A || !A.on || A.busy) return false; ray2.origin.set(ray.origin.x - A.x, ray.origin.y, ray.origin.z - A.z); const o = ray2.origin, d = ray2.direction.copy(ray.direction), w = F.hit(o, d, 9), f = ground(0, 3); if (!w && F.want === 'lamp' && F.post_(o, d)) return F.warmed();
    box.min.set(DOOR[0] - 0.95, f, DOOR[1] - 0.35); box.max.set(DOOR[0] + 0.95, f + 2.4, DOOR[1] + 0.35); const q = w ? null : ray2.intersectBox(box, _v), far = q ? q.distanceTo(o) : Infinity; if (far < 4.5) { this.home(); return true; } if (w && !F.duel) return F.touch(w) || true; F.toss(o, d); return true;
  }
  // the trigger, in the headset: on one of them, on the lamp, or it's a snowball
  press(h, k) {
    const A = this.A, F = this.F; if (!A || A.on !== this.P || A.busy || !h.pos) return false; const w = F.at(_d.set(h.pos.x - A.x, h.pos.y, h.pos.z - A.z), 0.22); if (w && !F.duel) { h.pulse && h.pulse(0.5, 40); F.touch(w); return true; }
    if (k !== 'sel' || h.held || !h.ctrl) return false; h.ctrl.getWorldQuaternion(_q); const o = ray2.origin.copy(_d), d = ray2.direction.set(0, 0, -1).applyQuaternion(_q); if (F.want === 'lamp' && F.post_(o, d)) { h.pulse && h.pulse(0.6, 80); return F.warmed(); } const who = F.duel ? null : F.hit(o, d, 5); if (who && who !== F.queen) { h.pulse && h.pulse(0.4, 40); F.touch(who); return true; } if (F.toss(o, d)) h.pulse && h.pulse(0.5, 60); return true;
  }

  off() { this.reset(); }
  reset() { if (this.A && this.P && this.A.on === this.P) this.A.home({ now: true }); this.push = this.in[0] = this.in[1] = 0; this.armed = false; this.k = 0; if (this.glow) { this.glow.visible = false; this.glow.material.opacity = 0; } }
  dispose() { this.reset(); const R = this.g.room; if (this.tapped && R.doorTap === this.tapped) R.doorTap = this.base; if (this.F) this.F.dispose(); if (this.W) this.W.dispose(); if (this.glow) { this.glow.removeFromParent(); this.glow.geometry.dispose(); this.blow.geometry.dispose(); this.blow.material.dispose(); this.glow.material.dispose(); this.tex.dispose(); } this.P = this.F = this.W = null; this.ways.length = 0; }
}
