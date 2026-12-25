// THE LEAP'S SET (the dream): the escape ramp that comes up out of Seaway Drive, and the beach party on the other side of the sea wall that it lands you in. This is only how it looks:
// story.js drives you up it, through the air and down, and says when. leap_path.js: the line of it. leap_ramp.js and leap_beach.js: what's built. leap_glow.js: everything that shines.
//
//   const S = new LeapSet(dream); await S.ready(rest)      built out of sight, a little at a time (rest(): somewhere to stop for the next picture), its shaders made and its shapes sent over
//   S.rise(secs)              the ramp bursts up out of the road and stands there, and the beach party's on
//   S.update(dt, now)         now: { car: { x, y, z, ry, v } or null, air: in the air?, landed: null or { ring, x, z }, me: where your head is, on foot }
//   S.land(x, z, ring)        everything goes off (ring: 0 the bullseye, to 3 the outside one)
//   S.party(car)              everybody's out and dancing: the screen says so, and the presents round the car are thrown clear
//   S.sign(text)              what the big screen says. S.onBang = (x, y, z, big) => {}: a firework's just burst (for a noise, if you want one)
//   S.solids()                boxes a car can hit: { x, z, c, s, hw, hl, y1, kind }: (s, c) is the way its long side goes, hl half how long, hw half how wide, y1 its top
//   S.stop()                  put away, out of sight, ready for another go; S.dispose() gives everything back
//
// IT'S 13 DRAWINGS and under 90,000 triangles, all of them out of sight and costing nothing till rise(). There are no real lights and no shadow maps: the glows are drawn, and so are the soft shadows.
import * as THREE from 'three';
import * as PM from '../../levels/park_mat.js';
import { dyedMesh } from '../../levels/park_homes.js';
import { SUN } from '../../levels/outsun.js';
import { RAMP, LAND, near, height } from './leap_path.js';
import { Shape, Shine, Boards, Shade } from './leap_shape.js';
import { shineMat, uniforms, Bits, Fireworks } from './leap_glow.js';
import { sheet, Screen } from './leap_signs.js';
import { land } from './leap_land.js';
import * as ramp from './leap_ramp.js';
import * as beach from './leap_beach.js';
const clamp = THREE.MathUtils.clamp, F = [Math.sin(RAMP.ry1), Math.cos(RAMP.ry1)], R = [-Math.cos(RAMP.ry1), Math.sin(RAMP.ry1)];

export class LeapSet {
  constructor(d) { this.d = d; this.U = uniforms(); this.root = null; this.up = false; this.t = 0; this.riseT = 0; this.riseFor = 1; this.hitT = 99; this.dead = false; this.jet = 0; this.next = 0; this.seen = new WeakSet(); this.hid = []; this.banged = []; this.onBang = null; }
  ground(x, z) { return land(x, z); }

