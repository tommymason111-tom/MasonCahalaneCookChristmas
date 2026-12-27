// Bungalow roofs and the neighbours' bungalows for Tewkes Road (Canvey Island: a road of 1960s/70s brick bungalows and
// chalet bungalows). A hipped roof is four tiled planes (two trapezoids, two hip triangles) with ridge and hip tiles,
// white uPVC fascias and soffits, black gutters; a chalet bungalow has a gable roof with a flat-roofed dormer front and back.
import * as THREE from 'three';
import { stick, BULBS } from './tewkes_props.js';
import { has, stand } from './stand.js';

const TAN = (p) => Math.tan(p);
// one roof plane (a triangle fan of 3 or 4 points) with UVs in metres: u along the eave (dir ux, uz), v up the slope
function plane(pts, ux, uz, y0, sinP, tile) {
  const tris = pts.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2], pos = [], uv = [], nrm = [];
  const a = new THREE.Vector3(...pts[0]), b = new THREE.Vector3(...pts[1]), c = new THREE.Vector3(...pts[2]), n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
  let order = tris; if (n.y < 0) { n.negate(); order = pts.length === 4 ? [0, 2, 1, 0, 3, 2] : [0, 2, 1]; }
  for (const i of order) { const [x, y, z] = pts[i]; pos.push(x, y, z); nrm.push(n.x, n.y, n.z); uv.push((x * ux + z * uz) / tile, (y - y0) / sinP / tile); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
}

