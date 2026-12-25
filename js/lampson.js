// THE LIGHTS COMING ON as it gets dark: the street lanterns all round the park, the neighbours' windows, the porch, the shed and the fairy lights, and the headlights on the car you're in.
// Each has its own moment, spread over a couple of minutes from sunset on, so they come on a few at a time (daylight.js, on()); and in the morning they go off the same way.
//
// None of them is a real light, and nothing new casts a shadow, so none of it costs the headset anything to speak of:
//   the glow round every one of them     one draw for the lot: little soft squares that turn to face you. In the daytime they're not drawn at all
//   the light on the park's ground, hedges, walls and parked cars     a small picture of the park from above, made once here from where the lamps are, looked up in the park's own material (levels/park_mat.js)
//   the light on people, and on Nan's own plot     the house's five real lamps, which always go to the nearest places that want one, now have the lanterns outside to go to as well (kit.js)
//   the pools of light under the lamps at Tewkes Road     flat squares that make whatever's under them brighter, so the road's still the road
//   the neighbours' windows     the park's are in its own material too; Tewkes Road's are six pictures of a window, and each of them has its own moment
//   new LampsOn({ scene, room })     once the house is built (evening.js)      show(k, night)   when the clock's moved      tick(dt, driving)   each picture      dispose()
import * as THREE from 'three'; import { NIGHT } from './nightly.js'; import { on } from './daylight.js';

