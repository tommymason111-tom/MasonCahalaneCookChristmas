// LOOSE PROPS: the little things lying about the house that you can pick up (mugs, remotes, photo frames, ornaments,
// books, cushions, tins, clocks, plant pots, toys...). A level lists them in room.loose = [{ mesh, kind, name, mass }]
// (kind: 'picture' | 'object' | 'soft' | 'food'; food is already an item, so it's skipped here). Nothing happens to a prop
// until it's first touched: then it's taken out of its place and carried, thrown or dropped, with a light bit of physics
// of its own (gravity, the floor, the tops of furniture, bouncing off walls) until it settles again.
// A picture can be looked at close up: LOOK brings it up in front of you, drag to turn it, LOOK again to lower it.
import * as THREE from 'three';
import { sweep, sweepFloor, ontoTop, over } from '../sweep.js';
import { gripFor, shapeOf, frameQ, solidBox } from './grips.js'; import { mineOf, mineSteps } from './mygrips.js'; import { slowly } from '../pace.js';
import { holdOf } from '../hold.js';
import { hitWord, showHit } from './hitwords.js';
const AXV = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)], ZP = new THREE.Vector3(0, 0, 1), YP = new THREE.Vector3(0, 1, 0);
const _sw = {}, _sf = {};

const _hd = new THREE.Vector3(), _fs = new THREE.Vector3(), _fc = new THREE.Vector3(), _fc0 = new THREE.Vector3(), _fq = new THREE.Quaternion(), _gp = new THREE.Vector3(), _gq = new THREE.Quaternion(), _uq = new THREE.Quaternion(), _lq = new THREE.Quaternion(), _hv = new THREE.Vector3(), _hp = new THREE.Vector3();      // (scratch: nothing's allocated frame to frame)
const _v2 = new THREE.Vector3(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _a = new THREE.Vector3(), _c = new THREE.Vector3(), _tip = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _b = new THREE.Box3(), _e = new THREE.Euler();
const ray = new THREE.Raycaster();

export class Loose {
  constructor(game) {
    this.g = game; this.list = []; this.held = null; this.looking = false; this.lookYaw = 0; this.lookPitch = 0; this.flying = new Set(); this.n = -1; const rm = game.room; this.floor = (x, z) => (rm.floorUnder ? rm.floorUnder(x, z) : rm.floorAt ? rm.floorAt(x, z) || 0 : 0);
    this.refresh();
    const vg = this.vignette = document.createElement('div'); vg.id = 'look-vignette';
    vg.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .25s;background:radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 38%, rgba(6,8,20,0.55) 75%, rgba(4,6,16,0.85) 100%)';
    document.body.appendChild(vg);
  }
  dispose() { this.vignette.remove(); }
  // (re)read room.loose: a level can add to it later
  refresh() {
    const src = this.g.room.loose; if (!Array.isArray(src) || src.length === this.n) return; this.n = src.length;
    const fresh = [];
    for (const e of src) {
      if (!e || !e.mesh || e.kind === 'food' || this.list.includes(e)) continue;
      e.mesh.updateMatrixWorld(true); solidBox(e.mesh, _b); if (_b.isEmpty()) continue;      // (its solid part: not a candle's glow)
      const size = _b.getSize(new THREE.Vector3()); e.size = Math.max(size.x, size.y, size.z); e._k = null; e.halfY = size.y / 2;
      e.centre = _b.getCenter(new THREE.Vector3()); e.cLocal = e.mesh.worldToLocal(e.centre.clone()); e.mass = e.mass || 0.3; e.vel = null; e.spin = null; e.restQ = null;
      e.mesh.traverse(o => { o.userData.live = true; });
      if (e.keepsake && !e.homePose) e.homePose = { pos: e.mesh.position.clone(), quat: e.mesh.quaternion.clone(), parent: e.mesh.parent };      // (a KEEPSAKE (the memorial photos): looked at, never thrown; let go, it goes back here)
      // how it sits in a hand (grips.js: from its shape: a frame by its edge, a mug round it, a chair in both arms), and
      // for LOOK, which way a picture's front faces
      try { e.shape = shapeOf(e, this.g.room); e.grip = e.auto = gripFor(e); } catch (err) { e.grip = { two: true, curl: 0.55 }; }
      if (e.shape && this.isPicture(e) && e.shape.thin !== e.shape.up) e.faceQ = frameQ(AXV[e.shape.thin].clone().multiplyScalar(e.shape.front || 1), ZP, AXV[e.shape.up].clone().multiplyScalar(e.shape.upSign), YP);
      e.homeYaw = _e.setFromQuaternion(e.mesh.getWorldQuaternion(_q), 'YXZ').y; e.home = e.centre.clone();
      this.list.push(e); fresh.push(e);
    }
    try { this.batch(fresh); } catch (err) { console.warn('loose batch', err); for (const e of fresh) this.unbatch(e); }
  }
  // Untouched props are drawn together: one BatchedMesh per material (and vertex layout), so forty-odd little things cost a
  // handful of draw calls, not one each. A prop's own meshes are hidden until it's first picked up; then its copies in the
  // batch are hidden and its own meshes come back.
  batch(entries) {
    const groups = new Map();
    for (const e of entries) { e.parts = []; e.mesh.updateMatrixWorld(true);
      e.mesh.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.isBatchedMesh || Array.isArray(o.material) || !o.visible || !o.geometry || !o.geometry.attributes.position) return;
        if (o.geometry.attributes.uv && !o.material.map) return;
        if (o.children.some(ch => ch.isObject3D)) return;      // (hiding a mesh hides everything on it: a frame's photo is its child)      // (a textured part still waiting for its picture (a level swaps the material in when the texture's ready): left as it is, or the batch would draw it plain grey for ever)
        const g = o.geometry, sig = o.material.uuid + '|' + (g.index ? 'i' : 'n') + '|' + Object.keys(g.attributes).sort().map(k => k + g.attributes[k].itemSize + (g.attributes[k].normalized ? 'n' : '')).join(',') + '|' + o.castShadow + o.receiveShadow;
        let gr = groups.get(sig); if (!gr) groups.set(sig, gr = { mat: o.material, list: [] }); gr.list.push({ e, o }); }); }
    for (const { mat, list } of groups.values()) {
      if (list.length < 2) continue;
      const geos = new Map(); let nv = 0, ni = 0;
      for (const { o } of list) if (!geos.has(o.geometry)) { geos.set(o.geometry, -1); nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : 0; }
      const bm = new THREE.BatchedMesh(list.length, nv, Math.max(1, ni), mat);
      for (const g of geos.keys()) geos.set(g, bm.addGeometry(g));
      for (const { e, o } of list) { const id = bm.addInstance(geos.get(o.geometry)); bm.setMatrixAt(id, o.matrixWorld); e.parts.push({ bm, id, o }); o.visible = false; }
      bm.castShadow = list[0].o.castShadow; bm.receiveShadow = list[0].o.receiveShadow; bm.userData.live = true; bm.name = 'loose-batch';
      this.g.scene.add(bm); (this.batches || (this.batches = [])).push(bm);
    }
  }
  // things that move but are never picked up (the doors, drawers and cupboard fronts that open): drawn together the same
  // way, each copy following its own mesh as it swings or slides (checked every frame: only the ones that moved are sent)
  batchMovers(groups) {
    const bym = new Map();
    for (const gr of groups) { if (!gr) continue; gr.updateMatrixWorld(true);
      gr.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.isBatchedMesh || Array.isArray(o.material) || !o.visible || !o.geometry || !o.geometry.attributes.position || o.material.transparent) return;
        if (o.geometry.attributes.uv && !o.material.map) return;
        if (o.children.some(ch => ch.isObject3D)) return;      // (hiding a mesh hides everything on it: a frame's photo is its child)
        const g = o.geometry, sig = o.material.uuid + '|' + (g.index ? 'i' : 'n') + '|' + Object.keys(g.attributes).sort().map(k => k + g.attributes[k].itemSize).join(',') + '|' + o.castShadow + o.receiveShadow;
        let l = bym.get(sig); if (!l) bym.set(sig, l = { mat: o.material, list: [] }); l.list.push(o); }); }
    this.movers = this.movers || [];
    for (const { mat, list } of bym.values()) {
      if (list.length < 2) continue;
      const geos = new Map(); let nv = 0, ni = 0;
      for (const o of list) for (const g of [o.geometry, o.userData.far]) if (g && !geos.has(g)) { geos.set(g, -1); nv += g.attributes.position.count; ni += g.index ? g.index.count : 0; }
      const bm = new THREE.BatchedMesh(list.length, nv, Math.max(1, ni), mat);
      for (const g of geos.keys()) geos.set(g, bm.addGeometry(g));
      for (const o of list) { const id = bm.addInstance(geos.get(o.geometry)), F = o.userData.far; bm.setMatrixAt(id, o.matrixWorld); this.movers.push({ bm, id, o, m: o.matrixWorld.clone(), out: false, ...(F ? { far: geos.get(F), fine: geos.get(o.geometry), near: true } : {}) }); o.visible = false; }
      bm.castShadow = list[0].castShadow; bm.receiveShadow = list[0].receiveShadow; bm.userData.live = true; bm.name = 'mover-batch'; bm.frustumCulled = false; bm.perObjectFrustumCulled = true;
      this.g.scene.add(bm);
    }
  }
  // the moment one moves (opened), it leaves the batch: its copy in the batch goes and its own mesh comes back, in the same frame, so it's never
  // missing (or drawn twice) while it swings or slides; once it's shut again it goes back in with the ones nobody's opened. A small thing with a
  // plainer shape for further off (userData.far: the kitchen's birdcage knobs, whose wires twinkle from across the room) changes over at about 1.2 m
  updateMovers() { if (!this.movers || !this.movers.length) return; const c = this.g.camera && this.g.camera.matrixWorld.elements;
    for (const mv of this.movers) { const o = mv.o; o.updateWorldMatrix(true, false); const a = o.matrixWorld.elements, b = mv.m.elements; let same = true; for (let i = 0; i < 15 && same; i++) if (Math.abs(a[i] - b[i]) > 0.0004) same = false;
      if (same === mv.out) { mv.out = !same; mv.bm.setVisibleAt(mv.id, same); o.visible = !same; }
      if (mv.far !== undefined && c && same) { const d = (c[12] - b[12]) ** 2 + (c[13] - b[13]) ** 2 + (c[14] - b[14]) ** 2, near = d < (mv.near ? 1.7 : 1.3); if (near !== mv.near) { mv.near = near; mv.bm.setGeometryIdAt(mv.id, near ? mv.fine : mv.far); } } } }
  unbatch(e) { for (const p of e.parts || []) { p.bm.setVisibleAt(p.id, false); p.o.visible = true; } e.parts = []; }
  isPicture(e) { return !!e && (e.kind === 'picture' || /photo|frame|picture/i.test(e.name || '')); }
  // world centre of a prop (its mesh origin can be anywhere)
  centreOf(e, out) { if (e.cLocal) { e.mesh.updateMatrixWorld(); return e.mesh.localToWorld(out.copy(e.cLocal)); } _b.setFromObject(e.mesh); return _b.getCenter(out); }      // (its solid middle, carried with it: no box worked out every frame)
  // phone / computer: the nearest prop under a tap ray (distance along it), or null
  rayHit(r, maxD = 6) {
    let best = null, bd = maxD;
    for (const e of this.list) { if (e === this.held || e.heldBy) continue;
      this.centreOf(e, _v); const along = _w.subVectors(_v, r.origin).dot(r.direction); if (along < 0 || along > bd + e.size) continue;
      if (r.distanceSqToPoint(_v) > (e.size * 0.75 + 0.06) ** 2) continue;
      ray.ray.copy(r); const hit = ray.intersectObject(e.mesh, true)[0]; const d = hit ? hit.distance : along;
      if (d < bd) { bd = d; best = e; } }
    return best ? { e: best, d: bd } : null;
  }
  // the nearest prop in front of you, within reach (the GRAB button)
  inReach(head, fwd, reach = 1.7) {
    let best = null, bs = 0.86;
    for (const e of this.list) { if (e === this.held || e.heldBy) continue; this.centreOf(e, _v).sub(head); const d = _v.length(); if (d > reach) continue; const s = _v.dot(fwd) / Math.max(d, 1e-3); if (s > bs) { bs = s; best = e; } }
    return best;
  }
  // pick it up (phone / computer)
  grab(e) {
    if (!e) return;
    if (this.held) this.drop();
    const g = this.g, p = g.player; p.flatDrop && p.flatDrop();
    this.take(e); this.held = e; this.looking = false; this.lookYaw = this.lookPitch = 0;
    // (it goes into the hand the right way round whatever way up it landed: its grip, eased in over 0.15 s)
    e.snap = { t: 0, p: e.mesh.position.clone(), q: e.mesh.quaternion.clone() };
    e.yawOff = _e.setFromQuaternion(e.restQ || e.mesh.quaternion, 'YXZ').y - _e.setFromQuaternion(g.camera.getWorldQuaternion(_q), 'YXZ').y;
    const M = this.mine(e); p.extraCurl = e.grip.two ? 0.55 : e.grip.curl; p.extraPose = M ? M.right.pose : e.grip.pose || null; p.handAway = !!e.grip.two; p.holdSize = e.grip.two ? 0 : e.size;
    if (!e.grip.two) p.reachFrom && p.reachFrom(this.centreOf(e, _v));      // (the hand reaches out for it and comes back with it)
    g.sfx('pickup', null, 0.5);
  }
  take(e) { this.unbatch(e); this.onTake && this.onTake(e); const sc = this.g.scene; if (e.mesh.parent !== sc) sc.attach(e.mesh); if (!e.restQ) e.restQ = e.mesh.quaternion.clone(); e.vel = null; e.spin = null; this.flying.delete(e); }
  drop(vel = null) {
    const e = this.held; if (!e) return; if (e.keepsake) return this.putBack(); this.held = null; this.setLook(false); this.g.player.extraCurl = null; this.g.player.extraPose = null; this.g.player.holdSize = 0; this.g.player.handAway = false; this.g.player.twoHands = null;
    e.vel = vel ? vel.clone() : new THREE.Vector3(0, 0, 0); e.spin = vel ? new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(Math.min(14, vel.length() * 2)) : new THREE.Vector3();
    this.flying.add(e); e.let = true;
    const pl = this.g.player; if (pl.flatMode) { if (vel && vel.lengthSq() > 4) pl.swingHand && pl.swingHand(vel.length()); else pl.lowerHand && pl.lowerHand(); }      // (a throw's follow-through, or a put-down)
  }
  throw() {
    if (!this.held) return false; if (this.held.scrub && this.held.scrub()) return true; if (this.held.keepsake) { this.putBack(); return true; } if (this.held.putDown) { this.drop(); return true; }      // (scrub: something to do with it, there and then: the mop. A keepsake: PLACE, back where it was)
    const c = this.g.camera, d = c.getWorldDirection(new THREE.Vector3()); const m = THREE.MathUtils.clamp(1.2 / Math.sqrt(this.held.mass || 0.3), 0.35, 1.4);      // (a chair goes a couple of metres; a mug flies)
    this.drop(d.multiplyScalar(7 * m).add({ x: 0, y: 1.2 + 0.6 * m, z: 0 })); this.g.sfx('throw', null, 0.6); return true;
  }
  // LOOK (a picture): up in front of you, filling most of the view; again to lower it
  setLook(on) { this.looking = !!on && this.isPicture(this.held); this.vignette.style.opacity = this.looking ? '1' : '0'; if (!this.looking) this.lookYaw = this.lookPitch = 0; return this.looking; }
  toggleLook() { return this.setLook(!this.looking); }
  turn(dx, dy) { this.lookYaw += dx * 2.2; this.lookPitch = THREE.MathUtils.clamp(this.lookPitch + dy * 2.2, -1.2, 1.2); }
  // VR: into that hand (which one: reach.js); letting go throws it with the hand's swing
  takeVR(h, best) {
    this.take(best); best.heldBy = h; h.extra = best; h.extraCurl = best.grip.two ? 0.6 : best.grip.curl; h.extraPose = this.mine(best) ? best.hold.right.pose : best.grip.pose || null; best.snap = { t: 0, p: best.mesh.position.clone(), q: best.mesh.quaternion.clone() };
    best.vrOffQ = _q.copy(h.quat).invert().multiply(best.mesh.getWorldQuaternion(_q2)).clone();
    best.vrOffP = this.centreOf(best, new THREE.Vector3()).sub(h.pos).applyQuaternion(_q.copy(h.quat).invert()).multiplyScalar(0.3); if (best.vrOffP.length() > 0.35) best.vrOffP.setLength(0.35);      // (from across the room: it comes to your hand)
    best.mesh.getWorldPosition(_w); best.originOff = _w.sub(this.centreOf(best, _v)).applyQuaternion(_q.copy(best.mesh.quaternion).invert()).clone();
    h.pulse && h.pulse(0.4, 30); return true;
  }
  releaseVR(h) { const e = h.extra; if (!e) return; h.extra = null; h.extraCurl = null; h.extraPose = null; e.heldBy = null; this.held = e; this.drop(this.g.player.throwVel(h, e.mass || 0.3, new THREE.Vector3())); }
  // a keepsake put back exactly where it stood (no flight, no bounce)
  putBack() {
    const e = this.held; if (!e) return; this.held = null; this.setLook(false); const p = this.g.player; p.extraCurl = null; p.extraPose = null; p.holdSize = 0; p.handAway = false; p.twoHands = null;
    const H = e.homePose; if (H) { if (H.parent && e.mesh.parent !== H.parent) H.parent.add(e.mesh); e.mesh.position.copy(H.pos); e.mesh.quaternion.copy(H.quat); e.mesh.updateMatrixWorld(true); }
    e.vel = null; e.spin = null; e.snap = null; this.flying.delete(e); this.g.sfx && this.g.sfx('pickup', null, 0.35);
  }
  // where a prop's mesh goes so its centre is at p with orientation q
  place(e, p, q) {
    e.mesh.quaternion.copy(q); e.mesh.position.copy(p); e.mesh.updateMatrixWorld(true);
    this.centreOf(e, _v); e.mesh.position.add(_w.subVectors(p, _v)); e.mesh.updateMatrixWorld(true);
  }
  // upright, turned the way it was relative to you when you picked it up
  uprightQ(e, cam) { const r = _e.setFromQuaternion(e.restQ || e.mesh.quaternion, 'YXZ'), x = r.x, z = r.z, y = _e.setFromQuaternion(cam.getWorldQuaternion(_q2), 'YXZ').y + (e.yawOff || 0); return _uq.setFromEuler(_e.set(x, y, z, 'YXZ')); }
  // how it sits in your own hand (mygrips.js mineOf, hold.js): worked out the first time you pick it up. (null: it wants two hands, or whoever made it said how: extras/held.js)
  mine(e) { if (e.grip !== e.auto) return null; if (e.hold === undefined) { e.hold = null; try { const m = mineOf(e); if (m) e.hold = holdOf(m); } catch (err) { console.warn('hold', e.name, err); } } return e.hold; }
  // (every one of them beforehand, whatever's nearest first, a thousandth of a second or two of a picture at a time (pace.js): the first time you picked a thing up, that picture was late for it)
  async ahead(dead) { const h = this.g.player.head, d = (e) => (e.home ? e.home.distanceToSquared(h) : 1e9); for (const e of this.list.slice().sort((a, b) => d(a) - d(b))) { if (e.grip !== e.auto || e.hold !== undefined) continue; try { const m = await slowly(mineSteps(e)); if (dead()) return; if (e.hold === undefined) e.hold = m ? holdOf(m) : null; } catch (err) { return; } } }
  // in a hand's grip (grips.js: p, q in the hand's grip space; left hand mirrored)
  inGrip(e, gripObj, left) {
    gripObj.updateMatrixWorld(true); gripObj.matrixWorld.decompose(_v, _q, _a);
    const M = this.mine(e); if (M) { const S = M[left ? 'left' : 'right']; e.mesh.position.copy(S.p).multiplyScalar(_a.x).applyQuaternion(_q).add(_v); e.mesh.quaternion.copy(_q).multiply(S.q); e.mesh.updateMatrixWorld(true); return; }
    const gp = _gp.copy(e.grip.p), gq = _gq.copy(e.grip.q); if (left) { gp.x = -gp.x; gq.set(gq.x, -gq.y, -gq.z, gq.w); }
    e.mesh.position.copy(gp.multiplyScalar(_a.x)).applyQuaternion(_q).add(_v); e.mesh.quaternion.copy(_q).multiply(gq);
    if (e.fix) e.mesh.position.add(_c.copy(e.fix).applyQuaternion(_q));
    e.mesh.updateMatrixWorld(true);
    this.contact(e, gripObj === this.g.player.flatGrip ? this.g.player.flatHandModel : null, _q);
  }
  // CONTACT: the fingertips (thumb, index, middle) against the thing held: none inside its box, and the nearest within ~1 cm
  // of it; the thing's offset in the hand is nudged a little each frame until that's true (e.fix, in the hand's own frame)
  contact(e, hand, gq) {
    if (!hand || !hand.ready || !hand.bones || !e.shape || e.grip.type === 'shaft') return;      // (round a spade's shaft: its box takes in the blade, so a box test would push it out of your hand)
    // in the thing's own frame (its real shape: a box for a frame or a board, a cylinder for a mug), not a world box round it
    const sh = e.shape, ws = e.mesh.getWorldScale(_a), half = _c.copy(sh.size).multiplyScalar(0.5), up = sh.up, round = e.grip.pose && e.grip.pose.thumb === 0.75 && e.grip.pose !== undefined && (sh.size.getComponent((up + 1) % 3) < 0.13);
    let worst = 0, near = Infinity, nearL = null;      // worst: deepest a fingertip goes in (m); near: smallest gap outside
    for (const n of ['thumb-tip', 'index-finger-tip', 'middle-finger-tip']) { const b = hand.bones[n]; if (!b) continue;
      b.getWorldPosition(_tip); e.mesh.worldToLocal(_tip).multiply(ws).sub(sh.centre);
      let depth, gap;
      if (round) { const ax = up, r = Math.min(sh.size.getComponent((ax + 1) % 3), sh.size.getComponent((ax + 2) % 3)) / 2, rad = Math.hypot(_tip.getComponent((ax + 1) % 3), _tip.getComponent((ax + 2) % 3)), along = Math.abs(_tip.getComponent(ax)) - half.getComponent(ax);
        depth = along < 0 ? r - rad : -1; gap = Math.max(rad - r, along, 0); }
      else { const dx = half.x - Math.abs(_tip.x), dy = half.y - Math.abs(_tip.y), dz = half.z - Math.abs(_tip.z); depth = Math.min(dx, dy, dz); gap = Math.hypot(Math.max(0, -dx), Math.max(0, -dy), Math.max(0, -dz)); }
      if (depth > worst) worst = depth; if (depth <= 0 && gap < near) { near = gap; nearL = n; } }
    e.contactInside = worst > 0.002; e.contactDepth = worst; e.contactGap = worst > 0.002 ? 0 : near;
    // nudge the thing in the hand: out from a finger that's in it, in towards the hand if there's a gap (never more than 2.5 cm in all)
    const hp = hand.root.getWorldPosition(_tip), cen = this.centreOf(e, _v2), dir = _c.subVectors(cen, hp).normalize();
    let step = 0; if (worst > 0.002) step = Math.min(0.012, worst * 1.2); else if (near > 0.012 && near < 0.2) step = -Math.min(0.008, near - 0.008);      // (quick to settle: a few frames)
    if (!step) return;
    e.fix = (e.fix || new THREE.Vector3()).add(dir.multiplyScalar(step).applyQuaternion(_q2.copy(gq).invert())).clampLength(0, 0.09);
  }
  // the first moment in a hand: eased from where it was into the grip, never a snap
  easeIn(e, dt) {
    const sn = e.snap; if (!sn) return; sn.t += dt; const k = Math.min(1, sn.t / 0.15), s = k * k * (3 - 2 * k);
    if (k >= 1) { e.snap = null; return; }
    e.mesh.position.lerpVectors(sn.p, e.mesh.position, s); e.mesh.quaternion.slerpQuaternions(sn.q, _gq.copy(e.mesh.quaternion), s); e.mesh.updateMatrixWorld(true);
  }
  // the ground under a falling prop: the floor you see (floortop.js), or the top of whatever furniture it's over
  groundAt(x, z, y) {
    const r = this.g.room, f = this.floor(x, z); let gy = f, on = false;
    for (const b of r.blockers || []) if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 != null && b.y1 > f + 0.03) { on = true; if (b.y1 < y + 0.05 && b.y1 > gy && b.y1 < 2.2) gy = b.y1; }
    if (!on) for (const c of r.colliders || []) if (x > c.min.x && x < c.max.x && z > c.min.z && z < c.max.z && c.max.y > f + 0.03) { on = true; break; }
    const K = !on && r.park && r.park.club; if (K && K.near && K.inside(x, z)) { this.guess = false; return Math.max(f, K.top(x, z, y + 0.05)); }      // (the clubhouse's tables and bars: levels/clubin.js)
    // (on the furniture: what's drawn there, not the rough box round it, which stood well clear of some of it, so things lay on thin air)
    const s = on && r.drawnOn ? r.drawnOn(x, z, y + 0.05, Math.max(0.1, y + 0.05 - f)) : null; this.guess = on && s == null; return s == null ? gy : Math.max(f, s);
  }
  // the floor under it all: under its middle, or its sides where a rug or a mat there is a little higher
  floorBy(e, x, z) { const F = this.floor, f = F(x, z), w = Math.min(0.3, 0.45 * e.size); let m = f; for (let k = 0; k < 4; k++) { const v = F(x + (k === 0 ? w : k === 1 ? -w : 0), z + (k === 2 ? w : k === 3 ? -w : 0)); if (v > m && v < f + 0.035) m = v; } return m; }
  // how far its lowest corner is under its middle, turned like that (its own box: grips.js shapeOf)
  below(e, q) { const s = e.shape && e.shape.size; if (!s) return e.halfY; return 0.5 * (Math.abs(2 * (q.x * q.y + q.z * q.w)) * s.x + Math.abs(1 - 2 * (q.x * q.x + q.z * q.z)) * s.y + Math.abs(2 * (q.y * q.z - q.x * q.w)) * s.z); }
  // once the floor you see is known (solid.js has been through the house): anything stood on the bare boards, so sunk up to a couple
  // of centimetres into the carpet or the rug that's drawn over them, comes up on top of it. Where nobody's touched it yet, its copy in the batch too
  keepUp() {
    const r = this.g.room; if (this.seen === r.floorSeen || !r.floorSeen) return; this.seen = r.floorSeen; for (const e of this.list) if (e.guess) { e.guess = false; if (e !== this.held && !e.heldBy && !e.vel) { e.vel = new THREE.Vector3(); this.flying.add(e); } }
    for (const e of this.list) { if (e === this.held || e.heldBy || this.flying.has(e) || !e.halfY) continue; this.centreOf(e, _v); const lo = _v.y - e.halfY, up = this.floorBy(e, _v.x, _v.z) - lo; if (up < 0.002 || up > 0.032) continue;
      const P = e.mesh.parent; if (P && P !== this.g.scene) { P.updateWorldMatrix(true, false); _w.set(0, up, 0).applyQuaternion(P.getWorldQuaternion(_q).invert()).divide(P.getWorldScale(_a)); e.mesh.position.add(_w); if (e.homePose) e.homePose.pos.add(_w); } else { e.mesh.position.y += up; if (e.homePose) e.homePose.pos.y += up; }
      e.mesh.updateMatrixWorld(true); e.home && (e.home.y += up); for (const p of e.parts || []) p.bm.setMatrixAt(p.id, p.o.matrixWorld); }
  }
  update(dt) {
    if (this.n !== (this.g.room.loose ? this.g.room.loose.length : 0)) this.refresh();
    this.updateMovers();
    const g = this.g, p = g.player, cam = g.camera;
    // in your hand (phone / computer): in its grip in the on-screen hand (both arms for something big), or up close (LOOK)
    const e = this.held;
    if (e) {
      cam.getWorldQuaternion(_q); if (!e.grip.two || this.looking) p.twoHands = null;
      if (this.looking) {
        const fov = cam.fov * Math.PI / 180, d = Math.max(0.25, e.size / (2 * Math.tan(fov / 2) * 0.6));
        _v.set(0, 0, -d).applyQuaternion(_q).add(cam.getWorldPosition(_w));
        _q2.setFromEuler(_e.set(this.lookPitch, this.lookYaw, 0, 'YXZ'));
        this.place(e, _v, _lq.copy(_q).multiply(_q2).multiply(e.faceQ || this.uprightQ(e, cam)));
      } else if (e.grip.two || !p.flatGrip) {
        // big things: held low and off to the side (further out the bigger they are), so you can still see where you're going
        _w.set(0, 0, -1).applyQuaternion(_q); _w.y = 0; _w.normalize();
        _v.copy(cam.getWorldPosition(_a)).addScaledVector(_w, 0.45 + e.size * 0.75).add({ x: -_w.z * (0.08 + e.size * 0.12), y: 0, z: _w.x * (0.08 + e.size * 0.12) }); _v.y -= 0.4 + e.size * 0.45;      // (both hands still in view)
        this.place(e, _v, this.uprightQ(e, cam));
        // both hands on its sides (left and right of its middle, as you see it)
        // (on its real outside: its width as you see it, from its own box, plus a hand's thickness; a soft thing a little less, the fingers sunk in)
        if (p.flatGrip) { _a.set(1, 0, 0).applyQuaternion(cam.getWorldQuaternion(_q2)); _a.y = 0; _a.normalize(); solidBox(e.mesh, _b); this.centreOf(e, _v); let lo = Infinity, hi = -Infinity;      // (_a: your right, as you look)
          for (let i = 0; i < 8; i++) { const cx = i & 1 ? _b.max.x : _b.min.x, cz = i & 4 ? _b.max.z : _b.min.z, d = (cx - _v.x) * _a.x + (cz - _v.z) * _a.z; lo = Math.min(lo, d); hi = Math.max(hi, d); }
          const sink = e.kind === 'soft' ? -0.015 : 0.02, tw = p.twoHands || (p.twoHands = { left: new THREE.Vector3(), right: new THREE.Vector3() }), yy = (_b.max.y + _b.min.y) / 2 + (_b.max.y - _b.min.y) * 0.15;
          tw.right.copy(_v).addScaledVector(_a, hi + sink); tw.right.y = yy; tw.left.copy(_v).addScaledVector(_a, lo - sink); tw.left.y = yy; }
      } else this.inGrip(e, p.flatGrip, false);
      this.easeIn(e, dt);
    }
    // in a hand (VR): in the controller's fist, by the same grip (tracked fingers: where they pinched it)
    for (const h of p.hands) { const x = h.extra; if (!x || x.teddy) continue; if (!h.tracked) { this.releaseVR(h); continue; }
      if (!h.isHand && h.grip && !x.grip.two) this.inGrip(x, h.grip, h.handedness === 'left');
      else { _v.copy(x.vrOffP).applyQuaternion(h.quat).add(h.pos); this.place(x, _v, _q.copy(h.quat).multiply(x.vrOffQ)); }
      this.easeIn(x, dt); }
    // thrown or dropped: falls, bounces off walls, lands and settles
    for (const f of this.flying) {
      const c = this.centreOf(f, _fc);
      f.vel.y -= (this.grav || 9.8) * dt; if (f.vel.lengthSq() > 16 * 16) f.vel.setLength(16);
      // the whole move is tested against the walls and furniture (sweep.js): a hit bounces off, damped; never through
      // (just let go of, with your arm through a wall: it comes from your side of it)
      if (f.let) f.was = null; const hand = f.let && _hd.set(p.head.x, Math.min(p.head.y, c.y + 0.1), p.head.z).distanceToSquared(c) < 3; f.let = false; if (hand && sweep(g.room, _hd, c, 0.03, _sw, true, c)) { c.copy(_sw.p); _hd.copy(c); }
      const c0 = _fc0.copy(c); _fs.copy(c); c.addScaledVector(f.vel, dt); if (f.top && !over(f.top, c, 0.1)) f.top = null;
      for (let k = 0; k < 3 && sweep(g.room, c0, c, Math.min(0.12, f.size * 0.35), _sw, true, null, f.top && f.top.b); k++) { if (_sw.n.y > 0.7 && _sw.b.wall) { f.top = ontoTop(g.room, _sw, f.vel, f.halfY || 0.1); continue; } const vn = f.vel.dot(_sw.n); if (vn < 0) f.vel.addScaledVector(_sw.n, -vn * (f.kind === 'soft' ? 1.1 : 1.35)).multiplyScalar(0.55);
        const rest = 1 - _sw.t; c0.copy(_sw.p); c.copy(_sw.p).addScaledVector(f.vel, dt * rest); if (!f.thud) { g.sfx('thud', c0, 0.35); f.thud = true; } }
      // (the garden's edge: nothing goes off the end of the world)
      const B = g.room.outer || g.room.bounds, m = 0.15; if (g.room.park) { g.room.park.bounce(c, f.vel, m, hand ? _hd : f.was || _fs); (f.was || (f.was = new THREE.Vector3())).copy(c); }      // (f.was: where its middle had got to. It turns as it goes, and gets shoved off people)
      if (B) { if (c.x < B.x0 + m) { c.x = B.x0 + m; f.vel.x = Math.abs(f.vel.x) * 0.35; } if (c.x > B.x1 - m) { c.x = B.x1 - m; f.vel.x = -Math.abs(f.vel.x) * 0.35; } if (c.z < B.z0 + m) { c.z = B.z0 + m; f.vel.z = Math.abs(f.vel.z) * 0.35; } if (c.z > B.z1 - m) { c.z = B.z1 - m; f.vel.z = -Math.abs(f.vel.z) * 0.35; } }
      // it hits someone: a flinch and a word for something light, knocked flat by something heavy or fast (character.js hitBy)
      const spd = f.vel.length();
      if (spd > 2.2) for (const who of g.cast) { if (f.hit && f.hit.has(who)) continue; const part = who.partAt(c, Math.min(0.3, f.size * 0.5) + 0.04); if (!part) continue;
        (f.hit || (f.hit = new Set())).add(who);
        const m = f.mass || 0.3, k = m * (m >= 1 ? 6 : 3.5) * (who.id === 'michael' ? 0.6 : 1);      // (a mug: a bonk and a word; a chair or a spade: over they go)      // (Michael's wobbly: only a proper whack knocks him down)
        if (g.feel) g.feel('prop', spd, (f.kind || '') + ' ' + (f.name || ''), part); const res = who.hitBy(part, _hp.copy(c), _hv.copy(f.vel).multiplyScalar(k), false);
        const hw = hitWord(res === 'ko' ? 'heavy' : spd * m > 2 ? 'medium' : 'light', (f.kind || '') + ' ' + (f.name || '')); g.sfx(hw.sfx, c, hw.vol); showHit(g.words, hw, c.clone().add({ x: 0, y: 0.3, z: 0 }), who.id);
        f.vel.multiplyScalar(-0.25); break; }
      const q = _fq.copy(f.mesh.quaternion);
      if (f.spin && f.spin.lengthSq() > 1e-4) { _q2.setFromEuler(_e.set(f.spin.x * dt, f.spin.y * dt, f.spin.z * dt)); q.premultiply(_q2); }
      // (its lowest corner, the way it's turned, against the floor all the way it's come: the side of a step up stops it; let go of under
      //  the floor, it comes up on top)
      const hy = this.below(f, q), how = sweepFloor(this.floor, _fs, c, hy, _sf);
      if (how) { c.copy(_sf.p); if (how === 2) { const vn = f.vel.dot(_sf.n); if (vn < 0) f.vel.addScaledVector(_sf.n, -vn * 1.35).multiplyScalar(0.55); } }
      const gy = Math.max(this.groundAt(c.x, c.z, Math.max(c.y, _fs.y) - hy), how === 1 ? this.floorBy(f, c.x, c.z) : -1e9);
      if (how === 1 || c.y - hy <= gy) {
        c.y = gy + hy; const soft = f.kind === 'soft';
        if (Math.abs(f.vel.y) > 1.6 && !soft) { f.vel.y = -f.vel.y * 0.25; f.vel.x *= 0.5; f.vel.z *= 0.5; if (!f.thud) { g.sfx('thud', c, 0.4); f.thud = true; } }
        else { // settled: back the way up it was, turned to where it ended up (or lying however it fell: lie, a chair that's been blown over: club_chairs.js)
          _e.setFromQuaternion(q, 'YXZ'); const yaw = _e.y; if (f.lie) f.lie(q); else { _e.setFromQuaternion(f.restQ, 'YXZ');
          q.setFromEuler(_e.set(_e.x, yaw, _e.z, 'YXZ')); } f.vel = null; f.spin = null; f.was = null; f.thud = false; f.top = null; f.guess = this.guess; this.flying.delete(f);
          f.mesh.quaternion.copy(q); f.mesh.updateMatrixWorld(true); solidBox(f.mesh, _b); f.halfY = (_b.max.y - _b.min.y) / 2; c.y = gy + f.halfY; f.hit = null;
          this.place(f, c, q); this.onSettle && this.onSettle(f, yaw - (f.homeYaw || 0)); continue; }
      }
      this.place(f, c, q);
    }
  }
}
