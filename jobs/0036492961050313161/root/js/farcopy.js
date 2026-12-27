// WHAT'S IN NAN'S HOUSE, SEEN FROM RIGHT ACROSS THE PARK (headsets, Sandy Bay)
//
// From the park gates her house is a few dots high, and through its windows the headset still drew every bauble and all eight of the family at their
// full shape: well over a million triangles a picture that nobody could see. So once you're well away from the house, a lighter copy of each big shape
// is made, no more than 24 mm out anywhere, and shown only from so far off that 24 mm is under one dot of the headset's screen. Close to, it's always
// the full one. Only a new list of triangles is made: its points, colours and bones are the full shape's own.
//
// They're made off to one side (a worker), the biggest first, one at a time, and not at all if you never go far. One's swapped a picture at most.
import * as THREE from 'three';
import { farShape } from './quality.js';
const OUT = 0.024, START = 14, LEAST = 30, BIG = 1200;      // (how far out a copy may be (m); how far from the house before they're made; the nearest one's ever shown; the smallest shape worth it, in triangles. A car keeps its full shape three times as far: you can see the light move on its bonnet)
// (a shape with no list of its own has every corner three times over: the same ones are found first, or there'd be nothing to take away)
const WORK = (url) => `let M = null; const got = import(${JSON.stringify(url)}).then(async (m) => { M = m.MeshoptSimplifier; await M.ready; M.useExperimentalFeatures = true; });
const weld = (P, X) => { const n = P.length / 3, ix = new Uint32Array(n), at = new Map(); for (let i = 0; i < n; i++) { let k = P[i * 3] + ',' + P[i * 3 + 1] + ',' + P[i * 3 + 2]; for (const a of X) { const w = a.length / n; for (let j = 0; j < w; j++) k += ',' + a[i * w + j]; } const q = at.get(k); if (q === undefined) { at.set(k, i); ix[i] = i; } else ix[i] = q; } return ix; };
onmessage = async (e) => { const [n, P, I, X, out] = e.data; try { await got; const ix = I || weld(P, X), [r] = M.simplify(ix, P, 3, 0, out, ['ErrorAbsolute', 'Prune']); postMessage([n, r], [r.buffer]); } catch (x) { postMessage([n, null]); } };`;
const plain = (a) => a && !a.isInterleavedBufferAttribute && a.array instanceof Float32Array && !a.normalized;
const _c = new THREE.Vector3();
export class Far {
  constructor(renderer, scene) { this.renderer = renderer; this.scene = scene; this.list = null; this.rags = []; this.todo = []; this.worker = this.now = null; this.n = this.tick = this.made = this.shown = 0; this.dead = false; this.on = true; }
  // a picture (head: where you're looking from; cast: the family)
  step(head, cast) {
    if (this.dead || ++this.tick % 3) return; const H = this.scene.userData.home; if (!H) return;
    if (this.raw) { this.sizes(cast); return; }
    if (!this.list) { if (Math.hypot(Math.max(0, H[0] - head.x, head.x - H[1]), Math.max(0, H[2] - head.z, head.z - H[3])) < START) return; if (!this.begin(cast)) { this.dead = true; return; } }
    const far = this.reach(); let one = this.on;
    for (const r of this.list) { const o = r.o; if (!r.far || r.gone) continue; if (o.geometry !== r.near && o.geometry !== r.far) { r.gone = true; continue; }      // (changed for something else: leave it be)
      _c.copy(r.near.boundingSphere.center).applyMatrix4(o.matrixWorld); const d = _c.distanceTo(head) - r.near.boundingSphere.radius * r.size, is = o.geometry === r.far, at = far * r.off;
      if (is && (d < at || !this.on)) { o.geometry = r.near; this.shown--; } else if (!is && one && d > at * 1.1) { o.geometry = r.far; this.shown++; one = false; } }
    for (const r of this.rags) if (r.far) farShape(r.rag, r.near, r.far, this.on ? far : Infinity);
  }
  // how far off something 24 mm across is under a dot
  reach() { const x = this.renderer.xr; let k = 0; if (x.isPresenting) { const c = x.getCamera().cameras[0]; if (c && c.viewport) k = c.projectionMatrix.elements[5] * c.viewport.w / 2; } return Math.max(LEAST, OUT * k * 1.25); }
  begin(cast) {
    try { const u = URL.createObjectURL(new Blob([WORK(import.meta.resolve('meshoptimizer/simplifier'))], { type: 'text/javascript' })); this.worker = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 10000); } catch (e) { return false; }
    this.worker.onerror = () => this.stop(); this.worker.onmessage = (e) => this.got(e.data);
    const W = this.scene.userData.walls, walls = new Set(W ? W.srcs.map(s => s.o) : []), L = this.raw = []; this.list = []; this.same = new Map();      // (what counts as a wall for hiding things behind stays as it is: occlude.js)
    this.scene.traverse(o => { const g = o.geometry; if (!o.isMesh || o.isInstancedMesh || o.isBatchedMesh || o.isSkinnedMesh || !g || /^park/.test(o.name) || o.userData.live || walls.has(o) || g.groups.length || (g.drawRange.count !== Infinity && !g.userData.short) || Object.keys(g.morphAttributes).length || g.isInstancedBufferGeometry) return;
      const P = g.attributes.position, A = Object.values(g.attributes), n = P ? (g.index ? g.index.count : P.count) / 3 : 0; if (n < BIG || !o.parent || !plain(P) || (g.index ? !g.index.array : !A.every(plain))) return; for (let p = o; p; p = p.parent) if (/^park/.test(p.name)) return;
      L.push({ o, near: g, far: null, n, size: o.matrixWorld.getMaxScaleOnAxis(), off: o.parent === this.scene ? 1 : 3 }); }); return true;
  }
  // (how big each one is, a couple of thousandths of a second's worth at a time, and then they're started on)
  sizes(cast) {
    const L = this.list, t = performance.now(); while (this.raw.length) { const r = this.raw.shift(), g = r.near; if (!g.boundingSphere) g.computeBoundingSphere(); if (!g.boundingBox) g.computeBoundingBox(); L.push(r); if (performance.now() - t > 1.5) return; } this.raw = null;
    for (const c of cast) { const q = c.rag && c.rag.qlod, g = q && q.base; if (g && g.index && g.index.array && plain(g.attributes.position)) this.rags.push({ rag: c.rag, near: g, far: null, n: g.index.count / 3, size: 1 }); }
    this.todo = [...L, ...this.rags].sort((a, b) => b.n - a.n); this.next();
  }
  next() {
    if (this.dead) return; const r = this.todo.shift(); if (!r) { this.stop(); return; } const g = r.near, had = this.same.get(g); if (had) { r.far = had; this.next(); return; }
    this.now = r; const T = g.userData.twin, cut = (a) => T ? a.array.slice(T[0] * a.itemSize, (T[0] + T[1]) * a.itemSize) : a.array.slice(), P = cut(g.attributes.position), I = g.index ? new Uint32Array(g.index.array) : null, X = I ? [] : Object.keys(g.attributes).filter(k => k !== 'position').map(k => cut(g.attributes[k])); this.worker.postMessage([++this.n, P, I, X, OUT / r.size], [P.buffer, ...(I ? [I.buffer] : X.map(a => a.buffer))]);
  }
  got([n, out]) {
    const r = this.now; if (this.dead || n !== this.n || !r) return; const g = r.near; this.now = null;
    if (out && out.length && out.length < r.n * 3 * 0.75) { const T = g.userData.twin; if (T) for (let i = 0; i < out.length; i++) out[i] += T[0];      // (twin.js: only its plain part was sent)
      const f = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) f.setAttribute(k, a); f.setIndex(new THREE.BufferAttribute(g.attributes.position.count > 65535 ? out : new Uint16Array(out), 1)); f.boundingBox = g.boundingBox; f.boundingSphere = g.boundingSphere; Object.assign(f.userData, g.userData, { shared: true, as: g.id }); r.far = f; this.same.set(g, f); this.made++; }
    setTimeout(() => this.next(), 30);
  }
  stop() { if (this.worker) { this.worker.terminate(); this.worker = null; } this.todo = []; this.now = null; }
  stats() { const L = this.list || [], A = [...L, ...this.rags], s = (a, f) => Math.round(a.reduce((t, r) => t + f(r), 0)); return { made: this.made, of: A.length, shown: this.shown, reach: +this.reach().toFixed(1), things: s(L, r => r.n), lighter: s(L, r => r.far ? r.far.index.count / 3 : r.n), people: s(this.rags, r => r.n), peopleLighter: s(this.rags, r => r.far ? r.far.index.count / 3 : r.n), working: !!this.worker }; }
  dispose() { this.dead = true; this.raw = null; this.stop(); for (const r of this.list || []) if (r.far && r.o.geometry === r.far) r.o.geometry = r.near; this.list = []; this.rags = []; }
}
