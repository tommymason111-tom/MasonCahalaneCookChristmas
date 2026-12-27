// WHAT YOUR HAND WOULD TAKE (in the headset). Every picture, for each empty hand, this works out the one thing it's pointing
// at or touching: something to eat or drink, a loose thing about the house, or the handle of a door, drawer or cupboard. That
// thing's lit up, and pressing the trigger (or the grip) takes exactly that: what's lit is what you get, never something
// else that happened to be nearer your hand.
//   food and loose things: a ring round it and a line to it. Teddy, the same, with a door's green glow: a press gets his attention (teddyfetch.js)
//   a handle: tinted a soft green, with just a hint of light round it. Your hand's drawn to it a little when it's close, holds on to it
//   while you press, and rides round with it. A press opens (or shuts) it; pull and it follows your hand
// The levels' doors (levels/sandybay_garden.js, levels/tewkes_open.js) are all driven the same way: how far open, 0 to 1. Where
// a door's handle REALLY is (many only know the middle of the door) is found from its own mesh, a door a picture.
import * as THREE from 'three';
import { foodSize } from '../foods.js';
import { Kept, begin, nums, list, said } from '../lasttime.js'; import { ver } from '../piccache.js';
import { onIt, aside } from './stretch.js';      // (up high: your hand takes it from that bit further off)

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const _o = V(), _d = V(), _w = V(), _c = V(), _l = V(), _ld = V(), _h = V(), _u = V(), _s = V(), _e = V(), _q = Q(), _q1 = Q(), _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _b = new THREE.Box3(), _hit = V(), _ray = new THREE.Ray();
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
const GREEN = 0x56d98c, never = () => {};

