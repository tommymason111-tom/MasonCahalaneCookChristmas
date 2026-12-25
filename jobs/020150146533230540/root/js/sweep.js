// SWEPT TESTS against the level: nothing thrown ever passes through a wall. A fast throw moves further in one frame than a
// wall is thick, so instead of only checking where a thing ends up, the whole move from where it was to where it's going is
// tested against every box the level has (room.colliders: furniture, worktops, walls that have them; and the solid, tall
// room.blockers: walls, fences, cupboards, so a wall that only stops people still stops a thrown pudding). The first box the
// move touches (grown by the thing's radius) wins: where it hits, and which way that face points, to bounce off it.
// sweep(room, p0, p1, r, out, wallsOnly) -> true on a hit; out = { t, p (Vector3), n (Vector3) }.
import * as THREE from 'three';

const CELL = 1.5;
let stamp = 0;

function build(room) {
  const boxes = [], grid = new Map();
  const add = (x0, y0, z0, x1, y1, z1, wall = false) => {
    if (!(x1 > x0 && z1 > z0 && y1 > y0)) return;
    const b = { x0, y0, z0, x1, y1, z1, tall: y1 - y0 > 1.2, wall, s: 0 }; boxes.push(b);
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const k = i * 4096 + j; let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(b); }
  };
  for (const c of room.colliders || []) if (c && c.min && c.max) add(c.min.x, c.min.y, c.min.z, c.max.x, c.max.y, c.max.z);
  for (const b of room.blockers || []) if (b && !b.soft && !b.door && !b.car && (b.y1 ?? 0) >= 1.5) add(      // (not an open door's keep-clear space: the door itself is what's solid; nor a car's: its own shape is in the colliders)
   b.x0, (b.y0 ?? 0) - 0.5, b.z0, b.x1, b.y1, b.z1, true);
  return { boxes, grid, n: (room.colliders || []).length + (room.blockers || []).length, m: still(room) };
}

// how many of them are really in it (a cupboard opening adds a keep-clear space that isn't: no need to sort the whole house again for that)
function still(room) { let m = (room.colliders || []).length; for (const b of room.blockers || []) if (b && !b.door) m++; return m; }
export function sweep(room, p0, p1, r, out, wallsOnly = false, inside = null, not = null) {
  let S = room.__sweep; const n = (room.colliders || []).length + (room.blockers || []).length;
  if (S && S.n !== n && S.m === still(room)) S.n = n;
  if (!S || S.n !== n) S = room.__sweep = build(room);
  const dx = p1.x - p0.x, dy = p1.y - p0.y, dz = p1.z - p0.z;
  if (dx * dx + dy * dy + dz * dz < 1e-10) return false;
  const s = ++stamp;
  let best = 2, bAxis = -1, bSign = 0, bBox = null;
  const i0 = Math.floor((Math.min(p0.x, p1.x) - r) / CELL), i1 = Math.floor((Math.max(p0.x, p1.x) + r) / CELL);
  const j0 = Math.floor((Math.min(p0.z, p1.z) - r) / CELL), j1 = Math.floor((Math.max(p0.z, p1.z) + r) / CELL);
  if ((i1 - i0 + 1) * (j1 - j0 + 1) > 400) return false;      // (a teleport, not a throw)
  const P = [p0.x, p0.y, p0.z], D = [dx, dy, dz];
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const l = S.grid.get(i * 4096 + j); if (!l) continue;
    for (const b of l) {
      if (b.s === s) continue; b.s = s; if (b === not || (wallsOnly && !b.tall)) continue;
      if (inside && inside.x > b.x0 - 0.06 && inside.x < b.x1 + 0.06 && inside.y > b.y0 - 0.06 && inside.y < b.y1 + 0.06 && inside.z > b.z0 - 0.06 && inside.z < b.z1 + 0.06) continue;      // (the box the thing's in or on: a cupboard, a shelf, a table: its door decides, not its sides)
      const lo = [b.x0 - r, b.y0 - r, b.z0 - r], hi = [b.x1 + r, b.y1 + r, b.z1 + r];
      let tmin = 0, tmax = 1, axis = -1, sign = 0, miss = false;
      for (let a = 0; a < 3; a++) {
        if (Math.abs(D[a]) < 1e-9) { if (P[a] < lo[a] || P[a] > hi[a]) { miss = true; break; } continue; }
        let t1 = (lo[a] - P[a]) / D[a], t2 = (hi[a] - P[a]) / D[a], sg = -1;
        if (t1 > t2) { const tt = t1; t1 = t2; t2 = tt; sg = 1; }
        if (t1 > tmin) { tmin = t1; axis = a; sign = sg; }
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) { miss = true; break; }
      }
      if (miss || axis < 0) continue;      // (no touch, or it started inside: the push-out code deals with that)
      if (tmin < best) { best = tmin; bAxis = axis; bSign = sign; bBox = b; }
    }
  }
  if (bAxis < 0) return false;
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz), t = Math.max(0, best - 0.002 / len);
  out.t = t; out.b = bBox; (out.p || (out.p = new THREE.Vector3())).set(p0.x + dx * t, p0.y + dy * t, p0.z + dz * t);
  (out.n || (out.n = new THREE.Vector3())).set(0, 0, 0).setComponent(bAxis, bSign);
  return true;
}

