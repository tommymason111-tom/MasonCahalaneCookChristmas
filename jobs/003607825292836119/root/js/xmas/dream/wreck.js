// WHAT YOUR CAR'S BEEN THROUGH (the secret mode): bullet holes, cracked glass, a smoking bonnet. ONLY LOOKS: whatever happens to it, it drives as well as it ever did.
//
//   life 1     good as new. Every shot that meets it leaves a hole where it went in, or cracks in the glass; every hard knock (theirs or yours), spikes and a bang nearby (your own rocket's too) take something off
//   under 0.5  there's smoke coming out from one corner of the bonnet, away from the driver's side, so it's never in front of you
//   WORST      and that's as bad as it ever gets
//
// IT CAN'T BE STOPPED. The police used to be able to finish it off (it caught fire, rolled to a stop and went up, and you'd to find another): not any more, it wasn't any fun. So nothing in here says a word to drive.js.
// It goes on till you've been caught too often yourself (dream.js: health), or you're over the wall. The dents and the lamps are crash.js's.
//
// HOW FAST IT SHOWS: about 25 seconds of being properly shot at and rammed at two or three stars before it's smoking. However bad it gets it can only be marked so fast (SOAK). Nan's, Karen's and Jimmy's aren't stolen, so nothing here touches them.
//
// heat.js runs this. cops.js says about each shot they fire (shot(from, to)); heat.js about bangs (blast()); heat_van.js about a shove (knock())
import * as THREE from 'three';
import { sfx } from '../../audio.js';
import { noise } from './heat_sound.js';

const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a);
const _v = V(), _p = V(), _a = V(), _n = V(), _m = new THREE.Matrix4(), _ray = new THREE.Ray(), _box = new THREE.Box3(), _hit = V(), UP = new THREE.Vector3(0, 1, 0), cast = new THREE.Raycaster();
const SHOT = 0.0235, KNOCK = 0.016, SPIKES = 0.07, SOAK = [0, 1 / 55, 1 / 50, 1 / 46, 1 / 38, 1 / 29], HELD = 0.17, SMOKE = 0.5, WORST = 0.3, HOLES = 26;      // (what a shot costs it, each metre a second knocked off it, a strip of spikes; how much it can lose a second, by stars, and all at once)

export class Wreck {
  constructor(d) { this.d = d; this.on = false; this.now = null; this.scout = null; this.t = 0; }
  get D() { return this.d.o.driving; }
  // (up the ramp, over the wall and on the beach nothing can happen to it: the leap's never spoilt. story.js)
  get safe() { const S = this.d.story, c = this.now; return !!(c && c.ride || S && (S.flying || S.stage === 'after')); }
  get fx() { const G = this.d.guns; return G && G.fx; }
  say(t, s = 4.5) { const h = this.d.o.hud; if (h && h.toast) h.toast(t, s); if (this.d.show && this.d.show.wordT != null) this.d.show.wordT = Math.max(this.d.show.wordT, s); }
  start() { this.stop(); this.on = true; this.room = HELD; }

  // ---------------------------------------------------------------- each picture
  update(dt) {
    if (!this.on || !(dt > 0)) return; this.t += dt; const D = this.D, me = D.now, live = this.d.phase === 'on', c = me && (me.stolen || me.police) && !me.of ? me : null;
    if (me !== this.now) { this.now = me; this.vel = null; if (c && c.life === undefined) { c.life = 1; c.said = 0; } if (c) this.look(c); }
    this.room = Math.min(HELD, this.room + dt * SOAK[clamp(this.d.stars, 1, 5)]); if (this.scout) this.scouting();
    if (c) { if (live) this.feel(c, dt); this.ails(c, dt); } }

