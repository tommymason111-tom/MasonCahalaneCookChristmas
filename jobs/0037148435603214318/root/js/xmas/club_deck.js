// CHRISTMAS IN THE CLUBHOUSE: the big tree in the window by the doors, garlands along the beam, the bar and over the windows, foil and paper chains across the ceiling, baubles and paper balls at all heights over the
// tables, the banner, the buffet, the raffle and its hamper, Father Christmas's chair, the jumper contest, the nativity on its shelf, wreaths, cards, stockings, candles, tinsel, snow spray, mistletoe.
// Made and placed by tools/decor/club.py, in the building's own metres; drawn by decor_look.js in six goes at most. extras/decor.js puts it up as soon as the room itself is there, so it's never seen going up.
// (the floor it stands on is in the file, solids: [x, z, wide, deep, ry, how high]. They're kept with levels/clubin.js's own solid things, so nobody walks through them; Father Christmas's chair can be sat in)
//   MISTLETOE          where it hangs: [x, z], over the way in and over the way through to the pool table
import * as THREE from 'three';
import { CLUB } from '../levels/clubspec.js';
import { step } from '../pace.js';
import { early } from '../early.js';
import * as K from './decor_look.js';

export const MISTLETOE = [[13.25, 1.8], [7.6, 5.85]]; const WAYS = 12, NEAR = 3.3, FAR = 4.3, SMALL = 15, SEAT = { x: 12.60, z: 6.55, yaw: -Math.PI / 2, h: 0.50 };
export class ClubDeck {
  constructor(club) { this.club = club; this.gen = club.gen; this.dead = false; this.mine = []; this.on = []; this.uGlow = { value: 1 }; this.eye = new THREE.Vector3(); }
  get wanted() { return !this.dead && this.club.state === 'here' && this.club.gen === this.gen; }
  async load() {
    const club = this.club, ok = () => this.wanted, room = club.pieces.map(p => p.near || p.far).find(m => m && m.material && m.material.uniforms && m.material.uniforms.uLit); if (!room) throw new Error('no room to put it in'); const R = room.material.uniforms, F = await K.open('clubdeck.tex'); if (!ok()) return false; await step();
    // (the light, the lights being off, and what a shiny thing sees in there are the room's own, out of its own shader)
    const SEE = /const vec3 LO[\s\S]*?return c \* c \* [\d.]+; }/.exec(room.material.fragmentShader)[0]; this.held = true;
    this.mat = await K.paint({ light: 'vec3 l = aL.rgb * aL.rgb * uTop.x; l = mix( l * vec3( 0.5, 0.57, 0.68 ) / ( 1.0 + 0.7 * max( l.r, l.g ) ), l, uLit );', defs: '', seen: `uniform mediump sampler2DArray tRound; uniform float uLit, uShow;\n${SEE}\nvec3 seen( vec3 p, vec3 r, float soft ) { return room( p, r, soft, p.x < 6.7 && p.z < 3.0 ? 1.0 : p.x < 8.0 && p.z > 7.0 ? 2.0 : 0.0 ) * mix( 0.4, 1.0, uLit ); }`,
      end: 'c *= uShow; c = mix( c, 0.62 + 0.38 * ( 1.0 - exp( - ( c - 0.62 ) / 0.38 ) ), step( 0.62, c ) );', uniforms: { uLit: R.uLit, uShow: R.uShow, tRound: R.tRound, uGlow: this.uGlow } }); this.mat.vertexShader = 'uniform float uLit;\n' + this.mat.vertexShader; if (!ok()) return false;
    const U = this.mat.uniforms, j = F.j, box = new THREE.Box3(), root = new THREE.Group(); U.uTop.value.set(j.hdr, j.glow); U.uFoot.value.set(...j.tree.foot); U.uCore.value.set(...j.core);
    for (const r of j.parts) { const g = await K.shape(F, r); if (!ok()) { g.dispose(); return false; } const m = K.still(new THREE.Mesh(g, this.mat), 'clubhouse: Christmas, ' + r.name); if (r.name === 'tree') { this.tree = m; await this.order(g, j.tree); if (!ok()) { g.dispose(); return false; } } else this.on.push({ m, all: r.ni, big: r.big, box: g.boundingBox }); box.union(g.boundingBox); this.mine.push(m); root.add(m); }
    await step(); for (const [m, n] of [[K.marks(F, this.uGlow, box), 'shadows and snow spray'], [K.lights(F, this.uGlow, box), 'fairy lights']]) if (m) { K.still(m, 'clubhouse: Christmas, ' + n); this.mine.push(m); root.add(m); }
    await early(root, [], ok); if (!ok()) return false;
    for (const m of [...root.children]) { club.group.add(m); m.updateMatrixWorld(true); } this.put(j.solids); return true; }
  // what's solid, and somewhere to sit
  put(L) { const c = this.club; this.solid = L.map(([x, z, w, d, ry, y1, y0]) => ({ x, z, hw: w / 2, hd: d / 2, c: Math.cos(ry), s: Math.sin(ry), ry, r: Math.hypot(w, d) / 2, y1, y0, decor: true })); c.things.push(...this.solid); c.grid = null; const S = c.seats(); if (S.length) { const C = Math.cos(CLUB.ry), N = Math.sin(CLUB.ry), { x, z, yaw, h } = SEAT; this.seat = { front: 0.30, rung: null, x: CLUB.x + x * C + z * N, z: CLUB.z - x * N + z * C, yaw: yaw + CLUB.ry, h, id: 'club-santa', fixed: true }; S.push(this.seat); this.seats = S; } }
  // the tree, nearest sprigs first from each of twelve ways round it, then the same again for from across the room, with fewer (firs.js does the houses' the same)
  async order(g, t) { const I = g.index.array, L = t.pieces, all = [], R = this.ranges = [], D = L.map(([, , a, , c]) => Math.max(0.09, Math.hypot(a, c))); for (const far of [0, 1]) for (let w = 0; w < WAYS; w++) { const a = w / WAYS * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), Q = []; L.forEach((p, i) => { const d = p[2] * c + p[4] * s; if ((far && p[5] & 1) || (!(p[5] & 2) && d < -0.34 * D[i])) return; Q.push([d, p]); }); Q.sort((m, k) => k[0] - m[0]); const from = all.length; for (const [, [f, n]] of Q) for (let i = f; i < f + n; i++) all.push(I[i]); R.push([from, all.length - from]); await step(); }
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(all), 1)); g.setDrawRange(...R[0]); this.foot = t.foot; }
  update(dt, head) { const [a, b] = this.club.local(head.x, head.z); if (this.tree) { const x = a - this.foot[0], z = b - this.foot[2], d = Math.hypot(x, z, head.y - 1.1), k = Math.min(1, Math.max(0, (d - NEAR) / (FAR - NEAR))), w = (Math.round(Math.atan2(z, x) / (Math.PI * 2) * WAYS) + WAYS) % WAYS, r = this.ranges[k >= 1 ? w + WAYS : w]; this.mat.uniforms.uFar.value = k * k * (3 - 2 * k); this.tree.geometry.setDrawRange(r[0], r[1]); }
    for (const q of this.on) { const B = q.box, d = Math.hypot(Math.max(0, B.min.x - a, a - B.max.x), Math.max(0, B.min.z - b, b - B.max.z)), n = d > SMALL ? q.big : q.all; if (q.n !== n) { q.n = n; q.m.geometry.setDrawRange(0, n); } } }
  dispose() { this.dead = true; const c = this.club; if (this.solid) { for (const q of this.solid) { const i = c.things.indexOf(q); if (i >= 0) c.things.splice(i, 1); } c.grid = null; this.solid = null; } if (this.seat) { const i = this.seats.indexOf(this.seat); if (i >= 0) this.seats.splice(i, 1); this.seat = null; }
    const S = new Set(); for (const m of this.mine) { m.removeFromParent(); m.geometry.dispose(); S.add(m.material); } if (this.mat) S.add(this.mat); for (const m of S) m.dispose(); this.mine.length = this.on.length = 0; this.tree = null; if (this.held) { this.held = false; K.letGo(); } }
}
