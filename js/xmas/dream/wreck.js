// YOUR CAR'S HAD IT (the secret mode): a stolen one only takes so much. Shots, rams, crashes and spikes all tell on it; then you need another.
//
//   life 1     good as new. Every shot that meets it leaves a hole where it went in, or cracks in the glass; every hard knock costs it something
//   under 0.5  the bonnet's smoking
//   under 0.2  it's on fire: the engine coughs, it's slow, and it's only got a few seconds left in it
//   0          that's that: it rolls to a stop, you're told to get out (and you're got out, if you don't), and a few seconds after that it goes up. It stands there black
//              till they've lost you, or till the game's begun again
//   then       the nearest car you can take has a light stood over it, and it doesn't put up much of a fight. Stars, score and story carry on where they were
//
// HOW LONG IT LASTS: about 40 to 60 seconds of being properly shot at and rammed at two or three stars, less at five. However bad it gets it can only be hurt so fast (SOAK), so one
// dreadful corner's never the end of it. Nan's, Karen's and Jimmy's aren't stolen, so nothing here touches them. A police car you've taken is as tough as any.
// Nobody in the family's ever hurt by it, and nothing happens to it once it's on the ramp. The story's told, if it wants to know: story.carGone(car) as it's finished with (they pile out), story.newCar(car) once you're sat in the next.
//
// heat.js runs this. cops.js says about each shot they fire (shot(from, to)); heat.js about bangs (blast()); drive.js goes by car.weak (how much of the engine's left) and car.wreck (nobody can get in)
import * as THREE from 'three';
import { sfx } from '../../audio.js';
import { noise } from './heat_sound.js';

const V = () => new THREE.Vector3(), clamp = THREE.MathUtils.clamp, rnd = (a, b) => a + Math.random() * (b - a);
const _v = V(), _p = V(), _a = V(), _n = V(), _m = new THREE.Matrix4(), _ray = new THREE.Ray(), _box = new THREE.Box3(), _hit = V(), UP = new THREE.Vector3(0, 1, 0), cast = new THREE.Raycaster();
const SHOT = 0.0235, KNOCK = 0.016, SPIKES = 0.07, SOAK = [0, 1 / 55, 1 / 50, 1 / 46, 1 / 38, 1 / 29], HELD = 0.17, SMOKE = 0.5, FIRE = 0.2, HOLES = 26, STALE = 3;      // (what a shot costs it, each metre a second knocked off it, a strip of spikes; how much it can lose a second, by stars, and all at once)
const EASY = /^pc-car-[1-4]/;

export class Wreck {
  constructor(d) { this.d = d; this.on = false; this.now = null; this.dead = []; this.need = null; this.mark = null; this.scout = null; this.t = 0; this.soots = new Map(); }
  get D() { return this.d.o.driving; }
  // (up the ramp, over the wall and on the beach nothing can happen to it: the leap's never spoilt. story.js)
  get safe() { const S = this.d.story, c = this.now; return !!(c && c.ride || S && (S.flying || S.stage === 'after')); }
  get fx() { const G = this.d.guns; return G && G.fx; }
  say(t, s = 4.5) { const h = this.d.o.hud; if (h && h.toast) h.toast(t, s); if (this.d.show && this.d.show.wordT != null) this.d.show.wordT = Math.max(this.d.show.wordT, s); }
  start() { this.stop(); this.on = true; this.room = HELD; }

  // ---------------------------------------------------------------- each picture
  update(dt) {
    if (!this.on || !(dt > 0)) return; this.t += dt; const D = this.D, me = D.now, live = this.d.phase === 'on', c = me && (me.stolen || me.police) && !me.of ? me : null;
    if (me !== this.now) { this.now = me; this.vel = null; if (c && c.life === undefined) { c.life = 1; c.said = 0; } if (c && !c.wreck) this.look(c); if (me && !me.wreck && this.need) this.found(me); }
    this.room = Math.min(HELD, this.room + dt * SOAK[clamp(this.d.stars, 1, 5)]); if (this.scout) this.scouting();
    if (c && !c.wreck) { if (live) this.feel(c, dt); this.ails(c, dt); if (c.life <= 0 && live && !this.safe) this.dies(c); }
    for (let i = this.dead.length - 1; i >= 0; i--) this.going(this.dead[i], dt, live); if (this.need && live) this.seek(dt); }

  // ---- what it's been through. Knocks: whatever's changed how it's going faster than its engine, brakes and tyres could have (so it's all the same who hit whom)
  feel(c, dt) {
    const s = Math.sin(c.ry), k = Math.cos(c.ry), x = s * c.v + (c.kx || 0), z = k * c.v + (c.kz || 0), V = this.vel || (this.vel = { x, z, ok: false }), was = V.ok; V.ok = !this.D.busy && !this.safe && !c.air; if (was && V.ok) { const j = Math.hypot(x - V.x, z - V.z) - 32 * dt - 0.7; if (j > 0.6) this.hurt(c, j * KNOCK); } V.x = x; V.z = z;
    if (c.flat > (c.flatWas || 0) + 1) this.hurt(c, SPIKES); c.flatWas = c.flat || 0; if (c.life < FIRE) this.hurt(c, dt / 85, true); }      // (on fire it's going by itself)
  // (heat_van.js: a knock that's spread over a moment, so it doesn't show up above. j: metres a second)
  knock(j) { const c = this.now; if (this.on && c && c.life !== undefined) this.hurt(c, j * KNOCK); }
  hurt(c, n, free = false) { if (c.wreck || this.safe || this.d.phase !== 'on') return; if (!free) { n = Math.min(n, this.room); this.room -= n; } const was = c.life; c.life = Math.max(0, was - n); const past = (v) => was > v && c.life <= v;
    if (past(0.75)) this.say('⚠️ Your car\'s taking a beating!', 3.5); else if (past(SMOKE)) { this.say('💨 The engine\'s smoking! It won\'t take much more', 4); noise('hiss', this.nose(c, _p), 0.8); } else if (past(FIRE)) { this.say('🔥 Your car\'s on FIRE!', 4); noise('fwump', this.nose(c, _p), 0.8); } }
  nose(c, out) { return c.local(0, 0, c.C.L * 0.34, out).setY((c.y || 0) + (c.C.H || 1.45) * 0.66); }

  // cops.js: one of theirs has fired. Does it go through your car?
  shot(from, to) { const c = this.now; if (!this.on || !c || c.life === undefined || c.wreck || this.safe || this.d.phase !== 'on') return; const C = c.C, H = C.H || 1.45; c.group.updateMatrixWorld(); _m.copy(c.group.matrixWorld).invert(); _ray.origin.copy(from).applyMatrix4(_m); _ray.direction.copy(to).applyMatrix4(_m).sub(_ray.origin); if (_ray.direction.lengthSq() < 1e-6) return; _ray.direction.normalize();
    _box.min.set(-C.W / 2, 0.2, -C.L / 2); _box.max.set(C.W / 2, H * 0.7, C.L / 2); let h = _ray.intersectBox(_box, _hit) ? _a.copy(_hit) : null; _box.min.set(-C.W * 0.4, H * 0.7, -C.L * 0.42); _box.max.set(C.W * 0.4, H, C.L * 0.2); const q = _ray.intersectBox(_box, _hit); if (q && (!h || q.distanceToSquared(_ray.origin) < h.distanceToSquared(_ray.origin))) h = _a.copy(q); if (!h) return;
    this.hurt(c, SHOT); const glass = this.hole(c, h); _p.copy(h).applyMatrix4(c.group.matrixWorld); sfx(glass ? 'hit_glass' : 'hit_metal', _p, 0.5); const F = this.fx; if (F && !glass) F.sparks(_p, _n.copy(_ray.direction).transformDirection(c.group.matrixWorld).negate(), 3); }
  blast(p, r, power, kind) { const c = this.now; if (kind !== 'blast' || this.mine || !this.on || !c || c.life === undefined || c.wreck) return; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < r + 1) this.hurt(c, 0.13 * power * (1 - 0.6 * d / (r + 1))); }

  // ---------------------------------------------------------------- holes and cracks. As you sit in one it's gone all round with a finger, a spot a picture, for where a shot could go in; a shot takes the nearest of those
  look(c) { if (c.holes) return; const { L, W } = c.C, H = c.C.H || 1.45, k = H / 1.45, R = []; for (const s of [-1, 1]) { for (const y of [0.56, 0.78, 0.96]) for (const z of [-0.37, -0.19, 0, 0.19, 0.35]) R.push([s * W, (y + rnd(-0.06, 0.06)) * k, (z + rnd(-0.05, 0.05)) * L, -s, 0, 0]); for (const z of [-0.2, -0.02]) R.push([s * W, 1.18 * k, z * L, -s, 0, 0]); }
    for (const [x, y] of [[-0.55, 0.62], [-0.12, 0.72], [0.42, 0.66], [-0.42, 1.2], [0.06, 1.24], [0.5, 1.18]]) R.push([x, y * k, L, 0, 0, -1]); for (const [x, y] of [[-0.5, 0.72], [0.35, 0.8], [-0.3, 1.16], [0.36, 1.2]]) R.push([x, y * k, -L, 0, 0, 1]); for (const x of [-0.35, 0.3]) R.push([x, 3, L * 0.34, 0, -1, 0]);
    const G = [], out = new Set([c.in, c.steerG, c.lid, c.box, c.unit, c.sign].filter(Boolean)), walk = (o) => { if (out.has(o)) return; if (o.isMesh && o.visible && !o.material.isMeshBasicMaterial) G.push(o); for (const q of o.children) walk(q); }; walk(c.body); c.spots = []; c.holes = []; this.scout = { c, R, G, i: 0 }; }
  scouting() { const S = this.scout, c = S.c; if (S.i >= S.R.length || c.wreck || this.now !== c) { this.scout = null; return; } const [x, y, z, a, b, e] = S.R[S.i++]; c.body.updateWorldMatrix(true, false); cast.ray.origin.set(x, y, z).applyMatrix4(c.body.matrixWorld); cast.ray.direction.set(a, b, e).transformDirection(c.body.matrixWorld); cast.far = c.C.L; const h = cast.intersectObjects(S.G, false)[0]; if (!h) return; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.dot(cast.ray.direction) > 0) n.negate();
    _m.copy(c.body.matrixWorld).invert(); const p = h.point.clone().applyMatrix4(_m); n.transformDirection(_m); if (a && p.x * a > -c.C.W * 0.25 || e && p.z * e > 0.1) return;      // (right through an open window, and into the far side)
    let door = -1; for (let o = h.object; o && o !== c.body; o = o.parent) { if (c.leaves) for (let i = 0; i < 2; i++) if (c.leaves[i].door === o) door = i; if (c.hinges) for (let i = 0; i < 2; i++) if (c.hinges[i] === o) door = i; } c.spots.push({ p, n, glass: !!h.object.material.transparent, door }); }
  hole(c, at) { let best = null, bd = 1.3 * 1.3; for (const s of c.spots || []) { const d = s.p.distanceToSquared(at); if (d < bd) { bd = d; best = s; } } if (!best) return false; if (c.holes.length < HOLES) { c.spots.splice(c.spots.indexOf(best), 1); best.r = best.glass ? rnd(0.15, 0.27) : rnd(0.050, 0.068); best.a = rnd(0, 6.28); c.holes.push(best); this.draw(c); } return best.glass; }
  draw(c) { let M = c.holeM; if (!M) { const g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < HOLES; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(HOLES * 12), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(HOLES * 8), 2)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 3); M = c.holeM = new THREE.Mesh(g, paint()); M.name = 'bullet holes'; M.renderOrder = 4; M.raycast = () => {}; M.userData.live = true; c.body.add(M); }
    const P = M.geometry.attributes.position, U = M.geometry.attributes.uv; let n = 0; for (const h of c.holes) { if (this.ajar(c, h.door)) continue; _v.crossVectors(Math.abs(h.n.y) > 0.9 ? _a.set(1, 0, 0) : UP, h.n).normalize(); _p.crossVectors(h.n, _v); const s = Math.sin(h.a) * h.r, k = Math.cos(h.a) * h.r, u = h.glass ? 0.5 : 0; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, j], q) => { const X = i * k - j * s, Y = i * s + j * k; P.setXYZ(n * 4 + q, h.p.x + h.n.x * 0.006 + _v.x * X + _p.x * Y, h.p.y + h.n.y * 0.006 + _v.y * X + _p.y * Y, h.p.z + h.n.z * 0.006 + _v.z * X + _p.z * Y); U.setXY(n * 4 + q, u + (i + 1) * 0.25, (j + 1) * 0.5); }); n++; }
    M.geometry.setDrawRange(0, n * 6); P.needsUpdate = U.needsUpdate = true; }
  ajar(c, i) { return i >= 0 && (c.leaves ? c.leaves[i].a > 0.04 || c.leaves[i].broken : c.doorsAt ? c.doorsAt[i] > 0.04 : false); }

  // ---------------------------------------------------------------- how it's getting on: smoke, then flames, and the engine coughing
  ails(c, dt) { if (c.holes && c.holes.length) { const k = (this.ajar(c, 0) ? 1 : 0) + (this.ajar(c, 1) ? 2 : 0); if (k !== (c.holeK || 0)) { c.holeK = k; this.draw(c); } }
    const F = this.fx, L = c.life; if (L < SMOKE && F && (c.puffT = (c.puffT || 0) - dt) <= 0) { const bad = clamp((SMOKE - L) / (SMOKE - FIRE), 0, 1); c.puffT = 0.30 - 0.17 * bad; this.nose(c, _p); _p.x += rnd(-0.3, 0.3); _p.z += rnd(-0.3, 0.3); const q = F.smoke(_p, 0.34 + 0.2 * bad, 0.72 - 0.5 * bad, 1.3); q.v.addScaledVector(this.d.vel, 0.45).setY(1.3 + bad * 0.5); }
    if (L < FIRE) { this.burn(c, dt, 0.075, 0.30, 0.7); if ((c.coughT = (c.coughT ?? 0.4) - dt) <= 0) { c.coughT = rnd(0.9, 2.1); c.chokeT = rnd(0.25, 0.5); noise('cough', this.nose(c, _p), 0.9); if (F) { c.local(-c.C.W * 0.3, 0, -c.C.L / 2 - 0.1, _p).setY((c.y || 0) + 0.35); F.smoke(_p, 0.4, 0.12, 0.9); } if (this.d.o.xr()) for (const h of this.d.player.hands) h.pulse && h.pulse(0.35, 70); } c.chokeT = (c.chokeT || 0) - dt; }
    c.weak = this.safe ? 1 : L <= 0 ? 0 : L < FIRE ? (c.chokeT > 0 ? 0.12 : 0.62) : L < SMOKE ? 0.88 : 1; }
  burn(c, dt, every, size, go) { const F = this.fx; if (!F || (c.fireT = (c.fireT || 0) - dt) > 0) return; c.fireT = every; this.nose(c, _p); _p.x += rnd(-0.38, 0.38); _p.z += rnd(-0.38, 0.38); const q = F.one(Math.random() < 0.5 ? 1 : 2, _p, size * rnd(0.8, 1.5), rnd(0.35, 0.6)); F.col(q, 1, rnd(0.55, 0.8), 0.18, 0.9); F.to(q, 0.75, 0.12, 0.03); q.add = 0.9; q.grow = size * 0.5; q.spin = rnd(-2, 2); q.v.copy(this.d.vel).multiplyScalar(go).setY(rnd(1.2, 2.2)); if (Math.random() < 0.22) noise('crackle', _p, 0.5); }

  // ---------------------------------------------------------------- finished with
  dies(c) { c.wreck = true; c.life = 0; c.weak = 0; this.need = { t: 0, from: c, sayT: 1 }; this.dead.push({ c, st: 'roll', t: 0, still: 0 }); this.D.walls = null; noise('cough', this.nose(c, _p), 1.1); noise('clatter', _p, 0.7); this.say('🔥 That\'s it, your car\'s had it!', 3); }
  going(w, dt, live) { const c = w.c, D = this.D, F = this.fx, P = this.d.player, h = P.head, d = Math.hypot(c.x - h.x, c.z - h.z); w.t += dt;
    if (w.st !== 'black') { this.burn(c, dt, 0.055, 0.42, 0.7); if (F && (w.smokeT = (w.smokeT || 0) - dt) <= 0) { w.smokeT = 0.12; this.nose(c, _p); const q = F.smoke(_p, 0.6, 0.12, 1.7); q.v.addScaledVector(this.d.vel, D.now === c ? 0.45 : 0).setY(1.7); } }
    if (w.st === 'roll') { c.weak = 0; if (this.safe && D.now === c) { this.dead.splice(this.dead.indexOf(w), 1); c.wreck = false; c.life = 0.1; this.need = null; return; }      // (it was on the ramp as it went: it'll do for the jump)
      if (c.v) c.v -= clamp(c.v, -3 * dt, 3 * dt); if (D.now !== c) { this.out(w); return; } if (Math.abs(c.v) < 0.35 && Math.hypot(c.kx || 0, c.kz || 0) < 0.4) { c.v = 0; if (!w.still) this.say('🔥 Your car\'s had it! Get out and find another one', 5); w.still += dt; if (live && w.still > 2.6 && !D.busy) { w.still = 2.1; D.getOut(); } } return; }
    if (w.st === 'fuse') { if (!live || D.now === c) return; w.fuse -= dt; if (w.fuse < 1.1 && !w.hiss) { w.hiss = true; noise('hiss', this.nose(c, _p), 1.2); } if (w.fuse <= 0) this.bang(w, d); return; }
    // black, and still smoking a while
    if (w.hop > -1) { w.vy -= 12 * dt; w.hop += w.vy * dt; if (w.hop <= 0) { if (w.vy < -2.4) { w.vy *= -0.24; w.hop = 0.001; noise('clatter', c.group.position, 0.8); } else w.hop = -2; } const y = Math.max(0, w.hop), k = Math.min(1, w.t * 1.8); c.group.position.y = w.y0 + y - 0.075 * k; c.group.rotation.z = w.r0 + 0.035 * k * w.side + Math.min(1, y) * 0.10 * w.side; c.group.updateMatrixWorld(true); }
    if (F && d < 110 && w.t < 75) { if (w.t < 15) this.burn(c, dt, 0.07 + w.t * 0.006, 0.55, 0); if ((w.smokeT = (w.smokeT || 0) - dt) <= 0) { w.smokeT = w.t < 25 ? 0.2 : 0.5; this.nose(c, _p); F.smoke(_p, w.t < 25 ? 1 : 0.6, 0.10, 2.4).v.setY(1.5); } }
    // (they've lost you, and neither it nor where it came from can be seen: it's gone, and the parked one's back. The same for the oldest, if there's getting to be a lot of them)
    if ((this.d.lost || this.dead.length > STALE && w === this.dead[0]) && (w.lookT = (w.lookT || 0) - dt) <= 0) { w.lookT = 1; const C = this.d.cops, T = c.T; if (C && C.hidden && d > 40 && C.hidden(c.x, c.z) && (!T || Math.hypot(T.x - h.x, T.z - h.z) > 40 && C.hidden(T.x, T.z))) this.clear(w); } }
  // you're out of it, and so's everybody. It's nobody's now but this file's: steal.js and steal_police.js have done with it
  out(w) { const c = w.c, d = this.d, S = d.steal, N = d.nick; w.st = 'fuse'; w.t = 0; w.fuse = 5.4; if (S) { const i = S.cars.indexOf(c); if (i >= 0) { S.cars.splice(i, 1); w.T = c.T; if (S.K) S.K.alarm.hush(c); c.flash(false); } } if (N) { const i = N.all.indexOf(c); if (i >= 0) { N.all.splice(i, 1); c.siren = false; c.snd.stop(); for (const l of c.lamps) l.visible = false; c.glow.visible = false; } }
    c.sign.visible = false; this.tell('carGone', c); this.aim(); this.say('💥 Stand back, it\'s going to BLOW!', 4); }
  bang(w, d) { const c = w.c, G = this.d.guns, C = this.d.cops, P = this.d.player; w.st = 'black'; w.t = 0; w.hop = 0.001; w.vy = 4.6; w.y0 = c.group.position.y; w.r0 = c.group.rotation.z; w.side = Math.random() < 0.5 ? -1 : 1; _v.set(c.x, (c.y || 0) + 0.8, c.z); const p = _v.clone(); this.mine = true;
    try { if (G && G.fx) { G.fx.boom(p, 5.5); if (G.knock) G.knock(p, 5, 7); } if (C && C.blast) C.blast(p, 5, 1.6, 'blast'); } finally { this.mine = false; } this.soot(c);
    // (stood right by it: it hurts, but it isn't the end of you)
    if (!this.D.now && d < 7) this.d.hurt(Math.min(0.34 * (1 - d / 7), Math.max(0, this.d.health - 0.15)), p); if (this.need) { this.need.sayT = 1.6; } if (!this.d.o.xr() && P.shake) P.shake(Math.max(0, 0.8 - d * 0.04)); }
  // the glass gone, the doors hanging open, and black all over
  soot(c) { if (c.holeM) c.holeM.visible = false; const glass = [c.glass, c.pane]; c.body.traverse(o => { if (!o.isMesh || o === c.holeM) return; const m = o.material; if (glass.includes(o) || m.transparent) { o.visible = false; return; } if (!m.isMeshBasicMaterial) o.material = this.black(m); }); if (c.wheels) c.wheels.material = this.black(c.wheels.material); if (c.leaves) c.leaves.forEach((l, i) => { if (l.crack) l.crack.visible = false; if (l.teeth) l.teeth.visible = false; l.door.rotation.y = i ? 0.95 : 0.55; }); if (c.hinges) c.hinges.forEach((o, i) => { o.rotation.y = (i ? -0.9 : 0.6); }); for (const o of [c.unit, c.dial && c.dial.m, c.handG]) if (o) o.removeFromParent(); }
  black(m) { let s = this.soots.get(m); if (!s) { s = m.clone(); s.onBeforeCompile = m.onBeforeCompile; s.customProgramCacheKey = m.customProgramCacheKey; if (s.color) s.color.setRGB(0.034, 0.030, 0.027); if (s.emissive) s.emissive.setRGB(0, 0, 0); this.soots.set(m, s); } return s; }
  // away with it, and the parked one's back where it was
  clear(w) { const c = w.c, D = this.D, S = this.d.steal, i = this.dead.indexOf(w), j = D.cars.indexOf(c); if (i >= 0) this.dead.splice(i, 1); if (w.st === 'roll' && D.now === c) D.quit(); if (j >= 0) { if (c.blocks && c.blocks.length) D.take(c); D.cars.splice(j, 1); D.walls = null; } this.bare(c); if (w.st === 'roll') { c.wreck = false; c.weak = 1; if (S && c.T && !S.cars.includes(c)) S.cars.push(c); return; } if (c.T) { if (S && S.K) S.K.gaps.back(c.T); c.T.car = null; c.dispose(D.nav); } else c.dispose(); }
  bare(c) { if (c.holeM) { c.holeM.removeFromParent(); c.holeM.geometry.dispose(); c.holeM = null; } c.holes = c.spots = undefined; c.life = undefined; c.weak = 1; }
  tell(k, c) { const S = this.d.story; if (S && typeof S[k] === 'function') try { S[k](c); } catch (e) { console.warn('dream: the story', k, e); } }

  // ---------------------------------------------------------------- another one
  // the nearest you could have: one that's parked, or one you've left somewhere
  aim() { const N = this.need, P = this.d.g.room.park, h = this.d.player.head, S = this.d.steal; if (!N) return; let best = null, bd = 1e9; const see = (o, x, z, y) => { let d = Math.hypot(x - h.x, z - h.z); if (Math.hypot(x - N.from.x, z - N.from.z) < 8) d += 60; if (N.o === o) d -= 7; if (d < bd) { bd = d; best = o; N.x = x; N.z = z; N.y = y; } };
    for (const e of (P && P.cars) || []) if (!e.taken && !e.gone && EASY.test(e.id)) see(e, e.x, e.z, e.y); for (const c of (S && S.cars) || []) if (!c.wreck && !c.tucked) see(c, c.x, c.z, c.y); N.o = best; N.d = Math.hypot(N.x - h.x, N.z - h.z); }
  seek(dt) { const N = this.need, h = this.d.player.head, S = this.d.steal; N.t += dt; if (this.D.now) { if (this.mark) this.mark.visible = false; return; } if ((N.lookT = (N.lookT || 0) - dt) <= 0) { N.lookT = 0.5; this.aim(); } if (!N.o) return; const M = this.mark || (this.mark = light(this.d.g.scene));
    const y = N.y ?? this.d.g.room.park.ground(N.x, N.z); M.visible = true; M.position.set(N.x, y, N.z); M.material.opacity = 0.74 + 0.22 * Math.sin(this.t * 4); M.rotation.y = this.t * 0.5;
    if ((N.sayT -= dt) <= 0 && !this.dead.some(w => w.st === 'fuse')) { N.sayT = 14; const d = Math.hypot(N.x - h.x, N.z - h.z); this.say(d < 7 ? '🚗 Get in this one!' : `🚗 Find another car! There's one ${Math.round(d / 5) * 5} metres off, with a light on it`, 5); }
    // (it doesn't put up much of a fight: one good yank, or one go at the window)
    const T = S && S.near, c = T && (T.car || T.spare); if (c && c.locked && c.leaves) for (const l of c.leaves) { if (l.give < 0.78) l.give = 0.78; if (l.cracks < 2 && !l.broken && T.car) l.cracks = 2; } }
  found(c) { this.need = null; if (this.mark) this.mark.visible = false; this.tell('newCar', c); this.say(c.police ? '🚓 That\'ll do nicely! GO!' : '🚗 That\'ll do nicely! GO!', 3); }

  // ---------------------------------------------------------------- put away: straight off, and as often as you like
  stop() { this.on = false; this.need = null; this.scout = null; if (this.mark) this.mark.visible = false; for (const w of [...this.dead]) try { this.clear(w); } catch (e) { console.warn('dream: a wreck', e); } this.dead.length = 0; const D = this.D; if (D) for (const c of D.cars) if (c.life !== undefined) this.bare(c); this.now = null; this.vel = null; }
  dispose() { this.stop(); for (const s of this.soots.values()) s.dispose(); this.soots.clear(); if (this.mark) { this.mark.removeFromParent(); this.mark.geometry.dispose(); this.mark.material.dispose(); this.mark = null; } if (PAINT) { PAINT.map.dispose(); PAINT.dispose(); PAINT = null; } }
}

// a hole in metal (bare round the edge, black in the middle) and a hole in glass (cracks running out from it), side by side
let PAINT = null;
function paint() { if (PAINT) return PAINT; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), star = (r, w, f) => { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, q = r * (1 + (i % 2 ? -w : w) * rnd(0.3, 1)); g.lineTo(64 + Math.cos(a) * q, 64 + Math.sin(a) * q); } g.closePath(); g.fill(); };
  star(56, 0.14, 'rgba(60,58,56,0.35)'); star(44, 0.16, 'rgba(188,190,194,0.95)'); star(31, 0.10, 'rgba(92,92,95,1)'); star(24, 0.08, 'rgba(8,8,9,1)'); g.translate(128, 0); g.lineCap = 'round'; const R = []; for (let i = 0; i < 13; i++) { let a = (i + rnd(-0.3, 0.3)) / 13 * 6.283, x = 64, y = 64; const L = [[x, y]], far = rnd(34, 62); for (let r = 0; r < far; r += 9) { a += rnd(-0.12, 0.12); x += Math.cos(a) * 9; y += Math.sin(a) * 9; L.push([x, y]); } R.push(L); }
  const line = (L, w, o) => { g.strokeStyle = `rgba(232,246,246,${o})`; g.lineWidth = w; g.beginPath(); L.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }; for (const L of R) { line(L, 2.4, 0.3); line(L, 1, 0.95); } for (const k of [1, 2, 4]) for (let i = 0; i < 13; i++) { const a = R[i][k], b = R[(i + 1) % 13][k]; if (a && b && Math.random() < 0.8) line([a, b], 1, 0.7); } g.fillStyle = 'rgba(236,246,246,0.55)'; g.beginPath(); g.arc(64, 64, 9, 0, 7); g.fill(); g.fillStyle = 'rgba(6,8,8,0.95)'; g.beginPath(); g.arc(64, 64, 4.5, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return PAINT = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }
// the light over the one to take: a soft column of gold, a ring round it on the ground, and an arrow coming down onto its roof
function light(scene) { const P = [], C = [], I = [], N = 28, v = (x, y, z, a, g = 0.52) => { P.push(x, y, z); C.push(1, g, 0.03, a); return P.length / 3 - 1; }, quad = (a, b, c, d) => I.push(a, b, c, a, c, d), band = (r0, y0, a0, r1, y1, a1) => { let q = null; for (let i = 0; i <= N; i++) { const t = i / N * 6.2832, s = Math.sin(t), k = Math.cos(t), e = [v(s * r0, y0, k * r0, a0), v(s * r1, y1, k * r1, a1)]; if (q) quad(q[0], e[0], e[1], q[1]); q = e; } };
  band(2.7, 0.03, 0.55, 2.7, 4, 0.26); band(2.7, 4, 0.26, 2.7, 15, 0); band(2.35, 0.06, 0, 2.7, 0.06, 0.85); band(2.7, 0.06, 0.85, 3.2, 0.06, 0); for (const t of [0, Math.PI / 2]) { const s = Math.sin(t), k = Math.cos(t), at = (x, y) => v(x * s, y, x * k, 1, 0.26); quad(at(-0.24, 3.2), at(0.24, 3.2), at(0.24, 4.2), at(-0.24, 4.2)); I.push(at(0, 2.1), at(0.72, 3.2), at(-0.72, 3.2)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeBoundingSphere(); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); m.name = 'the car to take'; m.renderOrder = 5; m.raycast = () => {}; m.userData.live = true; scene.add(m); return m; }