  // ---- what it's been through. Knocks: whatever's changed how it's going faster than its engine, brakes and tyres could have (so it's all the same who hit whom)
  feel(c, dt) {
    const s = Math.sin(c.ry), k = Math.cos(c.ry), x = s * c.v + (c.kx || 0), z = k * c.v + (c.kz || 0), V = this.vel || (this.vel = { x, z, ok: false }), was = V.ok; V.ok = !this.D.busy && !this.safe && !c.air; if (was && V.ok) { const j = Math.hypot(x - V.x, z - V.z) - 32 * dt - 0.7; if (j > 0.6) this.hurt(c, j * KNOCK); } V.x = x; V.z = z;
    if (c.flat > (c.flatWas || 0) + 1) this.hurt(c, SPIKES); c.flatWas = c.flat || 0; }
  // (heat_van.js: a knock that's spread over a moment, so it doesn't show up above. j: metres a second)
  knock(j) { const c = this.now; if (this.on && c && c.life !== undefined) this.hurt(c, j * KNOCK); }
  hurt(c, n) { if (this.safe || this.d.phase !== 'on') return; n = Math.min(n, this.room); this.room -= n; const was = c.life; c.life = Math.max(WORST, was - n); const past = (v) => was > v && c.life <= v;
    if (past(0.75)) this.say('⚠️ Your car\'s taking a beating! It\'ll keep going, though', 3.5); else if (past(SMOKE)) { this.say('💨 There\'s smoke coming out of it, but it\'ll keep going!', 4); noise('hiss', this.nose(c, _p), 0.8); } }
  nose(c, out) { return c.local(0, 0, c.C.L * 0.34, out).setY((c.y || 0) + (c.C.H || 1.45) * 0.66); }