// ON TOP OF A WALL. The boxes that stop you walking through a wall, a hedge or a wardrobe are only roughly the shape of it, and most of
// them stand well above it. A thing thrown up there used to sit on the box, spinning in mid-air, for good. So what it comes down on is
// what's drawn there (room.drawnOn: floortop.js): the top of the wardrobe, the shed roof. Nothing drawn: it isn't there to land on, and
// it slips off the nearest side and carries on down. -> { b: that box, y: the height of what's drawn (-Infinity: nothing) }
const EDGE = 0.8;
export function ontoTop(room, out, vel, r) {
  const b = out.b, p = out.p, s = room.drawnOn ? room.drawnOn(p.x, p.z, p.y, r + 0.45) : p.y - r; if (s == null) return { b, y: b.y1, guess: true }; if (s > -1e8) return { b, y: s };
  const w = p.x - b.x0, e = b.x1 - p.x, n = p.z - b.z0, u = b.z1 - p.z, m = Math.min(w, e, n, u); if (m < EDGE) { const v = 1.2; if (m === w) vel.x = Math.min(vel.x, -v); else if (m === e) vel.x = Math.max(vel.x, v); else if (m === n) vel.z = Math.min(vel.z, -v); else vel.z = Math.max(vel.z, v); }
  return { b, y: -Infinity };
}
// (still over it, or past its side?)
export const over = (t, p, r) => p.x > t.b.x0 - r && p.x < t.b.x1 + r && p.z > t.b.z0 - r && p.z < t.b.z1 + r;

// ...and against the floor, whatever height it is there (at(x, z)): from p0 to p1 with its lowest point h under its middle, tried
// every 10 cm of the way so a fast throw can't skip over any of it. -> 0: clear of it all the way; 1: it lands (out.p: up on top of
// the floor there); 2: it hits the side of a step up (out.p: where it was just before; out.n: the way that side faces). A thing whose
// middle was under the floor already (let go of with your hand down through it) isn't stopped by a side: it comes up on top
const RISE = 0.03;
export function sweepFloor(at, p0, p1, h, out) {
  const dx = p1.x - p0.x, dy = p1.y - p0.y, dz = p1.z - p0.z, n = Math.max(1, Math.min(12, Math.ceil(Math.sqrt(dx * dx + dy * dy + dz * dz) / 0.1))), P = out.p || (out.p = new THREE.Vector3()), W = out.n || (out.n = new THREE.Vector3());
  let x = p0.x, y = p0.y, z = p0.z, f0 = at(x, z); const was = y >= f0 - 0.005;
  for (let k = 1; k <= n; k++) { const t = k / n, X = p0.x + dx * t, Y = p0.y + dy * t, Z = p0.z + dz * t, f = at(X, Z);
    if (Y - h >= f) { x = X; y = Y; z = Z; f0 = f; continue; }
    if (was && f - f0 > RISE && y - h < f - RISE) { const bx = at(X, z) - f0 > RISE, bz = at(x, Z) - f0 > RISE; W.set(bx || !bz ? -Math.sign(dx) : 0, 0, bz || !bx ? -Math.sign(dz) : 0); if (W.lengthSq() < 0.5) W.set(0, 1, 0); W.normalize(); P.set(x, Math.max(Y, f0 + h), z); out.f = f0; return 2; }
    P.set(X, f + h, Z); out.f = f; W.set(0, 1, 0); return 1; }
  return 0;
}
