// THE POLICE'S CARS (the dream): a big white 4x4 in blue and yellow checks, no real maker's and no real force's (tools/dream/police.py). Three of them, made once
// and used over and over.
//
//   DRIVING     they really drive: the same sort of steering as yours, along the park's roads (satnav.js has them all) on the left as you should, cutting straight
//               across to you once there's nothing between. A few times a second each one tries the ways it could be turning against what's solid out there (the
//               homes, the walls, the water, other cars) and takes the one that's clear. Stuck, it backs off and has another go
//   HIT         eight good shots: it smokes, its lights go, and it's finished with a bang (it jumps, it's black with soot, nobody's hurt). Or three rockets: battered, then scorched, then over it goes (guns_cars.js)
//   SEEN        near: its shell, its glass, its wheels, and the inside you see through it (the front doors are only on their own while they're open). Further off: one shape
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as things from '../../things.js';
import { CarSound, noise } from './cops_sound.js';

// (metres, in the car's own frame: its front to +z, up y, the driver's side -x)
export const PC = { L: 4.34, W: 1.86, H: 1.62, front: 1.30, rear: -1.31, track: 0.80, r: 0.35, seats: [[-0.39, -0.06], [0.39, -0.06]], hinge: [0.90, 0.82] };
const PULL = 7.2, BRAKE = 12, GRIP = 8, HP = 8, NEAR = 27, clamp = THREE.MathUtils.clamp, turnTo = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _X = new THREE.Vector3(1, 0, 0), _inv = new THREE.Matrix4(), _ray = new THREE.Ray(), _b = new THREE.Box3(), _hit = new THREE.Vector3();
const TRY = [0, 0.14, -0.14, 0.32, -0.32, 0.6, -0.6];

// ---- what they're all made of, once
export class Kit {
  async ready(renderer, pace) {
    await things.extra('police'); if (!things.has('police')) throw new Error('no police car'); await pace();
    const P = (id, how) => things.parts(id, how), body = P('police'), a = P('police-door'), b = P('police-door-2'); await pace(); this.own = [];
    const keep = (g) => { this.own.push(g); g.userData.keep = true; return g; }, mat = body[0][1], pane = body[1][1];
    this.shut = keep(mergeGeometries([body[0][0], a[0][0], b[0][0]])); await pace(); this.shutGlass = keep(mergeGeometries([body[1][0], a[1][0], b[1][0]])); this.open = body; this.doors = [a, b]; this.far = P('police-far')[0][0]; this.wheel = P('police-wheel', { mid: true })[0][0]; this.mat = mat; this.pane = pane; await pace();
    // (finished with: the same paint, sooty)
    this.soot = mat.clone(); this.soot.onBeforeCompile = mat.onBeforeCompile; this.soot.customProgramCacheKey = mat.customProgramCacheKey; this.soot.color.setRGB(0.032, 0.029, 0.027);
    // its lights: each half of the bar, the little lamp on that side of the grille and the headlamp on the other, all one shape: only ever one half lit
    const blue = [0.05, 0.22, 1.0], white = [0.9, 0.9, 1], bit = (w, h, d, x, y, z, c) => { const g = new THREE.BoxGeometry(w, h, d).translate(x, y, z), n = g.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.set(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.deleteAttribute('uv'); return g; };
    this.lamps = [1, -1].map(s => keep(mergeGeometries([bit(0.436, 0.082, 0.27, s * 0.403, 1.697, -0.13, blue), bit(0.125, 0.044, 0.04, s * 0.30, 0.78, 2.075, blue), bit(0.17, 0.05, 0.05, -s * 0.66, 0.862, 1.985, white)])));
    this.lit = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(120,170,255,.75)'); r.addColorStop(0.12, 'rgba(50,105,255,.5)'); r.addColorStop(0.4, 'rgba(16,60,255,.16)'); r.addColorStop(1, 'rgba(0,30,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    this.glowT = new THREE.CanvasTexture(c); this.glowT.colorSpace = THREE.SRGBColorSpace; this.glow = new THREE.SpriteMaterial({ map: this.glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
    if (renderer) things.sharpen(renderer, { pace }).catch(() => {});
  }
  dispose() { for (const g of this.own || []) g.dispose(); for (const m of [this.soot, this.lit, this.glow]) if (m) m.dispose(); if (this.glowT) this.glowT.dispose(); this.own = null; things.drop('police'); }
}

// ---- the way there by road: points a few metres apart, on the left of it
export class Way {
  constructor() { this.x = new Float32Array(72); this.z = new Float32Array(72); this.n = 0; this.i = 0; this.len = 0; }
  plan(map, x, z, ry, tx, tz) { const s = Math.sin(ry), c = Math.cos(ry), a = map.nearest(x, z, s, c), b = map.nearest(tx, tz); this.n = this.i = 0; this.len = 0; if (!a || !b) return false;
    map.point(a.e, a.s, _p); map.point(a.e, Math.min(a.e.len, a.s + 1), _v); const legs = map.way(a, b, Math.sign((_v.x - _p.x) * s + (_v.z - _p.z) * c) || 1); this.end = b;
    for (const [e, s0, s1] of legs) { const L = Math.abs(s1 - s0), d = Math.sign(s1 - s0) || 1; this.len += L; const off = Math.min(1.25, e.hw * 0.4); for (let q = this.n ? 2.5 : 0; q <= L; q += 4) { if (this.n >= 72) break; const k = s0 + d * q; map.point(e, k, _p); map.point(e, clamp(k + d * 0.6, 0, e.len), _v); let ux = _v.x - _p.x, uz = _v.z - _p.z; const l = Math.hypot(ux, uz); if (l < 1e-3) { map.point(e, clamp(k - d * 0.6, 0, e.len), _v); ux = _p.x - _v.x; uz = _p.z - _v.z; } const n = Math.hypot(ux, uz) || 1; this.x[this.n] = _p.x + uz / n * off; this.z[this.n++] = _p.z - ux / n * off; } }
    return this.n > 1; }
  // how far along it we've got; the spot to steer at, `ahead` metres on; and how fast the bends in it can be taken
  follow(x, z, ahead, out) { let i = this.i, bd = Infinity; for (let k = this.i; k < Math.min(this.n, this.i + 7); k++) { const d = Math.hypot(this.x[k] - x, this.z[k] - z); if (d < bd) { bd = d; i = k; } } this.i = i; let j = i, L = ahead - bd * 0.3; while (j < this.n - 1 && L > 0) { L -= Math.hypot(this.x[j + 1] - this.x[j], this.z[j + 1] - this.z[j]); j++; } out.x = this.x[j]; out.z = this.z[j]; return j >= this.n - 1; }
  bends() { let v = 99; for (let k = this.i + 1, far = 0; k < Math.min(this.n - 1, this.i + 11); k++) { const ax = this.x[k] - this.x[k - 1], az = this.z[k] - this.z[k - 1], bx = this.x[k + 1] - this.x[k], bz = this.z[k + 1] - this.z[k], la = Math.hypot(ax, az), lb = Math.hypot(bx, bz); far += la; const t = Math.abs(turnTo(Math.atan2(bx, bz) - Math.atan2(ax, az))); if (t < 0.06) continue; const most = Math.sqrt(GRIP * 0.8 * (la + lb) * 0.75 / t), can = Math.sqrt(most * most + 2 * 7 * Math.max(0, far - 5)); if (can < v) v = can; } return v; }
}

export class CopCar {
  constructor(C, i) { this.C = PC; this.all = C; this.i = i; this.crew = []; this.on = false; this.way = new Way(); this.aim = { x: 0, z: 0 }; this.snd = new CarSound(); this.isCar = true; this.pos = new THREE.Vector3(); this.name = 'the police car'; this.doorsAt = [0, 0]; this.doorsTo = [0, 0];
    const K = C.kit, G = this.group = new THREE.Group(); G.name = 'police car'; G.userData.live = true; G.visible = false; const body = this.body = new THREE.Group(); G.add(body); const add = (g, m, to = body, order = 0) => { const o = new THREE.Mesh(g, m); o.userData.live = true; o.renderOrder = order; o.raycast = () => {}; to.add(o); return o; };
    this.shut = add(K.shut, K.mat); this.shut.castShadow = true; this.shutG = add(K.shutGlass, K.pane, body, 3); this.apart = new THREE.Group(); body.add(this.apart); this.apart.visible = false; add(K.open[0][0], K.mat, this.apart); add(K.open[1][0], K.pane, this.apart, 3);
    this.hinges = K.doors.map((d, k) => { const s = k ? 1 : -1, h = new THREE.Group(); h.position.set(s * PC.hinge[0], 0, PC.hinge[1]); this.apart.add(h); for (const [q, [g, m]] of d.entries()) add(g, m, h, q ? 3 : 0).position.set(-s * PC.hinge[0], 0, -PC.hinge[1]); return h; });
    this.wheels = new THREE.InstancedMesh(K.wheel, K.mat, 4); this.wheels.userData.live = true; this.wheels.frustumCulled = false; this.wheels.raycast = () => {}; G.add(this.wheels); this.farM = add(K.far, K.mat, G); this.lamps = K.lamps.map(g => { const o = add(g, K.lit, body, 5); o.visible = false; return o; }); this.glow = new THREE.Sprite(K.glow); this.glow.renderOrder = 6; this.glow.raycast = () => {}; body.add(this.glow); C.d.g.scene.add(G); }

  // ---- in and out of use
  get bang() { const G = this.all.d.guns; return G && G.cars || null; }
  put(x, z, ry, v = 0) { if (this.wreck || this.singed) this.bang.fresh(this); Object.assign(this, { rockets: 0, byRocket: false, on: true, x, z, ry, v, st: 0, spin: 0, y: this.all.ground(x, z), tip: 0, lean: 0, roll: 0, dive: 0, px: 0, pz: 0, pw: 0, hop: 0, up: 0, hp: HP, mode: 'drive', t: 0, thinkT: 0, wayT: 0, stuck: 0, rev: 0, jams: 0, smokeT: 0, deadT: 0, blues: true, siren: true, hold: 0, coolT: 0, most: 99, dodge: 0, isNear: null, blink: Math.random(), goneT: 0, parked: 0, crunchT: 0, screechT: 0, nearT: 0, shove: 0, slam: false, leaving: false, leaveT: 0, farT: 0 }); this.crew.length = 0; this.doorsAt[0] = this.doorsAt[1] = this.doorsTo[0] = this.doorsTo[1] = 0; this.way.n = 0; for (const o of [this.shut, this.farM, this.wheels, ...this.apart.children.filter(q => q.isMesh), ...this.hinges.flatMap(h => h.children)]) if (o.material === this.all.kit.soot) o.material = this.all.kit.mat; this.group.visible = true; this.stand(0); this.snd.start(); }
  off() { if (this.wreck || this.singed) this.bang.fresh(this); const K = this.all.driving && this.all.driving.crash; if (K && K.dents) K.dents.mend(this); this.on = false; this.group.visible = false; this.crew.length = 0; this.snd.stop(); }
  dir(out = _v) { return out.set(Math.sin(this.ry), 0, Math.cos(this.ry)); }
  spot(x, z, out) { const s = Math.sin(this.ry), c = Math.cos(this.ry); out.x = this.x + x * c + z * s; out.z = this.z - x * s + z * c; return out; }
  local(x, z, out) { const s = Math.sin(this.ry), c = Math.cos(this.ry), dx = x - this.x, dz = z - this.z; out.x = dx * c - dz * s; out.z = dx * s + dz * c; return out; }

  // ---- how far it'd be into something, stood at (x, z) turned ry (0: clear)
  into(x, z, ry) { return this.all.driving.crash.into(this, x, z, ry); }      // (../crash.js: homes, walls, other cars, whatever's been shoved out into the road. Never yours: cops.js sees to that)

  // ---- where it's going: g { x, z, v: how fast to be going by then, direct: straight at it, stop: pull up this far short (0: don't) }
  drive(dt, g) { const A = this.all; this.t += dt; this.coolT -= dt; if (this.mode !== 'drive') { this.want = 0; this.move(dt); return; }
    let want = g ? g.v : 0, tx = this.x, tz = this.z; const v = Math.abs(this.v);
    if (g) { if (g.direct) { tx = g.x; tz = g.z; this.wayT = 0; } else { if ((this.wayT -= dt) <= 0 || !this.way.n) { this.wayT = 0.8 + Math.random() * 0.3; this.way.plan(A.map, this.x, this.z, this.ry, g.x, g.z); }
        if (this.way.n > 1) { const last = this.way.follow(this.x, this.z, 4.5 + v * 0.5, this.aim); tx = this.aim.x; tz = this.aim.z; want = Math.min(want, this.way.bends()); if (last && Math.hypot(tx - this.x, tz - this.z) < 5) { tx = g.x; tz = g.z; if (Math.hypot(tx - this.x, tz - this.z) < 4) want = 0; } } else { tx = g.x; tz = g.z; } }
      if (g.stop) { const d = Math.max(0, Math.hypot(g.x - this.x, g.z - this.z) - g.stop); want = Math.min(want, Math.sqrt(2 * 6.5 * d)); if (d < 0.3) want = 0; } }
    // steering at it, off the back wheels
    const s = Math.sin(this.ry), c = Math.cos(this.ry), rx = this.x + s * this.C.rear, rz = this.z + c * this.C.rear, dx = tx - rx, dz = tz - rz, D = Math.max(3.2, Math.hypot(dx, dz)), a = turnTo(Math.atan2(dx, dz) - this.ry), b = this.C.front - this.C.rear, most = Math.min(0.80, Math.atan(GRIP * b / Math.max(1, v * v))); let st = clamp(-Math.atan(2 * b * Math.sin(clamp(a, -1.5, 1.5)) / D), -most, most); if (Math.abs(a) > 1.6) { st = -Math.sign(a) * most; want = Math.min(want, 4.6); }
    want = Math.min(want, Math.max(4, Math.sqrt(GRIP * 1.1 * b / Math.max(0.02, Math.tan(Math.abs(st))))));
    // (backing out of a jam: the other lock, a second or so)
    if (this.rev > 0) { this.rev -= dt; const k = this.into(this.x - s * 0.9, this.z - c * 0.9, this.ry); if (k > 0.1 && this.into(this.x, this.z, this.ry) <= k) this.rev = Math.min(this.rev, 0.05); st = this.revSt; want = -3.6; }
    else if (want > 0.3 && (this.thinkT -= dt) <= 0) { this.thinkT = 0.09 + Math.random() * 0.04; this.look(st, Math.max(v, 2.5)); }
    if (this.rev <= 0) { st = clamp(st + this.dodge, -0.8, 0.8); want = Math.min(want, this.most, A.people(this)); }
    const q = 3.4 * dt; this.st += clamp(st - this.st, -q, q); this.want = want; this.move(dt);
    // (going nowhere?)
    if (want > 1.2 && this.rev <= 0 && Math.abs(this.v) < 0.5 && !(this.held > 0)) this.stuck += dt; else this.stuck = Math.max(0, this.stuck - dt * 2); this.held = Math.max(0, (this.held || 0) - dt);
    if (this.stuck > 0.75) { this.stuck = 0; this.jams++; this.jamT = this.t; this.rev = 0.9 + Math.random() * 0.9; this.revSt = -Math.sign(this.st || (Math.random() - 0.5)) * 0.7; } else if (this.jams && this.t - this.jamT > 9) this.jams = 0; }
  // which way of turning's clear, and how far
  look(st, v) { const n = 5, f = Math.max(0.95, v * 0.19), b = this.C.front - this.C.rear, was = this.into(this.x, this.z, this.ry) + 0.06; let best = Infinity, bo = 0, bf = 0;
    for (const o of TRY) { const q = clamp(st + o, -0.8, 0.8); if (o && Math.abs(q - st) < 0.05) continue; let x = this.x + Math.sin(this.ry) * this.C.rear, z = this.z + Math.cos(this.ry) * this.C.rear, a = this.ry, k = 0; for (; k < n; k++) { x += Math.sin(a) * f; z += Math.cos(a) * f; a -= f / b * Math.tan(q); if (this.into(x - Math.sin(a) * this.C.rear, z - Math.cos(a) * this.C.rear, a) > was) break; } const cost = Math.abs(o) * 1.4 + (n - k) * 0.8 + Math.abs(o - this.dodge) * 0.25; if (cost < best) { best = cost; bo = o; bf = k; } if (!o && k === n) break; }
    this.dodge = bo; this.most = bf >= n ? 99 : Math.max(1.6, Math.sqrt(2 * 8 * Math.max(0, bf * f - 0.4))); }
  // moving: the wheels, then whatever it's been knocked by
  move(dt) { if (!(dt > 0)) return; const b = this.C.front - this.C.rear, w = this.want || 0, slow = Math.sign(w) !== Math.sign(this.v) && Math.abs(this.v) > 0.05 || Math.abs(w) < Math.abs(this.v), v0 = this.v, k = this.up > 0.05 ? 0 : 1; const B = this.slam && this.v > 0 ? BRAKE * 1.7 : BRAKE; this.v += clamp(w - this.v, -(slow ? B : PULL) * dt * k, (slow ? B : PULL) * dt * k); if (this.mode !== 'drive' && Math.abs(this.v) < 0.1) this.v = 0;
    if (slow && v0 > 8 && w < 3 && this.t - this.screechT > 2.2) { this.screechT = this.t; noise('screech', this.pos, 0.8); }
    for (let go = this.v ? Math.min(5, Math.ceil(Math.abs(this.v) * dt / 0.34)) : 0, d = dt / go; go > 0 && this.v; go--) { const f = this.v * d, s = Math.sin(this.ry), c = Math.cos(this.ry), rx = this.x + s * (this.C.rear + f), rz = this.z + c * (this.C.rear + f), ry = this.ry - f / b * Math.tan(this.st), was = this.into(this.x, this.z, this.ry); let nx = rx - Math.sin(ry) * this.C.rear, nz = rz - Math.cos(ry) * this.C.rear, nr = ry, ok = false; { const q = this.into(nx, nz, ry); ok = q < 0.03 || q < was - 1e-5; }
      if (!ok) { let best = Math.max(0.03, was - 1e-5); for (let j = 1; j <= 5 && !ok; j++) for (const sg of [1, -1]) { const a = ry + sg * j * 0.03, x = rx - Math.sin(a) * this.C.rear + Math.cos(a) * sg * 0.025, z = rz - Math.cos(a) * this.C.rear - Math.sin(a) * sg * 0.025, q = this.into(x, z, a); if (q < best) { best = q; ok = true; nx = x; nz = z; nr = a; } } if (ok) this.v *= Math.exp(-1.4 * d); }
      if (ok) { this.x = nx; this.z = nz; this.ry = turnTo(nr); this.spin += f / this.C.r; } else { if (Math.abs(this.v) > 4 && this.t - this.crunchT > 0.6) { this.crunchT = this.t; this.hurt(Math.abs(this.v) * 0.02, null); } this.all.driving.crash.meet(this, nx, nz, ry, d); if (Math.abs(this.v) < 0.4) { this.v = 0; break; } } }
    if (this.px || this.pz || this.pw) { const x = this.x + this.px * dt, z = this.z + this.pz * dt, r = this.ry + this.pw * dt, was = this.into(this.x, this.z, this.ry), q = this.into(x, z, r); if (q < 0.03 || q < was - 1e-5) { this.x = x; this.z = z; this.ry = turnTo(r); } else this.all.driving.crash.meet(this, x, z, r, dt); const e = Math.exp(-(this.up > 0.05 ? 0.3 : 3.1) * dt); this.px *= e; this.pz *= e; this.pw *= e; if (Math.abs(this.px) + Math.abs(this.pz) + Math.abs(this.pw) < 0.05) this.px = this.pz = this.pw = 0; }
    if (this.hop || this.up > 0) { this.hop -= 9.8 * dt; this.up += this.hop * dt; if (this.up <= 0) { this.up = 0; if (this.hop < -2.4) { noise('crunch', this.pos, 0.6); this.hop *= -0.22; } else this.hop = 0; } }
    this.dive += (clamp((this.v - v0) / dt * 0.0042, -0.045, 0.03) - this.dive) * Math.min(1, dt * 7); this.roll += (clamp(this.v * this.v * Math.tan(this.st) * 0.0075, -0.065, 0.065) - this.roll) * Math.min(1, dt * 6); }

  // ---- stood on the ground, and drawn
  stand(dt) { const s = Math.sin(this.ry), c = Math.cos(this.ry), F = this.all.ground, h = (lx, lz) => F(this.x + lx * c + lz * s, this.z - lx * s + lz * c), a = h(-this.C.track, this.C.front), b = h(this.C.track, this.C.front), d = h(-this.C.track, this.C.rear), e = h(this.C.track, this.C.rear), tip = -Math.atan2((a + b - d - e) / 2, this.C.front - this.C.rear), lean = Math.atan2((b + e - a - d) / 2, 2 * this.C.track), y = (a + b + d + e) / 4, k = dt ? 1 - Math.exp(-12 * dt) : 1;
    this.y += (y - this.y) * (dt ? 1 - Math.exp(-22 * dt) : 1); this.tip += (tip - this.tip) * k; this.lean += (lean - this.lean) * k; this.group.position.set(this.x, this.y + this.up, this.z); this.group.rotation.set(this.tip, this.ry, this.lean, 'YXZ'); this.body.rotation.set(-this.dive, 0, -this.roll); this.pos.set(this.x, this.y + this.up + 0.9, this.z); if (this.flip) this.flip.pose(); }
  draw(dt, head) { this.stand(dt); const d = Math.hypot(this.x - head.x, this.z - head.z), near = this.isNear ? d < NEAR + 3 : d < NEAR, B = this; let ajar = false;
    for (const i of [0, 1]) { const to = this.doorsTo[i], was = this.doorsAt[i]; if (was !== to) { const q = dt * 3.6; this.doorsAt[i] = Math.abs(to - was) < q ? to : was + Math.sign(to - was) * q; if (this.doorsAt[i] === 0 && near) noise('door', this.pos, 0.8); } if (this.doorsAt[i] > 0) ajar = true; this.hinges[i].rotation.y = (i ? -1 : 1) * 1.12 * this.doorsAt[i]; }
    if (this.isNear !== near || this.ajar !== ajar) { this.isNear = near; this.ajar = ajar; this.shut.visible = this.shutG.visible = near && !ajar; this.apart.visible = near && ajar; this.wheels.visible = near; this.farM.visible = !near; }
    if (near) { let i = 0; for (const z of [PC.front, PC.rear]) for (const s of [-1, 1]) { _q.setFromEuler(_e.set(0, (s > 0 ? Math.PI : 0) + (z > 0 ? -this.st : 0), 0, 'YXZ')).multiply(_q2.setFromAxisAngle(_X, s > 0 ? -this.spin : this.spin)); this.wheels.setMatrixAt(i++, _m.compose(_p.set(s * PC.track, PC.r, z), _q, _s)); } this.wheels.instanceMatrix.needsUpdate = true; }
    // the blues: two quick flashes one side, two the other
    this.blink = (this.blink + dt * 1.55) % 1; const u = this.blink * 2, half = u < 1 ? 0 : 1, f = (u % 1) * 10, lit = B.blues && (f < 1.5 || (f > 2.7 && f < 4.2) || (f > 5.4 && f < 6.9)); this.lamps[0].visible = lit && half === 0; this.lamps[1].visible = lit && half === 1; this.glow.visible = lit; if (lit) { this.glow.position.set((half ? -1 : 1) * 0.40, 1.74, -0.13); const k = 1.1 + Math.min(1.6, d * 0.018); this.glow.scale.set(k, k, 1); } }

  // ---- shot at, bumped into, blown up
  ray(ray, max) { const g = this.group; if (_v.subVectors(this.pos, ray.origin).lengthSq() > (max + 3) ** 2) return null; g.updateMatrixWorld(); _inv.copy(g.matrixWorld).invert(); _ray.copy(ray).applyMatrix4(_inv); let best = Infinity, n = null; for (const [y0, y1, w, z0, z1] of [[0.25, 1.05, PC.W / 2, -PC.L / 2, PC.L / 2], [1.05, 1.60, 0.72, -1.75, 0.55]]) { _b.min.set(-w, y0, z0); _b.max.set(w, y1, z1); const h = _ray.intersectBox(_b, _hit); if (!h) continue; const d = h.distanceTo(_ray.origin); if (d < best && d <= max) { best = d; const e = 1e-3; n = Math.abs(h.x - w) < e ? [1, 0, 0] : Math.abs(h.x + w) < e ? [-1, 0, 0] : Math.abs(h.y - y1) < e ? [0, 1, 0] : Math.abs(h.y - y0) < e ? [0, -1, 0] : h.z > (z0 + z1) / 2 ? [0, 0, 1] : [0, 0, -1]; } }
    if (!n) return null; return { d: best, point: ray.origin.clone().addScaledVector(ray.direction, best), normal: new THREE.Vector3(...n).transformDirection(g.matrixWorld), who: this, part: 'car' }; }
  hit({ point, dir, power = 1, kind = 'bullet' }) { if (!this.on) return; const j = kind === 'blast' ? 5 * power : kind === 'bounce' ? 4.5 * power : 0.25 * power; if (dir) { this.px += dir.x * j; this.pz += dir.z * j; if (kind !== 'bullet') { this.pw += (Math.random() - 0.5) * 1.6 * power; this.hop = Math.max(this.hop, (kind === 'bounce' ? 3.2 : 2.6) * Math.min(1.4, power)); this.up = Math.max(this.up, 0.01); } } if (kind === 'bounce') { noise('boing', this.pos, 0.8); this.held = 1.5; return; } if (kind !== 'blast') { this.hurt(power, point); return; }
    // (a rocket: a third of what it's got to begin with, if it was right on it; a bit less, close by)
    const mine = this.all.struck === this, n = this.mode === 'drive'; this.hurt(mine ? (this.tough || HP) / 3 + 0.01 : Math.min(power, 2) * 0.16 * (this.tough || HP)); if (!n) { if (this.flip && mine) this.flip.kick(3, (Math.random() - 0.5) * 6, 0, 0.4); return; } if (this.mode !== 'drive') { this.byRocket = true; this.deadT = 9; } else if ((mine || power > 1) && this.bang) this.bang.battered(this, point, ++this.rockets); }
  hurt(n) { if (this.mode !== 'drive' || !(n > 0)) return; this.hp -= n; if (this.hp <= 0) { this.mode = 'dying'; this.deadT = 0; this.snd.droop(); } }
  // smoke, then the bang
  ail(dt, fx) { if (this.mode === 'drive' && this.hp < HP * (this.rockets ? 0.75 : 0.55) || this.mode !== 'drive') { this.smokeT -= dt; if (this.smokeT <= 0 && this.mode !== 'gone') { const bad = this.mode === 'dying'; this.smokeT = bad ? 0.07 : this.mode === 'dead' ? 0.28 : 0.1 + 0.28 * Math.max(0, this.hp / HP); this.spot((Math.random() - 0.5) * 0.8, 1.35, _p); _p.y = this.y + this.up + 1.05; if (fx && fx.smoke) fx.smoke(_p, bad ? 0.9 : 0.6); } }
    if (this.mode === 'drive' && this.hp < HP * (this.rockets ? 0.4 : 0.3)) this.blues = Math.random() > dt * 3 ? this.blues : !this.blues;
    if (this.mode === 'dying') { this.deadT += dt; this.blues = this.blues && Math.random() > dt * 2; if (this.deadT > 1.35 && Math.abs(this.v) < 4 || this.deadT > 2.6) { this.mode = 'dead'; this.deadT = 0; this.blues = this.siren = false; this.hop = 4.6; this.up = 0.02; this.pw += (Math.random() - 0.5) * 2.2; this.doorsTo[0] = this.doorsTo[1] = 1; if (this.byRocket && this.bang) this.bang.toss(this); const S = this.all.kit.soot; for (const o of [this.shut, this.farM, this.wheels, ...this.apart.children.filter(q => q.isMesh), ...this.hinges.flatMap(h => h.children)]) if (o.material === this.all.kit.mat) o.material = S; if (fx && fx.boom) fx.boom(_p.copy(this.pos), this.byRocket ? 6.8 : 4); else noise('crunch', this.pos, 1.2); return true; } }
    else if (this.mode === 'dead') this.deadT += dt; return false; }
  dispose() { this.off(); this.group.removeFromParent(); this.wheels.dispose(); }
}
