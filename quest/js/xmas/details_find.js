// LITTLE DETAILS: finding things in a level that doesn't name them (the coffee table, the front door, the kitchen sink and
// its tap, the fence tops, the windows, the neighbours' chimneys, the walls of a room), from the surface map and the level's
// own meshes. If a level later hands these over (room.anchors), they're used instead: see ANCHORS in the report.
import * as THREE from 'three';

const zoneC = (z) => ({ x: (z.x0 + z.x1) / 2, z: (z.z0 + z.z1) / 2 });
export const inZone = (z, x, zz, m = 0) => z && x > z.x0 + m && x < z.x1 - m && zz > z.z0 + m && zz < z.z1 - m;

// THE LEVEL'S ANCHORS, in one shape whichever house handed them over (Sandy Bay and Tewkes name a few differently)
export function anchorsOf(D) {
  if (D._anc !== undefined) return D._anc; const A = D.room.anchors; if (!A) return (D._anc = null);
  const seg = (v) => Array.isArray(v) ? v : v && v.a ? [v.a, v.b] : null, roof = A.roof || {};
  const ridges = (roof.ridges || A.ridges || []).map(seg).filter(Boolean);
  let gutters = (roof.gutters || []).map(seg).filter(Boolean);
  if (!gutters.length && A.eaves) gutters = A.eaves.map(e => { const o = e.out || { x: 0, z: 0 }; return [{ x: e.a.x + o.x * 0.05, y: e.a.y - 0.05, z: e.a.z + o.z * 0.05 }, { x: e.b.x + o.x * 0.05, y: e.b.y - 0.05, z: e.b.z + o.z * 0.05 }]; });
  const radiators = (A.radiators || []).map(r => ({ x: r.x, z: r.z, top: r.top ?? r.y1 ?? r.y, nx: r.nx ?? (r.n && r.n.x) ?? 0, nz: r.nz ?? (r.n && r.n.z) ?? 0, w: r.w || 0.8 }));
  const curtains = (Array.isArray(A.curtains) ? A.curtains : A.curtains ? [A.curtains] : []).map(c => c && (c.isObject3D ? c : c.mesh)).filter(Boolean);
  return (D._anc = { ...A, ridges, gutters, radiators, curtains, neighbours: A.neighbourSpots || A.neighbourGardens || [], hangs: (A.deck && (A.deck.hang || A.deck.hangs)) || [] });
}
// a loose prop by name (its world position now)
export function looseBy(room, re) { const out = []; for (const l of room.loose || []) if (re.test(l.name)) out.push(l); return out; }
export function worldPos(o, v = new THREE.Vector3()) { o.updateWorldMatrix(true, false); return v.setFromMatrixPosition(o.matrixWorld); }

// the connected patch of one height round (x, z): its cells' bounds { x0, x1, z0, z1, y, n }
export function patchAt(M, x, z, tol = 0.012, maxCells = 6000) {
  const i0 = M.idx(x, z); if (i0 < 0) return null; const y = M.top[i0], seen = new Set([i0]), st = [i0];
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, n = 0;
  while (st.length && n < maxCells) { const c = st.pop(); n++; const i = c % M.nx, j = (c / M.nx) | 0;
    x0 = Math.min(x0, i); x1 = Math.max(x1, i); z0 = Math.min(z0, j); z1 = Math.max(z1, j);
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= M.nx || b >= M.nz) continue; const k = b * M.nx + a; if (seen.has(k) || M.wall[k] || Math.abs(M.top[k] - y) > tol) continue; seen.add(k); st.push(k); } }
  const cs = M.cell; return { x0: M.x0 + x0 * cs, x1: M.x0 + (x1 + 1) * cs, z0: M.z0 + z0 * cs, z1: M.z0 + (z1 + 1) * cs, y, n, cx: M.x0 + (x0 + x1 + 1) / 2 * cs, cz: M.z0 + (z0 + z1 + 1) / 2 * cs };
}

