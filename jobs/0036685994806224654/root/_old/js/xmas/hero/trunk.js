// JIMMY'S COSTUME TRUNK: the other way into his powers (the first is his left wrist: card.js, or the button on a screen: screen.js). It's stood against a bare bit of wall indoors, in nobody's way; go up to it and the lid lifts and
// the suits come up on a rail. Touch one (tap it on a phone, click it on a computer) and it's on. What it looks like is suit.js's (trunk(H)); where it goes, and working it, is here.
//   where: found from the house itself, the same place every time: flat wall behind it from the floor to the top of the rail, clear floor in front, not by a door, a seat or anything anybody uses, and everybody can still walk everywhere they could before. No such place: no trunk
import * as THREE from 'three';
import { offered, ORDER } from './hero.js'; import { picture } from '../../pace.js';
const V = () => new THREE.Vector3(), _a = V(), _b = V(), _o = { d: 0, nx: 0, ny: 0, nz: 0 }, W = 0.92, D = 0.54, TOP = 1.45, clamp = THREE.MathUtils.clamp;
// what the way it faces is called in the grid: from the wall, out into the room
// (where it was found, in each house: stood where, and which of these ways. Empty one of them to have it looked for again)
const SPOTS = { sandybay: [-2.85, 2.25, 2], tewkes: [0.85, -8.95, 1] };
const WAYS = [[0, 1, 0], [1, 0, Math.PI / 2], [0, -1, Math.PI], [-1, 0, -Math.PI / 2]];

export class Trunk {
  constructor(H) { this.H = H; this.at = null; this.T = null; this.k = 0; this.dead = false; this.was = null; this.told = false; this.ray = new THREE.Raycaster(); this.go = this.put().catch(e => console.warn('hero trunk', e)); }
  async put() {
    const H = this.H, so = H.g.solid; for (let i = 0; i < 4000 && !(so && so.done); i++) { await new Promise(r => setTimeout(r, 250)); if (this.dead || H.dead) return; } const at = await this.find(); if (!at || this.dead) return; const S = await import('./suit.js'); if (this.dead || !S.trunk) return; const T = await S.trunk(H); if (this.dead || !T) return; await H.ready(T.obj); if (this.dead) { this.scrap(T); return; }
    T.obj.position.set(at.x, at.y, at.z); T.obj.rotation.y = at.yaw; T.obj.name = 'hero: the trunk'; T.open(0); T.suits.forEach((s, i) => { s.visible = offered().includes(ORDER[i]); }); H.g.scene.add(T.obj); T.obj.updateMatrixWorld(true); this.T = T; this.at = at; this.block();
    this.tap = (e) => this.tapped(e); H.o.renderer.domElement.addEventListener('pointerup', this.tap); this.dn = (e) => { this.px = e.clientX; this.py = e.clientY; }; H.o.renderer.domElement.addEventListener('pointerdown', this.dn); }

