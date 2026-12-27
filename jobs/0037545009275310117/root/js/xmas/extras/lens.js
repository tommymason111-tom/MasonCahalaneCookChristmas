// ANOTHER CAMERA IN THE HOUSE, A BIT AT A TIME (the phone's: phone.js). A whole second drawing of the house is far too much to add to one picture of the game in a headset: it's a couple of hundred
// things to draw, and the people are 60,000 triangles each. So one picture from this camera is shared out over several of the game's: first what it can see is listed (not what's behind it, or behind
// a wall: occlude.js), then a few of those are drawn each time, on to the same picture, with its depth kept in between. Where everything is was worked out for the game's own last picture, and so were the
// shadows and everybody's bones: none of that's done again.
//   const l = new Lens(renderer, scene)       l.cam: the camera (set where it is, and its shape, before start)
//   l.start(target, skip)                     begin a picture into this drawing surface (film() makes one). skip(o): leave this out, and everything on it
//   l.step(n) -> true when it's done          a bit more of it: n is about how many things (somebody's a dozen)
//   l.stop()                                  never mind that one
import * as THREE from 'three';
import { Walls } from '../../occlude.js'; import { whole } from '../../sunview.js';

const NONE = [], NOP = () => {}, _m = new THREE.Matrix4(), _p = new THREE.Vector3(), TRI = 5500;      // (TRI: this many triangles count as one more thing)
const inHouse = (o, scene) => { for (; o; o = o.parent) { if (!o.visible) return false; if (o === scene) return true; } return false; };
// a drawing surface the house can be drawn into with the very shaders it's drawn with anyway: told it's the kind the headset has, so it's the same tone and colour, kept the way a screen shows it (look.js)
export function film(r, w, h, samples = 4) { const t = new THREE.WebGLRenderTarget(w, h, { samples: Math.min(samples, r.capabilities.maxSamples || 0) }); t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.internalFormat = 'RGBA8'; t.isXRRenderTarget = true; t.edges = t.samples; r.initRenderTarget(t); return t; }