// THE COFFEE TABLE: the low table in the lounge (what's on it says so: the mugs, the remotes, the Radio Times, the satsumas)
export function coffeeTable(D) {
  const { room, map: M } = D; if (room.anchors && room.anchors.coffeeTable) return room.anchors.coffeeTable;
  const lounge = room.zones && room.zones.lounge; if (!lounge) return null; const P = new THREE.Vector3();
  const hints = looseBy(room, /mug|remote|radio times|satsuma|phones|sweets|chocolates/i).map(l => worldPos(l.mesh, P.clone())).filter(p => inZone(lounge, p.x, p.z));
  const cands = [];
  for (const h of hints) for (let dx = -0.3; dx <= 0.3; dx += 0.1) for (let dz = -0.3; dz <= 0.3; dz += 0.1) { const i = M.idx(h.x + dx, h.z + dz); if (i < 0) continue; const ht = M.top[i] - M.floor[i]; if (ht > 0.28 && ht < 0.62 && !M.used[i]) cands.push([h.x + dx, h.z + dz]); }
  let best = null;
  for (const [x, z] of cands) { const p = patchAt(M, x, z); if (!p) continue; const w = p.x1 - p.x0, d = p.z1 - p.z0; if (w < 0.35 || d < 0.35 || w > 2 || d > 2) continue; if (!best || p.n > best.n) best = p; }
  return best;
}

// a table top: the patch under (x, z) at about this height
export function tableTop(D, x, z, y) { const M = D.map; for (let r = 0; r < 0.5; r += 0.05) for (let a = 0; a < 6.28; a += 0.5) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, i = M.idx(px, pz); if (i >= 0 && Math.abs(M.top[i] - y) < 0.05) return patchAt(M, px, pz, 0.01); } return null; }

// THE FRONT DOOR: the way in from where you start (room.start faces it): the opening in the wall straight ahead, its centre,
// the floor inside it (where the post lands) and which way is in
export function frontDoor(D) {
  const { room, map: M } = D; if (room.anchors && room.anchors.frontDoor) return room.anchors.frontDoor;
  const s = room.start; if (!s) return null;
  const dx = -Math.sin(s.yaw || 0), dz = -Math.cos(s.yaw || 0), px = dz, pz = -dx;      // straight ahead, and across
  const fy = (x, z) => (room.floorAt ? room.floorAt(x, z) : 0) || 0;
  // the wall ahead: rays at 1 m up from points across the start
  const hits = [];
  for (let o = -2.0; o <= 2.0001; o += 0.1) { const x = s.x + px * o, z = s.z + pz * o, h = M.wallRay(x, fy(x, z) + 1.0, z, dx, dz, 7); hits.push({ o, d: h ? h.d : 99 }); }
  const ds = hits.map(h => h.d).filter(d => d < 99).sort((a, b) => a - b); if (!ds.length) return null;
  const wallD = ds[Math.floor(ds.length * 0.25)];
  // the run of rays that go further than the wall (the doorway), nearest the middle
  let best = null, run = null;
  for (const h of hits) { if (h.d > wallD + 0.5) { run = run || { a: h.o, b: h.o }; run.b = h.o; } else if (run) { if (run.b - run.a > 0.45 && run.b - run.a < 1.6 && (!best || Math.abs((run.a + run.b) / 2) < Math.abs((best.a + best.b) / 2))) best = run; run = null; } }
  if (run && run.b - run.a > 0.45 && run.b - run.a < 1.6 && (!best || Math.abs((run.a + run.b) / 2) < Math.abs((best.a + best.b) / 2))) best = run;
  const o = best ? (best.a + best.b) / 2 : 0, w = best ? best.b - best.a + 0.1 : 0.9;
  const cx = s.x + px * o + dx * wallD, cz = s.z + pz * o + dz * wallD;
  return { x: cx, z: cz, w, nx: -dx, nz: -dz, inX: dx, inZ: dz, y: fy(cx + dx * 0.3, cz + dz * 0.3), yOut: fy(cx - dx * 0.4, cz - dz * 0.4), found: !!best };
}

