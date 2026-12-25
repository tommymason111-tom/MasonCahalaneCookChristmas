// THE SAME PHYSICS, QUICKER. When somebody's grabbed, thrown or knocked over, their dozen parts are worked out properly by cannon-es,
// ninety times a second, and it was the biggest part of what made a grab slow in the headset: most of its time went on things that
// can't matter (every part of everyone in the house looked at against everything, twenty thousand notes of who's touching whom wiped
// clean each step, boxes nowhere near each other taken apart corner by corner). This does the same sums and comes to the same answer:
//   - who might be touching: only what's moving freely is looked at, against what's really near it
//   - two boxes: a quick test first of whether there's any gap between them (the same fifteen directions cannon-es looks along)
//   - who touched whom: only the few that did are noted
//   - the solver: the same equations, in the same order, as plain numbers in a row instead of thousands of little objects
//   - people walking about (moved by their animation, not by the physics): just moved along
import * as CANNON from 'cannon-es';

const { DYNAMIC, KINEMATIC, STATIC } = CANNON.Body, SLEEPING = CANNON.Body.SLEEPING;

export function quicker(world, no = {}) {
  // ---- who might be touching
  const dyn = [], bp = world.broadphase;
  const planeOf = (b) => { if (b._pl !== undefined) return b._pl; const s = b.shapes[0]; if (!(s && s.type === CANNON.Shape.types.PLANE)) return (b._pl = null); const n = b.quaternion.vmult(new CANNON.Vec3(0, 0, 1)); return (b._pl = { x: n.x, y: n.y, z: n.z, d: n.dot(b.position) }); };
  if (!no.pairs) bp.collisionPairs = function (w, p1, p2) {
    const B = w.bodies, N = B.length; dyn.length = 0;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < N; i++) { const b = B[i]; if (b.type !== DYNAMIC) continue; dyn.push(b); const p = b.position, r = b.boundingRadius;
      if (p.x - r < x0) x0 = p.x - r; if (p.x + r > x1) x1 = p.x + r; if (p.y - r < y0) y0 = p.y - r; if (p.y + r > y1) y1 = p.y + r; if (p.z - r < z0) z0 = p.z - r; if (p.z + r > z1) z1 = p.z + r; }
    const D = dyn.length; if (!D) return;
    for (let i = 0; i < D; i++) { const a = dyn[i], pa = a.position, ra = a.boundingRadius; for (let j = i + 1; j < D; j++) { const b = dyn[j]; if (!this.needBroadphaseCollision(a, b)) continue;
      const pb = b.position, dx = pb.x - pa.x, dy = pb.y - pa.y, dz = pb.z - pa.z, r = ra + b.boundingRadius; if (dx * dx + dy * dy + dz * dz < r * r) { p1.push(a); p2.push(b); } } }
    for (let i = 0; i < N; i++) { const b = B[i]; if (b.type === DYNAMIC) continue; const pl = planeOf(b), pb = b.position, rb = b.boundingRadius;
      if (pl) { for (let k = 0; k < D; k++) { const a = dyn[k], p = a.position; if (p.x * pl.x + p.y * pl.y + p.z * pl.z - pl.d <= a.boundingRadius && this.needBroadphaseCollision(a, b)) { p1.push(a); p2.push(b); } } continue; }
      if (pb.x + rb < x0 || pb.x - rb > x1 || pb.y + rb < y0 || pb.y - rb > y1 || pb.z + rb < z0 || pb.z - rb > z1) continue;
      let lo = null, hi = null; if (b.type === STATIC) { if (b.aabbNeedsUpdate) b.updateAABB(); lo = b.aabb.lowerBound; hi = b.aabb.upperBound; if (hi.x < x0 || lo.x > x1 || hi.y < y0 || lo.y > y1 || hi.z < z0 || lo.z > z1) continue; }
      for (let k = 0; k < D; k++) { const a = dyn[k], pa = a.position, ra = a.boundingRadius;
        if (lo) { const dx = pa.x < lo.x ? lo.x - pa.x : pa.x > hi.x ? pa.x - hi.x : 0, dy = pa.y < lo.y ? lo.y - pa.y : pa.y > hi.y ? pa.y - hi.y : 0, dz = pa.z < lo.z ? lo.z - pa.z : pa.z > hi.z ? pa.z - hi.z : 0; if (dx * dx + dy * dy + dz * dz > ra * ra) continue; }
        else { const dx = pb.x - pa.x, dy = pb.y - pa.y, dz = pb.z - pa.z, r = ra + rb; if (dx * dx + dy * dy + dz * dz >= r * r) continue; }
        if (this.needBroadphaseCollision(a, b)) { p1.push(a); p2.push(b); } } }
  };

  // ---- two boxes: is there a gap? (Ericson's fifteen directions: only ever says so when there is)
  const np = world.narrowphase, box = np.boxBox, A = new Float64Array(9), C = new Float64Array(9), R = new Float64Array(9), Q = new Float64Array(9);
  const turn = (q, m) => { const x = q.x, y = q.y, z = q.z, w = q.w; m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y - w * z); m[2] = 2 * (x * z + w * y); m[3] = 2 * (x * y + w * z); m[4] = 1 - 2 * (x * x + z * z); m[5] = 2 * (y * z - w * x); m[6] = 2 * (x * z - w * y); m[7] = 2 * (y * z + w * x); m[8] = 1 - 2 * (x * x + y * y); };
  const E = 1e-6, abs = Math.abs;
  function gap(ea, eb, pa, pb, qa, qb) {
    turn(qa, A); turn(qb, C); const dx = pb.x - pa.x, dy = pb.y - pa.y, dz = pb.z - pa.z;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const v = A[i] * C[j] + A[3 + i] * C[3 + j] + A[6 + i] * C[6 + j]; R[i * 3 + j] = v; Q[i * 3 + j] = abs(v) + E; }
    const t0 = dx * A[0] + dy * A[3] + dz * A[6], t1 = dx * A[1] + dy * A[4] + dz * A[7], t2 = dx * A[2] + dy * A[5] + dz * A[8], a0 = ea.x, a1 = ea.y, a2 = ea.z, b0 = eb.x, b1 = eb.y, b2 = eb.z;
    if (abs(t0) > a0 + b0 * Q[0] + b1 * Q[1] + b2 * Q[2] + E) return true; if (abs(t1) > a1 + b0 * Q[3] + b1 * Q[4] + b2 * Q[5] + E) return true; if (abs(t2) > a2 + b0 * Q[6] + b1 * Q[7] + b2 * Q[8] + E) return true;
    if (abs(t0 * R[0] + t1 * R[3] + t2 * R[6]) > b0 + a0 * Q[0] + a1 * Q[3] + a2 * Q[6] + E) return true;
    if (abs(t0 * R[1] + t1 * R[4] + t2 * R[7]) > b1 + a0 * Q[1] + a1 * Q[4] + a2 * Q[7] + E) return true;
    if (abs(t0 * R[2] + t1 * R[5] + t2 * R[8]) > b2 + a0 * Q[2] + a1 * Q[5] + a2 * Q[8] + E) return true;
    if (abs(t2 * R[3] - t1 * R[6]) > a1 * Q[6] + a2 * Q[3] + b1 * Q[2] + b2 * Q[1] + E) return true;
    if (abs(t2 * R[4] - t1 * R[7]) > a1 * Q[7] + a2 * Q[4] + b0 * Q[2] + b2 * Q[0] + E) return true;
    if (abs(t2 * R[5] - t1 * R[8]) > a1 * Q[8] + a2 * Q[5] + b0 * Q[1] + b1 * Q[0] + E) return true;
    if (abs(t0 * R[6] - t2 * R[0]) > a0 * Q[6] + a2 * Q[0] + b1 * Q[5] + b2 * Q[4] + E) return true;
    if (abs(t0 * R[7] - t2 * R[1]) > a0 * Q[7] + a2 * Q[1] + b0 * Q[5] + b2 * Q[3] + E) return true;
    if (abs(t0 * R[8] - t2 * R[2]) > a0 * Q[8] + a2 * Q[2] + b0 * Q[4] + b1 * Q[3] + E) return true;
    if (abs(t1 * R[0] - t0 * R[3]) > a0 * Q[3] + a1 * Q[0] + b1 * Q[8] + b2 * Q[7] + E) return true;
    if (abs(t1 * R[1] - t0 * R[4]) > a0 * Q[4] + a1 * Q[1] + b0 * Q[8] + b2 * Q[6] + E) return true;
    return abs(t1 * R[2] - t0 * R[5]) > a0 * Q[5] + a1 * Q[2] + b0 * Q[7] + b1 * Q[6] + E;
  }
  const boxes = function (si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest) { if (gap(si.halfExtents, sj.halfExtents, xi, xj, qi, qj)) return; return box.call(this, si, sj, xi, xj, qi, qj, bi, bj, rsi, rsj, justTest); };
  if (!no.gap) np.boxBox = boxes;

  // ---- who touched whom
  class Touched { constructor() { this.s = new Set(); }
    k(a, b) { return a.index > b.index ? a.index * 65536 + b.index : b.index * 65536 + a.index; }
    get(a, b) { return this.s.has(this.k(a, b)) ? 1 : 0; } set(a, b, v) { if (v) this.s.add(this.k(a, b)); else this.s.delete(this.k(a, b)); }
    reset() { if (this.s.size) this.s.clear(); } setNumObjects() {} }
  world.collisionMatrix = new Touched(); world.collisionMatrixPrevious = new Touched();

  // ---- the solver (cannon-es's GSSolver, line for line, on plain numbers)
  const W = 32;      // for each equation: its two bodies' share of it (12), what a push along it does to them (12), then the rest
  let M = new Float64Array(W * 256), V = new Float64Array(6 * 64); const inIt = []; let mark = 0;
  if (!no.solver) world.solver.solve = function (h, w) {
    const eqs = this.equations, n = eqs.length; if (!n) return 0; if (M.length < n * W) M = new Float64Array(n * W * 2);
    mark++; inIt.length = 0;
    const take = (b) => { if (b._mk === mark) return; b._mk = mark; b._vi = inIt.length * 6; inIt.push(b); if (b._still && b.type === DYNAMIC) { b._still = false; b.updateInertiaWorld(true); } b.updateSolveMassProperties(); };
    for (let i = 0; i < n; i++) { const c = eqs[i]; take(c.bi); take(c.bj); }
    if (V.length < inIt.length * 6) V = new Float64Array(inIt.length * 12); V.fill(0, 0, inIt.length * 6);
    for (let i = 0, o = 0; i < n; i++, o += W) { const c = eqs[i], B = c.computeB(h), K = c.computeC(), a = c.jacobianElementA, b = c.jacobianElementB, bi = c.bi, bj = c.bj;
      const as = a.spatial, ar = a.rotational, bs = b.spatial, br = b.rotational, ma = bi.invMassSolve, mb = bj.invMassSolve, ia = bi.invInertiaWorldSolve.elements, ib = bj.invInertiaWorldSolve.elements;
      M[o] = as.x; M[o + 1] = as.y; M[o + 2] = as.z; M[o + 3] = ar.x; M[o + 4] = ar.y; M[o + 5] = ar.z; M[o + 6] = bs.x; M[o + 7] = bs.y; M[o + 8] = bs.z; M[o + 9] = br.x; M[o + 10] = br.y; M[o + 11] = br.z;
      M[o + 12] = ma * as.x; M[o + 13] = ma * as.y; M[o + 14] = ma * as.z; M[o + 15] = ia[0] * ar.x + ia[1] * ar.y + ia[2] * ar.z; M[o + 16] = ia[3] * ar.x + ia[4] * ar.y + ia[5] * ar.z; M[o + 17] = ia[6] * ar.x + ia[7] * ar.y + ia[8] * ar.z;
      M[o + 18] = mb * bs.x; M[o + 19] = mb * bs.y; M[o + 20] = mb * bs.z; M[o + 21] = ib[0] * br.x + ib[1] * br.y + ib[2] * br.z; M[o + 22] = ib[3] * br.x + ib[4] * br.y + ib[5] * br.z; M[o + 23] = ib[6] * br.x + ib[7] * br.y + ib[8] * br.z;
      M[o + 24] = B; M[o + 25] = 1 / K; M[o + 26] = c.eps; M[o + 27] = c.minForce; M[o + 28] = c.maxForce; M[o + 29] = 0; M[o + 30] = bi._vi; M[o + 31] = bj._vi; }
    const tol = this.tolerance * this.tolerance; let it = 0;
    for (; it < this.iterations; it++) { let sum = 0;
      for (let i = 0, o = 0; i < n; i++, o += W) { const p = M[o + 30] | 0, q = M[o + 31] | 0, lam = M[o + 29];
        const G = M[o] * V[p] + M[o + 1] * V[p + 1] + M[o + 2] * V[p + 2] + M[o + 3] * V[p + 3] + M[o + 4] * V[p + 4] + M[o + 5] * V[p + 5] + M[o + 6] * V[q] + M[o + 7] * V[q + 1] + M[o + 8] * V[q + 2] + M[o + 9] * V[q + 3] + M[o + 10] * V[q + 4] + M[o + 11] * V[q + 5];
        let d = M[o + 25] * (M[o + 24] - G - M[o + 26] * lam); if (lam + d < M[o + 27]) d = M[o + 27] - lam; else if (lam + d > M[o + 28]) d = M[o + 28] - lam;
        M[o + 29] = lam + d; sum += d > 0 ? d : -d;
        V[p] += d * M[o + 12]; V[p + 1] += d * M[o + 13]; V[p + 2] += d * M[o + 14]; V[p + 3] += d * M[o + 15]; V[p + 4] += d * M[o + 16]; V[p + 5] += d * M[o + 17];
        V[q] += d * M[o + 18]; V[q + 1] += d * M[o + 19]; V[q + 2] += d * M[o + 20]; V[q + 3] += d * M[o + 21]; V[q + 4] += d * M[o + 22]; V[q + 5] += d * M[o + 23]; }
      if (sum * sum < tol) break; }
    for (let i = 0; i < inIt.length; i++) { const b = inIt[i], k = b._vi, v = b.velocity, u = b.angularVelocity, f = b.linearFactor, g = b.angularFactor;
      v.x += V[k] * f.x; v.y += V[k + 1] * f.y; v.z += V[k + 2] * f.z; u.x += V[k + 3] * g.x; u.y += V[k + 4] * g.y; u.z += V[k + 5] * g.z; }
    for (let i = 0; i < n; i++) eqs[i].multiplier = M[i * W + 29] / h;
    return it;
  };

  // ---- people moved by their animation (and your hands): along by their speed, and nothing else to work out
  const full = CANNON.Body.prototype.integrate;
  const move = function (dt, a, b) { const u = this.angularVelocity;
    if (this.type === KINEMATIC && u.x === 0 && u.y === 0 && u.z === 0 && this.sleepState !== SLEEPING) { const p = this.position, v = this.velocity; this.previousPosition.copy(p); this.previousQuaternion.copy(this.quaternion); p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt; this.aabbNeedsUpdate = this._still = true; return; }
    if (this.type === STATIC) return; full.call(this, dt, a, b); };
  if (no.move) return world; world.addEventListener('addBody', (e) => { e.body.integrate = move; }); for (const b of world.bodies) b.integrate = move;
  return world;
}