  // cops.js: one of theirs has fired. Does it go through your car?
  shot(from, to) { const c = this.now; if (!this.on || !c || c.life === undefined || this.safe || this.d.phase !== 'on') return; const C = c.C, H = C.H || 1.45; c.group.updateMatrixWorld(); _m.copy(c.group.matrixWorld).invert(); _ray.origin.copy(from).applyMatrix4(_m); _ray.direction.copy(to).applyMatrix4(_m).sub(_ray.origin); if (_ray.direction.lengthSq() < 1e-6) return; _ray.direction.normalize();
    _box.min.set(-C.W / 2, 0.2, -C.L / 2); _box.max.set(C.W / 2, H * 0.7, C.L / 2); let h = _ray.intersectBox(_box, _hit) ? _a.copy(_hit) : null; _box.min.set(-C.W * 0.4, H * 0.7, -C.L * 0.42); _box.max.set(C.W * 0.4, H, C.L * 0.2); const q = _ray.intersectBox(_box, _hit); if (q && (!h || q.distanceToSquared(_ray.origin) < h.distanceToSquared(_ray.origin))) h = _a.copy(q); if (!h) return;
    this.hurt(c, SHOT); const glass = this.hole(c, h); _p.copy(h).applyMatrix4(c.group.matrixWorld); sfx(glass ? 'hit_glass' : 'hit_metal', _p, 0.5); const F = this.fx; if (F && !glass) F.sparks(_p, _n.copy(_ray.direction).transformDirection(c.group.matrixWorld).negate(), 3); }
  blast(p, r, power, kind) { const c = this.now; if (kind !== 'blast' || !this.on || !c || c.life === undefined) return; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < r + 1) this.hurt(c, 0.13 * power * (1 - 0.6 * d / (r + 1))); }

  // ---------------------------------------------------------------- holes and cracks. As you sit in one it's gone all round with a finger, a spot a picture, for where a shot could go in; a shot takes the nearest of those
  look(c) { if (c.holes) return; const { L, W } = c.C, H = c.C.H || 1.45, k = H / 1.45, R = []; for (const s of [-1, 1]) { for (const y of [0.56, 0.78, 0.96]) for (const z of [-0.37, -0.19, 0, 0.19, 0.35]) R.push([s * W, (y + rnd(-0.06, 0.06)) * k, (z + rnd(-0.05, 0.05)) * L, -s, 0, 0]); for (const z of [-0.2, -0.02]) R.push([s * W, 1.18 * k, z * L, -s, 0, 0]); }
    for (const [x, y] of [[-0.55, 0.62], [-0.12, 0.72], [0.42, 0.66], [-0.42, 1.2], [0.06, 1.24], [0.5, 1.18]]) R.push([x, y * k, L, 0, 0, -1]); for (const [x, y] of [[-0.5, 0.72], [0.35, 0.8], [-0.3, 1.16], [0.36, 1.2]]) R.push([x, y * k, -L, 0, 0, 1]); for (const x of [-0.35, 0.3]) R.push([x, 3, L * 0.34, 0, -1, 0]);
    const G = [], out = new Set([c.in, c.steerG, c.lid, c.box, c.unit, c.sign].filter(Boolean)), walk = (o) => { if (out.has(o)) return; if (o.isMesh && o.visible && !o.material.isMeshBasicMaterial) G.push(o); for (const q of o.children) walk(q); }; walk(c.body); c.spots = []; c.holes = []; this.scout = { c, R, G, i: 0 }; }
  scouting() { const S = this.scout, c = S.c; if (S.i >= S.R.length || this.now !== c) { this.scout = null; return; } const [x, y, z, a, b, e] = S.R[S.i++]; c.body.updateWorldMatrix(true, false); cast.ray.origin.set(x, y, z).applyMatrix4(c.body.matrixWorld); cast.ray.direction.set(a, b, e).transformDirection(c.body.matrixWorld); cast.far = c.C.L; const h = cast.intersectObjects(S.G, false)[0]; if (!h) return; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.dot(cast.ray.direction) > 0) n.negate();
    _m.copy(c.body.matrixWorld).invert(); const p = h.point.clone().applyMatrix4(_m); n.transformDirection(_m); if (a && p.x * a > -c.C.W * 0.25 || e && p.z * e > 0.1) return;      // (right through an open window, and into the far side)
    let door = -1; for (let o = h.object; o && o !== c.body; o = o.parent) { if (c.leaves) for (let i = 0; i < 2; i++) if (c.leaves[i].door === o) door = i; if (c.hinges) for (let i = 0; i < 2; i++) if (c.hinges[i] === o) door = i; } c.spots.push({ p, n, glass: !!h.object.material.transparent, door }); }
  hole(c, at) { let best = null, bd = 1.3 * 1.3; for (const s of c.spots || []) { const d = s.p.distanceToSquared(at); if (d < bd) { bd = d; best = s; } } if (!best) return false; if (c.holes.length < HOLES) { c.spots.splice(c.spots.indexOf(best), 1); best.r = best.glass ? rnd(0.15, 0.27) : rnd(0.050, 0.068); best.a = rnd(0, 6.28); c.holes.push(best); this.draw(c); } return best.glass; }
  draw(c) { let M = c.holeM; if (!M) { const g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < HOLES; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(HOLES * 12), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(HOLES * 8), 2)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 3); M = c.holeM = new THREE.Mesh(g, paint()); M.name = 'bullet holes'; M.renderOrder = 4; M.raycast = () => {}; M.userData.live = true; c.body.add(M); }
    const P = M.geometry.attributes.position, U = M.geometry.attributes.uv; let n = 0; for (const h of c.holes) { if (this.ajar(c, h.door)) continue; _v.crossVectors(Math.abs(h.n.y) > 0.9 ? _a.set(1, 0, 0) : UP, h.n).normalize(); _p.crossVectors(h.n, _v); const s = Math.sin(h.a) * h.r, k = Math.cos(h.a) * h.r, u = h.glass ? 0.5 : 0; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j], q) => { const X = i * k - j * s, Y = i * s + j * k; P.setXYZ(n * 4 + q, h.p.x + h.n.x * 0.006 + _v.x * X + _p.x * Y, h.p.y + h.n.y * 0.006 + _v.y * X + _p.y * Y, h.p.z + h.n.z * 0.006 + _v.z * X + _p.z * Y); U.setXY(n * 4 + q, u + (i + 1) * 0.25, (j + 1) * 0.5); }); n++; }
    M.geometry.setDrawRange(0, n * 6); P.needsUpdate = U.needsUpdate = true; }
  ajar(c, i) { return i >= 0 && (c.leaves ? c.leaves[i].a > 0.04 || c.leaves[i].broken : c.doorsAt ? c.doorsAt[i] > 0.04 : false); }

  // ---------------------------------------------------------------- how it's getting on: the holes in a door that's open aren't drawn in the air, and it smokes
  // (light and quick, up off the corner that isn't in front of you: it's there for as long as you've got the car)
  ails(c, dt) { if (c.holes && c.holes.length) { const k = (this.ajar(c, 0) ? 1 : 0) + (this.ajar(c, 1) ? 2 : 0); if (k !== (c.holeK || 0)) { c.holeK = k; this.draw(c); } }
    const F = this.fx, L = c.life; if (!(L < SMOKE) || !F || (c.puffT = (c.puffT || 0) - dt) > 0) return; const bad = clamp((SMOKE - L) / (SMOKE - WORST), 0, 1), e = c.C.eye; c.puffT = 0.36 - 0.12 * bad;
    c.local(-Math.sign(e ? e[0] : 1) * c.C.W * rnd(0.26, 0.40), 0, c.C.L * rnd(0.36, 0.44), _p).setY((c.y || 0) + (c.C.H || 1.45) * 0.62); const q = F.smoke(_p, 0.26 + 0.12 * bad, 0.74 - 0.34 * bad, 1.0); q.v.addScaledVector(this.d.vel, 0.45).setY(1.2 + bad * 0.4); }
  bare(c) { if (c.holeM) { c.holeM.removeFromParent(); c.holeM.geometry.dispose(); c.holeM = null; } c.holes = c.spots = undefined; c.life = undefined; }

  // ---------------------------------------------------------------- put away: straight off, and as often as you like
  stop() { this.on = false; this.scout = null; const D = this.D; if (D) for (const c of D.cars) if (c.life !== undefined) this.bare(c); if (this.now && this.now.life !== undefined) this.bare(this.now); this.now = null; this.vel = null; }
  dispose() { this.stop(); if (PAINT) { PAINT.map.dispose(); PAINT.dispose(); PAINT = null; } }
}