// a hipped roof over the rectangle x0..x1, z0..z1 (the eaves: the walls plus the overhang ov), eaves at y, pitch p (rad).
// ends: which ends are hipped ('hip') or left running on into another roof ('open'): { x0, x1, z0, z1 } (only the two
// across the ridge matter). edges: which eaves get a fascia + gutter + soffit (an 'open' end's slopes run into the main
// roof). Returns { top, ridge: [a, b], height(x, z) }.
export function hipRoof(Q, k, mat, { x0, x1, z0, z1, y, p = 0.6, ov = 0.35, ends = {}, edges = { x0: true, x1: true, z0: true, z1: true }, tile = 2.6, ridgeCol = 0x6a3a2a, fascia = 0xf4f2ec, skip = {}, axis = null, gutter = 2 }) {
  const alongX = axis ? axis === 'x' : x1 - x0 >= z1 - z0, hw = (alongX ? z1 - z0 : x1 - x0) / 2, rise = hw * TAN(p), top = y + rise, sinP = Math.sin(p);
  const E = (e) => (ends[e] || 'hip') === 'hip';
  if (alongX) {
    const zm = (z0 + z1) / 2, xa = E('x0') ? x0 + hw : x0, xb = E('x1') ? x1 - hw : x1;
    Q.geo(mat, plane([[x0, y, z1], [x1, y, z1], [xb, top, zm], [xa, top, zm]], 1, 0, y, sinP, tile));
    Q.geo(mat, plane([[x1, y, z0], [x0, y, z0], [xa, top, zm], [xb, top, zm]], 1, 0, y, sinP, tile));
    if (E('x0')) Q.geo(mat, plane([[x0, y, z0], [x0, y, z1], [xa, top, zm]], 0, 1, y, sinP, tile));
    if (E('x1')) Q.geo(mat, plane([[x1, y, z1], [x1, y, z0], [xb, top, zm]], 0, 1, y, sinP, tile));
    if (xb > xa) k.box(xb - xa + 0.1, 0.1, 0.2, (xa + xb) / 2, top + 0.03, zm, ridgeCol);
    for (const [ex, ok, sx] of [[x0, E('x0'), xa], [x1, E('x1'), xb]]) if (ok) for (const ez of [z0, z1]) stick(k, new THREE.Vector3(ex, y + 0.03, ez), new THREE.Vector3(sx, top + 0.04, zm), 0.07, 0.07, ridgeCol, 6);
  } else {
    const xm = (x0 + x1) / 2, za = E('z0') ? z0 + hw : z0, zb = E('z1') ? z1 - hw : z1;
    Q.geo(mat, plane([[x1, y, z0], [x1, y, z1], [xm, top, zb], [xm, top, za]], 0, 1, y, sinP, tile));
    Q.geo(mat, plane([[x0, y, z1], [x0, y, z0], [xm, top, za], [xm, top, zb]], 0, 1, y, sinP, tile));
    if (E('z0')) Q.geo(mat, plane([[x0, y, z0], [x1, y, z0], [xm, top, za]], 1, 0, y, sinP, tile));
    if (E('z1')) Q.geo(mat, plane([[x1, y, z1], [x0, y, z1], [xm, top, zb]], 1, 0, y, sinP, tile));
    if (zb > za) k.box(0.2, 0.1, zb - za + 0.1, xm, top + 0.03, (za + zb) / 2, ridgeCol);
    for (const [ez, ok, sz] of [[z0, E('z0'), za], [z1, E('z1'), zb]]) if (ok) for (const ex of [x0, x1]) stick(k, new THREE.Vector3(ex, y + 0.03, ez), new THREE.Vector3(xm, top + 0.04, sz), 0.07, 0.07, ridgeCol, 6);
  }
  // fascias (a white board just under the tiles' edge), black half-round gutters, white soffits back to the wall
  const FH = 0.2, fy = y - FH / 2 + 0.02;
  // (the gutter's modelled, in lengths of about `gutter` metres, each with its joint and brackets: tools/things/more_out.py)
  const GM = has('out-gutter'), S = k.sc || 1.1, pipe = (ax, c, a0, a1, out) => { const L = a1 - a0 + 0.06, n = Math.max(1, Math.round(L * S / gutter)), o = c + out * 0.072; for (let i = 0; i < n; i++) { const a = a0 - 0.03 + L * (i + 0.5) / n, how = { out: true, k: [L * S / n / 2, 1, 1] }; ax === 'x' ? stand(k, 'out-gutter', a, y - 0.055, o, out > 0 ? 0 : Math.PI, how) : stand(k, 'out-gutter', o, y - 0.055, a, out * Math.PI / 2, how); } };
  const run = (axis, c, a0, a1, out) => { const len = a1 - a0, m = (a0 + a1) / 2; if (GM) pipe(axis, c, a0, a1, out);
    if (axis === 'x') { k.box(len + 0.04, FH, 0.03, m, fy, c, fascia); if (!GM) k.box(len + 0.06, 0.09, 0.11, m, y - 0.1, c + out * 0.07, 0x1e1e1e); k.box(len, 0.02, ov, m, y - FH + 0.03, c - out * ov / 2, fascia); }
    else { k.box(0.03, FH, len + 0.04, c, fy, m, fascia); if (!GM) k.box(0.11, 0.09, len + 0.06, c + out * 0.07, y - 0.1, m, 0x1e1e1e); k.box(ov, 0.02, len, c - out * ov / 2, y - FH + 0.03, m, fascia); } };
  if (edges.z1) run('x', z1, skip.z1 ? skip.z1[0] : x0, skip.z1 ? skip.z1[1] : x1, 1); if (edges.z0) run('x', z0, skip.z0 ? skip.z0[0] : x0, skip.z0 ? skip.z0[1] : x1, -1);
  if (edges.x1) run('z', x1, skip.x1 ? skip.x1[0] : z0, skip.x1 ? skip.x1[1] : z1, 1); if (edges.x0) run('z', x0, skip.x0 ? skip.x0[0] : z0, skip.x0 ? skip.x0[1] : z1, -1);
  // how high the roof is over a point (the lowest of the slopes over it)
  const height = (x, z) => { let d = Math.min(z - z0, z1 - z); if (alongX) { if (E('x0')) d = Math.min(d, x - x0); if (E('x1')) d = Math.min(d, x1 - x); } else { d = Math.min(x - x0, x1 - x); if (E('z0')) d = Math.min(d, z - z0); if (E('z1')) d = Math.min(d, z1 - z); } return y + Math.max(0, d) * TAN(p); };
  return { top, rise, height };
}

