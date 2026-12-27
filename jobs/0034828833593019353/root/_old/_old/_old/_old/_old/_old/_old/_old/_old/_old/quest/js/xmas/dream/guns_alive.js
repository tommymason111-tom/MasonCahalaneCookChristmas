// WHAT A SHOT DOES TO WHAT'S ROUND IT: the flash lights the road, a wall close by and the gun itself for a moment (painted light, not a real one: a real one
// would have every shader made again), there's smoke off the end of it after, the big one's barrels glow when they've been going a while, and a rocket kicks
// up the dust behind you. All of it comes out of guns_fx.js's one lot of bits, so it's nothing more to draw. (By guns.js.)
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a = 1, b = 0) => b + Math.random() * (a - b), UP = V(0, 1, 0), _a = V(), _b = V(), _p = V();
// hot: how much one shot warms it; puff: the smoke straight after; n: how many bits of it; lit: how much light it throws
const LIKE = { pistol: { hot: 0.22, puff: 0.07, n: 1, lit: 0.55 }, shotgun: { hot: 0.62, puff: 0.15, n: 3, lit: 1 }, ak: { hot: 0.07, puff: 0.08, n: 1, lit: 0.7 }, rpg: { hot: 1, puff: 0.22, n: 3, lit: 1 }, minigun: { hot: 0.022, puff: 0.07, n: 1, lit: 0.6 }, raygun: { hot: 0, puff: 0, n: 0, lit: 0.8 } };
export class Alive {
  constructor(guns) { this.o = guns; this.hot = {}; for (const k in LIKE) this.hot[k] = 0; this.red = 0; this.glow = 0; this.since = 9; this.next = 0; this.mat = null; this.was = -1; this.n = 0; this.cold = false; }
  // light thrown on something: a soft patch of it lying on there, for as long as the flash
  light(p, n, size, k, id) { if (k < 0.04) return; const fx = this.o.fx, q = fx.one(1, p, size, 0.06); q.how = 2; q.d.copy(n); q.p.addScaledVector(n, 0.02); q.rot = 0; q.add = 1; if (id === 'raygun') fx.col(q, 0.25, 1, 0.8, k); else fx.col(q, 1, 0.72, 0.36, k); }
  // it's gone off (from muz, that way)
  shot(G, id, muz, dir) {
    const o = this.o, fx = o.fx, L = LIKE[id], car = o.driving; this.n++; this.hot[id] = Math.min(1, this.hot[id] + L.hot); this.since = 0; this.next = 0.12; this.cold = id === 'raygun'; this.glow = L.lit; this.mat = G.parts.body.material; if (id === 'minigun') this.red = Math.min(1, this.red + 0.011);
    if (!car) { const h = muz.y - fx.ground(muz.x, muz.z); if (h > 0 && h < 2.4) { _p.copy(muz).addScaledVector(dir, 0.35); _p.y = fx.ground(_p.x, _p.z); this.light(_p, UP, 1.7 + h * 1.1, L.lit * 0.62 * (1 - h / 2.7), id); } }
    if (L.n && (id !== 'minigun' && id !== 'ak' || this.n % 2 === 0)) for (let i = 0; i < L.n; i++) { const k = fx.one(2, muz, L.puff * rnd(0.8, 0.5), rnd(0.6, 0.35)); k.v.copy(dir).multiplyScalar(rnd(2.4, 0.9)); k.v.y += rnd(0.3, 0.1); k.v.add(fx.carry); k.drag = 5; k.grow = L.puff * 2.2; k.spin = rnd(1.5, -1.5); fx.col(k, 0.86, 0.84, 0.82, 0.24); }
    if (id === 'shotgun') fx.sparks(muz, dir, 5, 1, 0.74, 0.34);
    // the rocket: what comes out of the back of it, and the dust that puts up
    if (id === 'rpg' && G.spec.back) { G.root.localToWorld(_a.copy(G.spec.back)); _b.copy(dir).negate(); fx.flash(_a, _b, 0.34); fx.sparks(_a, _b, 7, 1, 0.72, 0.3); if (!car) for (let i = 1; i < 4; i++) { _p.copy(_a).addScaledVector(_b, i * 0.8); const g = fx.ground(_p.x, _p.z); if (_p.y - g > 3) continue; _p.y = g + 0.06; const k = fx.one(2, _p, rnd(0.6, 0.4), rnd(1.3, 0.8)); k.v.copy(_b).multiplyScalar(rnd(2.2, 1)); k.v.x += rnd(1, -1); k.v.z += rnd(1, -1); k.v.y = rnd(0.7, 0.3); k.drag = 2.2; k.grow = 0.9; k.spin = rnd(0.8, -0.8); fx.col(k, 0.72, 0.67, 0.60, 0.42); } }
  }
  // a shot that lands close to: its flash lights that as well
  near(p, n, d, id) { if (d < 3.2) this.light(p, n, 1.1 + d * 0.5, (LIKE[id] || LIKE.pistol).lit * 0.7 * (1 - d / 3.6), id); }
  update(dt, G, id, seen, muz) {
    const o = this.o; this.since += dt; for (const k in this.hot) if (this.hot[k] > 0) this.hot[k] = Math.max(0, this.hot[k] - dt * (0.16 + this.hot[k] * 0.35)); this.red = Math.max(0, this.red - dt * (this.since < 0.3 ? 0.02 : 0.13));
    // the gun lit up by its own flash
    if (this.mat) { this.glow = Math.max(0, this.glow - dt / 0.075); const g = this.glow; if (this.cold) this.mat.color.setRGB(1 + g * 0.2, 1 + g * 0.8, 1 + g * 0.6); else this.mat.color.setRGB(1 + g * 1.0, 1 + g * 0.62, 1 + g * 0.24); if (g === 0) this.mat = null; }
    const M = o.G && o.G.minigun; if (M && M.parts.hot) { M.parts.hot.visible = this.red > 0.02; M.uR.value = this.red; }
    // a thread of smoke off the end of it, once it's stopped
    if (seen && this.since > 0.12 && this.since < 4 && this.hot[id] > 0.16 && (this.next -= dt) <= 0) { const h = this.hot[id], fx = o.fx; this.next = 0.055; const k = fx.one(2, muz, 0.018 + 0.016 * h, rnd(1.3, 0.9)); k.v.set(Math.sin(fx.t * 2.3) * 0.05, rnd(0.34, 0.24), Math.cos(fx.t * 1.9) * 0.05).add(fx.carry); k.grow = 0.07 + 0.07 * h; k.spin = rnd(1, -1); fx.col(k, 0.88, 0.88, 0.90, 0.18 + 0.26 * h); }
  }
  stop() { if (this.mat) this.mat.color.setRGB(1, 1, 1); this.mat = null; this.glow = this.red = 0; for (const k in this.hot) this.hot[k] = 0; }
}
// the big one's barrels, red hot at the end: the same shape drawn again over itself, only its glow, and only while it's hot
export function redHot(barrels) {
  const u = { value: 0 }, m = new THREE.ShaderMaterial({ uniforms: { uR: u }, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    vertexShader: 'varying float vZ; varying vec3 vN; varying vec3 vP; void main() { vZ = - position.z; vec4 p = modelViewMatrix * vec4( position, 1.0 ); vP = p.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float uR; varying float vZ; varying vec3 vN; varying vec3 vP; void main() { float e = smoothstep( 0.60 - 0.14 * uR, 0.78, vZ ), k = uR * uR * e * e, f = 0.55 + 0.45 * abs( dot( normalize( vN ), normalize( vP ) ) ); gl_FragColor = vec4( vec3( 0.85, 0.07 + 0.20 * k * k, 0.01 + 0.03 * k * k ) * k * f, 1.0 );\n#include <colorspace_fragment>\n}' });
  const o = new THREE.Mesh(barrels.geometry, m); o.frustumCulled = false; o.visible = false; o.name = 'gun red hot'; barrels.add(o); return [o, u];
}