// THE KITCHEN SINK AND TAP: kitchen sinks are under a window, the tap in the middle: the tall thin thing on the worktop under
// a kitchen window, nearest the window's middle; its swan neck reaches about 17 cm out into the room, over the bowl
export function sinkTap(D) {
  const { room, map: M } = D; if (room.anchors && room.anchors.sinkTap) return room.anchors.sinkTap;
  const kz = room.zones && room.zones.kitchen, kc = room.kitchen && room.kitchen.counter; if (!kz || !kc) return null;
  const top = kc.y, cs = M.cell; let best = null;
  const panes = (D.panes || []).filter(p => inZone(kz, p.c.x, p.c.z, -0.6));
  for (const p of panes) {
    for (let a = -0.7; a <= 0.7; a += cs) for (let d = 0.05; d <= 0.6; d += cs) {
      const x = p.c.x + p.u.x * a + p.n.x * d, z = p.c.z + p.u.z * a + p.n.z * d, k = M.idx(x, z); if (k < 0 || M.wall[k]) continue;
      const hh = M.top[k]; if (hh < top + 0.25 || hh > top + 0.6) continue;
      let narrow = 0; for (const [dx, dz] of [[0.1, 0], [-0.1, 0], [0, 0.1], [0, -0.1]]) { const q = M.idx(x + dx, z + dz); if (q >= 0 && M.top[q] < top + 0.1) narrow++; }
      if (narrow < 2) continue;
      const sc = Math.abs(a) + d * 0.3; if (!best || sc < best.sc) best = { sc, x, z, y: hh, p };
    }
  }
  if (!best) return null;
  const n = best.p.n, sx = best.x + n.x * 0.17, sz = best.z + n.z * 0.17, k = M.idx(sx, sz); if (k < 0) return null;
  const surf = top + 0.005, sy = best.y - 0.1;      // (the bowl's flush with the worktop in both kitchens; the drop forms under the neck's end)
  const spout = { x: sx, z: sz, y: sy, floorY: surf };
  return { cx: sx, cz: sz, x0: sx - 0.2, x1: sx + 0.2, z0: sz - 0.15, z1: sz + 0.15, y: surf, top, tap: { x: best.x, z: best.z, y: best.y }, spout, win: 0 };
}

// FENCE AND HEDGE TOPS (and garden walls): long, narrow raised runs outdoors, for birds and the cat to sit and walk on.
// Each run: { ax, az, bx, bz, y, w } (its two ends, its top's height and how wide it is)
// (both of these look over the whole plot: what they find is kept with the surface map: details.js)
export const ledges = (D, o = {}) => D.kept('ledges ' + JSON.stringify(o), () => findLedges(D, o)).map(r => ({ ...r }));
function findLedges(D, { minLen = 2.5, maxW = 0.75, lo = 0.7, hi = 2.1 } = {}) {
  const { map: M, room } = D, cs = M.cell, runs = [];
  const raised = (i) => { const h = M.top[i] - M.floor[i]; return h > lo && h < hi; };
  const outside = (x, z) => !(room.indoors && room.indoors(x, z));
  for (const axis of ['x', 'z']) {
    const nA = axis === 'x' ? M.nx : M.nz, nB = axis === 'x' ? M.nz : M.nx, at = (a, b) => axis === 'x' ? b * M.nx + a : a * M.nx + b;
    for (let b = 2; b < nB - 2; b++) { let start = -1, ys = [];
      for (let a = 0; a <= nA; a++) { let ok = false; const i = a < nA ? at(a, b) : -1;
        if (i >= 0 && raised(i)) { // narrow across: within maxW the cells drop away on both sides
          let w0 = 0, w1 = 0; while (w0 < 20 && b - w0 - 1 >= 0 && Math.abs(M.top[at(a, b - w0 - 1)] - M.top[i]) < 0.03) w0++; while (w1 < 20 && b + w1 + 1 < nB && Math.abs(M.top[at(a, b + w1 + 1)] - M.top[i]) < 0.03) w1++;
          const wid = (w0 + w1 + 1) * cs, lowA = b - w0 - 2 >= 0 ? M.top[i] - M.top[at(a, b - w0 - 2)] : 0, lowB = b + w1 + 2 < nB ? M.top[i] - M.top[at(a, b + w1 + 2)] : 0;
          ok = wid <= maxW && lowA > 0.4 && lowB > 0.4 && Math.abs(w0 - w1) <= 1;      // (b is the run's middle row)
          if (ok) { const x = axis === 'x' ? M.x0 + (a + 0.5) * cs : M.x0 + (b + 0.5) * cs, z = axis === 'x' ? M.z0 + (b + 0.5) * cs : M.z0 + (a + 0.5) * cs; ok = outside(x, z) && (!ys.length || Math.abs(M.top[i] - ys[ys.length - 1]) < 0.04); } }
        if (ok) { if (start < 0) start = a; ys.push(M.top[i]); }
        else if (start >= 0) { const len = (a - start) * cs; if (len >= minLen) { const y = ys[ys.length >> 1], A = start + 1, Bq = a - 2;
            const P = (aa) => axis === 'x' ? [M.x0 + (aa + 0.5) * cs, M.z0 + (b + 0.5) * cs] : [M.x0 + (b + 0.5) * cs, M.z0 + (aa + 0.5) * cs];
            const [ax, az] = P(A), [bx, bz] = P(Bq); runs.push({ ax, az, bx, bz, y, axis, len: Math.hypot(bx - ax, bz - az) }); }
          start = -1; ys = []; }
      } }
  }
  // (one run per fence: neighbouring parallel rows of the same top are the same fence)
  const out = [];
  for (const r of runs.sort((a, b) => b.len - a.len)) { if (out.some(o => o.axis === r.axis && Math.abs(r.axis === 'x' ? o.az - r.az : o.ax - r.ax) < maxW && Math.abs(o.y - r.y) < 0.06 && Math.max(0, Math.min(r.axis === 'x' ? o.bx : o.bz, r.axis === 'x' ? r.bx : r.bz) - Math.max(r.axis === 'x' ? o.ax : o.az, r.axis === 'x' ? r.ax : r.az)) > 0.3)) continue; out.push(r); }
  return out;
}