  // ---------------------------------------------------------------- where
  async find() {
    const R = this.H.g.room, N = R.nav, so = this.H.g.solid; if (!N || !so) return null; const keep = [], add = (o, r) => { if (o && Number.isFinite(o.x) && Number.isFinite(o.z)) keep.push([o.x, o.z, r]); }; for (const l of [R.seats, R.activities, R.quiz && R.quiz.seats, R.dinner && R.dinner.seats]) for (const o of l || []) add(o.at || o.pos || o, 0.95); add(R.start, 1.3); add(R.tree, 1.3); if (R.quiz) add(R.quiz.host, 1); for (const d of R.doors || []) add(d.at || d.pos || d, 1.3);
    let t = performance.now(); const could = [], box = (x, z, yaw) => this.box(x, z, yaw), hit = (x, y, z, dx, dz, far) => { _a.set(x, y, z); _b.set(x + dx, y, z + dz); return so.hits(_a, _b, far, _o) ? _o : null; };
    // (one spot: stood there, is it any good behind you, whichever way you're facing? only: just that way)
    // (it can stop between one height up the wall and the next: all of it at once was half a picture's work)
    const look = function* (k, only = -1) { const c = N.center(k), x = c.x, z = c.y; if (!(R.indoors && R.indoors(x, z))) return;
      const f = R.floorAt(x, z) || 0; for (let i = 0; i < 4; i++) { if (only >= 0 && i !== only) continue; const [ox, oz, yaw] = WAYS[i];
        // (ox, oz): out from the wall. The wall itself is behind: flat, from the skirting to over the rail, the whole width of the trunk
        const sx = oz, sz = -ox; let d = 0, ok = true; for (const y of [0.2, 0.45, 0.9, 1.35]) { yield; for (const s of [0, -0.46, 0.46]) { const q = hit(x + sx * s, f + y, z + sz * s, -ox, -oz, 0.75); if (!q || q.nx * ox + q.nz * oz < 0.97) { ok = false; break; } if (!d) d = q.d; else if (Math.abs(q.d - d) > 0.035) { ok = false; break; } } if (!ok) break; } if (!ok) continue;
        const cx = x - ox * (d - D / 2 - 0.05), cz = z - oz * (d - D / 2 - 0.05); if (d < 0.25) continue;
        // (nothing stood where it's going, and room to stand in front of it)
        yield; let n = 0; for (const s of [-0.4, 0, 0.4]) { const q = hit(cx + sx * s + ox * 0.95, f + 0.25, cz + sz * s + oz * 0.95, -ox, -oz, 0.9); if (q && q.d < 0.95 + D / 2 - 0.03) n = 9; } for (const o of [0.55, 0.85, 1.15]) for (const s of [-0.3, 0, 0.3]) if (!N.fits(cx + ox * o + sx * s, cz + oz * o + sz * s)) n++; if (n > 1) continue;
        if (keep.some(([a, b, r]) => Math.hypot(a - cx, b - cz) < r)) continue; const b = box(cx, cz, yaw); if ((R.blockers || []).some(q => (q.y1 === undefined || q.y1 > f + 0.1) && q.x0 < b.x1 - 0.02 && q.x1 > b.x0 + 0.02 && q.z0 < b.z1 - 0.02 && q.z1 > b.z0 + 0.02)) continue;
        // (a bedroom's best, then wherever's furthest from the way in, and from the tree)
        const Z = R.zones || {}, inZ = (q) => q && cx > q.x0 && cx < q.x1 && cz > q.z0 && cz < q.z1, bed = Object.keys(Z).some(q => /bed/i.test(q) && inZ(Z[q])), wet = Object.keys(Z).some(q => /bath|suite|kitchen|dining/i.test(q) && inZ(Z[q])), sc = (bed ? 6 : 0) - (wet ? 8 : 0) + Math.min(5, Math.hypot(cx - R.start.x, cz - R.start.z) * 0.5) - n; could.push({ x: cx, y: f, z: cz, yaw, sc, from: [+x.toFixed(3), +z.toFixed(3), i] }); } };
    // (it always comes out the same, and going over every bit of the house took a minute of everybody's spare time: so where it was found is written down, SPOTS, and only that's looked at. Not as good as it was? All of it's gone over again)
    const K = SPOTS[R.placeId], k0 = K ? N.idx(K[0], K[1]) : -1; if (k0 >= 0 && N.free[k0]) { for (const _ of look(k0, K[2])) { await picture(); if (this.dead) return null; } await picture(); const c = could.pop(); if (c && await this.clear(c.x, c.z, c.yaw)) return c; if (this.dead) return null; could.length = 0; }
    for (let k = 0; k < N.free.length; k++) { if (N.free[k]) for (const _ of look(k)) if (performance.now() - t > 2) { await picture(); if (this.dead) return null; t = performance.now(); } }
    // (the best of them that's in nobody's way. Every one that was better than the last used to be tried as it was found, all over the park and all in one go)
    could.sort((a, b) => b.sc - a.sc); for (const c of could) { if (await this.clear(c.x, c.z, c.yaw)) return c; if (this.dead) return null; } return null; }
  box(x, z, yaw) { const c = Math.abs(Math.cos(yaw)), s = Math.abs(Math.sin(yaw)), w = (W * c + D * s) / 2, d = (D * c + W * s) / 2; return { x0: x - w, x1: x + w, z0: z - d, z1: z + d }; }
  // (with it there, can everybody still get everywhere they could?)
  shut(b) { const N = this.H.g.room.nav, L = []; for (let X = b.x0 - 0.24; X <= b.x1 + 0.24; X += 0.1) for (let Z = b.z0 - 0.24; Z <= b.z1 + 0.24; Z += 0.1) { const k = N.idx(X, Z); if (k >= 0 && N.free[k] && !L.includes(k)) L.push(k); } return L; }
  // (a bit of a picture at a time: it's everywhere there is, twice over)
  async flood(L) { const N = this.H.g.room.nav, F = N.free, R = this.H.g.room, s = N.nearestFree(R.start.x, R.start.z); if (s < 0) return -1; const seen = new Uint8Array(F.length), q = new Int32Array(F.length), D = [1, -1, N.nx, -N.nx]; let n = 1, t = performance.now(); for (const k of L) seen[k] = 1; if (seen[s]) return -1; seen[s] = 1; q[0] = s;
    for (let h = 0; h < n; h++) { if (!(h & 1023) && performance.now() - t > 1.5) { await picture(); if (this.dead) return -1; t = performance.now(); } for (let i = 0; i < 4; i++) { const m = q[h] + D[i]; if (m >= 0 && m < seen.length && F[m] && !seen[m]) { seen[m] = 1; q[n++] = m; } } } return n; }
  async clear(x, z, yaw) { const L = this.shut(this.box(x, z, yaw)); if (this.all === undefined) this.all = await this.flood([]); const n = await this.flood(L); return n >= 0 && n >= this.all - L.length; }
  block() { const R = this.H.g.room, b = this.box(this.at.x, this.at.z, this.at.yaw); this.cells = this.shut(b); for (const k of this.cells) R.nav.free[k] = 0; if (R.blockers) R.blockers.push(this.b = { ...b, y1: this.at.y + 0.55 }); }