export class Lens {
  constructor(r, scene) { this.r = r; this.scene = scene; this.cam = new THREE.PerspectiveCamera(44, 16 / 9, 0.05, 400); this.on = false; this.L = []; this.n = this.at = 0; this.lights = []; this.now = []; this.had = []; this.kids = []; this.fr = new THREE.Frustum(); this.walls = null; this.own = null; this.eye0 = new THREE.Vector3(); this.stats = { things: 0, hid: 0, turns: 0, most: 0 }; }
  // (which walls hide what: found already in a headset. Anywhere else it's worked out while the phone's in your hand, a sliver of each picture)
  ready(ms = 0.4) { const W = this.scene.userData.walls; if (W && W !== this.of && W.walls && W.done) { this.of = W; this.walls = Object.create(W); } else if (!W || !W.done) { if (this.scene.userData.walls) return; if (!this.own) this.own = new Walls(); if (!this.own.done) this.own.work(this.scene, ms); else if (this.of !== this.own) { this.of = this.own; this.walls = Object.create(this.own); } }
    const w = this.walls; if (w && !w.mine) { w.mine = true; w.copies = NOP; w.eye = this.of.eye.map(e => ({ m: new Float64Array(16), at: [0, 0, 0], far: new Float32Array(e.far.length), v0: -1, v1: 1, v2: -1, v3: 1 })); w.at = new THREE.Vector3(1e9, 0, 0); w.n = 0; w.near = []; w.ready = false; } }
  start(target, skip = null) { this.stop(); const c = this.cam; c.updateMatrixWorld(true); this.to = target; this.on = true; this.n = this.at = 0; this.lights.length = 0; this.stats.turns = 0; this.eye0.setFromMatrixPosition(c.matrixWorld);
    this.fr.setFromProjectionMatrix(_m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); const w = this.walls && this.of.on ? this.walls : null; if (w) { const e = this.eye || (this.eye = { at: new THREE.Vector3(), proj: null, view: null }); e.at.setFromMatrixPosition(c.matrixWorld); e.proj = c.projectionMatrix; e.view = c.matrixWorldInverse; w.begin([e, e], c.near, this.scene); }
    this.hid = 0; this.skip = skip; this.list(this.scene, false, w && w.ready ? w : null); this.stats.things = this.n; this.stats.hid = this.hid;
    // (solid things first, the ones made of the same stuff together; then what you can see through, furthest first)
    const L = this.L; for (let i = this.n; i < L.length; i++) L[i].o = null; L.sort((a, b) => !a.o || !b.o ? (a.o ? -1 : b.o ? 1 : 0) : a.t - b.t || a.ro - b.ro || (a.t ? b.z - a.z : a.m - b.m || a.z - b.z)); this.cost = 0; for (let i = 0; i < this.n; i++) this.cost += L[i].c; }
  // (every light's wanted, whatever it's on: a different number of them is a different shader for everything in the house)
  list(o, gone, w) {
    if (!o.visible) return; if (o.isLight) { this.lights.push(o); } else if (!gone && this.skip && this.skip(o)) gone = true;
    if (!gone && (o.isMesh || o.isPoints || o.isLine) && o.layers.test(this.cam.layers)) this.add(o, w);
    const k = o.children; for (let i = 0; i < k.length; i++) this.list(k[i], gone, w); }
  add(o, w) {
    const M = o.material, g = o.geometry; if (!g || !M) return; const many = Array.isArray(M), m = many ? M[0] : M; if (!m || (!many && !m.visible) || m.depthTest === false || m.transmission > 0) return; if (o.isInstancedMesh && !o.count) return;
    if (o.frustumCulled && !this.fr.intersectsObject(o)) return; if (w && !many && !o.isBatchedMesh && w.hides(o, m)) { this.hid++; return; }
    let t = (g.index ? g.index.count : g.attributes.position ? g.attributes.position.count : 0) / 3; if (g.drawRange.count !== Infinity) t = Math.min(t, g.drawRange.count / 3); if (o.isInstancedMesh) t *= o.count; let see = m.transparent; if (many) for (const x of M) if (x.transparent) see = true;
    const e = this.n < this.L.length ? this.L[this.n] : (this.L[this.n] = { o: null, t: 0, ro: 0, m: 0, z: 0, c: 0 }); this.n++; _p.setFromMatrixPosition(o.matrixWorld); if (g.boundingSphere && !o.isSkinnedMesh) _p.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
    e.o = o; e.t = see ? 1 : 0; e.ro = o.renderOrder; e.m = m.id; e.z = _p.distanceToSquared(this.eye0); e.c = (many ? M.length : 1) + t / TRI + (o.isSkinnedMesh ? 2 : 0); }
  step(n = 40) {
    if (!this.on) return true; if (!whole()) return false; const L = this.L, now = this.now, had = this.had, kids = this.kids, first = this.at === 0; now.length = had.length = kids.length = 0; for (const l of this.lights) now.push(l); let c = 0;
    while (this.at < this.n && c < n) { const e = L[this.at++]; c += e.c; if (!inHouse(e.o, this.scene)) continue; now.push(e.o); }      // (eaten, or put away, since it was listed)
    const last = this.at >= this.n; this.draw(now, first, last); this.stats.turns++; if (c > this.stats.most) this.stats.most = c; if (last) this.stop(); return last; }
  draw(now, first, last) {
    const r = this.r, sc = this.scene, sh = r.shadowMap, K = THREE.Skeleton.prototype, had = this.had, kids = this.kids, was = { rt: r.getRenderTarget(), xr: r.xr.enabled, shade: sh.render, clear: r.autoClear, bones: K.update, kids: sc.children, back: sc.background, before: sc.onBeforeRender, after: sc.onAfterRender, auto: sc.matrixWorldAutoUpdate };
    // (what's on them has its own place in the list)
    for (const o of now) if (o.children.length) { had.push(o); kids.push(o.children); o.children = NONE; }
    try { sc.children = now; sc.onBeforeRender = sc.onAfterRender = NOP; sc.matrixWorldAutoUpdate = false; if (!first) sc.background = null; K.update = NOP; r.xr.enabled = false; sh.render = NOP; r.autoClear = first; r.setRenderTarget(this.to);
      if (!last) this.to.samples = 0;      // (its smooth edges are worked out once, at the end: three.js would do it after every bit of it, and a headset throws away what they're worked out from as soon as it has)
      r.render(sc, this.cam); }
    finally { this.to.samples = this.to.edges; r.setRenderTarget(was.rt); r.xr.enabled = was.xr; sh.render = was.shade; r.autoClear = was.clear; K.update = was.bones; sc.children = was.kids; sc.background = was.back; sc.onBeforeRender = was.before; sc.onAfterRender = was.after; sc.matrixWorldAutoUpdate = was.auto; for (let i = 0; i < had.length; i++) had[i].children = kids[i]; now.length = had.length = kids.length = 0; }
  }
  stop() { this.on = false; for (const e of this.L) e.o = null; this.lights.length = 0; }
}