const PANE = 0xd8d0c4, WARM = [1.0, 0.74, 0.42], TAU = Math.PI * 2, own = (i, a = 0.02, b = 0.97) => a + (b - a) * ((Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1 + 1) % 1;
const GLOW_V = `attribute vec4 iAt, iHow; attribute vec3 iCol; uniform float uLamps, uT; varying vec2 vP; varying vec3 vC;
void main() { float k = smoothstep( 0.0, 1.0, ( uLamps * 1.04 - iHow.x ) * 25.0 ) * iHow.y; vP = position.xy * 2.0; if ( k < 0.003 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
  vec4 mv = modelViewMatrix * vec4( iAt.xyz, 1.0 ); float d = length( mv.xyz ); vC = iCol * k * ( 1.0 - iHow.z * ( 0.5 + 0.5 * sin( uT * 1.7 + iHow.w ) ) );
  // (a bit nearer than it is, so its own lantern doesn't cut it in half; and bigger a long way off, so the far end of the park still has its lamps)
  mv.xyz *= 1.0 - min( 0.3, 0.22 / max( 0.3, d ) ); mv.xy += position.xy * iAt.w * ( 1.0 + d * 0.011 ); gl_Position = projectionMatrix * mv; }`;
const GLOW_F = `varying vec2 vP; varying vec3 vC; void main() { float r = 1.0 - min( 1.0, length( vP ) ); gl_FragColor = vec4( vC * ( r * r * r * 0.75 + 0.9 * smoothstep( 0.80, 0.97, r ) ), 1.0 ); }`;
const POOL_V = `attribute vec4 iAt, iHow; uniform float uLamps; varying vec2 vP; varying float vK;
void main() { vK = smoothstep( 0.0, 1.0, ( uLamps * 1.04 - iHow.x ) * 25.0 ) * iHow.y; vP = position.xy * 2.0; vec4 mv = modelViewMatrix * vec4( iAt.xyz + vec3( position.x, 0.0, - position.y ) * iAt.w, 1.0 ); mv.xyz *= 0.985; gl_Position = projectionMatrix * mv; if ( vK < 0.003 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); }`;
const POOL_F = `varying vec2 vP; varying float vK; void main() { float r = dot( vP, vP ), a = max( 0.0, 1.0 - r ); a = a * a / ( 1.0 + 3.0 * r ); gl_FragColor = vec4( vec3( 1.0, 0.70, 0.28 ) * a * vK, 1.0 ); }`;
// lots of the same square, each in its own place
function squares(list, V, F, blend, extra = {}) { const n = list.length, b = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); const A = new Float32Array(n * 4), H = new Float32Array(n * 4), C = new Float32Array(n * 3); list.forEach((q, i) => { A.set([q.x, q.y, q.z, q.size], i * 4); H.set([q.own, q.k ?? 1, q.twinkle || 0, i * 2.4 % TAU], i * 4); C.set(q.col || WARM, i * 3); });
  g.setAttribute('iAt', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iHow', new THREE.InstancedBufferAttribute(H, 4)); g.setAttribute('iCol', new THREE.InstancedBufferAttribute(C, 3)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uLamps: NIGHT.lamps, uT: extra.uT || { value: 0 } }, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, fog: false, toneMapped: false, ...blend })); m.frustumCulled = false; m.raycast = () => {}; m.userData.live = true; m.castShadow = m.receiveShadow = false; m.visible = false; return m; }
const ADD = { blending: THREE.AdditiveBlending }, BRIGHTER = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor };      // (what's there, and up to as much of it again: laid down twice, so up to four times)

export class LampsOn {
  constructor({ scene, room }) {
    this.room = room; this.all = []; this.uT = { value: 0 }; const K = room.kitLights || {}, bay = room.placeId === 'sandybay', H = K.halos, home = (H && H.mesh && H.mesh.parent) || scene, big = room.scale || 1, out = (x, z) => !room.indoors || !room.indoors(x * big, z * big), G = [], P = this.places = [];      // (home: Tewkes Road's street is made a bit bigger all at once, and these with it)
    // the fairy lights and the lamps the house has out of doors already: each has a small soft glow by day. At night it's a real one
    let n = 0; if (H) for (const [x, y, z, s, r, g, b] of H.list) if (out(x, z)) G.push({ x, y, z, size: Math.min(1.5, s * 2.6), col: [r, g, b], own: 0.25 + 0.6 * own(Math.floor(n++ / 14)), k: 0.55, twinkle: 0.35 });
    if (K.lamps) for (const [col, L] of K.lamps) for (const q of L) { const p = q.isVector3 ? [q.x, q.y, q.z] : Array.isArray(q) ? q : [q.x, q.y, q.z]; if (!(p[0] < 1e5) || !out(p[0], p[2]) || p[1] < 1.2) continue; const c = new THREE.Color(col), tall = p[1] > 4, w = tall ? 0.10 + 0.5 * own(n) : 0.3 + 0.5 * own(n); n++; G.push({ x: p[0], y: p[1], z: p[2], size: tall ? 2.6 : 1.1, col: [c.r, c.g * 0.86, c.b * 0.62], own: w, k: 0.9 }); P.push({ x: p[0], y: p[1], z: p[2], tall, own: w }); }
    if (bay && room.park) this.park(G, P); else this.reals(P);
    this.panes = []; if (!bay) scene.traverse(o => { const m = o.material; if (m && m.isMeshBasicMaterial && m.map && m.color.getHex() === PANE && !this.panes.some(p => p.m === m)) this.panes.push({ m, was: m.color.clone(), own: 0.16 + 0.62 * own(this.panes.length + 2.2) }); });
    this.glow = squares(G, GLOW_V, GLOW_F, ADD, { uT: this.uT }); this.glow.name = 'the lamps, glowing'; this.glow.renderOrder = 4; home.add(this.glow); this.all.push(this.glow);
    if (!bay && P.length) { this.pools = squares([...P, ...P].map(p => ({ x: p.x, y: 0.02, z: p.z, size: p.tall ? 15 : 7, own: p.own, k: p.tall ? 1 : 0.8 })), POOL_V, POOL_F, BRIGHTER); this.pools.name = 'the pools of lamplight'; this.pools.renderOrder = 1; home.add(this.pools); this.all.push(this.pools); }
    this.cars(scene);
  }
  // the park: a lantern on every post
  park(G, P) {
    const L = this.room.park.lamps, at = L && L.at, spots = []; if (at) for (let i = 0; i < at.length; i += 3) { const w = own(i / 3 + 0.31, 0.03, 0.8); spots.push({ x: at[i], y: at[i + 1] + 3.92, z: at[i + 2], own: w, r: 13, k: 1 }); G.push({ x: at[i], y: at[i + 1] + 3.92, z: at[i + 2], size: 1.7, own: w, k: 1 }); }
    for (const p of P) spots.push({ x: p.x, y: p.y, z: p.z, own: p.own, r: 7, k: 0.75 }); this.lightMap(spots); this.reals(spots);
  }
  // people, and Nan's own plot, are lit by the house's few real lamps, which go to whichever places are nearest. These are more places for them to go, on the list only while they're lit (show)
  reals(spots) { this.real = []; this.list = this.room.kitLights && this.room.kitLights.lights; for (const s of spots) { if (Math.abs(s.x) > 70 || Math.abs(s.z) > 70) continue; const tall = s.tall !== undefined ? s.tall : s.r > 10, l = new THREE.PointLight(0xffc27a, 0, tall ? 14 : 8, 1.6); l.position.set(s.x, s.y - 0.25, s.z); this.real.push({ l, base: 0, flicker: 0, own: s.own, full: tall ? 9 : 4 }); } }
  // how much lamplight falls where: one dot to a metre, and which lamp's it is, so it comes on with it
  lightMap(S) { if (!S.length) return; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const s of S) { x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); z0 = Math.min(z0, s.z); z1 = Math.max(z1, s.z); } x0 = Math.floor(x0 - 16); z0 = Math.floor(z0 - 16); const W = Math.ceil(x1 + 16 - x0), D = Math.ceil(z1 + 16 - z0), d = new Uint8Array(W * D * 4);
    for (const s of S) { const r = s.r; for (let j = Math.max(0, Math.floor(s.z - z0 - r)); j < Math.min(D, s.z - z0 + r); j++) for (let i = Math.max(0, Math.floor(s.x - x0 - r)); i < Math.min(W, s.x - x0 + r); i++) { const dx = i + 0.5 + x0 - s.x, dz = j + 0.5 + z0 - s.z, q = Math.hypot(dx, dz) / r; if (q >= 1) continue; const v = s.k * (1 - q * q) ** 2 / (1 + 9 * q * q), b = Math.round(Math.sqrt(v) * 255), o = (j * W + i) * 4; if (b > d[o]) d[o + 1] = Math.round(s.own * 255); d[o] = Math.max(d[o], b); } }
    // (the spots no lamp reaches take on the nearest lit one's moment, so its edge doesn't come on at another time)
    for (let k = 0; k < 2; k++) for (let j = 1; j < D - 1; j++) for (let i = 1; i < W - 1; i++) { const o = (j * W + i) * 4; if (d[o + 1]) continue; for (const e of [-4, 4, -W * 4, W * 4]) if (d[o + e + 1] && d[o + e]) { d[o + 1] = d[o + e + 1]; break; } }
    const t = this.map = new THREE.DataTexture(d, W, D); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; NIGHT.glow.value = t; NIGHT.glowAt.value.set(x0, z0, 1 / W, 1 / D); }
  // the car you're in: two headlights, two red lights at the back, and what they light up in front (in the park: its own material does it)
  cars(scene) { const L = []; for (let i = 0; i < 4; i++) L.push({ x: 0, y: -50, z: 0, size: i < 2 ? 1.3 : 0.75, col: i < 2 ? [1, 0.93, 0.78] : [1, 0.07, 0.03], own: -1, k: 0 }); this.car = squares(L, GLOW_V, GLOW_F, ADD, { uT: this.uT }); this.car.name = "the car's lights"; this.car.renderOrder = 4; this.car.material.uniforms.uLamps = { value: 1 }; scene.add(this.car); this.all.push(this.car); this.carK = 0; }
  show(k) { const y = k > 0; this.glow.visible = y; if (this.pools) this.pools.visible = y; for (const p of this.panes) { const a = on(p.own, k), d = NIGHT.sky.value; p.m.color.setRGB(p.was.r * (d.r + (1.15 - d.r) * a), p.was.g * (d.g + (0.80 - d.g) * a), p.was.b * (d.b + (0.44 - d.b) * a), THREE.LinearSRGBColorSpace); }
    const R = this.list; if (R) { if (y !== !!this.listed) { this.listed = y; if (y) R.push(...this.real); else this.unlist(); } for (const e of this.real) e.base = e.l.intensity = e.full * on(e.own, k); } }
  unlist() { const R = this.list, mine = new Set(this.real); for (let i = R.length; i--;) if (mine.has(R[i])) R.splice(i, 1); }
  tick(dt, driving) {
    if (this.glow.visible) this.uT.value = (this.uT.value + dt) % 1000; const c = driving && driving.now, want = c && NIGHT.lamps.value > 0.12 ? 1 : 0; if (!want && !this.carK) return; this.carK = Math.min(1, Math.max(0, this.carK + (want ? dt : -dt) * 2.5)); const B = NIGHT.beam.value; if (c) this.last = c; const q = this.last, C = q && q.C; if (!C) return;
    const s = Math.sin(q.ry), z = Math.cos(q.ry), g = this.car.geometry.attributes, y = (q.y || 0) + 0.68, slow = driving && (driving.brake || Math.abs(q.v || 0) < 0.3) ? 1.25 : 0.8; for (let i = 0; i < 4; i++) { const f = i < 2 ? C.L / 2 - 0.10 : -C.L / 2 + 0.06, e = (i % 2 ? 1 : -1) * (C.W / 2 - 0.26); g.iAt.setXYZW(i, q.x + s * f + z * e, i < 2 ? y : y + 0.18, q.z + z * f - s * e, i < 2 ? 1.3 : 0.75); g.iHow.setY(i, this.carK * (i < 2 ? 0.95 : slow * 0.7)); } g.iAt.needsUpdate = g.iHow.needsUpdate = true; this.car.visible = this.carK > 0;
    B.set(q.x + s * C.L / 2, q.z + z * C.L / 2, q.y || 0, this.carK); NIGHT.beamTo.value.set(s, z);
  }
  dispose() { if (this.listed) this.unlist(); for (const p of this.panes) p.m.color.copy(p.was); for (const m of this.all) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } if (this.map) this.map.dispose(); this.all.length = 0; }
}