// THE WINDOWS: every pane of glass in an outside wall, as { c (centre), n (normal pointing indoors), u (along), w, h }
export function windowPanes(D) {
  const AW = D.room.anchors && D.room.anchors.windows;      // (the level's own list, when it has one: c the middle of the glass, n into the room)
  if (AW && AW.length) return AW.map(w => ({ c: new THREE.Vector3(w.c.x, w.c.y, w.c.z), n: new THREE.Vector3(w.n.x, 0, w.n.z).normalize(), u: new THREE.Vector3(w.u.x, 0, w.u.z).normalize(), w: w.w, h: w.h, frosted: w.frosted }));
  const { room, scene } = D, panes = [];
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), E1 = new THREE.Vector3(), E2 = new THREE.Vector3();
  scene.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.userData.details) return; const m = o.material; if (!m || Array.isArray(m)) return;
    const glassy = (m.transparent && m.opacity > 0.04 && m.opacity < 0.8 && !m.map && m.blending !== THREE.AdditiveBlending && !m.isShaderMaterial) || (m.map && m.map.userData && m.map.userData.view);
    if (!glassy) return;
    const g = o.geometry, pos = g.attributes.position; if (!pos) return; o.updateWorldMatrix(true, false);
    const idx = g.index, n = idx ? idx.count : pos.count, V = (k) => (idx ? idx.getX(k) : k);
    const tris = [];
    for (let t = 0; t < n; t += 3) { A.fromBufferAttribute(pos, V(t)).applyMatrix4(o.matrixWorld); B.fromBufferAttribute(pos, V(t + 1)).applyMatrix4(o.matrixWorld); C.fromBufferAttribute(pos, V(t + 2)).applyMatrix4(o.matrixWorld);
      E1.subVectors(B, A); E2.subVectors(C, A); N.crossVectors(E1, E2); const ar = N.length() / 2; if (ar < 0.02) continue; N.normalize(); if (Math.abs(N.y) > 0.12) continue;
      tris.push({ a: A.clone(), b: B.clone(), c: C.clone(), n: N.clone(), ar }); }
    // pair the triangles into rectangles (two that share an edge and lie in one plane)
    const used = new Set();
    for (let i = 0; i < tris.length; i++) { if (used.has(i)) continue; const T = tris[i];
      for (let j = i + 1; j < Math.min(tris.length, i + 6); j++) { if (used.has(j)) continue; const U = tris[j]; if (T.n.dot(U.n) < 0.995) continue;
        const pts = [T.a, T.b, T.c, U.a, U.b, U.c], uniq = []; for (const p of pts) if (!uniq.some(q => q.distanceToSquared(p) < 1e-6)) uniq.push(p); if (uniq.length !== 4) continue;
        used.add(i); used.add(j);
        const c = new THREE.Vector3(); for (const p of uniq) c.add(p); c.multiplyScalar(0.25);
        const nrm = T.n.clone(); const u = new THREE.Vector3(-nrm.z, 0, nrm.x).normalize();
        let w0 = Infinity, w1 = -Infinity, h0 = Infinity, h1 = -Infinity; for (const p of uniq) { const du = p.clone().sub(c).dot(u), dy = p.y - c.y; w0 = Math.min(w0, du); w1 = Math.max(w1, du); h0 = Math.min(h0, dy); h1 = Math.max(h1, dy); }
        const w = w1 - w0, h = h1 - h0; if (w < 0.2 || h < 0.25 || w > 3.6 || h > 2.7) break;
        c.addScaledVector(u, (w0 + w1) / 2); c.y += (h0 + h1) / 2;
        const inA = room.indoors(c.x + nrm.x * 0.3, c.z + nrm.z * 0.3), inB = room.indoors(c.x - nrm.x * 0.3, c.z - nrm.z * 0.3);
        if (inA === inB) break;
        if (!inA) nrm.negate();
        if (panes.some(p => p.c.distanceTo(c) < 0.06)) break;
        panes.push({ c, n: nrm, u: new THREE.Vector3(-nrm.z, 0, nrm.x), w, h });
        break; } }
  });
  return panes;
}