  // ---- built once, a slice at a time
  async ready(rest = () => new Promise(r => setTimeout(r))) { return this.making || (this.making = this.make(rest)); }
  async make(rest) {
    let t0 = performance.now(); const breathe = async () => { if (performance.now() - t0 > 3.5) { await rest(); t0 = performance.now(); } return this.dead; }, G = (x, z) => this.ground(x, z), U = this.U; await rest(); t0 = performance.now(); U.uAhead.value.set(-F[0], -F[1]);
    const root = this.root = new THREE.Group(); root.name = 'the leap'; root.visible = false; root.userData.live = true; const A = this.rampG = new THREE.Group(), Bc = this.beachG = new THREE.Group(); root.add(A, Bc);
    const put = (m, to, name, order = 0) => { m.name = 'leap: ' + name; m.userData.live = true; m.raycast = () => {}; m.matrixAutoUpdate = false; m.renderOrder = order; m.castShadow = false; to.add(m); return m; }, own = (g) => { g.userData.keep = true; return g; };
    // two sheets of paint: the signs, and the screen
    this._now = 'signs'; for (const _ of sheet(t => { this.pics = t; })) if (await breathe()) return this.dispose(); await breathe(); this.screen = new Screen(); if (await breathe()) return this.dispose();
    const signs = new THREE.MeshBasicMaterial({ map: this.pics, toneMapped: false }), shine = this.shine = shineMat(U), dark = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 }); this.mats = [signs, shine, dark, this.screen.mat];
    const bits = new Bits(), W = new Boards(1024, 1024), D = new Shade(G, SUN);
    for (const [src, to, n] of [[ramp, A, 'the ramp'], [beach, Bc, 'the beach']]) { const S = new Shape(n === 'the ramp' ? 20000 : 40000), L = new Shine(n === 'the ramp' ? 6000 : 9000); for (const _ of src.build(S, L, bits, W, D, G)) if (this._now = n, await breathe()) return this.dispose();
      this._now = n + ' put'; const solid = put(new THREE.Mesh(own(S.geo('leap: ' + n)), PM.material()), to, n); solid.receiveShadow = true; await breathe(); const l = put(new THREE.Mesh(own(L.geo('leap: lights of ' + n)), shine), to, 'lights of ' + n, 5); l.geometry.boundingSphere.radius += 80; if (await breathe()) return this.dispose(); }
    this._now = 'bits'; put(new THREE.Mesh(own(W.geo('leap: signs')), signs), root, 'signs'); put(new THREE.Mesh(own(D.geo('leap: shadows')), dark), root, 'shadows', 1); if (await breathe()) return this.dispose();
    this.bits = put(bits.mesh(U, 'leap: glows'), root, 'glows', 6); this.bits.frustumCulled = false; own(this.bits.geometry); this.mats.push(this.bits.material); await breathe();
    this.fire = new Fireworks(U.uT); put(this.fire.mesh, root, 'fireworks', 6); own(this.fire.mesh.geometry); this.mats.push(this.fire.mesh.material); if (await breathe()) return this.dispose();
    put(new THREE.Mesh(own(beach.screenShape(G)), this.screen.mat), Bc, 'the screen');
    this._now = 'heap'; this.heap = new beach.Heap(G, dyedMesh); for (const m of this.heap.meshes) put(m, Bc, 'presents'); if (await breathe()) return this.dispose();
    this.birds = beach.flamingos(G, dyedMesh); put(this.birds.mesh, Bc, 'flamingos'); if (await breathe()) return this.dispose();
    await this.warm(rest); if (this.dead) return this.dispose(); this.isReady = true;
  }
  // its shaders made while nothing's waiting for them, then each shape sent to the graphics chip in a picture of its own (drawn as three corners all in one spot, under the ground, so there's nothing to see)
  async warm(rest) {
    const o = this.d.o, r = o.renderer, sc = this.d.g.scene, L = []; this.root.traverse(m => { if (m.isMesh || m.isPoints) L.push(m); }); sc.add(this.root); this.root.visible = true; for (const m of L) m.visible = false; this.root.updateMatrixWorld(true);
    try { for (const m of L) { this._now = 'compile ' + m.name; m.visible = true; if (r && r.compileAsync) await Promise.race([r.compileAsync(m, o.camera, sc), new Promise(q => setTimeout(q, 1500))]); m.visible = false; if (this.dead) return; await rest(); } } catch (e) { console.warn('leap, its shaders', e); }
    for (const m of L) { this._now = 'send ' + m.name; if (this.dead) return; const g = m.geometry, was = [g.drawRange.start, g.drawRange.count, m.frustumCulled, m.count], inst = m.isInstancedMesh, far = m.position.y; let done = false; m.position.y = -900; m.updateMatrix(); m.updateMatrixWorld(true); if (inst) m.count = 1; else g.setDrawRange(0, 3); m.frustumCulled = false; m.onAfterRender = () => { done = true; }; m.visible = true;
      for (let i = 0; i < 6 && !done && !this.dead; i++) await rest(); m.visible = false; m.onAfterRender = () => {}; g.setDrawRange(was[0], was[1]); m.frustumCulled = was[2]; if (inst) m.count = was[3]; m.position.y = far; m.updateMatrix(); m.updateMatrixWorld(true); await rest(); }
    this.root.visible = false; for (const m of L) m.visible = true;
  }

  // ---- shrubs, posts and flowers where the ramp stands: out of the way while it's up (they'd come through its boards)
  clear(on) { const P = this.d.g.room.park; if (!P) return; if (!on) { for (const f of this.hid) f(); this.hid.length = 0; this.seen = new WeakSet(); P.dirty = true; return; }
    const under = (x, z) => { if (x < 38 || x > 88 || z < -95 || z > -34) return false; const n = near(x, z, this._n || (this._n = {})); return n.s > -1.5 && n.s < RAMP.L && Math.abs(n.u) < RAMP.w / 2 + 1.5 && height(n.s) < 4.5; };
    for (const s of P.sq.values()) { if (this.seen.has(s)) continue; this.seen.add(s); for (const t of s.things) if (!t.big && !t.taken && under(t.x, t.z)) { t.taken = true; this.hid.push(() => { t.taken = false; }); P.dirty = true; } }
    const T = P.forest; if (T && T.cells && !this.seen.has(T)) { this.seen.add(T); const g = T.far && T.far.geometry.attributes.at; let i = 0; for (const c of T.cells) for (const t of c.L) { if (under(t.x, t.z)) { const y = t.y, k = i; t.y = -60; if (g) { g.setY(k, -60); g.needsUpdate = true; } this.hid.push(() => { t.y = y; if (g && T.far && T.far.geometry.attributes.at === g) { g.setY(k, y); g.needsUpdate = true; } }); } i++; } P.dirty = true; } }

  rise(secs = 1.6) { if (!this.root) return; this.up = true; this.riseT = 0; this.riseFor = Math.max(0.1, secs); this.hitT = 99; this.jet = 1; this.next = 1.5; this.root.visible = true; this.U.uRise.value = 0; this.U.uHit.value = 99; this.U.uParty.value = 0; this.heap.reset(); this.fire.clear(); this.screen.say('LAND HERE!'); this.clear(true); this.stand(); }
  // (it opens like a page of a pop-up book: every height in it from nothing to a touch too much, and settles)
  stand() { const k = clamp(this.riseT / this.riseFor, 0, 1), up = k >= 1 ? 1 : 1 - Math.pow(1 - k, 3) * Math.cos(k * 7.2); this.U.uUp.value = up; for (const m of this.root.children) { if (m === this.bits || m.isPoints) continue; const h = /shadows/.test(m.name) ? 1 : Math.max(0.01, up); m.matrixAutoUpdate = false; m.scale.set(1, h, 1); m.updateMatrix(); m.updateMatrixWorld(true); } }

  update(dt, now) {
    if (!this.up || this.dead) return; const U = this.U; this.t += dt; U.uT.value = this.t; const car = now && now.car, air = !!(now && now.air), landed = !!(now && now.landed) || this.hitT < 60;
    if (this.riseT < this.riseFor) { this.riseT = Math.min(this.riseFor, this.riseT + dt); this.stand(); } if (U.uRise.value < 6) U.uRise.value += dt; if (this.hitT < 99) U.uHit.value = this.hitT = Math.min(99, this.hitT + dt);
    if ((this.look = (this.look || 0) - dt) <= 0) { this.look = 0.5; this.clear(true); }      // (a square of the park that's only just come in)
    // the jets at the top go up as you come at them, and for a moment when it first stands
    let on = this.riseT < this.riseFor || U.uRise.value < 2.6 ? 1 : 0; if (car && !landed) { const n = near(car.x, car.z, this._m || (this._m = {})); if (n.s > RAMP.L - 34 && n.s < RAMP.L + 14 && Math.abs(n.u) < 8) on = 1; } this.jet += (on - this.jet) * Math.min(1, dt * 5); U.uJet.value = this.jet;
    U.uParty.value += ((landed ? 1 : air ? 0.6 : 0) - U.uParty.value) * Math.min(1, dt * 2);
    this.works(dt, air, landed); this.heap.update(dt, car, now && now.me); this.birds.update(this.t, this.look > 0.47);
  }
  // fireworks: one now and then from the start, more while you're in the air, and one after another once you're down
  works(dt, air, landed) { const f = this.fire, U = this.U, r = this.d.o.renderer; if ((this.next -= dt) <= 0) { const wild = landed && this.hitT < 14; this.next = wild ? 0.16 + Math.random() * 0.2 : landed ? 0.7 + Math.random() * 0.9 : air ? 0.2 + Math.random() * 0.16 : 1.4 + Math.random() * 1.6;
      // (round from straight on past the stage to well out over the water on your right, never overhead)
      const a = (Math.random() * 1.5 - 0.28), q = 75 + Math.random() * 45, c = Math.cos(a), s = Math.sin(a), x = LAND.x + (F[0] * c + R[0] * s) * q, z = LAND.z + (F[1] * c + R[1] * s) * q, y = 24 + Math.random() * 26, k = Math.random(), soon = air ? 0.35 : 1.3; if (f.up(x, y, z, k < 0.6 ? 0 : k < 0.8 ? 1 : 2, 0.15 + Math.random() * 0.8, soon)) this.banged.push([x, y, z, U.uT.value + soon]); }
    f.update(); if (this.banged.length && this.banged[0][3] <= U.uT.value) { const b = this.banged.shift(); if (this.onBang) this.onBang(b[0], b[1], b[2], this.hitT < 14); }
    if (r) { const L = r.xr && r.xr.isPresenting && r.xr.getBaseLayer ? r.xr.getBaseLayer() : null; f.tall.value = L ? L.framebufferHeight || L.textureHeight || 1800 : r.domElement ? r.domElement.height : 720; } }
  land(x, z, ring = 0) { this.hitT = 0; this.U.uHit.value = 0; this.next = 0; this.screen.say(['BULLSEYE!', 'WHAT A LANDING!', 'NICE ONE!', 'ON TARGET!'][clamp(ring | 0, 0, 3)]); for (let i = 0; i < 4; i++) { const a = -0.45 + i * 0.35, q = 68; this.fire.up(LAND.x + (F[0] * Math.cos(a) + R[0] * Math.sin(a)) * q, 26 + (i & 1) * 9, LAND.z + (F[1] * Math.cos(a) + R[1] * Math.sin(a)) * q, i & 1, 0.95, 0.12 + i * 0.13); } }
  party(car) { this.screen.say('MERRY CHRISTMAS!'); this.next = 0; if (car && this.heap) this.heap.part(car); }
  sign(text) { this.screen.say(text); }
  solids() { return [...ramp.solids(), ...beach.solids()]; }

  stop() { this.up = false; if (this.root) this.root.visible = false; this.clear(false); if (this.fire) this.fire.clear(); this.banged.length = 0; this.hitT = 99; }
  dispose() { this.dead = true; this.stop(); const r = this.root; this.root = null; if (!r) return; r.removeFromParent(); r.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry) o.geometry.dispose(); }); if (this.heap) this.heap.dispose(); if (this.birds) this.birds.dispose(); for (const m of this.mats || []) m.dispose(); if (this.pics) this.pics.dispose(); if (this.screen) this.screen.dispose(); this.mats = this.pics = this.screen = this.heap = this.birds = this.fire = this.bits = null; this.isReady = false; }
}
