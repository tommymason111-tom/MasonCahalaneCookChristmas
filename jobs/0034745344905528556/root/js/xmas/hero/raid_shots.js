// WHAT THE BAD ROBOTS SEND AT YOU (raid.js): slow glowing bolts, and lumps of scrap. Two drawings for all of it, and none when there's nothing in the air. All made once.
//   S = new Shots(R)   await S.load()   S.bolt(from, mind)   S.lump(from, mind)   S.update(dt)   S.clear()   S.dispose()
// Slow enough to step out of the way of. A hand in the way stops one; a quick hand, or a punch on a screen, sends it back where it came from; a lump can be caught (squeeze) and thrown. Nothing ever comes nearer your face than NEAR: there it
// fizzles out, and if it was going to hit you, it's counted. They go through nobody: near anybody else at all, they're gone.
import * as THREE from 'three';
import { din } from './raid_sound.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _d = V(), _v = V(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V(), _e = new THREE.Euler(), HIT = {}, clamp = THREE.MathUtils.clamp, BOLTS = 10, LUMPS = 4, NEAR = 0.66, FAST = 6.2, G = 6.5, NIL = new THREE.Matrix4().makeScale(0, 0, 0);
export class Shots {
  constructor(R) { this.R = R; this.H = R.H; this.L = Array.from({ length: BOLTS }, () => ({ on: false, p: V(), v: V(), t: 0, by: null, mine: false, wild: false, warn: 0 })); this.K = Array.from({ length: LUMPS }, () => ({ on: false, p: V(), v: V(), t: 0, by: null, mine: false, hand: null, a: 0, w: 3 })); this.n = this.k = 0; }
  async load() {
    // (a hot white middle and a soft orange round it, always turned to face you)
    const g = new THREE.PlaneGeometry(1, 1), mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 vP; varying vec3 vC; void main() { vec4 m = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); m.xy += position.xy * length(instanceMatrix[0].xyz); vP = position.xy * 2.0; vC = instanceColor; gl_Position = projectionMatrix * m; }',
      fragmentShader: 'varying vec2 vP; varying vec3 vC; void main() { float r = length(vP); if (r > 1.0) discard; float k = 1.0 - smoothstep(0.16, 0.30, r), g = pow(1.0 - r, 2.4); gl_FragColor = vec4(vC * g * 1.3 + vec3(1.0, 0.95, 0.85) * k, clamp(k + g * 0.35, 0.0, 1.0)); }' });
    const b = this.b = new THREE.InstancedMesh(g, mat, BOLTS); for (let i = 0; i < BOLTS; i++) b.setColorAt(i, new THREE.Color(1, 0.32, 0.06));
    // (a lump of scrap: crumpled dark metal)
    const c = new THREE.IcosahedronGeometry(0.21, 1), P = c.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.2 * Math.sin(x * 31 + y * 17) + 0.14 * Math.cos(z * 29 - x * 11); P.setXYZ(i, x * k * 1.15, y * k * 0.85, z * k); } c.computeVertexNormals();
    const l = this.l = new THREE.InstancedMesh(c, new THREE.MeshStandardMaterial({ color: '#4d4a47', roughness: 0.62, metalness: 0.55, flatShading: true }), LUMPS);
    for (const [o, n] of [[b, 'bolts'], [l, 'lumps']]) { o.name = 'robots: ' + n; o.frustumCulled = false; o.userData.live = true; o.raycast = () => {}; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.castShadow = o.receiveShadow = false; for (let i = 0; i < o.count; i++) o.setMatrixAt(i, NIL); } b.renderOrder = 9; const all = new THREE.Group(); all.add(b, l); await this.H.ready(all); if (this.H.dead) return; b.visible = l.visible = false; this.H.g.scene.add(b, l); this.ok = true; }
  get any() { return this.n + this.k > 0; }

  // fired at your chest. (You're moving? It comes along with you, so it's as slow to you as if you weren't)
  bolt(from, by, off = 0) { if (!this.ok) return; const o = this.L.find(q => !q.on) || this.L[0], R = this.R; R.chest(_a); if (!o.on) this.n++; o.on = true; o.t = 0; o.by = by; o.mine = o.wild = false; o.p.copy(from); o.v.subVectors(_a, from).normalize(); o.v.x += off; o.v.normalize().multiplyScalar(FAST * R.slow); if (R.up) o.v.add(this.H.body.vel); o.seen = false; din('bolt', from, 0.9); this.b.visible = true; }
  // thrown up and over, two seconds coming
  lump(from, by) { if (!this.ok) return; const o = this.K.find(q => !q.on) || this.K[0], R = this.R; R.chest(_a); if (!o.on) this.k++; o.on = true; o.t = 0; o.by = by; o.mine = false; o.hand = null; o.p.copy(from); const T = clamp(_b.subVectors(_a, from).length() / 6.5, 1.3, 2.3) / R.slow; o.v.set(_b.x / T, _b.y / T + G * T / 2, _b.z / T); if (R.up) o.v.addScaledVector(this.H.body.vel, 0.9); o.w = 2 + Math.random() * 3; din('swipe', from, 0.9); this.l.visible = true; }
  gone(o, kind, spark = true) { o.on = false; o.hand = null; if (kind) this.k--; else this.n--; if (spark && this.H.fx) { this.H.fx.sparks(o.p, null, kind ? 6 : 8, kind ? '#ffc98a' : '#ff8a3a'); } }

  // how near it'll come to you, going the way it's going: your head down to your hips
  miss(o) { const e = this.H.eye; _d.copy(o.v); if (this.R.up) _d.sub(this.H.body.vel); const s = _d.length() || 1; _d.divideScalar(s); let m = 9; for (const y of [0.05, -0.3, -0.6]) { _a.set(e.x - o.p.x, e.y + y - o.p.y, e.z - o.p.z); const t = Math.max(0, _a.dot(_d)); m = Math.min(m, _a.addScaledVector(_d, -t).length()); } return m; }
  back(o, power = 1) { const R = this.R; o.mine = true; o.t = 0; const M = o.by && o.by.f && o.by.f.alive ? o.by : R.nearest(o.p, 40); if (M) R.mid(M, _a); else _a.copy(o.p).addScaledVector(this.H.look, 12); o.v.subVectors(_a, o.p); const d = o.v.length() || 1; o.v.multiplyScalar(17 / d); if (o.w !== undefined) o.v.y += G * d / 17 / 2; din('tang', o.p, 1); this.H.say('raid.bat'); }
  // a punch on a screen, or a hand going past: anything near enough's knocked back
  swat(p, r) { let y = false; for (const o of this.L) if (o.on && !o.mine && o.p.distanceTo(p) < r) { this.back(o); y = true; } for (const o of this.K) if (o.on && !o.mine && !o.hand && o.p.distanceTo(p) < r + 0.15) { this.back(o); y = true; } return y; }
  // a beam going past one: that's the end of it
  burn(from, dir, far) { for (const [L, k, r] of [[this.L, 0, 0.3], [this.K, 1, 0.34]]) for (const o of L) { if (!o.on || o.mine) continue; _a.subVectors(o.p, from); const t = _a.dot(dir); if (t > 0.3 && t < far && _a.addScaledVector(dir, -t).lengthSq() < r * r) { this.gone(o, k); din('fizz', o.p, 0.8); } } }

  update(dt) { if (!this.ok) return;      // (they're here a moment before what they fire is: raid.js)
    if (!this.any) { if (this.b && this.b.visible) this.b.visible = false; if (this.l && this.l.visible) this.l.visible = false; return; } const H = this.H, R = this.R, F = R.P.all, e = H.eye, B = H.body, W = H.who; let i = 0;
    for (const L of [this.L, this.K]) { const big = L === this.K; for (const o of L) { if (!o.on) continue; o.t += dt;
      if (o.hand) { this.carry(o, dt); continue; } if (big) o.v.y -= G * dt; const s = o.v.length(), step = s * dt; _d.copy(o.v).divideScalar(s || 1); if (o.t > 7 || B.ray(o.p, _d, step + 0.08, HIT)) { if (big) din('clank', o.p, 0.5); this.gone(o, big); continue; } o.p.addScaledVector(_d, step); if (big) { o.a += dt * o.w; }
      // (yours, or gone astray: it's only ever one of them it hits)
      if (o.mine || o.wild) { const h = F.near(o.p, big ? 0.5 : 0.4); if (h && h.f && h.f.alive && h.f !== (o.wild && o.by && o.by.f)) { R.P.punch(h.f, h.part, h.point, _d, big ? 1.8 : 1.3); this.gone(o, big); } if (o.mine) continue; }
      if (R.folk(o.p, 0.75)) { this.gone(o, big, false); din('fizz', o.p, 0.4); continue; } if (R.inside) { this.gone(o, big); continue; }
      if (W && W.charging && o.p.distanceTo(e) < 2.6) { if (W.add) W.add(0.07); this.gone(o, big, false); H.fx.glow(o.p, 0.5, '#ffd36b', 0.35); din('soak', o.p, 1); continue; }
      // a hand in the way of it
      if (H.xr) { let done = false; for (const h of H.hands) { if (!h.here || h.palm.distanceTo(o.p) > (big ? 0.34 : 0.24)) continue; const q = h.vel.length(); if (big && (h.grip || (h.raw && h.raw.isHand && h.trigger)) && q < 2.2) { o.hand = h; h.strong = true; din('tang', o.p, 0.8); H.buzz(h, 0.7, 70); H.say('raid.catch'); } else if (q > 1.1) { this.back(o); H.buzz(h, 0.9, 70); } else { this.gone(o, big); din('tang', o.p, 0.8); H.buzz(h, 0.6, 50); H.say('raid.block'); } done = true; break; } if (done) continue; }
      // (at arm's length it fizzles out, whichever way it was going)
      _a.set(e.x - o.p.x, Math.max(0, Math.abs(e.y - 0.3 - o.p.y) - 0.35), e.z - o.p.z); if (_a.length() < NEAR + step) { const m = this.miss(o), hit = m < 0.34; this.gone(o, big); din('fizz', o.p, 0.7); if (hit) R.hurt(big ? 0.24 : 0.11, o.p); else H.say('raid.dodge'); continue; }
      if (!o.near && !big && Math.random() < dt * 24 && H.fx) H.fx.glow(o.p, 0.16, '#ff7a2a', 0.18); } }
    i = 0; for (const o of this.L) this.b.setMatrixAt(i++, o.on ? _m.compose(o.p, _q.identity(), _s.setScalar(o.mine ? 0.5 : 0.62)) : NIL); i = 0; for (const o of this.K) this.l.setMatrixAt(i++, o.on ? _m.compose(o.p, _q.setFromEuler(_e.set(o.a, o.a * 0.7, 0)), _s.setScalar(1)) : NIL); this.b.instanceMatrix.needsUpdate = this.l.instanceMatrix.needsUpdate = true; }
  // caught: it's in your hand till you let go, and then it goes where it's thrown
  carry(o, dt) { const h = o.hand; o.p.copy(h.palm).addScaledVector(h.aim, 0.16); if (h.here && (h.grip || (h.raw && h.raw.isHand && h.trigger))) { const s = h.vel.length(); if (s > (o.bs || 0) || (o.bt = (o.bt || 0) + dt) > 0.16) { o.bs = s; o.bt = 0; (o.bv || (o.bv = V())).copy(h.vel); } return; } o.hand = null; h.strong = false; o.mine = true; o.t = 0; o.v.copy(o.bv || h.vel); const s = o.v.length(); if (s > 0.8) o.v.setLength(clamp(s * 4, 7, 20)); const M = this.R.toward(o.p, _d.copy(o.v).normalize(), 0.75); if (M && s > 0.8) { this.R.mid(M, _b).sub(o.p); const l = _b.length(), q = o.v.length(); o.v.lerp(_v.copy(_b).multiplyScalar(q / l), 0.7); o.v.y += G * l / q / 2; } o.bs = 0; din('swipe', o.p, 0.8); }
  clear() { for (const o of this.L) o.on = false; for (const o of this.K) { o.on = false; if (o.hand) { o.hand.strong = false; o.hand = null; } } this.n = this.k = 0; if (this.b) this.b.visible = this.l.visible = false; }
  dispose() { this.clear(); for (const o of [this.b, this.l]) if (o) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose(); o.dispose(); } this.b = this.l = null; }
}
