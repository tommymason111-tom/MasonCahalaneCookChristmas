// WHAT HANGS IN THE AIR: the halo round every bulb, the warm pool under a lamp, pale shafts of sun from the windows, the dust drifting in them, a low mist out over the grass and the water, frost in the corners
// of the windows, a bit of grime along a kerb. However many there are they're ONE draw: small squares, each put where it goes by the graphics chip, and all of them looked up in one small picture (one look
// for each dot, and nothing to work out). The dust and the mist are moved by the chip too, so nothing's handed over while you play.
// They're added to what's behind them or laid thinly over it, never two ways of drawing: a glow is colour with nothing in the way of it, sunlit dust, mist and grime are colour with some (so a white room never burns out).
//   new Air(halos, pools).build(scene)      the house's lamps (glow.js lists: x, y, z, size, r, g, b), with room for the rest (levels/kit.js)
//   add(what, o)                            one more: its number, or -1 if it's full. What each needs is by its name below
//   lit(i, r, g, b) / move(i, x, y, z)      a change to one of them (only that one's handed over)
import * as THREE from 'three'; import './haze.js';

// ---------------------------------------------------------------- the picture (one number a dot: how much), made once: every halo, bank of mist and patch of frost there is
export const W = 256, H = 320, CELL = { halo: [0, 0, 64, 64], pool: [64, 0, 64, 64], grime: [128, 0, 128, 64], shaft: [0, 64, 64, 128], mist: [64, 64, 192, 64], mist2: [64, 128, 192, 64], frost: [0, 192, 128, 128], frost2: [128, 192, 128, 128] };
const G = 64, HASH = (() => { const h = new Float32Array(G * G); let s = 4711; for (let i = 0; i < h.length; i++) h[i] = (s = (s * 16807) % 2147483647) / 2147483647; return h; })();
// (soft lumps that repeat every 64: three sizes of them on top of each other)
const lump = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), h = (p, q) => HASH[(p & 63) + (q & 63) * G]; return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
export const noise = (x, y) => lump(x, y) * 0.55 + lump(x * 2 + 7, y * 2 + 3) * 0.3 + lump(x * 4 + 1, y * 4 + 9) * 0.15;
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const SHAPE = {
  halo: (u, v) => { const r = Math.hypot(u - 0.5, v - 0.5) * 2; return r >= 1 ? 0 : 0.55 * Math.exp(-r * r * 30) + 0.45 * (1 - r) ** 2.5; },      // (a small hot middle and a wide faint skirt)
  pool: (u, v) => Math.max(0, 1 - Math.hypot(u - 0.5, v - 0.5) * 2) ** 1.6,
  shaft: (u, v) => step(0, 0.3, u) * step(1, 0.7, u) * step(0, 0.14, v) * (1 - v) ** 1.15 * (0.72 + 0.42 * lump(u * 9, 2.5) + 0.22 * (noise(u * 7, v * 5) - 0.5)),      // (v: along it, away from the window. In faint streaks, for whatever's stood in the window)
  mist: (u, v, o = 0) => step(0, 0.3, u) * step(1, 0.7, u) * (1 - step(0.08, 0.84, v + (noise(u * 7 + o, 3 + o) - 0.5) * 0.7)) * (0.45 + 0.75 * noise(u * 9 + o, v * 2.2 + 11 + o)),
  mist2: (u, v) => SHAPE.mist(u, v, 21),
  grime: (u, v) => step(0, 0.12, u) * step(1, 0.88, u) * Math.max(0, 1 - v * (0.8 + 1.1 * noise(u * 13, 5))) ** 1.7 * (0.45 + 0.7 * noise(u * 17, v * 6 + 30)),
};
// frost ferns growing out of a corner
function ferns(g, seed) { let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, n = 128; g.clearRect(0, 0, n, n); g.strokeStyle = '#fff'; g.lineCap = 'round';
  const fern = (x, y, a, L, d) => { if (d > 4 || L < 3) return; const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; g.globalAlpha = 0.75 - d * 0.13; g.lineWidth = Math.max(0.6, 1.8 - d * 0.4); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); for (let i = 1; i < 4; i++) { const t = i / 4, px = x + (x2 - x) * t, py = y + (y2 - y) * t; fern(px, py, a + 0.9, L * 0.45, d + 1); fern(px, py, a - 0.9, L * 0.45, d + 1); } };
  for (let i = 0; i < 9; i++) { const t = (i + R()) / 9, k = 1 - Math.abs(t - 0.5) * 1.1; if (t < 0.5) fern(2, 70 * (1 - t * 2), R() * 0.9 - 0.2, (18 + R() * 22) * k, 0); else fern(70 * (t * 2 - 1), 2, 0.9 + R() * 0.9, (18 + R() * 22) * k, 0); } }      // (along both edges, longest in the corner itself)