// a gable roof (ridge along x) for a chalet bungalow: slopes to the front and back eaves, brick gable triangles on the
// side walls (wx0, wx1), white bargeboards; dormers on each slope (dormer: [xa, xb] or null)
export function gableRoof(Q, k, mat, brickMat, { wx0, wx1, z0, z1, y, p = 0.75, ov = 0.3, tile = 2.6, ridgeCol = 0x5a3428, fascia = 0xf4f2ec, dormers = [], winMat = null, laceMat = null }) {
  const x0 = wx0 - 0.25, x1 = wx1 + 0.25, zm = (z0 + z1) / 2, hw = (z1 - z0) / 2, rise = hw * TAN(p), top = y + rise, sinP = Math.sin(p);
  Q.geo(mat, plane([[x0, y, z1], [x1, y, z1], [x1, top, zm], [x0, top, zm]], 1, 0, y, sinP, tile));
  Q.geo(mat, plane([[x1, y, z0], [x0, y, z0], [x0, top, zm], [x1, top, zm]], 1, 0, y, sinP, tile));
  k.box(x1 - x0 + 0.06, 0.1, 0.2, (x0 + x1) / 2, top + 0.03, zm, ridgeCol);
  // the gable triangles (from the wall top 2.6 up to the underside of the roof), brick, facing out both ways
  const wz0 = z0 + ov, wz1 = z1 - ov, wy = 2.6, ty = y + (hw) * TAN(p) - 0.05;
  for (const [gx, out] of [[wx0, -1], [wx1, 1]]) {
    const yAtWall = y + ov * TAN(p);
    const sh = new THREE.Shape([new THREE.Vector2(wz0, wy), new THREE.Vector2(wz1, wy), new THREE.Vector2(wz1, yAtWall), new THREE.Vector2(zm, ty), new THREE.Vector2(wz0, yAtWall)]);
    const g = new THREE.ShapeGeometry(sh); const pp = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < pp.count; i++) uv.setXY(i, pp.getX(i) / 0.6, pp.getY(i) / 0.6);
    g.rotateY(-Math.PI / 2); g.translate(gx + out * 0.002, 0, 0);
    if (out > 0) { const idx = g.index.array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } }
    g.computeVertexNormals(); Q.geo(brickMat, g.toNonIndexed());
    for (const sd of [-1, 1]) { const len = Math.hypot(hw, rise); k.box(0.04, 0.22, len, gx + out * 0.27, y + rise / 2 - 0.08, zm + sd * hw / 2, fascia, { rot: [sd > 0 ? p : -p, 0, 0] }); }
  }
  for (const [c, out] of [[z1, 1], [z0, -1]]) { k.box(x1 - x0, 0.2, 0.03, (x0 + x1) / 2, y - 0.08, c, fascia); k.box(x1 - x0 + 0.04, 0.09, 0.11, (x0 + x1) / 2, y - 0.1, c + out * 0.07, 0x1e1e1e); k.box(wx1 - wx0, 0.02, ov, (wx0 + wx1) / 2, y - 0.17, c - out * ov / 2, fascia); }
  // the dormers: a box with a window in it and a flat felt roof, its cheeks hung with tiles
  for (const d of dormers) { if (!d) continue; const [xa, xb, side] = d, out = side, eave = out > 0 ? z1 : z0;
    const zd = eave - out * (ov + 0.7), yb = y + (ov + 0.7) * TAN(p), yt = Math.min(top - 0.25, yb + 1.25), zb2 = eave - out * ((yt - y) / TAN(p)), dz = Math.abs(zd - zb2), mz = (zd + zb2) / 2, mx = (xa + xb) / 2;
    k.box(xb - xa, yt - yb, dz, mx, (yb + yt) / 2, mz, 0x6a4a3a);                                                          // the cheeks (tile-hung, dark)
    k.box(xb - xa + 0.1, 0.12, dz + 0.15, mx, yt + 0.06, mz + out * 0.06, 0x2a2a2a); k.box(xb - xa + 0.12, 0.16, 0.03, mx, yt + 0.02, zd + out * 0.14, fascia);
    k.box(xb - xa - 0.1, yt - yb - 0.1, 0.02, mx, (yb + yt) / 2, zd + out * 0.005, fascia);
    if (winMat) Q.add(winMat, xb - xa - 0.35, yt - yb - 0.4, mx, (yb + yt) / 2, zd + out * 0.02, out > 0 ? 0 : Math.PI);
    if (laceMat) Q.add(laceMat, xb - xa - 0.4, yt - yb - 0.45, mx, (yb + yt) / 2, zd + out * 0.025, out > 0 ? 0 : Math.PI);
    for (const f of [-1, 0, 1]) k.box(f ? 0.06 : 0.05, yt - yb - 0.3, 0.06, mx + f * (xb - xa - 0.3) / 2, (yb + yt) / 2, zd + out * 0.04, fascia);
    k.box(xb - xa - 0.25, 0.06, 0.06, mx, (yb + yt) / 2 + (yt - yb) * 0.22, zd + out * 0.04, fascia); k.box(xb - xa - 0.25, 0.06, 0.08, mx, yb + 0.18, zd + out * 0.05, fascia); }
  return { top, rise };
}