  // ---------------------------------------------------------------- working it
  update(dt) {
    const T = this.T, H = this.H; if (!T) return; const p = H.g.player.head, d = Math.hypot(p.x - this.at.x, p.z - this.at.z), near = !H.calm && !H.body.own && d < (this.k > 0.02 ? 1.9 : 1.5) && Math.abs(p.y - this.at.y - 1.6) < 1, to = near ? 1 : 0, was = this.k; if (this.k !== to) { this.k = clamp(this.k + (to ? dt / 0.9 : -dt / 0.7), 0, 1); T.open(this.k * this.k * (3 - 2 * this.k)); T.obj.updateMatrixWorld(true); if (!was) this.creak(); }
    if (H.on !== this.was) { this.was = H.on; T.suits.forEach((s, i) => { s.visible = offered().includes(ORDER[i]) && ORDER[i] !== H.on; }); }
    if (H.xr && this.k > 0.9 && !H.next) for (const s of ['left', 'right']) { const h = H.g.player.handByHandedness(s); if (!h || !h.tracked || h.held) continue; for (let i = 0; i < T.suits.length; i++) if (T.suits[i].visible && this.touches(T.suits[i], h.palm)) { if (h.pulse) h.pulse(0.6, 60); H.pick(ORDER[i]); return; } } }
  touches(s, p) { if (!s.userData.box) { const q = s.userData.box = new THREE.Box3().setFromObject(s); q.min.sub(s.getWorldPosition(_a)); q.max.sub(_a); } s.getWorldPosition(_a); _b.subVectors(p, _a); const b = s.userData.box; return _b.x > b.min.x - 0.03 && _b.x < b.max.x + 0.03 && _b.y > b.min.y && _b.y < b.max.y + 0.03 && _b.z > b.min.z - 0.04 && _b.z < b.max.z + 0.04; }
  creak() { import('../../audio.js').then(m => m.sfx('unlock', this.at, 0.6)).catch(() => {}); }
  tapped(e) { const H = this.H; if (!this.T || H.xr || H.next || this.k < 0.6 || Math.hypot(e.clientX - this.px, e.clientY - this.py) > 10) return; const r = H.o.renderer.domElement.getBoundingClientRect(); this.ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, H.o.camera); this.ray.far = 4; let best = null, i0 = -1; this.T.suits.forEach((s, i) => { if (!s.visible) return; const q = this.ray.intersectObject(s, true)[0]; if (q && (!best || q.distance < best.distance)) { best = q; i0 = i; } }); if (i0 >= 0) H.pick(ORDER[i0]); }
  scrap(T) { T.obj.removeFromParent(); const M = new Set(), G = new Set(); T.obj.traverse(m => { if (m.geometry) G.add(m.geometry); for (const x of [].concat(m.material || [])) M.add(x); }); for (const g of G) g.dispose(); for (const m of M) { for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) m[k].dispose(); m.dispose(); } }
  dispose() { this.dead = true; const R = this.H.g.room; if (this.b && R.blockers) { const i = R.blockers.indexOf(this.b); if (i >= 0) R.blockers.splice(i, 1); } if (this.cells && R.nav) for (const k of this.cells) R.nav.free[k] = 1; if (this.tap) { this.H.o.renderer.domElement.removeEventListener('pointerup', this.tap); this.H.o.renderer.domElement.removeEventListener('pointerdown', this.dn); } if (this.T) { if (this.T.dispose) this.T.dispose(); this.scrap(this.T); this.T = null; } }
}