let PIC = null, all = false; const D = new Uint8Array(W * H), draw = function* (k) { const [x0, y0, w, h] = CELL[k], fn = SHAPE[k]; for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) D[(y0 + y) * W + x0 + x] = Math.min(255, Math.max(0, fn((x + 0.5) / w, (y + 0.5) / h) * 255 + 0.5)); if (y % 2) yield 1; } };
// (the halos and the pools of light straight away, for the house: next to nothing. The rest of it when there's a moment, once you're in: details_air.js)
export function picture() { if (PIC) return PIC; for (const k of ['halo', 'pool']) for (const _ of draw(k)) void _;
  const t = PIC = new THREE.DataTexture(D, W, H, THREE.RedFormat); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapNearestFilter; t.magFilter = THREE.LinearFilter; t.userData.keep = true; t.name = 'air'; t.needsUpdate = true; return t; }
export function* rest() { if (all) return; all = true; picture(); for (const k of ['shaft', 'mist', 'mist2', 'grime']) yield* draw(k);
  try { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d', { willReadFrequently: true }); for (const [k, seed] of [['frost', 41], ['frost2', 97]]) { ferns(g, seed); yield 1; const im = g.getImageData(0, 0, 128, 128).data, [x0, y0] = CELL[k];
    for (let y = 0; y < 128; y++) { for (let x = 0; x < 128; x++) { const e = Math.min(1, (128 - Math.max(x, y)) / 24), far = Math.hypot(x, y) / 128, bloom = Math.max(0, 0.42 - far * 0.55) * (0.5 + noise(x / 11, y / 11)); D[(y0 + y) * W + x0 + x] = 255 * e * Math.min(1, im[(y * 128 + x) * 4 + 3] / 255 + bloom); } if (y % 4 === 3) yield 1; } } } catch (e) { console.warn('air: frost', e); }
  PIC.needsUpdate = true; }

// ---------------------------------------------------------------- where each one goes. iTo.w is what it is (1, which is what it is if nothing's said: a halo).
// (Halos and pools go with whatever they're part of: Tewkes Road's street is built a tenth smaller than it stands. Everything else is where it is in the world)
export const KIND = { pool: 0, halo: 1, shaft: 2, mote: 3, mist: 4, strip: 5, pane: 6 };
// (PAD: a few dots left off the faded end of some, where the next one along starts off bright: small and far away it'd show as a line)
const PAD = { grime: [0, 5], shaft: [0, 6], mist: [0, 5], mist2: [0, 5], frost: [7, 0] }, n = (v) => v.toFixed(5), cell = (k) => { const [x, y, w, h] = CELL[k], [a, b] = PAD[k] || [0, 0]; return `vec4( ${n((x + 0.5) / W)}, ${n((y + 0.5) / H)}, ${n((w - 1 - a) / W)}, ${n((h - 1 - b) / H)} )`; };
const VERT = `
  attribute vec3 iPos, iColor; attribute float iSize; attribute vec4 iTo, iMore;
  uniform float uFlat, uIntensity, uFlicker, uTime; uniform vec3 uMist, uDay, uSky; uniform vec2 uSun;
  varying vec2 vUv; varying vec4 vCol;
  void main() {
    float kind = uFlat > 0.5 ? 0.0 : iTo.w, k = uIntensity * uFlicker, a = 0.0; vec2 q = position.xy; vec3 col = iColor; vec4 at = ${cell('halo')}, mv;
    if ( kind == 1.0 ) {
      // a halo: always facing you, a little bigger the further off it is (light spreads in cold air), never a smudge over your eyes when you put your face to it, and just in front of whatever it's round
      mv = modelViewMatrix * vec4( iPos, 1.0 ); float d = max( length( mv.xyz ), 1e-3 ); k *= smoothstep( 0.35, 1.5, d / max( iSize, 0.16 ) );
      k *= 1.0 + iMore.x * ( sin( uTime * 9.0 + iMore.y ) * 0.5 + sin( uTime * 23.0 + iMore.y * 3.0 ) * 0.3 + sin( uTime * 3.7 ) * 0.4 );
      mv.xyz *= 1.0 - min( 0.35 * iSize, 0.12 ) / max( d, 0.5 ); q *= 0.84; mv.xy += q * iSize * ( 1.02 + min( 0.6, 0.025 * d ) );      // (the last sixth of it's too faint to see: left off, there's a third less of it to fill in)
    } else if ( kind == 0.0 ) {      // a pool of light on the floor or a table (iMore.z: the sun's, not a lamp's)
      at = ${cell('pool')}; k *= 0.7636; q *= 0.95; if ( iMore.z > 0.5 ) col *= uDay; mv = modelViewMatrix * vec4( iPos + vec3( q.x, 0.0, - q.y ) * iSize, 1.0 );
    } else if ( kind == 2.0 ) {
      // a shaft of sun: as wide as the window looks from where you are, turned to face you, brighter looked at towards the sun, and gone when you're stood in it or looking straight along it
      at = ${cell('shaft')}; vec3 A = iPos, X = iTo.xyz, ax = normalize( X ), e = cameraPosition - A; float t = clamp( dot( e, ax ), 0.0, length( X ) ); vec3 off = e - ax * t; float d = length( off ); vec3 side = cross( ax, off ) / max( d, 1e-3 );
      float wide = abs( side.x ) * iMore.x + abs( side.z ) * iMore.y + abs( side.y ) * iMore.z; vec3 mid = normalize( X * 0.4 - e ); float to = dot( mid, - ax );
      col *= uDay; k = 0.0; a = iMore.w * ( 0.5 + 0.5 * to * abs( to ) + 0.35 * max( to, 0.0 ) ) * smoothstep( 0.45, 1.1, d / wide ) * smoothstep( 0.0, 0.25, 1.0 - abs( to ) ); mv = viewMatrix * vec4( A + X * ( q.y + 0.5 ) + side * q.x * wide, 1.0 );
    } else if ( kind == 3.0 ) {
      // a speck of dust in it: wandering, sinking a little and coming round again, catching the light as it tumbles
      float s = fract( dot( iPos, vec3( 12.9898, 78.233, 37.719 ) ) ) * 6.2832, T = uTime; vec3 p = iPos + iTo.xyz * ( vec3( sin( T * 0.13 + s ), sin( T * 0.09 + s * 2.0 ), sin( T * 0.11 + s * 3.0 ) ) + 0.35 * vec3( sin( T * 0.41 + s * 5.0 ), sin( T * 0.33 + s * 7.0 ), cos( T * 0.37 + s ) ) );
      mv = viewMatrix * vec4( p, 1.0 ); float d = length( mv.xyz ), c = sin( T * ( 0.6 + 0.5 * fract( s ) ) + s * 9.0 ); col *= uDay; k = iMore.w * ( 0.18 + 0.82 * c * c * c * c ) * smoothstep( 0.2, 0.5, d ) * ( 1.0 - smoothstep( 3.5, 6.5, d ) ); mv.xy += q * iSize;
    } else if ( kind == 4.0 ) {
      // a bank of mist lying low: a few of them, always the same way off from wherever you are, drifting along
      at = iMore.x > 0.5 ? ${cell('mist2')} : ${cell('mist')}; float R = iMore.w; vec2 o = mod( iPos.xz + iTo.xz * uTime - cameraPosition.xz + R, 2.0 * R ) - R; float d = length( o ); vec2 s = vec2( - o.y, o.x ) / max( d, 1e-3 );
      k = 0.0; a = iTo.y * smoothstep( 0.24 * R, 0.5 * R, d ) * ( 1.0 - smoothstep( 0.72 * R, R, d ) ); col = uMist * ( 1.03 + 0.12 * dot( o, uSun ) / max( d, 1e-3 ) ); mv = viewMatrix * vec4( vec3( cameraPosition.x + o.x, iPos.y, cameraPosition.z + o.y ) + vec3( s.x, 0.0, s.y ) * q.x * iSize + vec3( 0.0, ( q.y + 0.5 ) * iMore.z, 0.0 ), 1.0 );
    } else if ( kind == 5.0 ) {      // a strip lying on the ground, thickest along one edge, gone by the time the haze is
      at = ${cell('grime')}; k = 0.0; vec3 x = iTo.xyz; mv = viewMatrix * vec4( iPos + x * q.x + normalize( vec3( x.z, 0.0, - x.x ) ) * ( q.y + 0.5 ) * iSize, 1.0 ); a = iMore.w * ( 1.0 - smoothstep( 12.0, 42.0, length( mv.xyz ) ) );
    } else {      // a patch stood up on a pane (the corner it grows from: iMore.xy)
      at = iMore.z > 0.5 ? ${cell('frost2')} : ${cell('frost')}; k = 0.0; a = iMore.w; col *= uSky; mv = viewMatrix * vec4( iPos + iTo.xyz * q.x + vec3( 0.0, q.y * iSize, 0.0 ), 1.0 ); q *= iMore.xy;
    }
    if ( k + a < 0.004 ) { gl_Position = vec4( 0.0, 0.0, 2.0, 1.0 ); vCol = vec4( 0.0 ); vUv = vec2( 0.0 ); return; }      // (nothing of it to see: not drawn)
    vUv = at.xy + ( q + 0.5 ) * at.zw; vCol = vec4( col * ( k + a ), a ); gl_Position = projectionMatrix * mv;
  }`;
const FRAG = `
  uniform sampler2D uPic; varying vec2 vUv; varying vec4 vCol;
  void main() { gl_FragColor = texture2D( uPic, vUv ).r * vCol; }`;
const T0 = performance.now(), TIME = { value: 0 }, MIST = { value: new THREE.Color(0.8, 0.85, 0.9) }, SUN = { value: new THREE.Vector2(0.57, -0.82) }, DAYL = { value: [1, 1, 1] }, SKY = { value: [1, 1, 1] };
export function material(flat = false, intensity = 0.55) {
  const m = new THREE.ShaderMaterial({ name: 'air', vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uFlat: { value: flat ? 1 : 0 }, uIntensity: { value: intensity }, uFlicker: { value: 1 } } });
  Object.assign(m.uniforms, { uPic: { value: picture() }, uTime: TIME, uMist: MIST, uSun: SUN, uDay: DAYL, uSky: SKY }); m.defaultAttributeValues = { iTo: [0, 0, 0, 1], iMore: [0, 0, 0, 1] }; return m; }      // (the picture, the time and the mist's colour are everybody's: the same ones, not copies)
const tick = () => { TIME.value = ((performance.now() - T0) / 1000) % 7200; };

// ---------------------------------------------------------------- the one draw
const base = new THREE.PlaneGeometry(1, 1), ATTR = { iPos: 3, iSize: 1, iColor: 3, iTo: 4, iMore: 4 };
export class Air {
  constructor(lights = [], pools = [], { room = 0, intensity = 0.55, flat = false } = {}) { this.n = 0; const N = this.max = lights.length + pools.length + room, g = this.g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv);
    for (const k in ATTR) { const a = this[k] = new THREE.InstancedBufferAttribute(new Float32Array(N * ATTR[k]), ATTR[k]); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); }
    for (const [l, w] of [[lights, KIND.halo], [pools, KIND.pool]]) for (const [x, y, z, s, r, gg, b] of l) this.put(w, x, y, z, s, r, gg, b);
    g.instanceCount = this.n; this.mat = material(flat, intensity); }
  put(kind, x, y, z, s, r, g, b, tx = 0, ty = 0, tz = 0, a = 0, c = 0, d = 0, e = 0) { if (this.n >= this.max) return -1; const i = this.n++; this.iPos.setXYZ(i, x, y, z); this.iSize.setX(i, s); this.iColor.setXYZ(i, r, g, b); this.iTo.setXYZW(i, tx, ty, tz, kind); this.iMore.setXYZW(i, a, c, d, e); return i; }
  build(scene) { const m = this.mesh = new THREE.Mesh(this.g, this.mat); m.name = 'the air'; m.frustumCulled = false; m.renderOrder = 3; m.raycast = () => {}; m.onBeforeRender = tick; m.userData.air = this; scene.add(m); return m; }
  // one more (all as it stands in the world). halo: { x, y, z, size, col, flicker } pool: the same (sun: true, it's the sun's). shaft: { x, y, z, to: [x, y, z] (how far it goes), w: [x, z] and h (the window), col, k }. mote: { x, y, z, roam: [x, y, z], size, col, k }
  // mist: { x, y, z, size, h, drift: [x, z], k, reach, two }. strip: { x, y, z, along: [x, y, z], size, col, k }. pane: { x, y, z, along: [x, y, z], size, corner: [1 or -1, 1 or -1], col, k, two }
  add(what, o) { const c = _c.set(o.col ?? 0xffffff), t = o.to || o.roam || o.along || [0, 0, 0], K = KIND[what], s = K < 2 ? this.size() : 1, i = K === KIND.mist ? this.put(K, o.x, o.y, o.z, o.size, 1, 1, 1, o.drift[0], o.k, o.drift[1], o.two ? 1 : 0, 0, o.h, o.reach)
    : this.put(K, o.x / s, o.y, o.z / s, o.size || 1, c.r, c.g, c.b, t[0], t[1], t[2], K === KIND.shaft ? Math.abs(o.w[0]) : K === KIND.pane ? o.corner[0] : o.flicker || 0, K === KIND.shaft ? Math.abs(o.w[1]) : K === KIND.pane ? o.corner[1] : o.x * 7 + o.z * 3, K === KIND.shaft ? o.h : o.two || o.sun ? 1 : 0, o.k ?? 1);
    if (i < 0) return i; this.g.instanceCount = this.n; for (const k in ATTR) { this[k].addUpdateRange(i * ATTR[k], ATTR[k]); this[k].needsUpdate = true; } return i; }
  // (only that one goes to the chip again. The notes of which are used over and over, so there's nothing to tidy up after; not drawn for a while, it's the lot)
  sent(a, i) { const U = a.updateRanges, r = NOTE[note++ & 63]; if (U.length > 40) { U.length = 0; r.start = 0; r.count = a.array.length; } else { r.start = i * a.itemSize; r.count = a.itemSize; } U.push(r); a.needsUpdate = true; }
  lit(i, r, g, b) { if (i >= 0) { this.iColor.setXYZ(i, r, g, b); this.sent(this.iColor, i); } }
  move(i, x, y, z) { if (i >= 0) { const s = this.iTo.getW(i) < 2 ? this.size() : 1; this.iPos.setXYZ(i, x / s, y, z / s); this.sent(this.iPos, i); } }
  size() { return this.mesh ? this.mesh.matrixWorld.elements[0] : 1; }
}
const _c = new THREE.Color(), NOTE = Array.from({ length: 64 }, () => ({ start: 0, count: 0 })); let note = 0;
// the mist's colour (the fog's own, the very same one, so it goes with the time of day), which way the sun is, and what the sun's light and the sky's are multiplied by just now (three numbers each, looked at every picture: [1, 1, 1] is daytime)
export const setting = ({ mist, sun, day, sky }) => { if (mist) MIST.value = mist; if (sun) SUN.value.copy(sun); if (day) DAYL.value = day; if (sky) SKY.value = sky; };