// ---- a neighbour's bungalow (or chalet bungalow): brick walls, a hipped (or gable + dormer) tiled roof, white uPVC
// windows with nets (warm rooms behind), a porch, a chimney, Christmas lights. Its front at zf, facing dir (+1: +z).
// ctx: { k, Q, fl, BRICK, brickMat, roofMats, winMats, laceMat, frostMat, wreathMat, darkGlass, appliedWin, icicles }
export function bungalow(ctx, { x0, x1, zf, dir, D = 9, v = 0, kind = 'hip', door = 'right', lights = null, painted = false, chimney = true, num = null, wall = true, drive = null, carCol = null, car = null }) {
  const { k, Q, fl, BRICK, roofMats, winMats, laceMat, frostMat, wreathMat, darkGlass, appliedWin, icicles } = ctx;
  const W = x1 - x0, zb = zf - dir * D, zc = (zf + zb) / 2, cx = (x0 + x1) / 2, F = (o) => zf + dir * o, ry = dir > 0 ? 0 : Math.PI, WHITE = 0xf4f2ec;
  k.texBox(W, 2.62, D, cx, 1.31, zc, BRICK, { tile: 0.6, collide: true, block: true });
  if (painted) { k.box(W + 0.02, 2.6, 0.01, cx, 1.3, F(0.006), painted); k.box(0.01, 2.6, D, x0 - 0.006, 1.3, zc, painted); k.box(0.01, 2.6, D, x1 + 0.006, 1.3, zc, painted); }
  else k.box(W + 0.02, 0.32, 0.012, cx, 0.16, F(0.006), 0x8a3a2a);                 // a plinth of engineering brick
  const roofMat = roofMats[v % roofMats.length], zlo = Math.min(zf, zb), zhi = Math.max(zf, zb);
  let roof;
  if (kind === 'chalet') roof = gableRoof(Q, k, roofMat, ctx.brickMat, { wx0: x0, wx1: x1, z0: zlo - 0.3, z1: zhi + 0.3, y: 2.62, dormers: [[cx - 1.6, cx + 1.4, 1], [cx - 1.2, cx + 1.4, -1]], winMat: winMats[(v + 1) % winMats.length], laceMat });
  else roof = hipRoof(Q, k, roofMat, { x0: x0 - 0.35, x1: x1 + 0.35, z0: zlo - 0.35, z1: zhi + 0.35, y: 2.62, p: 0.58 + (v % 3) * 0.04 });
  if (chimney) { const chx = x0 + W * (v % 2 ? 0.3 : 0.68), chz = zc + dir * 1.2, ch = roof.top - 0.2 + 0.9; k.texBox(0.55, ch - 2.0, 0.9, chx, 2.0 + (ch - 2.0) / 2, chz, BRICK, { tile: 0.6 }); k.box(0.65, 0.08, 1.0, chx, ch + 0.04, chz, 0x8a8478); k.cyl(0.09, 0.11, 0.3, chx, ch + 0.22, chz, 0xb86a3a, 8); }
  // the front: the door (in a little glazed porch) on one side, the lounge's big window, the front bedroom window
  const dl = door === 'left', dx = dl ? x0 + 1.4 : x1 - 1.4, lw = dl ? [x0 + 2.9, x0 + 5.6] : [x0 + 0.8, x0 + 3.6], bw = dl ? [x1 - 2.6, x1 - 0.9] : [x0 + 4.4, x0 + 6.0];
  const wm = winMats[v % winMats.length], wm2 = winMats[(v + 2) % winMats.length];
  appliedWin('x', zf, dir, (lw[0] + lw[1]) / 2, 1.45, lw[1] - lw[0], 1.2, wm, { bars: 2, lights: lights ? lights[0] : null });
  if (bw[1] < x1 - 0.3 && bw[0] > x0 + 0.3) appliedWin('x', zf, dir, (bw[0] + bw[1]) / 2, 1.5, bw[1] - bw[0], 1.1, v % 3 === 1 ? wm2 : darkGlass, { bars: 1 });
  { const pw = 1.7, pd = 1.15, px = dx; k.texBox(pw, 0.85, pd, px, 0.425, F(pd / 2), BRICK, { tile: 0.6, block: true, collide: true });
    for (const t of [-1, 1]) Q.add(ctx.glassMat, pd - 0.1, 1.15, px + t * pw / 2, 1.45, F(pd / 2), Math.PI / 2);
    Q.add(ctx.glassMat, pw - 0.1, 1.15, px, 1.45, F(pd), ry);
    for (const t of [-0.5, 0, 0.5]) k.box(0.06, 1.2, 0.06, px + t * (pw - 0.06), 1.45, F(pd - 0.03), WHITE); for (const t of [-1, 1]) k.box(0.06, 1.2, 0.06, px + t * (pw / 2 - 0.03), 1.45, F(0.03), WHITE);
    k.box(pw + 0.04, 0.06, pd + 0.02, px, 0.87, F(pd / 2), WHITE); k.box(pw + 0.04, 0.06, pd, px, 2.05, F(pd / 2), WHITE);
    k.box(pw + 0.2, 0.1, pd + 0.2, px, 2.14, F(pd / 2 + 0.05), 0x2a2a2a); k.box(pw + 0.22, 0.14, 0.03, px, 2.12, F(pd + 0.16), WHITE);
    k.box(0.85, 1.95, 0.04, px, 0.98, F(0.03), [0xf4f4f0, 0x1a3a6a, 0x6a1a24, 0x1e4a32, 0x5a3a20][v % 5]); Q.add(frostMat, 0.4, 0.5, px, 1.5, F(0.055), ry);
    Q.add(wreathMat, 0.36, 0.36, px, 1.5, F(pd + 0.02), ry);
    k.label(String(num ?? (20 + v * 2 + 1)), 0.16, 0.12, [px + 0.55, 1.75, F(pd + 0.035)], [0, ry, 0], { bg: '#f4f2ec', fg: '#1a1a1a', border: null, size: 60 });
    k.box(pw + 0.3, 0.1, 0.45, px, 0.05, F(pd + 0.22), 0xb8b0a4);
    if (lights) fl.string([px - pw / 2 - 0.1, 2.08, F(pd + 0.17)], [px + pw / 2 + 0.1, 2.08, F(pd + 0.17)], 14, { sag: 0.05, colors: lights[0] }); }
  // round the back: the kitchen window, a back door, the bedroom window (some lit)
  appliedWin('x', zb, -dir, x0 + W * 0.25, 1.5, 1.5, 1.0, v % 2 ? winMats[(v + 3) % winMats.length] : darkGlass, { bars: 1 });
  appliedWin('x', zb, -dir, x0 + W * 0.72, 1.5, 1.6, 1.1, darkGlass, { bars: 1 }); k.box(0.9, 2.0, 0.05, x0 + W * 0.48, 1.0, zb - dir * 0.03, 0xf4f4f0);
  // Christmas lights along the front eaves (icicles, or coloured), a lit star for some
  if (lights) { icicles(x0 - 0.3, x1 + 0.3, F(0.42), lights[1] ? lights[1][0] : lights[0][0], Math.round(W * 4), 2.5); if (lights[2]) fl.string([x0 - 0.3, 2.52, F(0.44)], [x1 + 0.3, 2.52, F(0.44)], Math.round(W * 5), { sag: 0.02, colors: lights[2], size: 0.02 }); }
  // the front garden: a low wall with a gap for the path and the drive, the drive (concrete), a car on it
  if (wall) { const wz = F(3.45), gx0 = dx - 0.6, gx1 = dx + 0.6, d0 = drive ? drive[0] : null, d1 = drive ? drive[1] : null, segs = [];
    let a = x0 - 0.9; const cuts = [[gx0, gx1]]; if (drive) cuts.push([d0, d1]); cuts.sort((p, q) => p[0] - q[0]); for (const [c0, c1] of cuts) { if (c0 > a) segs.push([a, c0]); a = Math.max(a, c1); } if (x1 + 0.9 > a) segs.push([a, x1 + 0.9]);
    for (const [s0, s1] of segs) if (s1 - s0 > 0.1) { k.texBox(s1 - s0, 0.55, 0.22, (s0 + s1) / 2, 0.275, wz, BRICK, { tile: 0.6, collide: true, block: true }); k.box(s1 - s0 + 0.04, 0.05, 0.28, (s0 + s1) / 2, 0.575, wz, 0xb8b0a4); } }
  if (car) car(carCol, dir);
  return { roof, door: dx };
}