// ---------------------------------------------------------------- the doors: how far open, and their handles
const isOpener = (d) => !!d.q1 || !!d.slide, isUnit = (d) => isOpener(d) || d.travel != null, isLid = (d) => !!d.pivot;
const openness = (d) => isUnit(d) ? d.t : (d.angle - d.closed) / ((d.openA - d.closed) || 1);
const aimAt = (d, u) => { d.target = isUnit(d) ? u : d.closed + u * (d.openA - d.closed); d.openFor = 0; };
const shutNow = (d) => (isUnit(d) ? d.target : (d.target - d.closed) / ((d.openA - d.closed) || 1)) < 0.5;
// the group's own matrix with the door u open (in its parent's space)
function matAt(d, u, out) {
  const g = d.group, p = _w.copy(g.position), q = _q.copy(g.quaternion);
  if (d.slide) p.addScaledVector(d.slide, u - d.t);
  else if (d.q1) q.slerpQuaternions(d.q0, d.q1, u);
  else if (d.travel != null) p.set(d.x0 + d.ox * u * d.travel, d.y0, d.z0 + d.oz * u * d.travel);
  else if (isLid(d)) return out.compose(p, q, g.scale).multiply(_m2.makeRotationX(u * d.openA));
  else q.setFromAxisAngle(Y, d.closed + u * (d.openA - d.closed));
  return out.compose(p, q, g.scale);
}
// its meshes' joined-up pieces, each with its box in the door's own frame (the group's, or a lid's pivot)
function pieces(d) {
  const root = isLid(d) ? d.pivot : d.group, out = []; root.updateWorldMatrix(true, true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), p = V();
  root.traverse(o => { if (!o.isMesh || o.userData.reach || !o.geometry || !o.geometry.attributes.position) return;
    const g = o.geometry, pos = g.attributes.position, ix = g.index, n = ix ? ix.count : pos.count, at = new Map(), par = [], id = new Int32Array(pos.count);
    const find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
    // (which corners are in the same place, to a fifth of a millimetre: the three of them as one number, unless the thing's thirteen metres long. Words made of them were most of the sums in here)
    for (let i = 0; i < pos.count; i++) { const x = Math.round(pos.getX(i) * 5000), y = Math.round(pos.getY(i) * 5000), z = Math.round(pos.getZ(i) * 5000), k = Math.abs(x) < 65535 && Math.abs(y) < 65535 && Math.abs(z) < 65535 ? ((x + 65536) * 131072 + y + 65536) * 131072 + z + 65536 : x + ',' + y + ',' + z; let j = at.get(k); if (j === undefined) { j = par.length; par.push(j); at.set(k, j); } id[i] = j; }
    for (let i = 0; i + 2 < n; i += 3) { const a = find(id[ix ? ix.getX(i) : i]); par[find(id[ix ? ix.getX(i + 1) : i + 1])] = a; par[find(id[ix ? ix.getX(i + 2) : i + 2])] = find(a); }
    const M = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), got = new Map(), w = new Float64Array(pos.count * 3); for (let i = 0; i < pos.count; i++) { p.fromBufferAttribute(pos, i).applyMatrix4(M); w[i * 3] = p.x; w[i * 3 + 1] = p.y; w[i * 3 + 2] = p.z; }
    for (let i = 0; i + 2 < n; i += 3) { const f = find(id[ix ? ix.getX(i) : i]); let c = got.get(f); if (!c) { got.set(f, c = { box: new THREE.Box3(), tri: [] }); out.push(c); }
      for (let j = 0; j < 3; j++) { const q = (ix ? ix.getX(i + j) : i + j) * 3; p.set(w[q], w[q + 1], w[q + 2]); c.box.expandByPoint(p); c.tri.push(p.x, p.y, p.z); } } });
  for (const c of out) { c.s = c.box.getSize(V()); c.c = c.box.getCenter(V()); const k = [c.s.x, c.s.y, c.s.z].sort((a, b) => a - b); c.a = k[0]; c.b = k[1]; c.l = k[2]; }
  return { root, list: out };
}
const comp = (v, i) => v.getComponent(i);
// where you'd take hold of it: small pieces that stick out furthest, at the edge away from the hinge. No handle at all (a
// sliding mirror, a flush lid): the edge you'd put your fingers round
function handlesOf(d) {
  const { root, list } = pieces(d); if (!list.length) return null;
  const all = new THREE.Box3(); for (const c of list) all.union(c.box); const S = all.getSize(V());
  const slide = d.slide ? _s.copy(d.slide).toArray() : d.travel != null ? [0, 0, 1] : null; let ax;
  // which way it faces: along its slide (a drawer), or through its thinnest side. (A sliding wardrobe door slides along itself: through its thinnest side too)
  const thin = [0, 1, 2].sort((a, b) => comp(S, a) - comp(S, b))[0];
  if (slide) { ax = [0, 1, 2].sort((a, b) => Math.abs(slide[b]) - Math.abs(slide[a]))[0]; if (comp(S, ax) > 0.8) ax = thin; } else ax = isLid(d) ? 1 : thin;
  const front = slide && ax !== thin ? Math.sign(slide[ax]) : slide && Math.abs(slide[ax]) > 0.05 ? Math.sign(slide[ax]) : 0;      // (0: it might have one on either side)
  const o1 = [0, 1, 2].filter(i => i !== ax), area = (c) => comp(c.s, o1[0]) * comp(c.s, o1[1]);
  const leaf = list.filter(c => comp(c.s, ax) < 0.09).sort((a, b) => area(b) - area(a))[0] || list.sort((a, b) => area(b) - area(a))[0];
  const L0 = comp(leaf.box.min, ax), L1 = comp(leaf.box.max, ax);
  // the way across from the hinge to the free edge (hinged up its side: the widest way across; hinged along the bottom, an oven's: up)
  let far = null; if (!slide) { if (isLid(d)) far = 2; else if (d.q1) { const a = !d.drops && Math.abs(d.q1.y) > 0.01 ? 'y' : 'xz'; far = a === 'y' ? o1.find(i => i !== 1) : 1; } else far = 0; }
  const reach = far === null ? 1 : Math.max(Math.abs(comp(all.min, far)), Math.abs(comp(all.max, far)), 0.01);
  const small = list.filter(c => c !== leaf && c.b <= 0.075 && c.l >= 0.02 && c.l <= 0.75), out = [];
  for (const side of front ? [front] : [1, -1]) {
    const edge = side > 0 ? L1 : L0, stick = (c) => side > 0 ? comp(c.box.max, ax) - edge : edge - comp(c.box.min, ax);
    const can = small.filter(c => stick(c) > 0.006 && !(c.a < 0.0045 && stick(c) < 0.012)); if (!can.length) continue;
    const top = Math.max(...can.map(stick)); let best = null, bs = -1e9;
    for (const c of can) { if (stick(c) < top * 0.6 - 0.002) continue; const v = Math.min(0.3, c.l) * 1.2 + stick(c) * 6 + (far === null ? 0 : Math.abs(comp(c.c, far)) / reach * 1.6); if (v > bs) { bs = v; best = c; } }
    if (!best || (far !== null && Math.abs(comp(best.c, far)) < reach * 0.4 && best.l < 0.3)) continue;
    // (its other bits: the stem, the plate it's on, the other half of a pair)
    const tri = best.tri.slice(), near = _b.copy(best.box).expandByScalar(0.012).clone(); for (const c of can) if (c !== best && c.l < 0.26 && near.intersectsBox(c.box)) tri.push(...c.tri);
    out.push({ c: best.c.clone(), tri, len: best.l });
  }
  if (!out.length) { // a bar to take hold of, where your fingers would go
    const c = all.getCenter(V()), s = V().set(0.03, 0.03, 0.03), at = d.handleL && !d.q1 && !d.slide ? d.handleL.clone() : null;
    if (slide && ax === thin) { const k = o1.find(i => i !== 1); c.setComponent(k, slide[k] > 0 ? comp(all.max, k) - 0.05 : comp(all.min, k) + 0.05); s.y = Math.min(0.42, S.y * 0.4); c.y = Math.min(c.y, all.min.y + 1.05); }
    else if (at) { c.copy(at); s.x = isLid(d) ? Math.min(0.2, S.x * 0.5) : 0.03; if (!isLid(d)) s.y = 0.14; }
    else { if (far !== null) c.setComponent(far, Math.abs(comp(all.max, far)) > Math.abs(comp(all.min, far)) ? comp(all.max, far) - 0.04 : comp(all.min, far) + 0.04); s.setComponent(o1.find(i => i !== far) ?? 1, 0.14); if (far !== 1 && S.y > 1.3) c.y = all.min.y + 1.0; }
    s.setComponent(ax, comp(S, ax) + 0.008); const g = new THREE.BoxGeometry(s.x, s.y, s.z).toNonIndexed(), p = g.attributes.position, tri = []; for (let i = 0; i < p.count; i++) tri.push(p.getX(i) + c.x, p.getY(i) + c.y, p.getZ(i) + c.z); g.dispose();
    if (slide && ax !== thin) c.setComponent(ax, slide[ax] > 0 ? comp(all.max, ax) : comp(all.min, ax));      // (a drawer with no handle: your fingers go on its front, not the middle of it)
    out.push({ c, tri, len: Math.max(s.x, s.y, s.z), made: true }); }
  return { root, box: all, handles: out };
}
// KEPT FROM LAST TIME (lasttime.js): the very same door in the very same place has its handles where they were. printOf(): everything handlesOf() and pieces() go by. As words: the door's box, then each handle's middle, how long it is, whether it had to be made up, and
// its corners (none at all: it's got nothing to take hold of)
function printOf(d) { const root = isLid(d) ? d.pivot : d.group; root.updateWorldMatrix(true, true); begin(); nums(...root.matrixWorld.elements, isLid(d), d.travel != null, !!d.drops); for (const v of [d.slide, d.q1, d.handleL]) v ? nums(v.x, v.y, v.z, v.w ?? 1) : nums(0);
  root.traverse(o => { if (!o.isMesh || o.userData.reach || !o.geometry || !o.geometry.attributes.position) return; const p = o.geometry.attributes.position, ix = o.geometry.index, D = p.isInterleavedBufferAttribute ? p.data : null; nums(...o.matrixWorld.elements, p.count, p.itemSize, p.normalized, D ? p.offset : -1, D ? D.stride : -1); list((D || p).array); list(ix && ix.array); }); return said(); }
const inWords = (r) => { if (!r) return new Uint32Array(0); const D = Float64Array.from([...r.box.min, ...r.box.max, ...r.handles.flatMap(h => [...h.c, h.len, h.made ? 1 : 0, h.tri.length])]), F = new Float32Array(r.handles.flatMap(h => h.tri)), W = new Uint32Array(1 + D.length * 2 + F.length); W[0] = D.length; W.set(new Uint32Array(D.buffer), 1); W.set(new Uint32Array(F.buffer), 1 + D.length * 2); return W; };
function outOfWords(d, W) { if (!W.length) return null; const n = W[0], D = new Float64Array(W.slice(1, 1 + n * 2).buffer), out = []; let at = 1 + n * 2; for (let i = 6; i < n; i += 6) { const k = D[i + 5], h = { c: V().fromArray(D, i), tri: new Float32Array(W.slice(at, at + k).buffer), len: D[i + 3] }; if (D[i + 4]) h.made = true; at += k; out.push(h); } return { root: isLid(d) ? d.pivot : d.group, box: new THREE.Box3(V().fromArray(D, 0), V().fromArray(D, 3)), handles: out }; }

// the middle of a bit of food as you see it (a bottle's is well above where it stands)
const _im = new THREE.Vector3(), middle = (it, out) => { out.copy(it.pos); const c = it.obj.children[0], z = c && foodSize(it.type); if (z && it.up) out.y += (c.position.y + (z.low + z.high) / 2) * it.obj.scale.y; return out; };
// WHAT find() ASKS OF EACH DOOR, EACH BIT OF FOOD AND EACH LOOSE THING, a little piece of its own for each: there are hundreds of them, and all in one long piece the browser was minutes making it quick, with
// every sum in it leaving a number behind till then. N: what they all want to know, handed over once: where your hand's line starts, which way it goes, where your hand is, and your eyes, how
// big you are, how far along the line the first door is, and (the size of a toy) how near is near and how far is far
const N = new Float64Array(16);
// (one well out of reach, however far it slides or swings: no need to ask how far open it is. A door that's never been asked yet always is)
function faroff(D) { if (D.u !== D.u) return false; const M = D.mid, x = M.x - N[9], y = M.y - N[10], z = M.z - N[11], r = 11 + 3 * D.size; return x * x + y * y + z * z > r * r; }
function oneDoor(me, h, D, ptr, wasH, p) { const M = D.mid, ox = N[0], oy = N[1], oz = N[2], wx = M.x - ox, wy = M.y - oy, wz = M.z - oz, D2 = wx * wx + wy * wy + wz * wz; if (D2 > (7 + D.size) * (7 + D.size)) return;
      const dx = N[3], dy = N[4], dz = N[5], hx = N[6], hy = N[7], hz = N[8], ex = N[9], ey = N[10], ez = N[11], sc = N[12]; let hb = null, hd = 1e9; const HS = D.handles; for (let j = 0; j < HS.length; j++) { const w = HS[j].w, a = w.x - ex, b = w.y - ey, c = w.z - ez, q = a * a + b * b + c * c; if (q < hd) { hd = q; hb = HS[j]; } }      // (the side you're on)
      let c = 1e9, near = false; const HW = hb.w, gx = HW.x - hx, gy = HW.y - hy, gz = HW.z - hz, gap = Math.sqrt(gx * gx + gy * gy + gz * gz), my = HW.y - ey - 0.1, nr = 0.24 + (my > 0 ? Math.min(0.46, my * 1.1) * sc : 0); if (gap < nr) { c = gap / nr * 0.5 + (gap > 0.24 ? aside(p, h, hb.w) : 0); near = true; }
      if (ptr) { const vx = HW.x - ox, vy = HW.y - oy, vz = HW.z - oz, al = vx * dx + vy * dy + vz * dz; if (al > 0.05 && al < 2.8) { const off = Math.sqrt(Math.max(0, vx * vx + vy * vy + vz * vz - al * al)), tol = 0.13 + al * 0.05; if (off < tol) c = Math.min(c, off / tol * 0.45 + al * 0.06); }
        // (the door itself, anywhere on its front, will do; and of two handles close together, the one whose front you're pointing at)
        _ray.origin.copy(_o).applyMatrix4(D.inv); _ray.direction.copy(_o).add(_d).applyMatrix4(D.inv).sub(_ray.origin).normalize(); _b.copy(D.box).expandByScalar(0.008); const hit = _ray.intersectBox(_b, _hit); if (hit) { const t = hit.applyMatrix4(D.root.matrixWorld).distanceTo(_o); if (t < N[13]) N[13] = t; if (t < 2.4) c = Math.min(c - 0.15, 0.62 + t * 0.06); } }
      if (c > 1e8) return; if (hb === wasH) c -= 0.12; me.put('door', D.d, hb, c, gap, near); }
function oneFood(me, h, it, ptr, want, was, g) { if (it.dead || it.heldBy || it.empty || !it.obj.visible || it.def.gun) return;
      const ox = N[0], oy = N[1], oz = N[2], dx = N[3], dy = N[4], dz = N[5], hx = N[6], hy = N[7], hz = N[8], ey = N[10], sc = N[12], wall = N[13], W = N[14], FAR = N[15], at = middle(it, _im), ax = at.x, ay = at.y, az = at.z, wx = ax - ox, wy = ay - oy, wz = az - oz, al = wx * dx + wy * dy + wz * dz, D2 = wx * wx + wy * wy + wz * wz, ux = ax - hx, uy = ay - hy, uz = az - hz, ip = it.pos, vx = ip.x - hx, vy = ip.y - hy, vz = ip.z - hz, gap = Math.min(Math.sqrt(ux * ux + uy * uy + uz * uz), Math.sqrt(vx * vx + vy * vy + vz * vz)) - Math.min(0.12, it.radius * 0.8);
      const offer = g.offered === it, w = offer || (want && want.wantsItem(it)); let c = 1e9, near = false;
      const my = ay - ey - 0.1, nr = 0.11 * W + (my > 0 ? Math.min(0.46, my * 1.1) * sc : 0); if (gap < nr) { c = Math.max(0, gap) / nr * 0.6 + (al > Math.sqrt(D2) * 0.4 ? 0 : gap < 0.02 ? 0.3 : 0.9); near = true; if (it.type === 'bar_tool' && Math.min(at.distanceTo(h.pos), it.pos.distanceTo(h.pos)) < 0.05) c = -0.5; }      // (your hand's right on the ice scoop: that, and not the lid of the ice it's lying by)
      if (ptr && al > 0.2 * W && al < FAR && al < wall + 0.04) { const z = foodSize(it.type), k = it.obj.scale.y, tol = (Math.max(0.075, it.radius * 1.2) + al * 0.03) * (w ? 1.7 : 1) * W, half = Math.max(0, z.h * k / 2 - z.wide * k * 0.7);      // (as it's stood: a bottle's tall, a pie's flat. How far the beam passes from it, all the way up)
        let off = Math.sqrt(Math.max(0, D2 - al * al)); if (half > 0.01) { _u.copy(_o).addScaledVector(_d, al).sub(at); const y = Math.max(-half, Math.min(half, _u.y)); _u.y -= y; off = Math.min(off, _u.length()); }
        const on = Math.max(0.025, z.wide * k * 0.75); if (off < tol + on) { const q = off < on ? al * 0.06 + off / on * 0.05 : 0.3 + al * 0.06 + (off - on) / tol * 0.5; if (q < c) c = q; } }
      if (c > 1e8) return; if (w) c -= offer ? 0.7 : 0.35; if (it === was) c -= 0.12; me.put('item', it, null, c, gap, near); }
function oneThing(me, h, e, ptr, was, g, p) { if (e.heldBy || e === g.loose.held || !e.shape || e.vel) return; const m = e.mesh, P = m.position, K = e._k || (e._k = new Float64Array(7).fill(NaN)); if (K[0] !== P.x || K[1] !== P.y || K[2] !== P.z) { const c = e._cw = g.loose.centreOf(e, e._cw || V()); K[0] = P.x; K[1] = P.y; K[2] = P.z; K[3] = c.x; K[4] = c.y; K[5] = c.z; K[6] = e.size; e._ws = m.getWorldScale(e._ws || V()); }      // (K: where it was, its middle, and its size, in one list. The things themselves are all made differently, a chair, a candle, a spade, and asked for a number straight out each gave back a wrapped one)
      const ox = N[0], oy = N[1], oz = N[2], dx = N[3], dy = N[4], dz = N[5], hx = N[6], hy = N[7], hz = N[8], ey = N[10], sc = N[12], wall = N[13], W = N[14], FAR = N[15], cx = K[3], cy = K[4], cz = K[5], wx = cx - ox, wy = cy - oy, wz = cz - oz, al = wx * dx + wy * dy + wz * dz, D2 = wx * wx + wy * wy + wz * wz, R = K[6] * 0.75 + 0.1; if (D2 > (4 + R) * (4 + R)) return; const ux = cx - hx, uy = cy - hy, uz = cz - hz, dh = Math.sqrt(ux * ux + uy * uy + uz * uz), my = cy - ey - 0.1, up = my > 0 ? Math.min(0.46, my * 1.1) * sc : 0; let c = 1e9, gap = 9, near = false;
      const off2 = D2 - al * al, ray = ptr && al > 0 && off2 < (R + al * 0.02) * (R + al * 0.02); if (!ray && dh > R + up) return;
      const hw = e.shape.size.x / 2, hh = e.shape.size.y / 2, hl = e.shape.size.z / 2, cn = e.shape.centre; _m.copy(m.matrixWorld).invert();
      const nr = 0.08 * W + up; if (dh < R + 0.02 + nr) { _l.copy(h.pos).applyMatrix4(_m).multiply(e._ws).sub(cn); gap = Math.hypot(Math.max(0, Math.abs(_l.x) - hw), Math.max(0, Math.abs(_l.y) - hh), Math.max(0, Math.abs(_l.z) - hl)); if (gap < nr) { near = true; c = gap / nr * 0.6 + 0.1 + (al > Math.sqrt(D2) * 0.4 ? 0 : 0.9) + (gap > 0.08 ? aside(p, h, e._cw) : 0); } }
      if (ray) { const k = 0.015 + al * 0.012; _l.copy(_o).applyMatrix4(_m).multiply(e._ws).sub(cn); _ld.copy(_o).add(_d).applyMatrix4(_m).multiply(e._ws).sub(cn).sub(_l); _ray.origin.copy(_l); _ray.direction.copy(_ld).normalize(); _b.min.set(-hw - k, -hh - k, -hl - k); _b.max.set(hw + k, hh + k, hl + k);
        const hit = _b.containsPoint(_l) ? _hit.copy(_l) : _ray.intersectBox(_b, _hit); if (hit) { const t = hit.distanceTo(_l); if (t < Math.min(3.6, FAR) && t < wall + 0.02) { const e2 = k * 0.2; _b.min.set(-hw - e2, -hh - e2, -hl - e2); _b.max.set(hw + e2, hh + e2, hl + e2); const on = _b.containsPoint(_l) || _ray.intersectsBox(_b), q = (on ? 0.02 : 0.3) + t * 0.06 + Math.min(1, Math.sqrt(Math.max(0, off2)) / R) * 0.1 + Math.min(0.16, e.size * 0.2);      // (on: the beam's really on it, not just by it. A satsuma before the bowl it's in)
          if (q < c) c = q; } } }
      if (c > 1e8) return; if (e === was) c -= 0.12; me.put('loose', e, null, c, gap, near); }
export class Reach {
  // g: main.js's game. o: { mode() -> the game being played, fling }
  constructor(g, o = {}) {
    this.g = g; this.o = o; this.p = g.player; this.t = 0; this.doors = []; this.todo = null; this.made = []; this.kept = new Kept('handles ' + g.room.placeId, ver('js/xmas/reach.js'));
    // the handle's paint and its glow (one each for the two hands), and a line and a ring for things
    this.paint = new THREE.MeshBasicMaterial({ color: GREEN, transparent: true, opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, fog: false });
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const tex = this.tex = new THREE.CanvasTexture(cv), line = this.lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthTest: false }), ringG = this.ringG = new THREE.RingGeometry(0.0565, 0.0635, 40);
    const own = (o3, order) => { o3.renderOrder = order; o3.frustumCulled = false; o3.visible = false; o3.raycast = never; o3.userData.live = o3.userData.reach = true; g.scene.add(o3); this.made.push(o3); return o3; };
    this.sides = [0, 1].map(() => ({
      glow: own(new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: GREEN, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false })), 31),
      line: own(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(), V()]), line), 30),
      ring: own(new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthTest: false, side: THREE.DoubleSide, fog: false })), 30) }));
    this.p.hands.forEach(h => { h.aim = { k: null, x: null, H: null, d: 0, near: false, at: V() }; h.door = null; h.pull = 0; });
    this.p.reach = this; this.top = Array.from({ length: 7 }, () => ({ k: null, x: null, H: null, c: 1e9, d: 0, near: false }));
  }
  dispose() {
    for (const h of this.p.hands) { h.door = null; h.aim = null; if (h.ctrlHand) h.ctrlHand.root.position.set(0, 0, 0); }
    for (const D of this.doors) for (const H of D.handles) if (H.mesh) { H.mesh.removeFromParent(); H.mesh.geometry.dispose(); }
    for (const o of this.made) { o.removeFromParent(); if (o.isLine) o.geometry.dispose(); if (o.material !== this.lineMat) o.material.dispose(); }
    this.ringG.dispose(); this.lineMat.dispose(); this.paint.dispose(); this.tex.dispose(); if (this.p.reach === this) this.p.reach = null;
  }

  // ---- the doors, got ready a door a picture, nearest first
  ready() {
    const src = this.g.room.doors || []; if (!this.todo) { const h = this.p.head; this.todo = src.map(d => { const c = d.group.getWorldPosition(V()); return { d, q: Math.hypot(c.x - h.x, c.z - h.z) }; }).sort((a, b) => b.q - a.q); }
    const n = this.todo.pop(); if (!n) return; const d = n.d; if (this.doors.some(D => D.d === d)) return;
    const K = this.kept; let r = null; try { const p = printOf(d), had = K.get(p); r = had ? outOfWords(d, had) : handlesOf(d); if (!had) K.set(p, inWords(r)); } catch (e) { console.warn('handle', d.name, e); } if (!this.todo.length) K.save().catch(() => {}); if (!r) return;
    const D = { d, root: r.root, box: r.box, handles: r.handles, mid: V(), size: 0, u: NaN, inv: new THREE.Matrix4(), blocked: 0, at: -9 };
    for (const H of D.handles) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(H.tri instanceof Float32Array ? H.tri : new Float32Array(H.tri), 3)); H.tri = null; H.D = D;
      const m = H.mesh = new THREE.Mesh(g, this.paint); m.visible = false; m.renderOrder = 3; m.raycast = never; m.userData.live = m.userData.reach = true; r.root.add(m); H.w = V(); }
    this.doors.push(D);
  }
  // where a door's handles are now (worked out again only when it's moved)
  where(D) { const u = openness(D.d); if (u === D.u) return; D.u = u; D.root.updateWorldMatrix(true, false); D.inv.copy(D.root.matrixWorld).invert(); for (const H of D.handles) H.w.copy(H.c).applyMatrix4(D.root.matrixWorld); D.box.getCenter(D.mid).applyMatrix4(D.root.matrixWorld); D.size = D.box.getSize(_s).length() / 2; }
  handleAt(H, u, out) { const d = H.D.d; matAt(d, u, _m); if (d.group.parent) _m.premultiply(d.group.parent.matrixWorld); return out.copy(H.c).applyMatrix4(_m); }

  // ---- can you get at it? (asked of one thing at a time, and remembered for a moment)
  ok(h, c) {
    const x = c.k === 'door' || c.k === 'tap' ? c.H : c.x, m = x._rc && x._rc.h === h && this.t - x._rc.t < (x._rc.ok ? 0.35 : 0.2) ? x._rc : null; if (m) return m.ok;
    if (this.asked) return null; this.asked = true;      // (one a picture: it looks at the walls, the furniture and every door)
    const p = this.p; let ok = true;
    if (c.k === 'door') { const B = this.o.doorBlocked, D = c.H.D; ok = !B || !B(p.head, c.H.w, c.x) || !B(p.head, D.mid, c.x) || !B(h.pos, c.H.w, c.x) || !B(h.pos, D.mid, c.x); }      // (the handle or the door itself, from your eyes or your hand: a handle tucked under a worktop counts)
    else if (c.k === 'tap') { const B = this.o.doorBlocked; ok = !B || (c.H.by || this.g.taps).can(c.H, (w) => !B(p.head, w, null)) || !B(h.pos, c.H.w, null); }      // (a tap's handle: taps.js)
    else if (c.k === 'teddy') ok = p.canReach ? p.canReach(c.x.headPos(_e)) || p.canReach(c.x.body.at('sp2', 0, 0.3, 0, _e)) : true;
    else { const at = c.k === 'item' ? middle(c.x, _e) : this.g.loose.centreOf(c.x, _e), box = c.k === 'item' ? null : _b.setFromObject(c.x.mesh);
      ok = p.canReach ? p.canReach(at) : true;
      if (ok && c.near && p.canReachVR) ok = p.canReachVR(h, at);
      if (ok && p.canGrabNow) ok = p.canGrabNow(p.head, at, box) || (!c.near && p.canGrabNow(h.pos, at, box)); }
    x._rc = x._rc || {}; x._rc.h = h; x._rc.t = this.t; x._rc.ok = ok; return ok;
  }
  put(k, x, H, c, d, near) { if (!near && x && x === this.mouthful) return; const T = this.top; const n = T.length - 1; if (c >= T[n].c) return; let i = n; const e = T[n]; while (i > 0 && T[i - 1].c > c) { T[i] = T[i - 1]; i--; } T[i] = e; e.k = k; e.x = x; e.H = H; e.c = c; e.d = d; e.near = near; }
  // what this hand's pointing at, or touching
  find(h) {
    const ty = this.g.teddy; this.mouthful = ty && ty.play.F.mouth.x;      // (what Teddy's carrying: take it from him by hand, but it isn't pointed at)
    const g = this.g, p = this.p, T = this.top, A = h.aim, wee = p.scale < 0.5, W = wee ? 0.25 : 1, FAR = wee ? 0.75 : 7.5;      // (wee: you're the size of a toy, so near is nearer, and it isn't pointed at from across the room: extras/mincepie.js)
    for (let i = 0; i < T.length; i++) { const e = T[i]; e.k = null; e.c = 1e9; }
    const ptr = !h.isHand && h.ctrl; if (ptr) { h.ctrl.getWorldPosition(_o); _d.set(0, 0, -1).applyQuaternion(h.ctrl.getWorldQuaternion(_q)); } else { _o.copy(h.pos); _d.copy(p.fwd); }
    const mode = this.o.mode && this.o.mode(), want = mode && mode.wantsItem ? mode : null, was = A.x, wasH = A.H;
    // handles, and the doors they're on. (wall: how far along the line the first door is: what's behind it isn't what you're pointing at)
    // (the first look at each of the ninety doors, and all the food, is on plain numbers: asked of three.js, every distance came back wrapped up and was thrown away, for both hands, every picture)
    const DS = this.doors, H = h.pos, E = p.head; N[0] = _o.x; N[1] = _o.y; N[2] = _o.z; N[3] = _d.x; N[4] = _d.y; N[5] = _d.z; N[6] = H.x; N[7] = H.y; N[8] = H.z; N[9] = E.x; N[10] = E.y; N[11] = E.z; N[12] = Math.min(1, p.scale || 1); N[13] = 1e9; N[14] = W; N[15] = FAR; if (!this.looked) { this.looked = true; for (let i = 0; i < DS.length; i++) if (!faroff(DS[i])) this.where(DS[i]); }      // (where they've got to: once a picture, not once a hand)
    for (let i = 0; i < DS.length; i++) oneDoor(this, h, DS[i], ptr, wasH, p); const wall = N[13];
    if (g.taps) g.taps.offer(this, h, ptr, _o, _d, wall, wasH); if (g.moving) g.moving.offer(this, h, ptr, _o, _d, wall, wasH);      // (moving: a loo's lid, a letterbox, the curtains: moving.js)
    // food and drink
    const IT = g.items.items; for (let i = 0; i < IT.length; i++) oneFood(this, h, IT[i], ptr, want, was, g);
    // loose things (by their real shape: a spade is long and thin, not a ball a metre across)
    if (g.loose && !this.o.fling) for (let i = 0, LL = g.loose.list; i < LL.length; i++) oneThing(this, h, LL[i], ptr, was, g, p);
    // Teddy (from across the room as well: he comes to you)
    const td = ptr && !h.teddy && !wee ? g.teddy : null; if (td && td.play.free && !(td.play.F.on && td.play.F.w.x)) { const dx = td.x - _o.x, dz = td.z - _o.z; if (dx * dx + dz * dz < 81) { _ray.origin.copy(_o); _ray.direction.copy(_d); const d = td.rayHit(_ray); if (d < 9 && d < wall + 0.15) this.put('teddy', td, null, 0.08 + d * 0.06 + (td.play.F.on ? 0.4 : 0) - (was === td ? 0.12 : 0), d, false); } }      // (while he's watching, whatever's by him comes first)
    // the best one you can get at
    for (let i = 0; i < T.length; i++) { const e = T[i]; if (!e.k) break; const ok = this.ok(h, e); if (ok === false) continue; if (ok === null) { if (e.x !== was) return; } if ((e.k === 'loose' || e.k === 'item') && this.small && onIt(this.small, h, e.near ? e.d : 9)) break; A.k = e.k; A.x = e.x; A.H = e.H; A.d = e.d; A.near = e.near || e.d < 0.24; return; }
    A.k = A.x = A.H = null;
  }

  // (paused, or the headset's off: nothing's lit)
  hide() { if (this.g.taps) this.g.taps.unlit(); if (this.g.moving) this.g.moving.unlit(); for (const o of this.made) o.visible = false; for (const S of this.sides) { S.H = null; S.a = 0; } for (const D of this.doors) for (const H of D.handles) H.mesh.visible = false; for (const h of this.p.hands) if (h.aim) h.aim.k = h.aim.x = h.aim.H = null; }
  // ---- every picture
  update(dt) {
    const p = this.p, xr = this.g.renderer.xr.isPresenting; this.t += dt; this.asked = this.looked = false; this.on = xr; if (xr) this.ready();
    const off = !xr || p.menuLock || p.handsOff || p.noGrab || p.wheelOpen || p.emoteLock; this.pulse = 0.5 + 0.5 * Math.sin(this.t * 5);
    const DS = this.doors; for (let i = 0; i < DS.length; i++) { const HS = DS[i].handles; for (let j = 0; j < HS.length; j++) HS[j].lit = 0; } const taps = this.g.taps; if (taps) taps.unlit(); if (this.g.moving) this.g.moving.unlit();
    p.hands.forEach((h, i) => { const A = h.aim, S = this.sides[i]; if (!A) return;
      if (h.door) this.holding(h, dt, off);
      const card = h.handedness === 'right' && this.g.wrist && this.g.wrist.aiming, free = !card && !off && h.tracked && !h.held && !h.heldPart && !h.remoteGrab && !h.extra && !h.door && !h.own;      // (own: { w, len, hold }: something that sees to itself has this hand, or it's right by it: a beer pump's handle, bar_pint.js. It's lit, and your hand's drawn to it, as a door's handle is. plain: it lights itself: a pool cue, poolhands.js)
      if (free) { this.find(h); if (h.teddy && !A.near) A.k = A.x = A.H = null; } else { A.k = A.x = A.H = null; }      // (your hand's on Teddy: only what's right by it, nothing across the room)
      this.show(h, S, A, dt); this.lock(h, A, dt); });
    this.paint.opacity = (0.44 + 0.1 * this.pulse) * (p.hands.some(h => h.door) ? 0.5 : 1);
    for (let i = 0; i < DS.length; i++) { const HS = DS[i].handles; for (let j = 0; j < HS.length; j++) { const H = HS[j]; if (H.mesh.visible !== H.lit > 0) H.mesh.visible = H.lit > 0; } }
  }
  show(h, S, A, dt) {
    const H = h.door ? h.door.H : (h.own && !h.own.plain && h.own) || (A.k === 'door' || A.k === 'tap' ? A.H : null); if (H !== S.H && H && !h.door) h.pulse(A.near || h.own ? 0.35 : 0.15, 18);
    S.H = H; if (H) { if (H.D) { H.lit = 1; this.where(H.D); } else if (H.by) H.by.light(H); else if (H.cut !== undefined) this.g.taps.light(H); S.glow.position.copy(H.w); S.glow.scale.setScalar(0.12 + Math.min(0.3, H.len) * 0.5); }
    const ted = A.k === 'teddy' && !h.door; if (ted) { if (!S.ted) h.pulse(0.15, 18); A.x.body.at('chest', 0, 0.28, 0.04, S.glow.position); S.glow.scale.setScalar(0.62); } S.ted = ted;
    S.a = (S.a || 0) + ((H || ted ? 1 : 0) - (S.a || 0)) * Math.min(1, dt * 12); S.glow.visible = S.a > 0.02; S.glow.material.opacity = (h.door ? 0.05 : h.own ? (h.own.hold ? 0.12 : 0.5) : 0.14) * S.a;      // (and all but gone once your hand's on it)
    let thing = !h.door && (A.k === 'item' || A.k === 'loose' || ted), far = A.k && !h.door && !A.near; S.line.visible = !!far; S.ring.visible = thing = thing && !(ted && A.x.play.F.on);      // (once he's watching: only the line and the glow, so he can be seen)
   
    if (!thing && !far) return; const at = A.at; if (A.k === 'item') middle(A.x, at); else if (A.k === 'loose') at.copy(A.x._cw); else if (ted) at.copy(S.glow.position); else at.copy(A.H.w);
    h.ctrl.getWorldPosition(_o); if (far) { const q = S.line.geometry.attributes.position; q.setXYZ(0, _o.x, _o.y, _o.z); q.setXYZ(1, at.x, at.y, at.z); q.needsUpdate = true; }
    if (thing) { const mode = this.o.mode && this.o.mode(), w = A.k === 'item' && (this.g.offered === A.x || (mode && mode.wantsItem && mode.wantsItem(A.x))); S.ring.material.color.setHex(w ? 0xffc400 : 0xffffff); this.p.camera.getWorldPosition(_c); S.ring.position.copy(at); S.ring.lookAt(_c); S.ring.scale.setScalar(ted ? 4.1 : Math.max(0.8, Math.min(5, (A.k === 'item' ? A.x.radius : Math.min(A.x.size, 0.5) * 0.5) / 0.052 * 1.1))); }
  }
  // the hand's drawn to a handle it's close to, and holds on to it while you press
  lock(h, A, dt) {
    const c = h.ctrlHand; if (!c || !h.grip) return; let k = 0; const H = h.door ? h.door.H : (h.own && !h.own.plain && h.own) || ((A.k === 'door' || A.k === 'tap') && A.near ? A.H : null), on = h.door || (h.own && h.own.hold);
    if (H) { _u.subVectors(H.w, h.pos); const d = _u.length(); if (on) k = d < 0.6 ? 1 : 0; else k = Math.max(0, 1 - d / 0.2) * 0.5; }
    if (k > 0) { h.grip.getWorldQuaternion(_q); _u.multiplyScalar(k).applyQuaternion(_q.invert()); } else _u.set(0, 0, 0);
    if (k > 0 || c.root.position.lengthSq() > 1e-8) { c.root.position.lerp(_u, Math.min(1, dt * (on ? 22 : 14))); if (!k && c.root.position.lengthSq() < 1e-6) c.root.position.set(0, 0, 0); }
  }

  // ---- the trigger (or the grip) goes down: true if it's dealt with
  press(h) {
    const p = this.p, A = h.aim; if (!A || !h.tracked || h.held || h.heldPart || h.remoteGrab || h.extra || h.door || h.own) return false; if (this.g.tubs && this.g.tubs.press(h)) return true;      // (the lid of the tub in your other hand, or a sweet out of one: choctub.js)
    // somebody your hand's right on (in Fling, always; anywhere else, unless something further off is lit up)
    const wanted = A.k === 'item' && (this.g.offered === A.x || (this.o.mode && this.o.mode() && this.o.mode().wantsItem && this.o.mode().wantsItem(A.x)));
    if (!A.k || this.o.fling || (h.sq && !h.sel && !A.near && !wanted)) { p.grabTommy(h); if (h.heldPart || h.heldWho || h.remoteGrab || h.joint) return true; }
    if (!A.k) return false; if (A.k === 'teddy') return true;      // (teddyplay.js hands(): a press, or a squeeze and hold)
    if (A.k === 'item') { const it = A.x; if (it.dead || it.heldBy) return false; p.takeItem(h, it, A.d > 0.11); }
    else if (A.k === 'loose') { if (A.x.heldBy) return false; this.g.loose.takeVR(h, A.x); }
    else if (A.k === 'tap') (A.H.by || this.g.taps).take(h, A.H, A.near); else this.take(h, A.x, A.H, A.near);
    A.k = A.x = A.H = null; return true;
  }
  // a handle: near, your hand's on it; pointed at from further off, it opens by itself
  take(h, d, H, near) {
    const shut = shutNow(d); if (!near) { d.toggle(); h.pulse(0.6, 50); this.g.sfx && this.g.sfx('pickup', H.w, 0.4); return; }
    const u = Math.max(0, Math.min(1, openness(d))), a = this.handleAt(H, 0, _u).clone(), b = this.handleAt(H, 1, _e), way = V().subVectors(b, a), L = Math.max(0.12, way.length()); way.divideScalar(L);
    h.door = { d, H, u0: u, shut, way, L, p0: h.pos.clone(), t: 0, far: 0, lo: u, hi: u, free: false }; h.pulse(0.7, 50); this.g.sfx && this.g.sfx('pickup', H.w, 0.4);
  }
  holding(h, dt, off) {
    if (h.door.tap) { const by = h.door.H.by || this.g.taps; if (by) by.hold(h, dt, off); else h.door = null; return; } const o = h.door, d = o.d; o.t += dt; _w.subVectors(h.pos, o.p0); const go = o.u0 + _w.dot(o.way) / o.L * 1.7; o.far = Math.max(o.far, _w.length()); o.lo = Math.min(o.lo, go); o.hi = Math.max(o.hi, go);
    // it comes with your hand, a bit quicker than your hand does, so a short pull's enough. Held still, or pulled some way it
    // doesn't go, it opens (or shuts) on its own
    if (!o.free && ((o.t > 0.22 && o.far < 0.035) || (o.t > 0.45 && o.hi - o.lo < 0.12))) { o.free = true; aimAt(d, o.shut ? 1 : 0); }
    if (!o.free && o.far > 0.035) aimAt(d, Math.max(0, Math.min(1, go)));
    if (h.grabbing && h.tracked && !off && h.pos.distanceTo(o.H.w) < 0.85) return;
    // let go: it finishes the way you were moving it (a shut one opens, unless you'd pulled it open and then pushed it to again)
    h.door = null; h.pulse(0.3, 25); if (!o.free) aimAt(d, o.shut ? (o.hi > 0.4 && go < 0.2 ? 0 : 1) : (o.lo < 0.6 && go > 0.8 ? 1 : 0));
  }
}

{ const r = Reach.prototype.ready; Reach.prototype.ready = function (...a) { const t = performance.now(); try { return r.apply(this, a); } finally { const L = (globalThis.__LT = globalThis.__LT || []), q = L.find(x => x[4] === this); if (q) { q[1] += performance.now() - t; q[2] = performance.now(); } else L.push(['handles ' + this.g.room.placeId, performance.now() - t, performance.now(), 0, this]); } }; }