// a hole in metal (bare round the edge, black in the middle) and a hole in glass (cracks running out from it), side by side
let PAINT = null;
function paint() { if (PAINT) return PAINT; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), star = (r, w, f) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, q = r * (1 + (i % 2 ? -w : w) * rnd(0.3, 1)); g.lineTo(64 + Math.cos(a) * q, 64 + Math.sin(a) * q); } g.closePath(); g.fill(); };
  star(56, 0.14, 'rgba(60,58,56,0.35)'); star(44, 0.16, 'rgba(188,190,194,0.95)'); star(31, 0.10, 'rgba(92,92,95,1)'); star(24, 0.08, 'rgba(8,8,9,1)'); g.translate(128, 0); g.lineCap = 'round'; const R = []; for (let i = 0; i < 13; i++) { let a = (i + rnd(-0.3, 0.3)) / 13 * 6.283, x = 64, y = 64; const L = [[x, y]], far = rnd(34, 62); for (let r = 0; r < far; r += 9) { a += rnd(-0.12, 0.12); x += Math.cos(a) * 9; y += Math.sin(a) * 9; L.push([x, y]); } R.push(L); }
  const line = (L, w, o) => { g.strokeStyle = `rgba(232,246,246,${o})`; g.lineWidth = w; g.beginPath(); L.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }; for (const L of R) { line(L, 2.4, 0.3); line(L, 1, 0.95); } for (const k of [1, 2, 4]) for (let i = 0; i < 13; i++) { const a = R[i][k], b = R[(i + 1) % 13][k]; if (a && b && Math.random() < 0.8) line([a, b], 1, 0.7); } g.fillStyle = 'rgba(236,246,246,0.55)'; g.beginPath(); g.arc(64, 64, 9, 0, 7); g.fill(); g.fillStyle = 'rgba(6,8,8,0.95)'; g.beginPath(); g.arc(64, 64, 4.5, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return PAINT = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }
