// LISA'S SCANNER. Her barcode gun from work's been left in the kitchen (SPOT). Pick it up and beep somebody: a red beam, a beep, and out of the front flies a yellow
// sticker that lands on them and stays on, with what they cost on it (scanner_prices.js), and they've something to say about it. Again, and they've been reduced. Again...
// Headset: the trigger. Phone: tap them. Computer: click. (held.js.) The stickers on people: stickers.js. The gun: scanner_shapes.js
import * as THREE from 'three';
import { picture, slowly } from '../../pace.js';
import { noise } from './noises.js';
import { KEYS } from '../hud.js';
import { Held } from './held.js';
import { Stickers, WIDE, TALL } from './stickers.js';
import { gun, showOn, LEAN, NOSE } from './scanner_shapes.js';
import { PRICES, KEPT, MORE, cellOf, uvOf, drawSheet } from './scanner_prices.js';
import { made as ready } from '../made.js';

// where she left it: [x, the top it's lying on, z, which way it points]. (Sandy Bay: by the sink. Tewkes Road: by the bread bin, under what it says about her staff discount)
const SPOT = { sandybay: [1.43, 1.5795, -4.60, -1.2], tewkes: [-1.83, 0.9198, -7.90, 2.75] };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), _o = V(), _d = V(), _a = V(), _b = V(), _n = V(), _x = V(), _y = V(), _e = V(), _box = new THREE.Box3(), _q = new THREE.Quaternion(), ray = new THREE.Ray(), HIT = { d: 0, nx: 0, ny: 0, nz: 0 }, UP = V(0, 1, 0), rnd = (a, b) => a + Math.random() * (b - a), pick = (L, was) => { let x; do x = L[Math.floor(Math.random() * L.length)]; while (L.length > 1 && x === was); return x; };
const FAR = 9, GAP = 0.3, LOOSE = 14;      // (as far as it reaches; how quickly it'll go again; how many stickers there can be on the walls and in the air)
const SOUND = {      // (a till's beep and the label coming out; it landing; and everybody done)
  beep: (t, p) => { t(2350, 0, 0.085, 0.085); t(4700, 0, 0.085, 0.02, 'sine'); p(0.03, 0.06, 2600, 1.5, 0.35); p(0.085, 0.03, 900, 2, 0.4); },
  stick: (t, p) => { p(0, 0.05, 1500, 0.8, 0.9); p(0.004, 0.09, 420, 1.2, 0.7); },
  all: (t, p) => { [1568, 2093, 2637, 3136].forEach((f, i) => t(f, i * 0.09, 0.14, 0.05, 'triangle')); p(0.42, 0.25, 5200, 3, 0.35); } };

export default class Scanner {
  constructor(E) { this.E = E; this.g = E.g; this.sets = new Map(); this.count = new Map(); this.air = []; this.cool = 0; this.flash = 0; this.hitD = 3; this.wallD = FAR; this.tick = 0; this.told = false; this.all = false; this.dwell = 0; this.at = null; this.said = ''; }
  get mode() { return this.g.modeId === 'fling' ? null : 'on'; }      // (Fling the Family: hands full)
  async load() {
    const E = this.E, g = this.g, S = SPOT[g.room.placeId] || SPOT.sandybay, rest = () => new Promise(r => setTimeout(r, 30)).then(picture);
    const M = await ready('scanner'); if (E.dead) return; const tex = this.tex = (M && M.picture('sheet')) || new THREE.CanvasTexture(await drawSheet(rest)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; await rest();
    this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, map: tex, roughness: 0.52, metalness: 0.02 }); const geo = M ? await M.shape('gun') : await gun(); if (M) geo.userData.screen = M.told.screen; showOn(geo, cellOf.tape); const m = this.mesh = new THREE.Mesh(geo, this.mat); m.castShadow = true; m.receiveShadow = true; await rest();
    // lying on its side where she left it
    const q = new THREE.Quaternion().setFromAxisAngle(UP, S[3]).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI / 2)); this.held = new Held(E, { name: 'Lisa\'s scanner', mesh: m, mass: 0.35, at: [S[0], S[1] + 0.0335, S[2]], quat: q, lean: LEAN, thumb: true, word: () => (this.mode ? 'BEEP' : ''), go: (r, h) => this.pull(r, h), took: (h) => this.took(h), left: () => this.left() });
    // the beam: a thin fan of red from its window, and the line it draws on whatever it's pointed at
    { const b = this.beam = new THREE.BufferGeometry(), P = this.bp = new THREE.BufferAttribute(new Float32Array(24), 3), C = this.bc = new THREE.BufferAttribute(new Float32Array(32), 4); P.setUsage(THREE.DynamicDrawUsage); C.setUsage(THREE.DynamicDrawUsage); b.setAttribute('position', P); b.setAttribute('color', C); b.setIndex([0, 1, 3, 0, 3, 2, 4, 5, 7, 4, 7, 6]); for (let i = 0; i < 8; i++) C.setXYZW(i, 1, 0.05, 0.03, 0.3);
      const B = this.bm = new THREE.Mesh(b, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); B.frustumCulled = false; B.visible = false; B.userData.live = true; B.renderOrder = 6; g.scene.add(B); }
    // the ones in the air, on the walls and on Teddy: one shape for the lot
    { const b = this.ag = new THREE.BufferGeometry(), n = LOOSE * 4, P = this.ap = new THREE.BufferAttribute(new Float32Array(n * 3), 3), N = this.an = new THREE.BufferAttribute(new Float32Array(n * 3), 3); this.au = new THREE.BufferAttribute(new Float32Array(n * 2), 2); P.setUsage(THREE.DynamicDrawUsage); N.setUsage(THREE.DynamicDrawUsage); b.setAttribute('position', P); b.setAttribute('normal', N); b.setAttribute('uv', this.au); const ix = []; for (let i = 0; i < LOOSE; i++) ix.push(i * 4, i * 4 + 2, i * 4 + 3, i * 4, i * 4 + 3, i * 4 + 1); b.setIndex(ix);
      const A = this.am = new THREE.Mesh(b, new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, emissive: 0x2a2200, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); A.frustumCulled = false; A.visible = false; A.receiveShadow = true; A.userData.live = true; g.scene.add(A); }
    this.skin = new THREE.MeshLambertMaterial({ map: tex, emissive: 0x2a2200, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    // (drawn as if it were a bit over a centimetre nearer your eye, in just the same place: a crease of the shirt that rides up as they move can't come through the price. rig.js does it the other way for what's under a dress)
    this.skin.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  mvPosition.xyz -= normalize(mvPosition.xyz) * 0.013; gl_Position = projectionMatrix * mvPosition;'); }; this.skin.customProgramCacheKey = () => 'xm-sticker-1';
    for (const c of g.cast) if (c.rag && c.rag.mesh) { const s = this.set(c); await slowly(s.finding()); await rest(); }
    this.bm.visible = this.am.visible = true; const first = this.sets.values().next().value; if (first) first.mesh.visible = true; const made = [E.ready(m), E.ready(this.bm), E.ready(this.am)]; if (first) made.push(E.ready(first.mesh)); this.bm.visible = this.am.visible = false; if (first) first.mesh.visible = false; await Promise.all(made);
  }
  set(c) { let s = this.sets.get(c); if (s && s.rag !== c.rag) { s.dispose(); s = null; } if (!s) this.sets.set(c, s = new Stickers(c, this.skin)); return s; }
  took() { this.flash = 0; this.dwell = 0; this.used = true; const L = this.g.cast.find(c => c.id === 'lisa'); if (!this.told && this.mode && L && !L.down && this.E.near(L.rag.root.x, L.rag.root.z, 5)) L.say('That had better go back where you found it.', 2);
    if (!this.told && this.mode) { this.told = true; this.E.tell('🏷️', this.g.me === 'lisa' ? 'YOUR SCANNER!' : 'LISA\'S SCANNER!', this.g.player.flatMode ? (KEYS ? 'Click on somebody to see what they cost.' : 'Tap somebody to see what they cost.') : this.g.player.hands.some(h => h.isHand) ? 'Point it at somebody to see what they cost.' : 'Pull the trigger to see what somebody costs.', 5); } }
  left() { this.bm.visible = false; this.at = null; }
  // ---------------- what it's pointed at
  // somebody along this line, with nothing in the way: { c, d } or null
  who(o, d, room = 0.07) {
    let best = null, bd = 0, bs = FAR; ray.origin.copy(o); ray.direction.copy(d); const near = (c, t, off, arm) => { if (t < 0.15 || t > FAR || off > room) return; const s = t + Math.max(0, off) * 14 + (arm ? 0.6 : 0); if (s < bs) { bs = s; bd = t; best = c; } };      // (right on somebody beats just missing somebody nearer, and beats an arm that's in the way)
    for (const c of this.g.cast) { const r = c.rag; if (!r || !r.mesh || !r.group.visible || !r.group.parent || c.hidden) continue; const P = r.parts, q = P.chest.body.position; if (_a.set(q.x, q.y, q.z).sub(o).lengthSq() > (FAR + 1) ** 2) continue;
      for (const p of r.list) { const u = p.body.position; _a.set(u.x, u.y, u.z); near(c, _b.subVectors(_a, o).dot(d), Math.sqrt(ray.distanceSqToPoint(_a)) - p.radius, p !== P.chest && p !== P.pelvis && p !== P.head); }
      // (and the gaps between: down the middle of them, and down each leg)
      for (const [m, n, w] of LINKS) { const u = P[m].body.position, v = P[n].body.position; _x.set(u.x, u.y, u.z); _y.set(v.x, v.y, v.z); const q2 = ray.distanceSqToSegment(_x, _y, _e); near(c, _b.subVectors(_e, o).dot(d), Math.sqrt(q2) - w); } }
    return best ? { c: best, d: bd } : null; }
  // how far off the first wall or door is
  wall(o, d) { let w = FAR; const S = this.g.solid; HIT.d = 0; if (S && S.done && S.hits(o, _b.copy(o).add(d), FAR, HIT)) w = HIT.d; ray.origin.copy(o); ray.direction.copy(d); const t = this.door(ray, w); if (t < w) { w = t; HIT.d = 0; } return w; }
  // how far off the first door is (only if the line really meets that door: some of them answer for one right across the house, as main.js's doorBetween knows)
  door(r, far) { for (const q of this.g.room.doors || []) { if (!q.rayHit) continue; const t = q.rayHit(r); if (!(t < far)) continue; if (q.group) { _box.setFromObject(q.group).expandByScalar(0.12); if (!_box.containsPoint(r.at(t, _e))) continue; } far = t; } return far; }
  // the line it's pointed along: a screen, from your eyes through the middle of it; the headset, out of the front of it
  line(o, d) { const p = this.g.player; if (this.held.flat) { p.camera.getWorldPosition(o); if (this.held.lookT > 0) d.subVectors(this.held.look, o).normalize(); else p.camera.getWorldDirection(d); } else { o.set(...NOSE).applyMatrix4(this.mesh.matrixWorld); d.set(0, 0, -1).transformDirection(this.mesh.matrixWorld); } }
  // ---------------- the trigger
  pull(r, h) {
    if (!this.mode) return false; const td = this.g.teddy;
    if (r) { _o.copy(r.origin); _d.copy(r.direction); } else this.line(_o, _d); let w = this.wall(_o, _d); const nx = HIT.nx, ny = HIT.ny, nz = HIT.nz, flatWall = HIT.d > 0; const P = this.who(_o, _d, r ? 0.1 : 0.09), wT = td && td.rayHit ? (ray.origin.copy(_o), ray.direction.copy(_d), td.rayHit(ray)) : Infinity, hit = P && P.d < w + 0.12 ? P : null, dog = wT < w + 0.05 && !(hit && hit.d < wT);
    // (a tap that's on something else, a mug or a door, near enough to be meant for that)
    if (r && !hit && !dog) { if (this.door(r, 3) < 3) return false; const l = this.E.o.loose.rayHit(r, Math.min(3, w)); if (l) return false; for (const it of this.g.items.items) if (!it.heldBy && !it.dead && r.distanceSqToPoint(it.pos) < (it.radius + 0.05) ** 2 && it.pos.distanceTo(r.origin) < 3) return false; }
    if (this.cool > 0) return true; this.cool = GAP; this.flash = 1; this.held.kick = 1; this.held.buzz(0.75, 45); noise(null, SOUND.beep);
    const end = _a.copy(_o).addScaledVector(_d, hit ? hit.d : dog ? wT : w).clone(); if (r) { this.held.lookAt(end); this.held.place(this.held.h); } const from = _x.set(...NOSE).applyMatrix4(this.mesh.matrixWorld).clone();
    if (hit) this.price(hit.c, _o, _d, from); else if (dog) this.throw({ kind: 'dog', cell: cellOf.teddy, from, to: end }); else { const n = V(nx, ny, nz); if (n.lengthSq() < 1e-9) n.copy(_d).negate(); n.normalize(); const cell = Math.random() < 0.5 ? cellOf.wall0 : cellOf.wall1; showOn(this.mesh.geometry, cell); this.throw({ kind: flatWall && w < FAR - 0.01 ? 'wall' : 'miss', cell, from, to: end, n }); }
    return true; }
  // somebody's been beeped: what they cost this time, and what they've to say about it
  price(c, o, d, from) {
    const s = this.set(c), k = s.aim(o, d, true); if (k < 0) return; const id = c.id, n = this.count.get(id) || 0, L = PRICES[id] || PRICES.paul, P = L[n]; this.count.set(id, n + 1); const cell = P ? cellOf[id + n] : n === L.length ? cellOf.keep : pick([cellOf.keep, ...L.map((_, i) => cellOf[id + i])]); showOn(this.mesh.geometry, cell);
    const says = P ? P[3] : n === L.length ? pick(KEPT[id] || KEPT._, this.said) : n % 2 ? pick(MORE[id] || MORE._, this.said) : '', word = P ? P[1] : n === L.length ? 'KEEP FOR EVER' : ''; this.throw({ kind: 'person', c, s, k, cell, from, to: s.target(k, V()), says, word, tilt: rnd(-0.24, 0.24) }); }
  throw(a) { const L = this.air; if (L.length >= LOOSE) { const i = L.findIndex(q => q.done); L.splice(i < 0 ? 0 : i, 1); } a.t = 0; a.pos = a.from.clone(); a.dur = Math.max(0.1, Math.min(0.32, a.from.distanceTo(a.to) / 17)); a.roll = rnd(-0.2, 0.2); a.done = false; a.x = V(1, 0, 0); a.y = V(0, 1, 0); a.nn = a.n ? a.n.clone() : V(0, 0, 1); a.k1 = 0.5; if (a.kind === 'miss') { a.v = a.to.clone().sub(a.from).setLength(6).add(V(0, 0.8, 0)); a.dur = 9; a.y0 = null; } L.push(a); this.dirty = true; }
  landed(a) {
    a.done = true; const g = this.g;
    if (a.kind === 'person') { const c = a.c; if (!c.rag || c.rag !== a.s.rag || !c.rag.group.visible) return this.drop(a); a.s.stick(a.k, a.cell, a.tilt); this.E.found('scanner'); this.drop(a); noise(a.to, SOUND.stick); this.held.buzz(0.35, 25); if (!c.down && c.flinch) c.flinch(_a.subVectors(a.to, a.from).setY(0).normalize().multiplyScalar(0.5), 0.3);
      if (a.word) g.words.show(a.word, c.headPos ? c.headPos(_a).add(_b.set(0, 0.34, 0)) : a.to, '#ffe11a', 0.24, 1.3, 'beep');
      const now = g.modeNow && g.modeNow(), busy = now && now.dz && now.dz.busy && now.dz.busy(c);      // (somebody they're busy with, in Nan's Hangry: they're left to say that)
      if (a.says && !busy && !(c.speakT > 0.6 && Math.random() < 0.5)) { if (c.say(a.says, 4)) this.said = a.says; }
      if (!this.all && g.cast.length > 2 && g.cast.every(q => this.count.get(q.id))) { this.all = true; this.party = 1.6; } return; }
    if (a.kind === 'dog') { noise(a.to, SOUND.stick); const t = g.teddy; for (const q of this.air) if (q !== a && q.kind === 'dog') q.gone = true; if (t.voice && t.voice.say) t.voice.say('bark', 0.8); else g.sfx('bark', a.to, 0.4); g.words.show('GOOD BOY', _a.copy(a.to).add(_b.set(0, 0.35, 0)), '#ffe11a', 0.22, 1.3, 'beep'); return; }
    if (a.kind === 'wall') noise(a.to, SOUND.stick); }
  drop(a) { const i = this.air.indexOf(a); if (i >= 0) this.air.splice(i, 1); this.dirty = true; }
  // ---------------- every picture
  update(dt) {
    const H = this.held; if (!H) return; const D = this.g.dream; if (D && D.phase !== 'off') { if (this.used) this.reset(); return; }      // (the secret mode: nobody wants a price on them for that)
    H.update(dt); if (this.cool > 0) this.cool -= dt; if (this.party > 0 && (this.party -= dt) <= 0) { noise(null, SOUND.all); this.E.tell('🛒', 'THAT\'S EVERYBODY!', 'Your total today is: PRICELESS.', 5); }
    if (H.ready && this.mode) this.point(dt); else if (this.bm.visible) this.bm.visible = false;
    if (this.air.length || this.dirty) this.fly(dt); }
  point(dt) {
    this.flash = Math.max(0, this.flash - dt * 5); this.line(_o, _d); if (--this.tick <= 0) { this.tick = 3; this.wallD = this.wall(_o, _d); const w = this.who(_o, _d); this.at = w && w.d < this.wallD + 0.1 ? w : null; } const far = this.at ? this.at.d : this.wallD; this.hitD += (far - this.hitD) * Math.min(1, dt * 26);
    const M = this.mesh.matrixWorld, e = _e.copy(_o).addScaledVector(_d, Math.max(0.2, this.hitD - 0.02)), n = _n.set(...NOSE).applyMatrix4(M), x = _x.set(1, 0, 0).transformDirection(M), t = e.distanceTo(n), w = Math.min(0.13, 0.02 + t * 0.045), th = 0.0014 + t * 0.0011, up = _y.crossVectors(x, _a.subVectors(e, n).normalize()).normalize(), P = this.bp, C = this.bc, f = this.flash, on = this.at ? 1 : 0.45, z = this.g.player.scale || 1; if (Math.abs(up.y) > 0.2 && up.y < 0) up.negate();
    P.setXYZ(0, n.x - x.x * 0.019 * z, n.y - x.y * 0.019 * z, n.z - x.z * 0.019 * z); P.setXYZ(1, n.x + x.x * 0.019 * z, n.y + x.y * 0.019 * z, n.z + x.z * 0.019 * z); P.setXYZ(2, e.x - x.x * w, e.y - x.y * w, e.z - x.z * w); P.setXYZ(3, e.x + x.x * w, e.y + x.y * w, e.z + x.z * w);
    for (let i = 0; i < 4; i++) { const s = i & 1 ? 1 : -1, u = i < 2 ? th * (1 + f) : -th * (1 + f); P.setXYZ(4 + i, e.x + x.x * w * s + up.x * u, e.y + x.y * w * s + up.y * u, e.z + x.z * w * s + up.z * u); C.setW(4 + i, Math.min(1, 0.55 * on + 0.25 + f)); } C.setW(0, 0.2 + 0.5 * f); C.setW(1, 0.2 + 0.5 * f); C.setW(2, 0.035 + 0.3 * f); C.setW(3, 0.035 + 0.3 * f); P.needsUpdate = C.needsUpdate = true; this.bm.visible = true;
    // (real fingers have no trigger: held on somebody for half a second, it goes off by itself)
    const h = H1(this.held); if (h && h.isHand) { this.dwell = this.at || this.dwell < 0 ? this.dwell + dt : 0; if (this.dwell > 0.45) { this.dwell = -1.2; this.pull(null, h); } } }
  // the ones in the air: out of the front, tumbling a bit, growing to their size, flat by the time they land
  fly(dt) {
    const L = this.air, P = this.ap, N = this.an, U = this.au; let moving = this.dirty; this.dirty = false;
    for (const a of [...L]) { if (a.gone) { this.drop(a); moving = true; continue; } if (a.done && a.kind !== 'dog') continue; moving = true; a.t += dt; const u = Math.min(1, a.t / a.dur);
      if (a.kind === 'miss') { a.v.y -= 5 * dt; a.v.multiplyScalar(Math.exp(-dt * 2.6)); a.pos.addScaledVector(a.v, dt); const f = (this.g.room.floorUnder || this.g.room.floorAt).call(this.g.room, a.pos.x, a.pos.z) || 0; a.k1 = Math.min(1, a.t * 5); a.nn.set(Math.sin(a.t * 7) * 0.5, 1, Math.cos(a.t * 6) * 0.5).normalize(); if (a.pos.y < f + 0.006 || a.t > a.dur) { a.pos.y = f + 0.006; a.nn.set(0, 1, 0); a.done = true; } a.x.set(Math.cos(a.t * 2), 0, Math.sin(a.t * 2)); a.x.addScaledVector(a.nn, -a.x.dot(a.nn)).normalize(); a.y.crossVectors(a.nn, a.x); continue; }
      if (a.kind === 'person') { if (!a.c.rag || a.c.rag !== a.s.rag) { this.drop(a); continue; } a.s.target(a.k, a.to, a.nn); }
      if (a.kind === 'dog') { const B = this.g.teddy.body; B.at('sp2', 0, 0.3755, -0.03, _a); B.at('sp2', 0, 0.48, -0.03, _b); B.at('sp2', 0, 0.3755, 0.07, _y);      // (his back's 37.4 cm up there: just on top of it)
        a.to.copy(_a); a.nn.subVectors(_b, _a).normalize(); a.y.subVectors(_y, _a); a.k1 = a.done ? 0.62 : 0.4 + 0.22 * u; }
      else { a.y.copy(UP); if (Math.abs(a.nn.y) > 0.85) a.y.subVectors(a.to, a.from).setY(0); a.k1 = 0.4 + 0.6 * u; }
      a.y.addScaledVector(a.nn, -a.y.dot(a.nn)).normalize(); a.x.crossVectors(a.y, a.nn); const tw = (1 - u) * 1.6 + (a.kind === 'person' ? a.tilt : a.roll) * (a.kind === 'person' ? 1 : a.kind === 'dog' ? 0 : 1); if (tw) { _q.setFromAxisAngle(a.nn, tw); a.x.applyQuaternion(_q); a.y.applyQuaternion(_q); }
      if (!a.done) { a.pos.lerpVectors(a.from, a.to, u); a.pos.y += Math.sin(u * Math.PI) * 0.05; if (u >= 1) { this.landed(a); if (a.kind === 'wall') a.pos.addScaledVector(a.nn, 0.004); } } else a.pos.copy(a.to); }
    if (!moving) return;
    for (let i = 0; i < L.length; i++) { const a = L[i], w = WIDE / 2 * a.k1, h = TALL / 2 * a.k1, uv = uvOf(a.cell); for (let q = 0; q < 4; q++) { const s = q & 1 ? w : -w, v = q < 2 ? h : -h, o = i * 4 + q; P.setXYZ(o, a.pos.x + a.x.x * s + a.y.x * v, a.pos.y + a.x.y * s + a.y.y * v, a.pos.z + a.x.z * s + a.y.z * v); N.setXYZ(o, a.nn.x, a.nn.y, a.nn.z); U.setXY(o, q & 1 ? uv[2] : uv[0], q < 2 ? uv[3] : uv[1]); } }
    P.needsUpdate = N.needsUpdate = U.needsUpdate = true; this.ag.setDrawRange(0, L.length * 6); this.am.visible = L.length > 0; }
  // everybody's stickers off, and it's back where she left it
  reset() { if (!this.held) return; this.held.home(); for (const s of this.sets.values()) s.clear(); this.air.length = 0; this.am.visible = this.bm.visible = false; this.count.clear(); this.all = this.told = this.used = false; this.party = 0; this.at = null; showOn(this.mesh.geometry, cellOf.tape); }
  dispose() { if (!this.held) return; this.held.dispose(); for (const s of this.sets.values()) s.dispose(); this.sets.clear(); this.count.clear(); this.air.length = 0; for (const m of [this.bm, this.am]) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } this.mat.dispose(); this.skin.dispose(); this.tex.dispose(); this.held = null; }
}
const LINKS = [['head', 'pelvis', 0.13], ['pelvis', 'lLegL', 0.09], ['pelvis', 'lLegR', 0.09]], H1 = (H) => (H.flat ? null : H.h);
