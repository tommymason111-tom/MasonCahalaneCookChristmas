// BACK OF THE WARDROBE. One wardrobe in each house, in one of the bedrooms (WAY): there's a warm orange light coming through the cracks round its doors (leak()).
// Open it, and it's behind the clothes, with a draught coming from it and now and then a flake of snow. Walk in between them and you're in a snowy
// wood by a lamp post, and somebody's coming to see who left the door open (wood_look.js: the wood; wood_folk.js: who lives there, and what happens). Home is back through the wardrobe.
// It's all said out loud (wood_sounds.js, wood_play.js), and there's something for you to do: warm the lamp, throw snowballs, stroke the lion.
// You just walk in, and just walk out again: on the stick, on your own two feet in the headset, on a phone or with the keys. Nothing to press or grab (walkIn, through). The coats brush past, it's dark for
// a moment, and there's snow under your feet: you never stop, and you come out going the way you were going. (A tap on the coats does it too, for anyone who tries that)
// Nobody's ever held up by it: only the light through the cracks is made as you come in, a few lines of its picture at a time. The wood's made in the background, a thousandth and a half of a second of each
// picture (wood_look.js breath), and not begun till you've been in for a while (LATER) or you're on your way to it (CLOSE). Get there first and you're in the dark among the coats for the moment it takes.
// Free Roam only (Nan's dinner won't wait). It's shut while anybody's in a car, or the secret mode's on (E.calm)
import * as THREE from 'three';
import { sfx } from '../../audio.js';
import { snd } from '../details_sound.js';
import { FAMILY } from '../family.js';
import { Away } from './away.js';
import { FLAKE, squares, plain } from './snowfall.js';
import { Wood, breath, hurry, ground, EDGE, SIDE, LAMP, DOOR, LODGE } from './wood_look.js';
import { Folks } from './wood_folk.js';
import { WoodSounds } from './wood_sounds.js';
import { picture } from '../../pace.js';

// which wardrobe, in each house: the red bedroom's, the pair in the corner of the spare room (whichever of its doors are within half a metre of here, across the floor), and how bright its light is (it's up against black mirrors at Sandy Bay)
const WAY = { 'Sandy Bay': { at: [-8.84, -4.3], big: 1.45 }, 'Tewkes Road': { at: [0.34, -6.07], big: 1 } };
const SOFT = 0.75;      // (how bright the light through the cracks is: there to be spotted, not shouting)
const V = () => new THREE.Vector3(), _v = V(), _w = V(), _o = V(), _d = V(), ray2 = new THREE.Ray(), box = new THREE.Box3(), still = () => {}, FRONT = DOOR[1] - 0.31, DEEP = 0.3, WALK = { out: 0.18, hold: 0.04, back: 0.6 }, NEAR = 2.3, SEEN = 7.5, CLOSE = 6, LATER = 20, BLOWN = 34, _q = new THREE.Quaternion(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));      // (FRONT: where the wardrobe in the wood opens. DEEP: how far in you can go. WALK: how quickly it's dark and light again when you walk. NEAR: how close you're stood in front of them. SEEN: how far off the light can be seen from. CLOSE, LATER: when the wood's begun, metres and seconds)
// the draught: flakes blowing out between the coats, drifting down and gone (uN: the way out from them, uBox: how wide, how tall, the floor)
const BLOW = `attribute vec4 iS; uniform vec3 uAt, uBox; uniform vec2 uN; uniform float uT, uK; varying vec2 vU; varying vec3 vK;
  void main() { float life = 2.0 + 1.8 * iS.y, t = fract( uT / life + iS.w ), s = t * life; vec3 p = uAt; p.xz += vec2( uN.y, - uN.x ) * ( ( iS.x - 0.5 ) * uBox.x * ( 0.75 + 0.8 * t ) + 0.05 * sin( s * 3.0 + iS.w * 40.0 ) ) + uN * ( 0.95 * ( 1.0 - exp( - s * 1.1 ) ) * ( 0.45 + 0.9 * iS.y ) - 0.05 );
    p.y = max( p.y + ( iS.z - 0.42 ) * uBox.y + 0.12 * s - ( 0.10 + 0.07 * iS.x ) * s * s + 0.03 * cos( s * 2.6 + iS.x * 30.0 ), uBox.z + 0.012 ); vec4 m = viewMatrix * vec4( p, 1.0 ); float d = - m.z, on = smoothstep( 0.0, 0.10, t ) * ( 1.0 - smoothstep( 0.72, 1.0, t ) ) * smoothstep( iS.w * 0.8, iS.w * 0.8 + 0.2, uK ) * smoothstep( 0.16, 0.34, d ), z = mix( 0.012, 0.024, iS.y * iS.y ) * on, r = s * ( iS.x - 0.5 ) * 3.0 + iS.w * 6.0;
    float was = z; z = max( z, d * 0.0055 * on ); m.xy += mat2( cos( r ), sin( r ), - sin( r ), cos( r ) ) * position.xy * z; vU = position.xy * 2.0; vK = vec3( 1.0 - smoothstep( 0.8, 1.8, d ), clamp( was / max( z, 1e-5 ), 0.0, 1.0 ), iS.x ); gl_Position = projectionMatrix * m; if ( on < 0.01 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`;
// the picture on the pop-up: the lamp post in the snow
const ICON = (g, S) => { g.save(); g.beginPath(); g.arc(S / 2, S / 2, S * 0.5, 0, 7); g.clip(); const k = g.createLinearGradient(0, 0, 0, S); k.addColorStop(0, '#0d1c46'); k.addColorStop(0.7, '#4a6fa8'); g.fillStyle = k; g.fillRect(0, 0, S, S); g.fillStyle = '#16315a'; for (const [x, h] of [[0.12, 0.42], [0.3, 0.3], [0.78, 0.34], [0.93, 0.48]]) { g.beginPath(); g.moveTo(S * x, S * (0.80 - h)); g.lineTo(S * (x + 0.13), S * 0.84); g.lineTo(S * (x - 0.13), S * 0.84); g.fill(); } g.fillStyle = '#eef5ff'; g.beginPath(); g.ellipse(S * 0.5, S * 1.02, S * 0.8, S * 0.24, 0, 0, 7); g.fill();
  const l = g.createRadialGradient(S * 0.52, S * 0.32, 0, S * 0.52, S * 0.32, S * 0.34); l.addColorStop(0, 'rgba(255,220,130,0.95)'); l.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = l; g.fillRect(0, 0, S, S); g.fillStyle = '#10181c'; g.fillRect(S * 0.500, S * 0.42, S * 0.04, S * 0.44); g.beginPath(); g.moveTo(S * 0.43, S * 0.22); g.lineTo(S * 0.61, S * 0.22); g.lineTo(S * 0.57, S * 0.43); g.lineTo(S * 0.47, S * 0.43); g.fill(); g.fillStyle = '#ffe08a'; g.beginPath(); g.moveTo(S * 0.455, S * 0.245); g.lineTo(S * 0.585, S * 0.245); g.lineTo(S * 0.555, S * 0.41); g.lineTo(S * 0.485, S * 0.41); g.fill(); g.fillStyle = '#10181c'; g.beginPath(); g.moveTo(S * 0.52, S * 0.12); g.lineTo(S * 0.63, S * 0.225); g.lineTo(S * 0.41, S * 0.225); g.fill();
  g.fillStyle = '#fff'; for (const [x, y, r] of [[0.2, 0.2, 0.02], [0.33, 0.5, 0.017], [0.7, 0.13, 0.017], [0.82, 0.42, 0.022], [0.68, 0.6, 0.018], [0.14, 0.62, 0.02], [0.36, 0.1, 0.014]]) { g.beginPath(); g.arc(S * x, S * y, S * r, 0, 7); g.fill(); } g.restore(); };

// a picture straight from its numbers (a canvas to draw it on took a hundredth of a second to be had, all in one piece)
const soft = (D, w, h) => { const t = new THREE.DataTexture(D, w, h); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };

export default class Wardrobe {
  constructor(E) { this.let = this.slowed = this.brushed = false; this.w = { n: 9, s: 0, v: 0, u: 0, in: 0, t: -9 }; this.rx = this.rz = 0; this.from = null; this.E = E; this.g = E.g; this.ways = []; this.k = 0; this.told = -1e9; this.t = 0; this.puff = 0; this.armed = true; this.leaks = []; this.peek = 0; this.been = 0; this.goes = 0; this.begun = this.sent = false; }
  async load() {
    const g = this.g, R = g.room; if (g.modeId !== 'roam') return; this.find(); if (!this.ways.length) return; this.S = new WoodSounds(); this.A = Away.of(this.E); await this.shine(); await this.crack();
    // a tap on the coats, when you're stood at them
    const base = this.base = R.doorTap; this.tapped = (ray, reach = 3) => { if (this.can() && this.at && this.d < 1.5) { let c = this.at, h = this.hits(c, ray); for (const q of this.ways) if (q !== c && q.g && q.g === c.g && (!q.door || q.door.isOpen)) { const k = this.hits(q, ray); if (k < h) { h = k; c = q; } } if (h < Math.min(reach, 2.2)) {      // (either half of a pair)
      let shut = false; for (const q of R.doors || []) if (q !== c.door && q.rayHit && q.group) { const t = q.rayHit(ray); if (t < h - 0.05 && box.setFromObject(q.group).expandByScalar(0.02).containsPoint(ray.at(t, _w))) shut = true; }      // (only if the hit's really on that door: some answer for one across the house)
      if (!shut) { this.go(); return true; } } } return base ? base.call(R, ray, reach) : false; }; R.doorTap = this.tapped;
  }
  // THE WOOD ITSELF, on the side
  begin() { if (this.begun) return; this.begun = true; this.lost = false; this.make().catch(e => { if (this.E.dead) return; console.warn('the wood', e); this.lost = true; this.P = null; if (this.W) this.W.dispose(); this.W = this.F = null; if (++this.goes < 3) { this.begun = false; this.been = 0; } }).finally(() => hurry(false)); }      // (it couldn't be had: another go in a while)
  async make() {
    const g = this.g, E = this.E, S = this.S; await picture(); S.fetch(); await picture(); if (E.dead) return;
    const ua = navigator.userAgent, phone = /iPhone|iPad|Android(?!.*(Quest|Oculus))/i.test(ua) && !/Quest|OculusBrowser/i.test(ua), small = phone || /Quest|OculusBrowser/i.test(ua), W = this.W = new Wood(small); await W.build(); if (E.dead) return; const F = this.F = new Folks(W, { snd: S, name: (FAMILY[g.me] || {}).name || 'friend', small: phone, get narrow() { return !g.renderer.xr.isPresenting && innerWidth < innerHeight; }, merry: () => E.tell('🦁', 'MERRY CHRISTMAS FROM THE WOOD!', 'Stay and chat, or throw some more snowballs. Home is back through the wardrobe', 6), ask: (what) => this.ask(what), buzz: (k, ms) => { if (g.renderer.xr.isPresenting) for (const q of g.player.hands) if (q.source && q.pulse) q.pulse(k, ms); } }); await F.build(breath); if (E.dead) return;
    const l = LODGE, solid = [...W.blocks, { x0: LAMP[0] - 0.26, x1: LAMP[0] + 0.26, z0: LAMP[1] - 0.26, z1: LAMP[1] + 0.26, y1: 4.3 }, { x0: l[0] - 1.9, x1: l[0] + 1.35, z0: l[1] - 1.7, z1: l[1] + 1.2, y1: 3 }, ...[-1, 1].map(s => ({ x0: Math.min(s * 0.72, s * 14), x1: Math.max(s * 0.72, s * 14), z0: SIDE, z1: 9, y1: 4.5 }))];      // (the last two: either side of the wardrobe)
    const P = { root: W.root, ground, bounds: EDGE, blocks: solid, flats: [[-30, 30, -34, 12, 1]], start: { x: 0, z: 2.45, yaw: 0 }, light: { sun: [1.05, 1.1, 1.4], dir: [-0.36, 0.7, -0.84], sky: [1.2, 1.32, 1.75], under: [0.85, 0.85, 1.05], haze: 0x2f4678 }, update: (dt) => this.there(dt), tap: (ray) => this.tap(ray), here: () => this.here(), left: () => this.left() };
    await this.A.prepare(P, breath); if (E.dead) return; { const B = P.room.outer; P.room.bounds = { ...B, x0: B.x0 - 60, x1: B.x1 + 60, z0: B.z0 - 60, z1: B.z1 + 60 }; } this.P = P;      // (the family can be stood further off than you can walk: alone())
  }
  // its shapes to the graphics chip, one to a picture, once you're near enough to be going (five megabytes: the first picture there had the lot to wait for, or they'd be there for nothing). By a stand-in with the same numbers in it, none of which is drawn (early.js)
  async send() {
    this.sent = null; const L = new Set(), S = this.g.scene; this.W.root.traverse(o => { if (o.geometry && !o.isSprite) L.add(o.geometry); });
    for (const g of L) { if (this.E.dead) return; const b = new THREE.BufferGeometry(), q = new THREE.Mesh(b, this.glow.material); b.attributes = g.attributes; b.index = g.index; b.boundingSphere = new THREE.Sphere(); b.setDrawRange(0, 0); q.name = 'getting ready'; q.userData.live = true; q.frustumCulled = q.matrixAutoUpdate = false; q.raycast = () => {}; S.add(q); try { await picture(); } finally { q.removeFromParent(); b.attributes = {}; b.index = null; b.dispose(); } }
    this.sent = true;
  }
  // somewhere to go: the wood, null (it's not ready yet), or false (it's not coming)
  place() { return this.lost ? false : this.P && this.sent ? this.P : null; }
  // what's behind the one wardrobe's doors, once they're open
  find() {
    const R = this.g.room, nav = R.nav, L = this.ways, Y = WAY[R.name]; if (!Y) return;
    for (const d of R.doors || []) { if (d.name !== 'the wardrobe' || !d.group) continue; d.group.updateWorldMatrix(true, false); box.makeEmpty(); if (d.box) box.copy(d.box).applyMatrix4(d.group.matrixWorld); else { box.min.set(0, 0, -0.02); box.max.set(d.w, d.h, 0.02); box.applyMatrix4(d.group.matrixWorld); } const x = (box.min.x + box.max.x) / 2, z = (box.min.z + box.max.z) / 2; if (Math.hypot(x - Y.at[0], z - Y.at[1]) > 0.5) continue; const along = box.max.x - box.min.x > box.max.z - box.min.z; let nx = 0, nz = 0, best = 0;
      for (const s of [1, -1]) { const bx = x + (along ? 0 : s * 0.25), bz = z + (along ? s * 0.25 : 0); if ((R.blockers || []).some(b => (b.y1 || 0) > 1.9 && bx > b.x0 && bx < b.x1 && bz > b.z0 && bz < b.z1)) continue; if (!best) { best = 0.1; nx = along ? 0 : s; nz = along ? s : 0; }      // (that side's the wardrobe itself: you come at it from the other, even with a chest of drawers stood in the way)
      for (const r of [0.45, 0.6, 0.8]) { const X = x + (along ? 0 : s * r), Z = z + (along ? s * r : 0), i = nav && nav.idx ? nav.idx(X, Z) : -1; if (i >= 0 && nav.free[i] && 1 / r > best) { best = 1 / r; nx = along ? 0 : s; nz = along ? s : 0; } } } if (!best) continue; const f = R.floorAt ? R.floorAt(x + nx * 0.5, z + nz * 0.5) || 0 : 0; L.push({ x, z, nx, nz, w: along ? box.max.x - box.min.x : box.max.z - box.min.z, d: 0.5, y0: 0.5, y1: 1.72, f, door: d }); }
    // (the opening you walk in at: this door's, and its other half's, if it's one of a pair)
    for (const c of L) { if (c.g) continue; const D = L.filter(q => q.nx === c.nx && q.nz === c.nz && Math.hypot(q.x - c.x, q.z - c.z) < (q.w + c.w) / 2 + 0.1), t = D.map(q => (q.x - c.x) * c.nz - (q.z - c.z) * c.nx), a = Math.min(...D.map((q, i) => t[i] - q.w / 2)), b = Math.max(...D.map((q, i) => t[i] + q.w / 2)), g = { x: c.x + c.nz * (a + b) / 2, z: c.z - c.nx * (a + b) / 2, half: (b - a) / 2, doors: D.map(q => q.door), box: null }; for (const q of D) q.g = g; }
  }
  // the lamp post's light coming between the coats: behind them, in streaks out through the gaps, and spilt on the floor in front, so there's something to see from across the hall (it's a tint as much as a light, or
  // it'd not show at all against a white cupboard by day). One mesh: fit() lays its three pieces out for whichever coats they are
  // (forceSinglePass: flat sheets of light, all facing the one way, so once is enough. Without it three.js drew it twice over, back then front, and worked out its shader from scratch both times, every picture)
  async shine() {
    const D = new Uint8Array(256 * 128 * 4), r = [0.13, 0.31, 0.44, 0.60, 0.73, 0.88], wide = [0.030, 0.045, 0.025, 0.050, 0.028, 0.040], much = [0.6, 0.9, 0.7, 1, 0.75, 0.6]; for (let y = 0; y < 128; y++) { await breath(); for (let x = 0; x < 256; x++) { const u = (x % 128 + 0.5) / 128, v = (y + 0.5) / 128, d = Math.min(1, Math.hypot(u - 0.5, v - 0.5) * 2), soft = (1 - d) * (1 + 0.45 * d); let a = soft; if (x > 127) { a = 0; r.forEach((m, i) => { const w = wide[i], e = (u - m - (v - 0.5) * 0.05 * (i - 2.5)) / w; a += much[i] * Math.exp(-e * e); }); a = Math.min(1, a * 0.95 + 0.12) * Math.sin(Math.PI * v) * Math.pow(Math.sin(Math.PI * u), 0.6); } const o = ((127 - y) * 256 + x) * 4; D[o] = D[o + 1] = D[o + 2] = 255; D[o + 3] = Math.round(255 * Math.min(1, a)); } } await breath();
    this.tex = soft(D, 256, 128); await breath(); const t = this.tex, g = new THREE.BufferGeometry(), uv = []; for (const x0 of [0, 0.5, 0]) uv.push(x0 + 0.004, 0, x0 + 0.496, 0, x0 + 0.496, 1, x0 + 0.004, 1); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const col = []; for (const [k, r, g, b] of [[1, 1.62, 0.76, 0.20], [0.50, 1.80, 1.02, 0.42], [1, 1.60, 0.68, 0.16]]) for (let i = 0; i < 4; i++) col.push(r, g, b, k); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex([0, 1, 2, 0, 2, 3, 8, 9, 10, 8, 10, 11, 4, 5, 6, 4, 6, 7]);
    const m = this.glow = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ name: 'the light behind the coats', map: t, vertexColors: true, transparent: true, opacity: 0, premultipliedAlpha: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide, forceSinglePass: true })); m.name = 'a draught'; m.userData.live = true; m.raycast = () => {}; m.visible = false; m.frustumCulled = false; const iS = new Float32Array(BLOWN * 4); for (let i = 0; i < iS.length; i++) iS[i] = Math.random(); this.B = { uAt: { value: V() }, uBox: { value: V() }, uN: { value: new THREE.Vector2(1, 0) }, uT: { value: 0 }, uK: { value: 0 } }; this.blow = plain(new THREE.Mesh(squares([['iS', iS]], BLOWN), new THREE.ShaderMaterial({ name: 'draught', uniforms: this.B, vertexShader: BLOW, fragmentShader: FLAKE, transparent: true, depthWrite: false, toneMapped: false })), 4); m.add(this.blow); this.g.scene.add(m); await this.E.ready(m);
  }
  // THE LIGHT THROUGH THE CRACKS: a shut door with the light behind it. A bright line down each edge with a glow either side of it, thin blades of it standing out into the room, and a fan of it along the
  // floor. One little mesh a door, laid out from the door itself the first time it's found shut, and gone as it opens
  async crack() {
    const D = new Uint8Array(128 * 128 * 4), S = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    for (let y = 0; y < 128; y++) { await breath(); for (let x = 0; x < 128; x++) { const v = (y + 0.5) / 128, u = (x % 64 + 0.5) / 64, ends = S(0, 0.10, v) * S(0, 0.10, 1 - v), m = (u - 0.5) * 2, a = x < 64 ? Math.exp(-m * m * 9) * (1 - S(0.8, 1, Math.abs(m))) * ends * (0.86 + 0.14 * Math.sin(v * 21 + 1)) : Math.pow(1 - u, 1.7) * S(0, 0.34, v) * S(0, 0.34, 1 - v), o = ((127 - y) * 128 + x) * 4; D[o] = D[o + 1] = D[o + 2] = 255; D[o + 3] = Math.round(255 * clamp(a, 0, 1)); } } await breath();
    const t = this.tex2 = soft(D, 128, 128); await breath(); for (const w of this.ways) this.leaks.push({ door: w.door, out: [w.nx, w.nz], f: w.f, big: WAY[this.g.room.name].big });
    for (const L of this.leaks) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(48 * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(48 * 2), 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(48 * 4), 4)); const ix = []; for (let i = 0; i < 48; i += 4) ix.push(i, i + 1, i + 2, i, i + 2, i + 3); g.setIndex(ix);
      const side = (s) => new THREE.MeshBasicMaterial({ name: 'light through the cracks', map: t, vertexColors: true, transparent: true, opacity: 0, premultipliedAlpha: true, depthWrite: false, fog: false, toneMapped: false, side: s }); g.addGroup(0, ix.length, 0); g.addGroup(0, ix.length, 1);
      // (its blades cross its edges, so which is drawn first shows, just: the backs and then the fronts, as three.js does it for a thing with two sides, but with a material each, so neither's shader is worked out afresh every picture)
      const m = L.mesh = new THREE.Mesh(g, [side(THREE.BackSide), side(THREE.FrontSide)]); m.name = 'light through the cracks'; m.userData.live = true; m.raycast = () => {}; m.visible = false; m.frustumCulled = false; L.k = 0; this.g.scene.add(m); await this.E.ready(m); }
  }
  // laid out round a shut door, on its face
  lay(L) {
    const d = L.door; d.group.updateWorldMatrix(true, false); if (d.box) box.copy(d.box); else { box.min.set(0, 0, -0.02); box.max.set(d.w || 0.8, d.h || 2, 0.02); } box.applyMatrix4(d.group.matrixWorld);
    const along = box.max.x - box.min.x > box.max.z - box.min.z, cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2, [nx, nz] = L.out;
    const w = along ? box.max.x - box.min.x : box.max.z - box.min.z, half = (along ? box.max.z - box.min.z : box.max.x - box.min.x) / 2, y0 = box.min.y, y1 = box.max.y, G = L.mesh.geometry, P = G.attributes.position, T = G.attributes.uv, C = G.attributes.color; let i = 0;
    // (s: along it, y: up, o: out from its face)
    const B = L.big, put = (s, y, o, u, v, c) => { P.setXYZ(i, cx + nz * s + nx * (half + o), y, cz - nx * s + nz * (half + o)); T.setXY(i, u, v); C.setXYZW(i++, c[0], c[1], c[2], Math.min(1, c[3] * B)); }, CORE = [1.9, 1.12, 0.42, 0.9], HALO = [1.5, 0.60, 0.12, 0.42], BLADE = [1.5, 0.66, 0.16, 0.20], FAN = [1.6, 0.68, 0.16, 0.62], a = 0.004, b = 0.498, e = 0.502, z = 0.996;
    for (const s of [-w / 2, w / 2]) for (const [r, o, c] of [[0.13 * B, 0.004, HALO], [0.016 * B, 0.006, CORE]]) { const m = (y0 + y1) / 2, h = (y1 - y0) / 2 * 1.04; put(s - r, m - h, o, a, 0, c); put(s + r, m - h, o, b, 0, c); put(s + r, m + h, o, b, 1, c); put(s - r, m + h, o, a, 1, c); }
    for (const [y, k] of [[y0, 1.5], [y1, 1]]) for (const [r, o, c] of [[0.11 * k, 0.005, HALO], [0.014 * k, 0.007, CORE]]) { const h = w / 2 * 1.04; put(-h, y - r, o, a, 0, c); put(-h, y + r, o, b, 0, c); put(h, y + r, o, b, 1, c); put(h, y - r, o, a, 1, c); }
    for (const s of [-w / 2, w / 2]) { put(s, y0 - 0.1, 0.002, e, 0, BLADE); put(s, y0 - 0.1, 0.62, z, 0, BLADE); put(s, y1 + 0.1, 0.62, z, 1, BLADE); put(s, y1 + 0.1, 0.002, e, 1, BLADE); }
    { const h = w * 0.72, y = L.f + 0.014; put(-h * 0.8, y, -0.02, e, 0, FAN); put(-h * 1.25, y, 1.25, z, 0, FAN); put(h * 1.25, y, 1.25, z, 1, FAN); put(h * 0.8, y, -0.02, e, 1, FAN); }
    P.needsUpdate = T.needsUpdate = C.needsUpdate = true; Object.assign(L, { x: cx, z: cz, nx, nz, w, laid: true });
  }
  leak(dt, h, can) {
    for (const L of this.leaks) { const d = L.door, shut = !(d.t > 0.02) && !d.isOpen; if (!L.laid) { if (!shut) continue; this.lay(L); } const dx = h.x - L.x, dz = h.z - L.z, n = dx * L.nx + dz * L.nz, far = Math.hypot(dx, dz), on = can && shut && n > -0.2 && Math.abs(h.y - L.f - 1.4) < 1.1 ? clamp((SEEN + 0.5 - far) / 1.5, 0, 1) : 0;
      L.k += clamp(on - L.k, -dt * (shut ? 1.5 : 6), dt * 1.1); const m = L.mesh; if (L.k < 0.004) { L.k = 0; if (m.visible) m.visible = false; continue; } m.visible = true; m.material[0].opacity = m.material[1].opacity = SOFT * L.k * (0.84 + 0.11 * Math.sin(this.t * 1.3 + L.x) + 0.05 * Math.sin(this.t * 3.7)); }
    // (stood looking at it, shut)
    const p = this.g.player; let by = false; for (const L of this.leaks) if (L.k > 0.5 && !by) { const dx = h.x - L.x, dz = h.z - L.z; by = Math.hypot(dx, dz) < 1.9 && dx * L.nx + dz * L.nz > 0 && -(p.fwd.x * L.nx + p.fwd.z * L.nz) > 0.6; }
    if (by && !this.leaks.some(L => L.door.isOpen)) { if ((this.peek += dt) > 0.9 && this.t - this.told > 90) { this.told = this.t - 60; this.E.tell('✨', "THERE'S A LIGHT IN THE WARDROBE...", 'Open it and have a look', 4); snd('windchime', _v.set(h.x, h.y, h.z), 0.3); } } else this.peek = 0;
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
    G.visible = true; G.material.opacity = 0.86 * this.k * (0.86 + 0.10 * Math.sin(this.t * 1.3) + 0.04 * Math.sin(this.t * 3.7)); this.B.uT.value = this.t; this.B.uK.value = this.k * clamp((6.2 - bd) / 2, 0, 1); this.blow.visible = this.B.uK.value > 0.01;
  }
  can() { const A = this.A; return !!A && !A.on && !A.busy && !this.E.calm && !this.g.G.over; }
  near(h, r) { for (const c of this.ways) if (Math.hypot(h.x - c.x, h.z - c.z) < r && Math.abs(h.y - c.f - 1.4) < 1.3) return true; return false; }
  // how far along a ray it meets the coats
  hits(c, ray) { const a = Math.abs(c.nx) > 0.5; box.min.set(c.x - (a ? c.d : c.w) / 2 - (a ? c.nx * c.d / 2 : 0), c.f + c.y0, c.z - (a ? c.w : c.d) / 2 - (a ? 0 : c.nz * c.d / 2)); box.max.set(c.x + (a ? c.d : c.w) / 2 - (a ? c.nx * c.d / 2 : 0), c.f + c.y1 + 0.05, c.z + (a ? c.w : c.d) / 2 - (a ? 0 : c.nz * c.d / 2)); const p = ray.intersectBox(box, _v); return p ? p.distanceTo(ray.origin) : Infinity; }

  update(dt) {
    if (!this.ways.length || !this.A) return; this.t += dt; const p = this.g.player, h = p.head, A = this.A; if (!this.begun ? !this.E.calm && ((this.been += dt) > LATER || this.near(h, CLOSE)) : this.sent === false && this.P && this.near(h, CLOSE)) { if (this.begun) this.send(); else this.begin(); }
    hurry(A.busy && !this.place());      // (stood in the dark, waiting for it)
    if (A.on || A.busy) { if (this.glow.visible) this.glow.visible = false; for (const L of this.leaks) L.mesh.visible = false; return; }
    // the nearest you're stood in front of
    const can = this.can(); this.light(dt, h, can); this.leak(dt, h, can); let at = null, bd = NEAR; for (const c of this.ways) { const dx = h.x - c.x, dz = h.z - c.z; if (dx * dx + dz * dz > 9) continue; const n = dx * c.nx + dz * c.nz, s = Math.abs(dx * c.nz - dz * c.nx); if (n < (this.let ? -0.9 : -0.3) || s > c.w / 2 + 0.7 || Math.abs(h.y - c.f - 1.4) > 1) continue; if (c.door && !c.door.isOpen) continue; const d = Math.hypot(Math.max(0, n), Math.max(0, s - c.w / 2)); if (d < bd) { bd = d; at = c; } }
    if (at && at !== this.at) this.S.ahead(!!this.F && this.F.done); this.at = at; this.d = bd; if (!at) { this.armed = true; this.shutIn(); return; }
    if (bd > 1.1) this.armed = true; const go = this.walkIn(dt, h, at, can); if (!can) return; if (go) { this.go(true); return; }
    // the draught: a flake or two blows out, and if you stop there you're told
    if ((this.puff -= dt) < 0) { this.puff = 1.6 + Math.random() * 2.4; sfx('gust', _v.set(at.x, at.f + 1.3, at.z), 0.10); }
    const face = -(p.fwd.x * at.nx + p.fwd.z * at.nz); if (bd < 1.8 && face > 0.6) { this.look = (this.look || 0) + dt; if (this.look > 1.1 && this.t - this.told > 90) { this.told = this.t; this.E.tell('❄️', 'BRRR! THERE\'S A DRAUGHT...', 'It\'s coming from right at the back of the wardrobe, behind the coats', 4.5); snd('windchime', _v.set(at.x, at.f + 1.4, at.z), 0.35); } } else this.look = 0;
  }
  // WALKING IN. While it's open and you're in front of it, the wardrobe lets you in (you, and nobody else: `park`), its doors stay open round you, and you're kept between its sides. You go slower in amongst the coats.
  // True: you've walked in
  walkIn(dt, h, c, can) {
    const G = c.g, dx = h.x - G.x, dz = h.z - G.z, n = dx * c.nx + dz * c.nz, s = dx * c.nz - dz * c.nx, p = this.g.player, r = p.rig.position, moved = Math.hypot(r.x - this.rx, r.z - this.rz), was = this.let, on = (was && n < 0.24) || (can && this.armed && n < 1 && Math.abs(s) < G.half && !this.small());
    const go = this.through(dt, n, s, G.half); if (on !== was) { if (on) this.part(c); else this.shutIn(); } this.rx = r.x; this.rz = r.z; if (!on) return false;
    if (n < 0.7) for (const q of G.doors) { if ('openT' in q) q.openT = 0; else q.openFor = 0; if (!q.drag && (n < 0.22 || this.w.v > 0.3)) q.open(); }      // (the other half of a pair too)
    // (between its sides, a little more so the further in you are; and no further in than the coats. In the headset it's only ever the stick that's stopped)
    const lim = Math.max(0.05, G.half - 0.2 * clamp((0.25 - n) / 0.25, 0, 1)), most = this.g.renderer.xr.isPresenting ? moved * 1.5 : 9, a = n < 0.25 ? clamp(Math.abs(s) - lim, 0, most) * Math.sign(s) : 0, b = clamp(-DEEP - n, 0, most);
    if ((a || b) && moved < 0.5) { r.x += -c.nz * a + c.nx * b; r.z += c.nx * a + c.nz * b; this.rx = r.x; this.rz = r.z; }
    this.slow(0.45 + 0.55 * clamp((n - 0.05) / 0.45, 0, 1)); if (n < 0.26 && !this.brushed && this.w.v > 0.15) { this.brushed = true; _v.set(c.x, c.f + 1.3, c.z); sfx('rustle', _v, 0.6); for (const q of p.hands) q.pulse && q.pulse(0.4, 60); } else if (n > 0.45) this.brushed = false;
    return go && can && this.armed;
  }
  // have you gone in? n: how far in front of the opening your head is (under nought: past it), s: to one side of the middle of it. You've to be going in, not past, and between its sides. At a walk it's as you cross
  // the front of it, so the dark's there before you've run out of wardrobe; a slow step in, or a real one, and it's once your head's in amongst the coats. A hand in, or a look in from in front of it, is only that
  through(dt, n, s, half) {
    const w = this.w; if (this.t - w.t > 0.2 || Math.hypot(n - w.n, s - w.s) > 0.4) { w.v = w.u = w.in = 0; } else if (dt > 0) { const k = Math.min(1, dt * 16); w.v += ((w.n - n) / dt - w.v) * k; w.u += ((s - w.s) / dt - w.u) * k; } w.n = n; w.s = s; w.t = this.t; if (Math.abs(s) > half || n > 0.16) { w.in = 0; return false; }
    w.in = n < -0.1 ? w.in + dt : 0; return w.in > 0.3 || (w.v > Math.abs(w.u) * 0.9 && (w.v > 0.9 || (n < -0.05 && w.v > 0.12)));
  }
  // the size you are: nobody walks through as big as a mince pie, or as tall as the house
  small() { for (const s of this.E.on.values()) if (s.kind === 'size') return true; return false; }
  slow(k) { if (k === 1 ? !this.slowed : this.small()) return; this.g.player.stride = k; this.slowed = k !== 1; }
  part(c) { const G = c.g; if (!G.box) { const x = G.x - c.nx * 0.2, z = G.z - c.nz * 0.2; G.box = (this.g.room.blockers || []).filter(b => !b.park && (b.y1 || 0) > 1.9 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1); } for (const b of G.box) b.park = true; this.let = G; }
  // where you can stand in front of it, from side to side (there's a chest of drawers across half of the one at Sandy Bay): as wide a piece as there is with nothing in the way. [from, to], in metres from the middle
  room(c) { const G = c.g; if (G.clear) return G.clear; let best = [0, 0], a = null; const L = (this.g.room.blockers || []).filter(b => !b.soft && !b.door && !b.park && !(G.box || []).includes(b) && (b.y0 || 0) < c.f + 1.6 && (b.y1 ?? 9) > c.f + 0.2 && Math.abs((b.x0 + b.x1) / 2 - G.x) < 9 && Math.abs((b.z0 + b.z1) / 2 - G.z) < 9), m = Math.max(0.05, G.half - 0.25);
    for (let s = -m; s <= m + 0.04; s += 0.05) { const ok = s <= m && [0.36, 0.55, 0.8].every(n => { const x = G.x + c.nx * n + c.nz * s, z = G.z + c.nz * n - c.nx * s; return !L.some(b => x > b.x0 - 0.23 && x < b.x1 + 0.23 && z > b.z0 - 0.23 && z < b.z1 + 0.23); }); if (ok) { if (a === null) a = s; if (s - a > best[1] - best[0] || best[0] === best[1]) best = [a, s]; } else a = null; } return G.clear = best; }
  shutIn() { this.slow(1); const G = this.let; if (!G) return; this.let = false; for (const b of G.box) b.park = false; }

  // ---------------------------------------------------------------- through you go
  // (walk: you're walking. You come out amongst the fur coats on the other side, going the way you were going)
  go(walk = false) {
    const c = this.at; if (!c || !this.can()) return; this.from = c; this.room(c); this.begin(); if (this.P && this.sent === false) this.send();
    if (!this.A.go(null, { ...(walk ? WALK : null), at: walk ? () => ({ x: clamp(this.w.s, -0.1, 0.1), z: FRONT + 0.42, turn: -Math.atan2(c.nx, c.nz) }) : null, wait: () => { if (this.P && this.sent === false) this.send(); return this.place(); } })) return; this.S.open(!!this.F && this.F.done); this.armed = false; _v.set(c.x, c.f + 1.3, c.z); sfx('rustle', _v, 0.8); snd('rustle', _v, 1); for (const q of this.g.player.hands) q.pulse && q.pulse(0.6, 90); }
  here() { const A = this.A, c = this.from, G = c.g, [s0, s1] = this.room(c), s = (s0 + s1) / 2; this.shutIn(); this.w.t = -9; if (A.was) { A.was.x = G.x + c.nx * 0.5 + c.nz * s; A.was.z = G.z + c.nz * 0.5 - c.nx * s; } this.alone(); this.W.arrive(A.x, A.z); this.F.arrive(); this.gust = 2; this.kick = 0; this.told = 1e9;      // (you know about the draught now)
    this.E.found('wardrobe'); this.E.tell(ICON, 'BACK OF THE WARDROBE!', 'You walked in between the coats, and there\'s a WOOD. Home is back through the wardrobe behind you.', 4); snd('windchime', null, 0.5); if (!this.F.snd.fx('through', null, 0.7)) sfx('gust', null, 0.3); }
  // what they'd like you to do, and how
  ask(what) { const xr = this.g.renderer.xr.isPresenting, tap = matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click', [i, t, l] = { lamp: ['🧊', 'WARM UP THE LAMP!', xr ? 'Walk up to the frozen lamp post, or point at it and pull the trigger' : `Walk up to the frozen lamp post, or ${tap.toLowerCase()} it`], snow: ['❄️', 'SNOWBALL FIGHT!', xr ? 'Point at the Snow Queen and pull the trigger' : `${tap} the Snow Queen to throw one at her`], lion: ['🦁', 'STROKE THE LION', xr ? 'Walk up and put your hand on his mane' : `${tap} his mane, or walk right up to him`] }[what]; this.E.tell(i, t, l, what === 'snow' ? 4.5 : 5.5); }
  // you've come through on your own: the family (and Teddy) are stood well past the trees, not drawn, not thinking, and put back where they were when you're home
  alone() {
    const A = this.A, g = this.g, S = g.scene, tops = (L) => { const O = new Set(), add = (v, deep) => { if (!v || typeof v !== 'object') return; if (v.isObject3D) { while (v.parent && v.parent !== S) v = v.parent; if (v.parent === S) O.add(v); } else if (deep && (Array.isArray(v) || v instanceof Map || v instanceof Set)) for (const q of v.values()) add(q, 0); }; for (const x of L) if (x) for (const v of Object.values(x)) add(v, 1); return O; };
    const p = g.player, theirs = tops([...g.cast.flatMap(c => [c, c.rag, c.stick, c.props, c.motion]), g.teddy, g.teddy && g.teddy.body, g.teddy && g.teddy.play, g.words]), yours = tops([p, p.reach, g.hud, g.crumbs, g.tint, this.E.pop, this.E.o.app && this.E.o.app.ui, this.E.o.zoom]); yours.add(p.rig); for (const o of theirs) if (!yours.has(o) && !o.isLight && !o.isCamera) A.keep.delete(o); A.sort();
    A.folk.forEach((f, i) => { A.stand(f.c, (i - A.folk.length / 2) * 1.4, 46); A.put(f.c, 'update', still); }); if (g.life) A.put(g.life, 'update', still); if (g.teddy) A.put(g.teddy, 'update', still);
  }
  left() { this.F.leave(); this.armed = false; this.slow(1); this.w.t = -9; }
  // back out of the wardrobe you went in at, stood in front of it with your back to it
  home(walk = false) {
    if (!this.A.on || this.A.on !== this.P || this.A.busy) return; const c = this.from, G = c.g, out = Math.atan2(c.nx, c.nz); for (const q of G.doors) q.open(); sfx('rustle', null, 0.7); for (const q of this.g.player.hands) q.pulse && q.pulse(0.5, 70);
    this.A.home({ ...(walk ? WALK : null), to: () => { const [a, b] = this.room(c), s = walk ? clamp(this.w.s, a, b) : (a + b) / 2; return { x: G.x + c.nx * 0.36 + c.nz * s, z: G.z + c.nz * 0.36 - c.nx * s, ...(walk ? { turn: out } : { yaw: out + Math.PI }) }; }, done: () => { this.armed = false; this.E.tell('🧥', 'HOME AGAIN!', 'You\'ve still got snow on your shoes', 3); snd('creak', null, 0.4); } });
  }
  // while you're in the wood
  there(dt) {
    const p = this.g.player, A = this.A, h = _o.set(p.head.x - A.x, p.head.y, p.head.z - A.z); this.F.update(dt, h, p.fwd); this.W.update(dt, h); if ((this.gust -= dt) < 0) { this.gust = 7 + Math.random() * 9; const a = Math.random() * 6.28; sfx('gust', _v.set(p.head.x + Math.sin(a) * 8, 3, p.head.z + Math.cos(a) * 8), 0.22); }
    if (A.busy) return; const xr = this.g.renderer.xr.isPresenting;
    // home: walk back into the wardrobe (once you've been away from it)
    { const n = FRONT - h.z; if (n > 0.85) this.armed = true; this.slow(n < 0.5 && Math.abs(h.x) < 0.9 ? 0.5 + 0.5 * clamp((n + 0.05) / 0.45, 0, 1) : 1); if (this.through(dt, n, h.x, 0.62) && this.armed) { this.home(true); return; } }
    if (xr) for (let i = 0; i < 2; i++) { const q = p.hands[i]; if (!q || !q.pos || !q.source) continue; const x = q.pos.x - A.x, y = q.pos.y, z = q.pos.z - A.z;
      if (this.F.feel(_d.set(x, y, z))) { q.pulse && q.pulse(0.8, 200); continue; }      // (a warm hand on the frozen lamp)
      // (a hand on one of them: they know, and you feel it)
      const w = this.F.at(_d.set(x, y, z), 0.08); if (w) { if (q._pet !== w) { q._pet = w; q._petT = 0; } q._petT += dt; if (w.name === 'The Lion' && (this.pur = (this.pur || 0) - dt) < 0) { this.pur = 0.12; q.pulse && q.pulse(0.35, 60); } if (q._petT > 0.25 && !q._petted) { q._petted = true; q.pulse && q.pulse(0.6, 50); this.F.touch(w); } } else { q._pet = null; q._petted = false; } }
  }
  // tapped, or clicked: the wardrobe takes you home, the lamp's warmed, one of them has a word with you, and anywhere else it's a snowball (in a fight, it's always a snowball)
  tap(ray) {
    const A = this.A, F = this.F; if (!A || !A.on || A.on !== this.P || A.busy) return false; ray2.origin.set(ray.origin.x - A.x, ray.origin.y, ray.origin.z - A.z); const o = ray2.origin, d = ray2.direction.copy(ray.direction), w = F.hit(o, d, 9), f = ground(0, 3); if (!w && F.want === 'lamp' && F.post_(o, d)) return F.warmed();
    box.min.set(DOOR[0] - 0.95, f, DOOR[1] - 0.35); box.max.set(DOOR[0] + 0.95, f + 2.4, DOOR[1] + 0.35); const q = w || o.z > FRONT - 0.15 ? null : ray2.intersectBox(box, _v), far = q ? q.distanceTo(o) : Infinity; if (far < 4.5) { this.home(); return true; } if (w && !F.duel) return F.touch(w) || true; F.toss(o, d); return true;
  }
  // the trigger, in the headset: on one of them, on the lamp, or it's a snowball
  press(h, k) {
    const A = this.A, F = this.F; if (!A || A.on !== this.P || A.busy || !h.pos) return false; const w = F.at(_d.set(h.pos.x - A.x, h.pos.y, h.pos.z - A.z), 0.22); if (w && !F.duel) { h.pulse && h.pulse(0.5, 40); F.touch(w); return true; }
    if (k !== 'sel' || h.held || !h.ctrl) return false; h.ctrl.getWorldQuaternion(_q); const o = ray2.origin.copy(_d), d = ray2.direction.set(0, 0, -1).applyQuaternion(_q); if (F.want === 'lamp' && F.post_(o, d)) { h.pulse && h.pulse(0.6, 80); return F.warmed(); } const who = F.duel ? null : F.hit(o, d, 5); if (who && who !== F.queen) { h.pulse && h.pulse(0.4, 40); F.touch(who); return true; } if (F.toss(o, d)) h.pulse && h.pulse(0.5, 60); return true;
  }

  // (everything stopped while you're stood in it: out in front of it first, or its sides would push you out of the far end)
  outOf() { const G = this.let, c = this.ways.find(q => q.g === G); if (G && c) { const p = this.g.player, r = p.rig.position, n = (p.head.x - G.x) * c.nx + (p.head.z - G.z) * c.nz; if (n < 0.25 && n > -1) { r.x += c.nx * (0.3 - n); r.z += c.nz * (0.3 - n); } } this.shutIn(); }
  off() { this.reset(); }
  reset() { if (this.A && this.P && this.A.on === this.P) this.A.home({ now: true }); this.outOf(); this.armed = false; this.k = 0; if (this.glow) { this.glow.visible = false; this.glow.material.opacity = 0; } for (const L of this.leaks) { L.k = 0; L.mesh.visible = false; } }
  dispose() { this.reset(); if (this.S) this.S.drop(); const R = this.g.room; if (this.tapped && R.doorTap === this.tapped) R.doorTap = this.base; if (this.F) this.F.dispose(); if (this.W) this.W.dispose(); if (this.glow) { this.glow.removeFromParent(); this.glow.geometry.dispose(); this.blow.geometry.dispose(); this.blow.material.dispose(); this.glow.material.dispose(); this.tex.dispose(); } for (const L of this.leaks) { L.mesh.removeFromParent(); L.mesh.geometry.dispose(); for (const m of L.mesh.material) m.dispose(); } if (this.tex2) this.tex2.dispose(); this.leaks.length = 0; this.P = this.F = this.W = null; this.ways.length = 0; }
}