// THE SKYLINE: the highest thing in each 25 cm square over the whole street (roofs, chimneys), and the chimney stacks on it
export function skyline(D, R, cell = 0.25) {
  const { H, nx, nz, stacks } = D.kept('skyline ' + [R.x0, R.x1, R.z0, R.z1, cell].map(x => +x.toFixed(3)).join(), () => findSkyline(D, R, cell));
  const at = (x, z) => { const ii = Math.floor((x - R.x0) / cell), jj = Math.floor((z - R.z0) / cell); return ii < 0 || jj < 0 || ii >= nx || jj >= nz ? -1 : H[jj * nx + ii]; };
  return { at, stacks: stacks.map(s => ({ ...s })), cell };
}
function findSkyline(D, R, cell) {
  const { scene, room } = D; const nx = Math.ceil((R.x1 - R.x0) / cell), nz = Math.ceil((R.z1 - R.z0) / cell), H = new Float32Array(nx * nz).fill(-1);
  const A = new THREE.Vector3();
  scene.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.userData.details) return; const m = o.material; if (!m || Array.isArray(m) || m.isShaderMaterial || m.transparent) return;
    const g = o.geometry, pos = g.attributes.position; if (!pos) return; if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.radius > 120) return; o.updateWorldMatrix(true, false);
    for (let i = 0; i < pos.count; i++) { A.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); const ii = Math.floor((A.x - R.x0) / cell), jj = Math.floor((A.z - R.z0) / cell); if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue; const k = jj * nx + ii; if (A.y > H[k]) H[k] = A.y; } });
  // chimney stacks: a high point standing clear above everything round it (by the roof's own pitch and then some)
  const stacks = [];
  for (let j = 3; j < nz - 3; j++) for (let i = 3; i < nx - 3; i++) { const h = H[j * nx + i]; if (h < 4.2) continue;
    let ring = -1; for (let dj = -3; dj <= 3; dj++) for (let di = -3; di <= 3; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) < 3) continue; ring = Math.max(ring, H[(j + dj) * nx + i + di]); }
    let core = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (H[(j + dj) * nx + i + di] > h - 0.25) core++;
    if (h > ring + 0.45 && h < ring + 2.2 && ring > 2.4 && core >= 1 && core <= 6) { /* (on a roof: a lamp post has the ground all round it) */ const x = R.x0 + (i + 0.5) * cell, z = R.z0 + (j + 0.5) * cell; if (!stacks.some(s => Math.hypot(s.x - x, s.z - z) < 1.2)) stacks.push({ x, z, y: h }); } }
  return { H, nx, nz, stacks };
}

// the walls round a point in a room at height y: [{ x, z, nx, nz, d }] in the four directions
export function wallsAround(D, x, y, z, maxD = 5) { const out = []; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const h = D.map.wallRay(x, y, z, dx, dz, maxD); if (h) out.push(h); } return out; }
// is a stretch of wall (a hit, half its width, from y0 to y1) clear of the notices hung on the walls (flat on it, so the map doesn't know them), and is it a wall: not a door or a
// cupboard's front, that'd swing away and leave what's hung on it in mid-air?
export function clearOfSigns(D, h, half, y0, y1) {
  const S = D.room.scale || 1, near = (x, z, along) => Math.abs((x - h.x) * h.nx + (z - h.z) * h.nz) < 0.12 && Math.abs((x - h.x) * -h.nz + (z - h.z) * h.nx) < half + along;
  for (const n of D.room.notices || []) if (n.y + n.h / 2 > y0 && n.y - n.h / 2 < y1 && near(n.x * S, n.z * S, n.w / 2)) return false;
  if (!D.swing) D.swing = (D.room.doors || []).filter(d => d.group).map(d => { d.group.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(d.group).expandByScalar(0.03); });
  const p = new THREE.Vector3(h.x, (y0 + y1) / 2, h.z); return !D.swing.some(b => b.containsPoint(p));
}
export { zoneC };
